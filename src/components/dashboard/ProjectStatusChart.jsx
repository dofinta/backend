import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useStore } from '../../hooks/useDashboardData';
import { statusMeta } from '../../utils/statusHelpers';

const STATUS_ORDER = ['planning', 'in_progress', 'review', 'completed', 'on_hold'];
const FALLBACK_COLORS = ['oklch(70% .08 230)', 'oklch(81% .075 85)', '#D9A557', '#5FA97C', '#6E6F6B'];

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-md border border-line bg-elevated px-3 py-2 text-xs shadow-lg shadow-black/40">
      <p className="font-medium text-ink">{entry.name}</p>
      <p className="text-ink-muted">{entry.value} projects</p>
    </div>
  );
}

export default function ProjectStatusChart() {
  const { projects } = useStore();

  const rows = STATUS_ORDER.map((status, i) => {
    const count = projects.filter((p) => p.status === status).length;
    const meta = statusMeta(status);
    return { name: meta.label, value: count, color: FALLBACK_COLORS[i] };
  }).filter((r) => r.value > 0);

  const total = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="mb-2">
        <h3 className="font-display text-sm font-semibold text-ink">Project Status Distribution</h3>
        <p className="text-xs text-ink-faint">All projects by current workflow stage</p>
      </div>
      {total === 0 ? (
        <p className="py-16 text-center text-sm text-ink-faint">No projects yet.</p>
      ) : (
        <>
          <div className="relative h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={rows} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="92%" paddingAngle={2} strokeWidth={0}>
                  {rows.map((row) => (
                    <Cell key={row.name} fill={row.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-semibold text-ink">{total}</span>
              <span className="text-[11px] text-ink-faint">projects</span>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {rows.map((row) => (
              <li key={row.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-ink-muted">
                  <span className="h-2 w-2 rounded-full" style={{ background: row.color }} />
                  {row.name}
                </span>
                <span className="font-medium tabular-nums text-ink">{row.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
