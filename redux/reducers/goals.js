import {
  ADD_GOAL,
  ADD_TO_GOAL,
} from '../actionTypes';

const initialState = {
  list: [],
};

export default function goals(state = initialState, action) {
  switch (action.type) {

    // this is where we create a new savings goal
    case ADD_GOAL:
      return {
        ...state,
        list: [...state.list, action.payload.goal],
      };

    // this is where we add money to a savings goal
    case ADD_TO_GOAL:
      return {
        ...state,
        list: state.list.map((goal) =>
          goal.id === action.payload.goalId
            ? {
                ...goal,
                saved: goal.saved + action.payload.amount,
              }
            : goal
        ),
      };

    default:
      return state;
  }
}