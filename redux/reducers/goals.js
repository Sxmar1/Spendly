import {
  ADD_GOAL,
  ADD_TO_GOAL,
  EDIT_GOAL,
  DELETE_GOAL,
  CONVERT_CURRENCY,
} from '../actionTypes';
import { roundMoney } from '../../utils/helpers';

const initialState = {
  list: [],
};

export default function goals(state = initialState, action) {
  switch (action.type) {
    // This is the part where we create a new savings goal
    case ADD_GOAL:
      return {
        ...state,
        list: [...state.list, action.payload.goal],
      };

    // This is the part where we add money to one savings goal
    case ADD_TO_GOAL: {
      const newList = state.list.map((goal) => {
        if (goal.id === action.payload.goalId) {
          return { ...goal, saved: roundMoney(goal.saved + action.payload.amount) };
        }
        return goal;
      });
      return { ...state, list: newList };
    }

    // This is the part where we change a goal's name or target
    case EDIT_GOAL: {
      const newList = state.list.map((goal) => {
        if (goal.id === action.payload.goalId) {
          return { ...goal, ...action.payload.changes };
        }
        return goal;
      });
      return { ...state, list: newList };
    }

    // This is the part where we delete a goal by keeping every other one
    case DELETE_GOAL: {
      const newList = state.list.filter((goal) => goal.id !== action.payload.goalId);
      return { ...state, list: newList };
    }

    // This is the part where goal targets and saved amounts change currency
    case CONVERT_CURRENCY: {
      const rate = action.payload.rate;
      const newList = state.list.map((goal) => {
        return {
          ...goal,
          target: roundMoney(goal.target * rate),
          saved: roundMoney(goal.saved * rate),
        };
      });
      return { ...state, list: newList };
    }

    default:
      return state;
  }
}
