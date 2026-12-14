import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

const DemoModeContext = createContext(null);

export function useDemoMode() {
  return useContext(DemoModeContext);
}

export default function DemoModeProvider({ children }) {
  const [demoMode, setDemoMode] = useState(true);
  const [showDemoWarnings, setShowDemoWarnings] = useState(true);

  const enableDemoMode = () => {
    setDemoMode(true);
    setShowDemoWarnings(true);
  };

  const disableDemoMode = () => {
    setDemoMode(false);
    setShowDemoWarnings(false);
  };

  const toggleDemoMode = () => {
    setDemoMode(prev => !prev);
    if (!prev) {
      setShowDemoWarnings(true);
    }
  };

  const isDemoMode = demoMode;
  const value = useMemo(() => ({
    isDemoMode,
    demoMode,
    showDemoWarnings,
    enableDemoMode,
    disableDemoMode,
    toggleDemoMode,
    setShowDemoWarnings,
  }), [isDemoMode, demoMode, showDemoWarnings]);

  return <DemoModeContext.Provider value={value}>{children}</DemoModeContext.Provider>;
}