export function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  const pages = [];
  for (let i = 1; i <= pageCount; i += 1) pages.push(i);

  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3">
      <span className="text-xs text-ink-faint">
        Page {page} of {pageCount}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="rounded px-2.5 py-1 text-xs text-ink-muted transition-colors hover:bg-elevated hover:text-ink disabled:pointer-events-none disabled:opacity-40"
        >
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`min-w-[28px] rounded px-2 py-1 text-xs transition-colors ${
              p === page ? 'bg-accent-soft font-medium text-accent' : 'text-ink-muted hover:bg-elevated hover:text-ink'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onChange(Math.min(pageCount, page + 1))}
          disabled={page === pageCount}
          className="rounded px-2.5 py-1 text-xs text-ink-muted transition-colors hover:bg-elevated hover:text-ink disabled:pointer-events-none disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function usePagination(items, perPage, page) {
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * perPage;
  return { pageItems: items.slice(start, start + perPage), pageCount, safePage };
}
