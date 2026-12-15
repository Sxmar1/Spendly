// this reducer looks after the list of personal transactions (income + expenses)
import {
  ADD_TRANSACTION,
  EDIT_TRANSACTION,
  DELETE_TRANSACTION,
} from '../actionTypes';
import { SAMPLE_TRANSACTIONS } from '../../data/sampleData';

// this is what the transactions look like when the app first opens
// each transaction looks like:
// { id, type: 'expense' or 'income', amount: number, category, date: 'YYYY-MM-DD', note }
const initialState = {
  list: SAMPLE_TRANSACTIONS,
};

export default function transactionsReducer(state = initialState, action) {
  switch (action.type) {
    case ADD_TRANSACTION: {
      // this is where we add a new expense or income to the list
      const { transaction } = action.payload;
      return { ...state, list: [transaction, ...state.list] };
    }

    case EDIT_TRANSACTION: {
      // this is where we swap the old transaction for the updated one
      const { transaction } = action.payload;
      const updatedList = state.list.map((item) =>
        item.id === transaction.id ? transaction : item
      );
      return { ...state, list: updatedList };
    }

    case DELETE_TRANSACTION: {
      // this is where we remove a transaction by keeping every other one
      const { id } = action.payload;
      const updatedList = state.list.filter((item) => item.id !== id);
      return { ...state, list: updatedList };
    }

    default:
      return state;
  }
}
