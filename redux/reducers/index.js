// this is the root reducer: it joins all the small reducers into one (Week 6)
import { combineReducers } from 'redux';
import transactions from './transactions';
import budget from './budget';

// ----- Kris: import your reducers here -----
// import groups from './groups';
// import goals from './goals';
// import settings from './settings';

export default combineReducers({
  transactions: transactions, // Samar -> state.transactions.list
  budget: budget, // Samar -> state.budget.monthlyLimit / state.budget.categoryLimits

  // ----- Kris: add your reducers here -----
  // groups: groups,
  // goals: goals,
  // settings: settings,
});
