import {
  ADD_GROUP,
  ADD_MEMBER,
  ADD_GROUP_EXPENSE,
  MARK_DEBT_REPAID,
  RENAME_GROUP,
  DELETE_GROUP,
  REMOVE_MEMBER,
  DELETE_GROUP_EXPENSE,
  UPDATE_SETTINGS,
  CONVERT_CURRENCY,
} from '../actionTypes';
import { roundMoney } from '../../utils/helpers';

const initialState = {
  list: [],
};

// This is the part where we give back the new name if this is the old name
function swapName(name, oldName, newName) {
  if (name === oldName) {
    return newName;
  }
  return name;
}

// This is the part where we change an old member name to a new one everywhere in a group
function renameMemberInGroup(group, oldName, newName) {
  const newMembers = group.members.map((member) => swapName(member, oldName, newName));

  const newExpenses = group.expenses.map((expense) => {
    const newDebts = expense.debts.map((debt) => {
      return {
        ...debt,
        from: swapName(debt.from, oldName, newName),
        to: swapName(debt.to, oldName, newName),
      };
    });
    return {
      ...expense,
      paidBy: swapName(expense.paidBy, oldName, newName),
      debts: newDebts,
    };
  });

  return {
    ...group,
    me: swapName(group.me, oldName, newName),
    members: newMembers,
    expenses: newExpenses,
  };
}

export default function groups(state = initialState, action) {
  switch (action.type) {
    // This is the part where we add a new group
    case ADD_GROUP:
      return {
        ...state,
        list: [...state.list, action.payload.group],
      };

    // This is the part where we add a member to one group
    case ADD_MEMBER: {
      const newList = state.list.map((group) => {
        if (group.id === action.payload.groupId) {
          return { ...group, members: [...group.members, action.payload.member] };
        }
        return group;
      });
      return { ...state, list: newList };
    }

    // This is the part where we add a shared expense to one group
    case ADD_GROUP_EXPENSE: {
      const newList = state.list.map((group) => {
        if (group.id === action.payload.groupId) {
          return { ...group, expenses: [...group.expenses, action.payload.expense] };
        }
        return group;
      });
      return { ...state, list: newList };
    }

    // This is the part where we find the right group, then the right expense, then mark the debt as repaid
    case MARK_DEBT_REPAID: {
      const newList = state.list.map((group) => {
        if (group.id !== action.payload.groupId) {
          return group;
        }
        const newExpenses = group.expenses.map((expense) => {
          if (expense.id !== action.payload.expenseId) {
            return expense;
          }
          const newDebts = expense.debts.map((debt) => {
            if (debt.id === action.payload.debtId) {
              return { ...debt, repaid: true };
            }
            return debt;
          });
          return { ...expense, debts: newDebts };
        });
        return { ...group, expenses: newExpenses };
      });
      return { ...state, list: newList };
    }

    // This is the part where we rename a group
    case RENAME_GROUP: {
      const newList = state.list.map((group) => {
        if (group.id === action.payload.groupId) {
          return { ...group, name: action.payload.name };
        }
        return group;
      });
      return { ...state, list: newList };
    }

    // This is the part where we delete a whole group
    case DELETE_GROUP: {
      const newList = state.list.filter((group) => group.id !== action.payload.groupId);
      return { ...state, list: newList };
    }

    // This is the part where we remove a member from a group
    case REMOVE_MEMBER: {
      const newList = state.list.map((group) => {
        if (group.id === action.payload.groupId) {
          const newMembers = group.members.filter((member) => member !== action.payload.member);
          return { ...group, members: newMembers };
        }
        return group;
      });
      return { ...state, list: newList };
    }

    // This is the part where we delete one shared expense and the debts that came with it
    case DELETE_GROUP_EXPENSE: {
      const newList = state.list.map((group) => {
        if (group.id === action.payload.groupId) {
          const newExpenses = group.expenses.filter(
            (expense) => expense.id !== action.payload.expenseId
          );
          return { ...group, expenses: newExpenses };
        }
        return group;
      });
      return { ...state, list: newList };
    }

    // This is the part where we change the user's name in every group when they change it on the Profile tab
    case UPDATE_SETTINGS: {
      const newName = action.payload.settings.name;
      if (!newName) {
        return state;
      }
      const newList = state.list.map((group) => {
        if (!group.me) {
          return group;
        }
        if (group.me === newName) {
          return group;
        }
        if (group.members.includes(newName)) {
          return group;
        }
        return renameMemberInGroup(group, group.me, newName);
      });
      return { ...state, list: newList };
    }

    // This is the part where shared expenses and debts change currency
    case CONVERT_CURRENCY: {
      const rate = action.payload.rate;
      const newList = state.list.map((group) => {
        const newExpenses = group.expenses.map((expense) => {
          const newDebts = expense.debts.map((debt) => {
            return { ...debt, amount: roundMoney(debt.amount * rate) };
          });
          return {
            ...expense,
            amount: roundMoney(expense.amount * rate),
            debts: newDebts,
          };
        });
        return { ...group, expenses: newExpenses };
      });
      return { ...state, list: newList };
    }

    default:
      return state;
  }
}
