import React from 'react';
import AuthProvider from './AuthProvider';
import DemoDataProvider from './DemoDataProvider';
import PreferencesProvider from './PreferencesProvider';

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <PreferencesProvider>
        <DemoDataProvider>{children}</DemoDataProvider>
      </PreferencesProvider>
    </AuthProvider>
  );
}
