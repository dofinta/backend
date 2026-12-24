export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 px-6 py-14">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-accent" />
      <span className="text-sm text-ink-muted">{label}</span>
    </div>
  );
}
