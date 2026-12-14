import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppProviders from './providers/AppProviders';
import Router from './router';

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <Router />
        <Toaster
          position="top-right"
          containerClassName="toast-root"
          toastOptions={{
            duration: 3800,
            style: {
              background: 'var(--toast-bg)',
              color: 'var(--toast-text)',
              border: '1px solid var(--border)',
              fontSize: '12.5px',
              borderRadius: '10px',
              boxShadow: 'var(--shadow-raised)',
            },
            success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--toast-bg)' } },
            error: { iconTheme: { primary: 'var(--danger)', secondary: 'var(--toast-bg)' } },
          }}
        />
      </AppProviders>
    </BrowserRouter>
  );
}
