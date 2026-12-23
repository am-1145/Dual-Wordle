import { createContext, useContext } from 'react';

export const AppSettingsContext = createContext({
  theme: 'dark',
  onToggleTheme: () => {},
  onOpenAI: () => {},
  hasGeminiKey: false,
});

export function useAppSettings() {
  return useContext(AppSettingsContext);
}
