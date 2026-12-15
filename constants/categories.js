// this file holds the list of categories used across the whole app
// Samar's Transactions + Budget screens use it
// Kris's Insights charts can import the same lists so everything matches

// these are the categories for money going OUT (expenses)
export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills',
  'Other',
];

// these are the categories for money coming IN (income)
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Gift', 'Other Income'];

// this is the little emoji icon shown next to each category
export const CATEGORY_ICONS = {
  Groceries: '🛒',
  Transportation: '🚗',
  Shopping: '🛍️',
  Entertainment: '🎬',
  Bills: '🧾',
  Other: '📦',
  Salary: '💼',
  Freelance: '💻',
  Gift: '🎁',
  'Other Income': '💵',
};

// this is the colour for each expense category (used for the budget bars)
// Kris can reuse these colours in the Insights charts
export const CATEGORY_COLORS = {
  Groceries: '#2E9E4F',
  Transportation: '#2F80ED',
  Shopping: '#9B51E0',
  Entertainment: '#F2994A',
  Bills: '#EB5757',
  Other: '#828282',
};
