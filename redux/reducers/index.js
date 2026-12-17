import { combineReducers } from 'redux';
import transactions from './transactions';
import budget from './budget';
import auth from './auth';
import groups from './groups';
import goals from './goals';
import settings from './settings';
import { LOGIN, LOGOUT } from '../actionTypes';

// This is the part where we join all the small reducers into one
const appReducer = combineReducers({
  auth: auth,
  transactions: transactions,
  budget: budget,
  groups: groups,
  goals: goals,
  settings: settings,
});

// This is the part where we swap in the right user's data on login and clear everything on logout
export default function rootReducer(state, action) {
  if (action.type === LOGIN) {
    const saved = action.payload.data;
    const defaultSettings = settings(undefined, action);

    if (saved) {
      state = {
        transactions: saved.transactions,
        budget: saved.budget,
        groups: saved.groups,
        goals: saved.goals,
        settings: { ...defaultSettings, ...saved.settings },
      };
    } else {
      state = {
        settings: { ...defaultSettings, name: action.payload.username },
      };
    }
  }

  if (action.type === LOGOUT) {
    state = undefined;
  }

  return appReducer(state, action);
}
