import { useMemo } from 'react';
import { useStore } from './useDashboardData';
import { deriveLanguageStats } from '../utils/languageStats';

export function useLanguageStats() {
  const { translations, projects } = useStore();
  return useMemo(() => deriveLanguageStats(translations, projects), [translations, projects]);
}
