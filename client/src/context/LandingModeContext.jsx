import React, { createContext, useContext, useState, useEffect } from 'react';

const LandingModeContext = createContext(null);

export function LandingModeProvider({ children }) {
  const [mode, setModeState] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const queryMode = urlParams.get('mode');
      if (queryMode === 'spendiq' || queryMode === 'skillbridge') {
        return queryMode;
      }
      return localStorage.getItem('landing_showcase_mode') || 'skillbridge';
    } catch {
      return 'skillbridge';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('landing_showcase_mode', mode);
    } catch {}
  }, [mode]);

  const setMode = (newMode) => {
    if (newMode === 'spendiq' || newMode === 'skillbridge') {
      setModeState(newMode);
    }
  };

  const toggleMode = () => {
    setModeState((prev) => (prev === 'skillbridge' ? 'spendiq' : 'skillbridge'));
  };

  return (
    <LandingModeContext.Provider value={{ mode, isSpendIQ: mode === 'spendiq', setMode, toggleMode }}>
      {children}
    </LandingModeContext.Provider>
  );
}

export function useLandingMode() {
  const context = useContext(LandingModeContext);
  if (!context) {
    return {
      mode: 'skillbridge',
      isSpendIQ: false,
      setMode: () => {},
      toggleMode: () => {},
    };
  }
  return context;
}
