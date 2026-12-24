import { ChevronDown } from 'lucide-react';

export default function FilterDropdown({ label, value, onChange, options, className = '' }) {
  const current = options.find((o) => o.value === value);
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer appearance-none rounded-md border border-line bg-card pl-3 pr-8 text-sm text-ink outline-none transition-colors hover:border-line/80 focus:border-accent/50 focus:ring-1 focus:ring-accent/30"
        aria-label={label}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-card text-ink">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
      {!current && <span className="sr-only">{label}</span>}
    </div>
  );
}
