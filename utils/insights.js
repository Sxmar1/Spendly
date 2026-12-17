import { MOODS, getMood } from '../constants/moods';
import { formatMoney, getDaysLeftInMonth, stringToDate } from './helpers';

const ONE_DAY = 24 * 60 * 60 * 1000;

// This is the part where we add up the spending for each mood, biggest total first
export function getMoodStats(transactions) {
  const stats = MOODS.map((mood) => {
    return { mood: mood, total: 0, count: 0, average: 0 };
  });

  transactions.forEach((item) => {
    if (item.type !== 'expense' || !item.mood) {
      return;
    }
    stats.forEach((stat) => {
      if (stat.mood.key === item.mood) {
        stat.total = stat.total + item.amount;
        stat.count = stat.count + 1;
      }
    });
  });

  stats.forEach((stat) => {
    if (stat.count > 0) {
      stat.average = stat.total / stat.count;
    } else {
      stat.average = 0;
    }
  });

  const usedStats = stats.filter((stat) => stat.count > 0);
  usedStats.sort((a, b) => b.total - a.total);
  return usedStats;
}

// This is the part where we find the mood that makes the user spend the most per purchase compared to usual
export function getMoodHeadline(moodStats) {
  const feelings = moodStats.filter((stat) => stat.mood.key !== 'needed');

  let totalSpent = 0;
  let totalCount = 0;
  feelings.forEach((stat) => {
    totalSpent = totalSpent + stat.total;
    totalCount = totalCount + stat.count;
  });
  if (totalCount < 3) {
    return null;
  }
  const usual = totalSpent / totalCount;

  let best = null;
  feelings.forEach((stat) => {
    if (stat.count < 2) {
      return;
    }
    if (best === null || stat.average > best.average) {
      best = stat;
    }
  });
  if (best === null || usual <= 0) {
    return null;
  }

  const ratio = best.average / usual;
  if (ratio < 1.2) {
    return null;
  }

  const roundedRatio = Math.round(ratio * 10) / 10;
  const moodName = best.mood.label.toLowerCase();
  const text =
    "When you're " + moodName + ' ' + best.mood.emoji +
    ' you spend ' + roundedRatio + '× more per purchase than usual.';

  return {
    mood: best.mood,
    ratio: roundedRatio,
    text: text,
  };
}

// This is the part where we decide if we should ask "was it worth it?" (only expenses that are not "Needed it")
export function canAskWorth(item) {
  return item.type === 'expense' && item.mood !== 'needed';
}

// This is the part where we find expenses added over a day ago that still have no "worth it" answer
export function getUnratedExpenses(transactions) {
  const now = Date.now();
  return transactions.filter((item) => {
    if (!canAskWorth(item)) {
      return false;
    }
    if (item.worth) {
      return false;
    }
    if (!item.createdAt) {
      return false;
    }
    return now - item.createdAt >= ONE_DAY;
  });
}

// This is the part where we turn the category or mood counts into a list with a percent, most regretted first
function finishWorthGroup(group) {
  const rows = [];
  Object.keys(group).forEach((key) => {
    const row = group[key];
    const percent = Math.round((row.regretted / row.rated) * 100);
    rows.push({ ...row, percent: percent });
  });

  rows.sort((a, b) => {
    if (b.percent !== a.percent) {
      return b.percent - a.percent;
    }
    return b.rated - a.rated;
  });
  return rows;
}

// This is the part where we work out how much of the user's spending they regret
export function getWorthStats(transactions) {
  const rated = transactions.filter((item) => {
    return item.type === 'expense' && (item.worth === 'yes' || item.worth === 'no');
  });

  let regretted = 0;
  let regretTotal = 0;
  const categories = {};
  const moods = {};

  rated.forEach((item) => {
    const isRegret = item.worth === 'no';
    if (isRegret) {
      regretted = regretted + 1;
      regretTotal = regretTotal + item.amount;
    }

    if (!categories[item.category]) {
      categories[item.category] = { name: item.category, rated: 0, regretted: 0 };
    }
    categories[item.category].rated = categories[item.category].rated + 1;
    if (isRegret) {
      categories[item.category].regretted = categories[item.category].regretted + 1;
    }

    const mood = getMood(item.mood);
    if (mood) {
      if (!moods[mood.key]) {
        moods[mood.key] = { name: mood.label, emoji: mood.emoji, rated: 0, regretted: 0 };
      }
      moods[mood.key].rated = moods[mood.key].rated + 1;
      if (isRegret) {
        moods[mood.key].regretted = moods[mood.key].regretted + 1;
      }
    }
  });

  let regretPercent = 0;
  if (rated.length > 0) {
    regretPercent = Math.round((regretted / rated.length) * 100);
  }

  return {
    rated: rated.length,
    regretted: regretted,
    regretTotal: regretTotal,
    regretPercent: regretPercent,
    byCategory: finishWorthGroup(categories),
    byMood: finishWorthGroup(moods),
  };
}

