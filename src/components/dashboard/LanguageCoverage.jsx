import { Globe2 } from 'lucide-react';
import { languageFlag, languageName } from '../../data/languages';
import { useLanguageStats } from '../../hooks/useLanguageStats';
import ProgressBar from '../common/ProgressBar';

export default function LanguageCoverage() {
  const rows = useLanguageStats()
    .filter((language) => language.code !== 'en' && language.activeProjects > 0)
    .slice(0, 6);

  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Language Coverage</h3>
          <p className="text-xs text-ink-faint">Most used target languages across active projects</p>
        </div>
        <Globe2 size={16} className="text-ink-faint" />
      </div>
      <ul className="space-y-3.5">
        {rows.length === 0 && (
          <li className="py-4 text-center text-xs text-ink-faint">No active language coverage yet.</li>
        )}
        {rows.map((lang) => {
          const pct = lang.translationTasks ? Math.round((lang.completedTasks / lang.translationTasks) * 100) : 0;
          return (
            <li key={lang.code}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm text-ink">
                  <span aria-hidden>{languageFlag(lang.code)}</span>
                  {languageName(lang.code)}
                  <span className="text-[10px] uppercase tracking-wide text-ink-faint">{lang.code}</span>
                </span>
                <span className="text-xs text-ink-faint">{lang.activeProjects} active</span>
              </div>
              <ProgressBar value={pct} size="sm" tone={pct >= 70 ? 'ok' : pct >= 40 ? 'accent' : 'warn'} showLabel />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
