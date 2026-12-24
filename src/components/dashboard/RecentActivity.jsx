import { Link } from 'react-router-dom';
import { useStore } from '../../hooks/useDashboardData';
import { Avatar } from '../common/Avatar';
import { timeAgo } from '../../utils/formatDate';

export default function RecentActivity({ limit = 7 }) {
  const { activity, users, projects } = useStore();
  const rows = activity.slice(0, limit);

  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Recent Activity</h3>
          <p className="text-xs text-ink-faint">Latest actions across the workspace</p>
        </div>
        <Link to="/dashboard/activity" className="text-xs text-accent hover:underline">
          View all
        </Link>
      </div>
      <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-line">
        {rows.map((entry) => {
          const user = users.find((u) => u.id === entry.userId);
          const project = entry.projectId ? projects.find((p) => p.id === entry.projectId) : null;
          return (
            <li key={entry.id} className="relative flex gap-3">
              <Avatar user={user} size="sm" className="z-10 ring-2 ring-card" />
              <div className="min-w-0 flex-1 pb-1">
                <p className="text-sm leading-snug text-ink-muted">
                  <span className="font-medium text-ink">{user?.name ?? 'System'}</span> {entry.action.toLowerCase()}
                  {project && (
                    <>
                      {' · '}
                      <Link to={`/dashboard/projects/${project.id}`} className="text-ink-muted underline decoration-line underline-offset-2 transition-colors hover:text-accent hover:decoration-accent/50">
                        {project.name}
                      </Link>
                    </>
                  )}
                </p>
                <p className="mt-0.5 truncate text-xs text-ink-faint">{entry.details}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">{timeAgo(entry.createdAt)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
