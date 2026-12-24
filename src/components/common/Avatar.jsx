import { languageFlag, languageName } from '../../data/languages';

export function Avatar({ user, name, size = 'md', className = '' }) {
  const sizes = { xs: 'h-5 w-5 text-[9px]', sm: 'h-6 w-6 text-[10px]', md: 'h-8 w-8 text-xs', lg: 'h-12 w-12 text-base' };
  const label = name ?? user?.name ?? '?';
  const parts = label.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length
    ? `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase()
    : '?';

  return (
    <span
      title={label}
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full border border-line bg-elevated font-medium text-ink-muted ${className}`}
    >
      {initials}
    </span>
  );
}

export default function LanguageBadge({ code, showFlag = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded border border-line bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-ink-muted ${className}`}>
      {showFlag && <span aria-hidden>{languageFlag(code)}</span>}
      {languageName(code)}
    </span>
  );
}
