import { AUTH_READY, LOGIN, LOGOUT } from '../actionTypes';

// This is the part where we set who is logged in when the app first opens
const initialState = {
  username: null,
  ready: false,
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    // This is the part where we say the app finished checking and nobody was logged in
    case AUTH_READY:
      return { ...state, ready: true };

    // This is the part where we save who just logged in
    case LOGIN:
      return { username: action.payload.username, ready: true };

    // This is the part where we forget who was logged in
    case LOGOUT:
      return { username: null, ready: true };

    default:
      return state;
  }
}