// This is the part where we work out how much the user can spend each day for the rest of the month
export function getSafeToSpend(monthlyLimit, spentThisMonth) {
  const daysLeft = getDaysLeftInMonth();
  const remaining = monthlyLimit - spentThisMonth;

  let perDay = 0;
  if (remaining > 0) {
    perDay = remaining / daysLeft;
  }

  return {
    hasBudget: monthlyLimit > 0,
    remaining: remaining,
    daysLeft: daysLeft,
    perDay: perDay,
  };
}

// This is the part where we work out how much the user saved per day over the last 30 days
export function getSavingsPerDay(transactions) {
  const cutoff = Date.now() - 30 * ONE_DAY;
  let total = 0;
  transactions.forEach((item) => {
    if (item.type === 'savings' && stringToDate(item.date).getTime() >= cutoff) {
      total = total + item.amount;
    }
  });
  return total / 30;
}

// This is the part where we answer "can I afford it?" with a verdict and a list of reasons
export function checkAffordability({
  price,
  category,
  monthlyLimit,
  spentThisMonth,
  categoryLimit,
  categorySpent,
  goals,
  transactions,
  currency,
}) {
  function money(amount) {
    return formatMoney(Math.abs(amount), currency);
  }

  const reasons = [];
  let verdict = 'good';
  const safe = getSafeToSpend(monthlyLimit, spentThisMonth);

  // This is the part where we check the price against the monthly budget and today's safe amount
  if (!safe.hasBudget) {
    verdict = 'careful';
    reasons.push({
      icon: 'ℹ️',
      text: 'You have no monthly budget set, so we can only guess. Set one on the Budget tab.',
    });
  } else if (price > safe.remaining) {
    verdict = 'bad';
    reasons.push({
      icon: '🚫',
      text: 'This puts you over your monthly budget by ' + money(price - safe.remaining) + '.',
    });
  } else {
    reasons.push({
      icon: '✅',
      text: 'Fits in your monthly budget. You will have ' + money(safe.remaining - price) + ' left.',
    });

    if (price > safe.perDay) {
      const days = Math.ceil(price / safe.perDay);
      verdict = 'careful';
      reasons.push({
        icon: '📅',
        text: 'It uses about ' + days + ' days of your safe daily spending (' + money(safe.perDay) + '/day).',
      });
    } else {
      reasons.push({
        icon: '📅',
        text: "It's within today's safe amount of " + money(safe.perDay) + '.',
      });
    }
  }

  // This is the part where we check the price against the category limit
  if (categoryLimit > 0) {
    if (categorySpent + price > categoryLimit) {
      verdict = 'bad';
      reasons.push({
        icon: '⚠️',
        text: 'It goes ' + money(categorySpent + price - categoryLimit) + ' over your ' + category + ' limit.',
      });
    } else {
      reasons.push({
        icon: '✅',
        text: 'You will still have ' + money(categoryLimit - categorySpent - price) + ' left for ' + category + '.',
      });
    }
  }

  // This is the part where we show how the price slows down the user's savings goals
  const openGoals = goals.filter((goal) => goal.saved < goal.target);
  if (openGoals.length > 0) {
    const perDay = getSavingsPerDay(transactions);
    if (perDay > 0) {
      const delay = Math.ceil(price / perDay);
      reasons.push({
        icon: '🎯',
        text: 'At your saving pace, this money could have moved your goals ' + delay + ' days closer.',
      });
    } else {
      let closest = openGoals[0];
      openGoals.forEach((goal) => {
        if (goal.target - goal.saved < closest.target - closest.saved) {
          closest = goal;
        }
      });
      const left = closest.target - closest.saved;
      let percent = Math.round((price / left) * 100);
      if (percent > 100) {
        percent = 100;
      }
      reasons.push({
        icon: '🎯',
        text: "That's " + percent + '% of what you still need for "' + closest.name + '".',
      });
    }
  }

  return { verdict: verdict, reasons: reasons };
}

// This is the part where we add up what the user owes and is owed across every group
export function getGroupBalances(groups) {
  let youOwe = 0;
  let owedToYou = 0;
  let otherUnpaid = 0;

  groups.forEach((group) => {
    group.expenses.forEach((expense) => {
      expense.debts.forEach((debt) => {
        if (debt.repaid) {
          return;
        }
        if (group.me && debt.from === group.me) {
          youOwe = youOwe + debt.amount;
        } else if (group.me && debt.to === group.me) {
          owedToYou = owedToYou + debt.amount;
        } else {
          otherUnpaid = otherUnpaid + 1;
        }
      });
    });
  });

  return { youOwe: youOwe, owedToYou: owedToYou, otherUnpaid: otherUnpaid };
}
