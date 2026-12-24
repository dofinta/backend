import { useNavigate } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { reviewService } from '../../services/dataStore';
import { reviewContentTypeLabels } from '../../data/reviews';
import { languageName } from '../../data/languages';
import { useStore } from '../../hooks/useDashboardData';
import StatusBadge from '../common/StatusBadge';
import { Avatar } from '../common/Avatar';
import { formatDate } from '../../utils/formatDate';

export default function PendingReviews() {
  const { reviews, users, projects } = useStore();
  const navigate = useNavigate();
  const pending = reviews
    .filter((r) => r.status === 'pending' || r.status === 'in_review')
    .slice(0, 6);

  return (
    <div className="rounded-lg border border-line bg-card">
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Pending Reviews</h3>
          <p className="text-xs text-ink-faint">Items waiting for a quality decision</p>
        </div>
        <button onClick={() => navigate('/dashboard/reviews')} className="text-xs text-accent hover:underline">
          View all
        </button>
      </div>
      {pending.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
          <ClipboardCheck size={20} className="text-ink-faint" />
          <p className="text-sm text-ink-muted">No pending reviews - the queue is clear.</p>
        </div>
      ) : (
        <ul>
          {pending.map((r) => {
            const reviewer = users.find((u) => u.id === r.reviewerId);
            const project = projects.find((p) => p.id === r.projectId);
            return (
              <li key={r.id} className="border-t border-line/60">
                <button
                  onClick={() => navigate('/dashboard/reviews')}
                  className="flex w-full flex-wrap items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-elevated/50"
                >
                  <Avatar user={reviewer} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{r.title}</span>
                    <span className="block truncate text-xs text-ink-faint">
                      {project?.name ?? '-'} · {languageName(r.languageCode)} · {reviewContentTypeLabels[r.contentType]}
                    </span>
                  </span>
                  <span className="hidden text-xs text-ink-faint sm:block">{formatDate(r.submittedAt)}</span>
                  <StatusBadge status={r.priority} size="sm" />
                  <StatusBadge status={r.status} size="sm" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { reviewService };
