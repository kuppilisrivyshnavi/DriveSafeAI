import { demoCredentials } from '../data/demoConfig';
import { mockUsers } from '../data/mockUsers';

const USER_KEY = 'drivesafe-user';
const TOKEN_KEY = 'drivesafe-token';
const ACCOUNTS_KEY = 'drivesafe-prototype-accounts';

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  } catch (error) {
    return [];
  }
}

function writeAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getCurrentUser() {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    return null;
  }
}

export async function login({ email, password, rememberMe = false }) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized || !password) {
    throw new Error('Enter both your email address and password.');
  }

  const demoUser = mockUsers.find(
    (user) => user.email.toLowerCase() === normalized && user.password === password
  );
  const account = readAccounts().find(
    (user) => user.email.toLowerCase() === normalized && user.password === password
  );
  const match = demoUser || account;

  if (!match) {
    throw new Error('Email or password is incorrect. Use a demo account below or sign up.');
  }
  if (match.isActive === false) {
    throw new Error('This prototype account is inactive. Contact the demo administrator.');
  }

  const user = {
    id: match.id,
    email: match.email,
    role: match.role,
    name: match.name,
  };

  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (rememberMe) {
    const token = btoa(JSON.stringify({ email: user.email, exp: Date.now() + 604800000 }));
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
  return user;
}

export async function signup({ name, email, password }) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) throw new Error('Enter a valid email address.');

  const alreadyExists =
    mockUsers.some((user) => user.email.toLowerCase() === normalized) ||
    readAccounts().some((user) => user.email.toLowerCase() === normalized);

  if (alreadyExists) {
    throw new Error('An account already exists for this email. Try signing in instead.');
  }

  const account = {
    id: `local-${Date.now()}`,
    email: normalized,
    password,
    name: String(name || '').trim() || 'New Driver',
    role: 'driver',
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    observationsSubmitted: 0,
    isActive: true,
    prototype: true,
  };

  writeAccounts([...readAccounts(), account]);
  const user = {
    id: account.id,
    email: account.email,
    role: account.role,
    name: account.name,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function updateCurrentUser(updates) {
  const current = getCurrentUser();
  if (!current) throw new Error('No signed-in user.');

  const next = {
    ...current,
    name: String(updates.name || current.name).trim() || current.name,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(next));

  const accounts = readAccounts();
  const index = accounts.findIndex((account) => account.email === current.email);
  if (index >= 0) {
    accounts[index] = { ...accounts[index], ...next };
    writeAccounts(accounts);
  }
  return next;
}

export function logout() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  return { success: true };
}

export async function forgotPassword({ email }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (String(email || '').includes('@')) {
        resolve({
          message:
            'If this prototype had an email service, a reset link would be sent. Nothing was emailed.',
          demo: true,
        });
      } else {
        reject(new Error('Enter a valid email address.'));
      }
    }, 700);
  });
}

export const demoAccountSummary = {
  driver: demoCredentials.driver.email,
  admin: demoCredentials.admin.email,
};
