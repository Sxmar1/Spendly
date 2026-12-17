import { createStore } from 'redux';
import rootReducer from '../reducers';
import { saveUserData } from '../../utils/storage';

// This is the part where we create the one Redux store for the whole app
const store = createStore(rootReducer);

let lastSaved = null;

// This is the part where we check if the user's data is different from what we saved last time
function userDataChanged(username, data) {
  if (lastSaved === null) {
    return true;
  }
  if (lastSaved.username !== username) {
    return true;
  }
  if (lastSaved.data.transactions !== data.transactions) {
    return true;
  }
  if (lastSaved.data.budget !== data.budget) {
    return true;
  }
  if (lastSaved.data.groups !== data.groups) {
    return true;
  }
  if (lastSaved.data.goals !== data.goals) {
    return true;
  }
  if (lastSaved.data.settings !== data.settings) {
    return true;
  }
  return false;
}

// This is the part where we save the logged-in user's data to the phone whenever it changes
store.subscribe(() => {
  const state = store.getState();
  const username = state.auth.username;

  if (!username) {
    lastSaved = null;
    return;
  }

  const data = {
    transactions: state.transactions,
    budget: state.budget,
    groups: state.groups,
    goals: state.goals,
    settings: state.settings,
  };

  if (!userDataChanged(username, data)) {
    return;
  }

  lastSaved = { username: username, data: data };
  saveUserData(username, data);
});

export default store;
