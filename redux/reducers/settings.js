import { UPDATE_SETTINGS } from '../actionTypes';

const initialState = {
  name: 'Kris',
  email: '',
  currency: 'CAD',
  currencySymbol: '$',
  notifications: true,
};

export default function settings(state = initialState, action) {
  switch (action.type) {

    // this is where we update the user's profile and settings
    case UPDATE_SETTINGS:
      return {
        ...state,
        ...action.payload.settings,
      };

    default:
      return state;
  }
}