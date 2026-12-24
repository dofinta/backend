import { useMemo, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useStore } from '../../hooks/useDashboardData';
import { deriveLocalizationActivity } from '../../utils/localizationActivity';

const RANGES = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
];

const SERIES = [
  { key: 'created', label: 'Projects Created', color: 'oklch(70% .08 230)' },
  { key: 'localized', label: 'Localizations Completed', color: 'oklch(81% .075 85)' },
  { key: 'delivered', label: 'Deliveries Completed', color: '#5FA97C' },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-line bg-elevated px-3 py-2 text-xs shadow-lg shadow-black/40">
      <p className="mb-1 font-medium text-ink">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-1.5 text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.color }} />
          {entry.name}: <span className="font-medium text-ink">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function LocalizationActivityChart() {
  const [range, setRange] = useState('7d');
  const { activity } = useStore();
  const rows = useMemo(() => deriveLocalizationActivity(activity, range), [activity, range]);

  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Localization Activity</h3>
          <p className="text-xs text-ink-faint">Production volume across the selected period</p>
        </div>
        <div className="flex rounded-md border border-line bg-surface p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${range === r.key ? 'bg-elevated text-ink' : 'text-ink-faint hover:text-ink-muted'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="#222424" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={{ stroke: '#2B2D2D' }} tickLine={false} />
            <YAxis tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#2B2D2D' }} />
            <Legend wrapperStyle={{ fontSize: 11, color: '#A6A6A2', paddingTop: 8 }} iconType="circle" iconSize={7} />
            {SERIES.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={1.8}
                fill={`url(#grad-${s.key})`}
                dot={false}
                activeDot={{ r: 3 }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
