import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { OdevicoLogo } from '@/components/layout/DashboardSidebar';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-base">
      <header className="flex h-14 items-center border-b border-line bg-sidebar px-4 sm:px-6">
        <OdevicoLogo />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-line bg-card">
            <Compass size={24} className="text-accent" />
          </div>
          <p className="mt-6 font-display text-5xl font-semibold tracking-tight text-ink">404</p>
          <h1 className="mt-2 font-display text-xl font-semibold text-ink">Page not found</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            The page you are looking for may have moved or does not exist in this workspace.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex h-9 items-center gap-2 rounded-md border border-transparent bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            Back to dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
