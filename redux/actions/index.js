// this file holds the action creators
// an action is just a plain object with a "type" and a "payload" (Week 6)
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
} from '../actionTypes';
// ----- Samar: transactions -----

// this is the action we send when the user adds a new expense or income
export const addTransaction = (transaction) => ({
  type: ADD_TRANSACTION,
  payload: { transaction: transaction },
});

// this is the action we send when the user saves changes to a transaction
export const editTransaction = (transaction) => ({
  type: EDIT_TRANSACTION,
  payload: { transaction: transaction },
});

// this is the action we send when the user deletes a transaction
export const deleteTransaction = (id) => ({
  type: DELETE_TRANSACTION,
  payload: { id: id },
});

// ----- Samar: budget -----

// this is the action we send when the user changes the total monthly limit
export const setMonthlyLimit = (limit) => ({
  type: SET_MONTHLY_LIMIT,
  payload: { limit: limit },
});

// this is the action we send when the user sets a limit for one category
export const setCategoryLimit = (category, limit) => ({
  type: SET_CATEGORY_LIMIT,
  payload: { category: category, limit: limit },
});

// ----- Kris: groups -----

// this is where we create a new group
export const addGroup = (group) => ({
  type: ADD_GROUP,
  payload: { group: group },
});

// this is where we add a member to a group
export const addMember = (groupId, member) => ({
  type: ADD_MEMBER,
  payload: { groupId: groupId, member: member },
});

// this is where we add a shared expense
export const addGroupExpense = (groupId, expense) => ({
  type: ADD_GROUP_EXPENSE,
  payload: { groupId: groupId, expense: expense },
});

// this is where we mark a debt as repaid
export const markDebtRepaid = (groupId, expenseId, debtId) => ({
  type: MARK_DEBT_REPAID,
  payload: {
    groupId: groupId,
    expenseId: expenseId,
    debtId: debtId,
  },
});

// ----- Kris: savings goals -----

// this is where we create a savings goal
export const addGoal = (goal) => ({
  type: ADD_GOAL,
  payload: { goal: goal },
});

// this is where we add money to a savings goal
export const addToGoal = (goalId, amount) => ({
  type: ADD_TO_GOAL,
  payload: { goalId: goalId, amount: amount },
});

// ----- Kris: profile and settings -----

// this is where we update the user's settings
export const updateSettings = (settings) => ({
  type: UPDATE_SETTINGS,
  payload: { settings: settings },
});