import { SET_MONTHLY_LIMIT, SET_CATEGORY_LIMIT, CONVERT_CURRENCY } from '../actionTypes';
import { roundMoney } from '../../utils/helpers';

// This is the part where every user starts with no budget (0 means no limit set)
const initialState = {
  monthlyLimit: 0,
  categoryLimits: {
    Groceries: 0,
    Transportation: 0,
    Shopping: 0,
    Entertainment: 0,
    Bills: 0,
    Other: 0,
  },
};

export default function budgetReducer(state = initialState, action) {
  switch (action.type) {
    // This is the part where we save the new total monthly spending limit
    case SET_MONTHLY_LIMIT: {
      const limit = action.payload.limit;
      return { ...state, monthlyLimit: limit };
    }

    // This is the part where we save the limit for just one category
    case SET_CATEGORY_LIMIT: {
      const category = action.payload.category;
      const limit = action.payload.limit;
      const newLimits = { ...state.categoryLimits };
      newLimits[category] = limit;
      return { ...state, categoryLimits: newLimits };
    }

    // This is the part where the monthly limit and every category limit change currency
    case CONVERT_CURRENCY: {
      const rate = action.payload.rate;
      const newLimits = {};
      Object.keys(state.categoryLimits).forEach((category) => {
        newLimits[category] = roundMoney(state.categoryLimits[category] * rate);
      });
      return {
        ...state,
        monthlyLimit: roundMoney(state.monthlyLimit * rate),
        categoryLimits: newLimits,
      };
    }

    default:
      return state;
  }
}
