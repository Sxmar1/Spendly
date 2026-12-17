import {
  ADD_TRANSACTION,
  EDIT_TRANSACTION,
  DELETE_TRANSACTION,
  SET_MONTHLY_LIMIT,
  SET_CATEGORY_LIMIT,
  ADD_GROUP,
  ADD_MEMBER,
  ADD_GROUP_EXPENSE,
  MARK_DEBT_REPAID,
  ADD_GOAL,
  ADD_TO_GOAL,
  UPDATE_SETTINGS,
  AUTH_READY,
  LOGIN,
  LOGOUT,
  RATE_TRANSACTION,
  EDIT_GOAL,
  DELETE_GOAL,
  RENAME_GROUP,
  DELETE_GROUP,
  REMOVE_MEMBER,
  DELETE_GROUP_EXPENSE,
  CONVERT_CURRENCY,
} from '../actionTypes';

// This is the part where we make the action for adding a new transaction
export const addTransaction = (transaction) => ({
  type: ADD_TRANSACTION,
  payload: { transaction: transaction },
});

// This is the part where we make the action for saving changes to a transaction
export const editTransaction = (transaction) => ({
  type: EDIT_TRANSACTION,
  payload: { transaction: transaction },
});

// This is the part where we make the action for deleting a transaction
export const deleteTransaction = (id) => ({
  type: DELETE_TRANSACTION,
  payload: { id: id },
});

// This is the part where we make the action for changing the monthly limit
export const setMonthlyLimit = (limit) => ({
  type: SET_MONTHLY_LIMIT,
  payload: { limit: limit },
});

// This is the part where we make the action for setting the limit of one category
export const setCategoryLimit = (category, limit) => ({
  type: SET_CATEGORY_LIMIT,
  payload: { category: category, limit: limit },
});

// This is the part where we make the action for creating a group
export const addGroup = (group) => ({
  type: ADD_GROUP,
  payload: { group: group },
});

// This is the part where we make the action for adding a member to a group
export const addMember = (groupId, member) => ({
  type: ADD_MEMBER,
  payload: { groupId: groupId, member: member },
});

// This is the part where we make the action for adding a shared expense
export const addGroupExpense = (groupId, expense) => ({
  type: ADD_GROUP_EXPENSE,
  payload: { groupId: groupId, expense: expense },
});

// This is the part where we make the action for marking a debt as paid back
export const markDebtRepaid = (groupId, expenseId, debtId) => ({
  type: MARK_DEBT_REPAID,
  payload: {
    groupId: groupId,
    expenseId: expenseId,
    debtId: debtId,
  },
});

// This is the part where we make the action for creating a savings goal
export const addGoal = (goal) => ({
  type: ADD_GOAL,
  payload: { goal: goal },
});

// This is the part where we make the action for putting money into a goal (it also carries the savings transaction)
export const addToGoal = (goalId, amount, transaction) => ({
  type: ADD_TO_GOAL,
  payload: { goalId: goalId, amount: amount, transaction: transaction },
});

// This is the part where we make the action for updating the user's settings
export const updateSettings = (settings) => ({
  type: UPDATE_SETTINGS,
  payload: { settings: settings },
});

// This is the part where we make the action that says the app finished checking for a saved login
export const authReady = () => ({
  type: AUTH_READY,
});

// This is the part where we make the action for logging in with the user's saved data
export const login = (username, data) => ({
  type: LOGIN,
  payload: { username: username, data: data },
});

// This is the part where we make the action for logging out
export const logout = () => ({
  type: LOGOUT,
});

// This is the part where we make the action for answering "was it worth it?" with yes, no or skip
export const rateTransaction = (id, worth) => ({
  type: RATE_TRANSACTION,
  payload: { id: id, worth: worth },
});

// This is the part where we make the action for changing a goal's name or target
export const editGoal = (goalId, changes) => ({
  type: EDIT_GOAL,
  payload: { goalId: goalId, changes: changes },
});

// This is the part where we make the action for deleting a goal
export const deleteGoal = (goalId) => ({
  type: DELETE_GOAL,
  payload: { goalId: goalId },
});

// This is the part where we make the action for renaming a group
export const renameGroup = (groupId, name) => ({
  type: RENAME_GROUP,
  payload: { groupId: groupId, name: name },
});

// This is the part where we make the action for deleting a group
export const deleteGroup = (groupId) => ({
  type: DELETE_GROUP,
  payload: { groupId: groupId },
});

// This is the part where we make the action for removing a member from a group
export const removeMember = (groupId, member) => ({
  type: REMOVE_MEMBER,
  payload: { groupId: groupId, member: member },
});

// This is the part where we make the action for deleting one shared expense
export const deleteGroupExpense = (groupId, expenseId) => ({
  type: DELETE_GROUP_EXPENSE,
  payload: { groupId: groupId, expenseId: expenseId },
});

// This is the part where we make the action for changing every amount into a new currency
export const convertCurrency = (rate, currency, currencySymbol) => ({
  type: CONVERT_CURRENCY,
  payload: { rate: rate, currency: currency, currencySymbol: currencySymbol },
});
