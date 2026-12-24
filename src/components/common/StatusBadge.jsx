import { statusMeta } from '../../utils/statusHelpers';

export default function StatusBadge({ status, label, size = 'md' }) {
  const meta = statusMeta(status, label);
  const pad = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded border font-medium ${pad} ${meta.toneClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}
