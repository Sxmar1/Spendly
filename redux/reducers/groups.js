import {
  ADD_GROUP,
  ADD_MEMBER,
  ADD_GROUP_EXPENSE,
  MARK_DEBT_REPAID,
} from '../actionTypes';

const initialState = {
  list: [],
};

export default function groups(state = initialState, action) {
  switch (action.type) {

    // this is where we add a new group
    case ADD_GROUP:
      return {
        ...state,
        list: [...state.list, action.payload.group],
      };

    // this is where we add a member to a group
    case ADD_MEMBER:
      return {
        ...state,
        list: state.list.map((group) =>
          group.id === action.payload.groupId
            ? {
                ...group,
                members: [...group.members, action.payload.member],
              }
            : group
        ),
      };

    // this is where we add a shared expense
    case ADD_GROUP_EXPENSE:
      return {
        ...state,
        list: state.list.map((group) =>
          group.id === action.payload.groupId
            ? {
                ...group,
                expenses: [...group.expenses, action.payload.expense],
              }
            : group
        ),
      };

    // this is where we mark a debt as repaid
    case MARK_DEBT_REPAID:
      return {
        ...state,
        list: state.list.map((group) =>
          group.id === action.payload.groupId
            ? {
                ...group,
                expenses: group.expenses.map((expense) =>
                  expense.id === action.payload.expenseId
                    ? {
                        ...expense,
                        debts: expense.debts.map((debt) =>
                          debt.id === action.payload.debtId
                            ? { ...debt, repaid: true }
                            : debt
                        ),
                      }
                    : expense
                ),
              }
            : group
        ),
      };

    default:
      return state;
  }
}