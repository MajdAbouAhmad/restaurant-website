import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface HeaderThemeValue {
  overHero: boolean;
  setOverHero: (value: boolean) => void;
}

const HeaderThemeContext = createContext<HeaderThemeValue>({
  overHero: false,
  setOverHero: () => undefined,
});

export function HeaderThemeProvider({ children }: { children: ReactNode }) {
  const [overHero, setOverHero] = useState(false);
  const value = useMemo(() => ({ overHero, setOverHero }), [overHero]);
  return <HeaderThemeContext.Provider value={value}>{children}</HeaderThemeContext.Provider>;
}

export function useHeaderTheme(): HeaderThemeValue {
  return useContext(HeaderThemeContext);
}
