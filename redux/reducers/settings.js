import { UPDATE_SETTINGS, CONVERT_CURRENCY } from '../actionTypes';
import { roundMoney } from '../../utils/helpers';

// This is the part where we set the starting settings for every user
const initialState = {
  name: '',
  email: '',
  currency: 'CAD',
  currencySymbol: '$',
  notifications: true,
  hourlyWage: 0,
  theme: 'system',
};

export default function settings(state = initialState, action) {
  switch (action.type) {
    // This is the part where we update the user's profile and settings
    case UPDATE_SETTINGS:
      return {
        ...state,
        ...action.payload.settings,
      };

    // This is the part where the currency changes and the hourly wage is converted too
    case CONVERT_CURRENCY: {
      let wage = state.hourlyWage;
      if (!wage) {
        wage = 0;
      }
      return {
        ...state,
        currency: action.payload.currency,
        currencySymbol: action.payload.currencySymbol,
        hourlyWage: roundMoney(wage * action.payload.rate),
      };
    }

    default:
      return state;
  }
}
