// this file creates the single Redux store for the whole app (Week 6)
// note: VS Code may show createStore with a line through it.
// that is only a hint to try Redux Toolkit - createStore still works fine
// and it is the way we learned it in class.
import { createStore } from 'redux';
import rootReducer from '../reducers';

const store = createStore(rootReducer);

export default store;
