// this file holds the action creators
// an action is just a plain object with a "type" and a "payload" (Week 6)
import {
  ADD_TRANSACTION,
  EDIT_TRANSACTION,
  DELETE_TRANSACTION,
  SET_MONTHLY_LIMIT,
  SET_CATEGORY_LIMIT,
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

// ----- Kris: add your action creators below this line -----
