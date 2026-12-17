import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_KEY = 'spendly_users';
const SESSION_KEY = 'spendly_session';

// This is the part where we make a separate storage key for each user, like "spendly_data_samar"
function dataKey(username) {
  return 'spendly_data_' + username;
}

// This is the part where we make usernames lowercase so "Samar" and "samar" are the same account
export function cleanUsername(username) {
  return username.trim().toLowerCase();
}

// This is the part where we turn the password into a hash so it is never saved as plain text
function hashPassword(username, password) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    username + ':' + password
  );
}

// This is the part where we read every saved account from the phone
async function getUsers() {
  const text = await AsyncStorage.getItem(USERS_KEY);
  if (text) {
    return JSON.parse(text);
  }
  return {};
}

// This is the part where we create a new account and return an error message, or '' if it worked
export async function registerUser(username, password) {
  const name = cleanUsername(username);
  const users = await getUsers();
  if (users[name]) {
    return 'That username is already taken.';
  }
  const passwordHash = await hashPassword(name, password);
  users[name] = { passwordHash: passwordHash };
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  return '';
}

// This is the part where we check the username and password and return an error message, or '' if they match
export async function checkLogin(username, password) {
  const name = cleanUsername(username);
  const users = await getUsers();
  if (!users[name]) {
    return 'No account found with that username.';
  }
  const hash = await hashPassword(name, password);
  if (users[name].passwordHash !== hash) {
    return 'Incorrect password.';
  }
  return '';
}

// This is the part where we remember who is logged in so they stay logged in
export async function saveSession(username) {
  await AsyncStorage.setItem(SESSION_KEY, username);
}

// This is the part where we read who was logged in last time
export async function getSession() {
  return AsyncStorage.getItem(SESSION_KEY);
}

// This is the part where we forget who was logged in
export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

// This is the part where we load the user's saved data, or null for a brand new user
export async function loadUserData(username) {
  const text = await AsyncStorage.getItem(dataKey(username));
  if (text) {
    return JSON.parse(text);
  }
  return null;
}

// This is the part where we save the user's data to the phone
export async function saveUserData(username, data) {
  try {
    await AsyncStorage.setItem(dataKey(username), JSON.stringify(data));
  } catch (error) {
    console.log('Could not save data', error);
  }
}
