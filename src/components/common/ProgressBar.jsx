export default function ProgressBar({ value, size = 'md', tone = 'accent', showLabel = false, className = '' }) {
  const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2' };
  const tones = {
    accent: 'bg-accent',
    ok: 'bg-ok',
    warn: 'bg-warn',
    info: 'bg-info',
  };
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`min-w-0 flex-1 overflow-hidden rounded-full bg-elevated ${heights[size]}`}>
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${tones[tone]}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showLabel && <span className="w-9 shrink-0 text-right text-xs tabular-nums text-ink-muted">{Math.round(value)}%</span>}
    </div>
  );
}
