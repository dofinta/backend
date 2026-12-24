import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon: Icon, trend, trendTone = 'ok', sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: 'easeOut' }}
      className="rounded-lg border border-line bg-card p-4 transition-colors hover:border-line/80 hover:bg-elevated/60"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</span>
        {Icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-elevated">
            <Icon size={15} strokeWidth={1.8} className="text-accent" />
          </div>
        )}
      </div>
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">{value}</span>
        {trend && <span className={`text-xs font-medium ${trendTone === 'ok' ? 'text-ok' : trendTone === 'bad' ? 'text-bad' : 'text-ink-muted'}`}>{trend}</span>}
      </div>
      {sub && <p className="mt-1 text-xs text-ink-faint">{sub}</p>}
    </motion.div>
  );
}
