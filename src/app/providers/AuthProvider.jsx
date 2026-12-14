import React, { createContext, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCurrentUser,
  login as authLogin,
  logout as authLogout,
  signup as authSignup,
  updateCurrentUser,
} from '../../services/authService';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser);
  const [loading] = useState(false);
  const navigate = useNavigate();

  const login = async (credentials) => {
    const nextUser = await authLogin(credentials);
    setUser(nextUser);
    return nextUser;
  };

  const signup = async (details) => {
    const nextUser = await authSignup(details);
    setUser(nextUser);
    return nextUser;
  };

  const updateProfile = (updates) => {
    const nextUser = updateCurrentUser(updates);
    setUser(nextUser);
    return nextUser;
  };

  const logout = (redirectTo = '/login') => {
    authLogout();
    setUser(null);
    navigate(redirectTo, { replace: true });
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
      updateProfile,
      isAuthenticated: Boolean(user),
      role: user?.role || null,
      isAdmin: user?.role === 'admin',
      isDriver: user?.role === 'driver',
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
