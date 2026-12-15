// this reducer looks after the monthly budget and the limit for each category
import { SET_MONTHLY_LIMIT, SET_CATEGORY_LIMIT } from '../actionTypes';

// this is the starting budget when the app first opens
// a category limit of 0 means "no limit set"
const initialState = {
  monthlyLimit: 2000,
  categoryLimits: {
    Groceries: 400,
    Transportation: 200,
    Shopping: 150,
    Entertainment: 100,
    Bills: 1000,
    Other: 0,
  },
};

export default function budgetReducer(state = initialState, action) {
  switch (action.type) {
    case SET_MONTHLY_LIMIT: {
      // this is where we save the new total monthly spending limit
      const { limit } = action.payload;
      return { ...state, monthlyLimit: limit };
    }

    case SET_CATEGORY_LIMIT: {
      // this is where we save the limit for just one category
      const { category, limit } = action.payload;
      return {
        ...state,
        categoryLimits: { ...state.categoryLimits, [category]: limit },
      };
    }

    default:
      return state;
  }
}
