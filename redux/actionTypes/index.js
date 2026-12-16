// this file holds the unique names (action types) for every action in the app
// we keep them as constants so a typo can't break an action (Week 6)

// ----- Samar: transactions -----
export const ADD_TRANSACTION = 'ADD_TRANSACTION';
export const EDIT_TRANSACTION = 'EDIT_TRANSACTION';
export const DELETE_TRANSACTION = 'DELETE_TRANSACTION';

// ----- Samar: budget -----
export const SET_MONTHLY_LIMIT = 'SET_MONTHLY_LIMIT';
export const SET_CATEGORY_LIMIT = 'SET_CATEGORY_LIMIT';

//  Kris: groups 
export const ADD_GROUP = 'ADD_GROUP';
export const ADD_MEMBER = 'ADD_MEMBER';
export const ADD_GROUP_EXPENSE = 'ADD_GROUP_EXPENSE';
export const MARK_DEBT_REPAID = 'MARK_DEBT_REPAID';

//  Kris: savings goals 
export const ADD_GOAL = 'ADD_GOAL';
export const ADD_TO_GOAL = 'ADD_TO_GOAL';

//  Kris: profile and settings 
export const UPDATE_SETTINGS = 'UPDATE_SETTINGS';