import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS_EXTENDED } from '@/services/permissions';

export default function UnauthorizedPage() {
  const { role } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-base px-4">
      <div className="max-w-md rounded-xl border border-line bg-card p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-warn/30 bg-warn-soft">
          <ShieldAlert size={24} className="text-warn" />
        </div>
        <p className="mt-6 font-display text-3xl font-semibold text-ink">403</p>
        <h1 className="mt-2 font-display text-xl font-semibold text-ink">Access restricted</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Your role ({ROLE_LABELS_EXTENDED[role]}) does not have permission to view this page. Ask an administrator if you need access.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex h-9 items-center gap-2 rounded-md border border-transparent bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
