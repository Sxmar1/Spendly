import {
  ADD_TRANSACTION,
  EDIT_TRANSACTION,
  DELETE_TRANSACTION,
  RATE_TRANSACTION,
  ADD_TO_GOAL,
  DELETE_GOAL,
  CONVERT_CURRENCY,
} from '../actionTypes';
import { roundMoney } from '../../utils/helpers';

const initialState = {
  list: [],
};

export default function transactionsReducer(state = initialState, action) {
  switch (action.type) {
    // This is the part where we add a new expense or income to the top of the list
    case ADD_TRANSACTION: {
      const transaction = action.payload.transaction;
      return { ...state, list: [transaction, ...state.list] };
    }

    // This is the part where we swap the old transaction for the updated one
    case EDIT_TRANSACTION: {
      const transaction = action.payload.transaction;
      const updatedList = state.list.map((item) => {
        if (item.id === transaction.id) {
          return transaction;
        }
        return item;
      });
      return { ...state, list: updatedList };
    }

    // This is the part where we remove a transaction by keeping every other one
    case DELETE_TRANSACTION: {
      const id = action.payload.id;
      const updatedList = state.list.filter((item) => item.id !== id);
      return { ...state, list: updatedList };
    }

    // This is the part where we save the "was it worth it?" answer
    case RATE_TRANSACTION: {
      const id = action.payload.id;
      const worth = action.payload.worth;
      const updatedList = state.list.map((item) => {
        if (item.id === id) {
          return { ...item, worth: worth };
        }
        return item;
      });
      return { ...state, list: updatedList };
    }

    // This is the part where money put into a goal is also saved as a savings transaction
    case ADD_TO_GOAL: {
      const transaction = action.payload.transaction;
      if (!transaction) {
        return state;
      }
      return { ...state, list: [transaction, ...state.list] };
    }

    // This is the part where a deleted goal's deposits are removed too
    case DELETE_GOAL: {
      const goalId = action.payload.goalId;
      const updatedList = state.list.filter((item) => item.goalId !== goalId);
      return { ...state, list: updatedList };
    }

    // This is the part where every amount is changed into the new currency
    case CONVERT_CURRENCY: {
      const rate = action.payload.rate;
      const updatedList = state.list.map((item) => {
        return { ...item, amount: roundMoney(item.amount * rate) };
      });
      return { ...state, list: updatedList };
    }

    default:
      return state;
  }
}
