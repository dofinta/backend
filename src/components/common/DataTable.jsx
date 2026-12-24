import { Avatar } from './Avatar';
import { formatDate } from '../../utils/formatDate';

export default function DataTable({ columns, rows, keyField = 'id', rowAction, emptyState, paginate }) {
  if (!rows.length && emptyState) return emptyState;

  const body = rows.map((row) => (
    <tr
      key={row[keyField]}
      onClick={rowAction ? () => rowAction(row) : undefined}
      className={`border-b border-line/60 last:border-0 transition-colors hover:bg-elevated/50 ${rowAction ? 'cursor-pointer' : ''}`}
    >
      {columns.map((col) => (
        <td key={col.key} className={`px-4 py-3 align-middle text-sm ${col.className ?? ''}`}>
          {col.render ? col.render(row) : row[col.key] ?? '-'}
        </td>
      ))}
    </tr>
  ));

  return (
    <div className={paginate ? '' : 'overflow-x-auto'}>
      <div className={paginate ? 'overflow-x-auto' : 'min-w-[640px]'}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              {columns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-faint ${col.className ?? ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{body}</tbody>
        </table>
      </div>
    </div>
  );
}

export { Avatar, formatDate };
