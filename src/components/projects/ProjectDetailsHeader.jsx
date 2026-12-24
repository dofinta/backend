import { Trash2, Pencil, CalendarDays, UserRound, Flag } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import { languageName } from '../../data/languages';
import { formatDate } from '../../utils/formatDate';

export default function ProjectDetailsHeader({ project, manager, onEdit, onDelete }) {
  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs text-ink-faint">{project.id}</p>
          <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            <StatusBadge status={project.priority} size="sm" />
            <span className="text-xs text-ink-faint">· {project.category}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onEdit ? (
            <Button icon={Pencil} onClick={onEdit}>
              Edit Project
            </Button>
          ) : null}
          {onDelete ? (
            <Button variant="ghost" className="px-2 text-bad hover:text-bad" aria-label="Delete project" title="Delete project" onClick={onDelete}>
              <Trash2 size={16} />
            </Button>
          ) : null}
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-4 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <CalendarDays size={14} className="text-ink-faint" />
          <dt className="text-ink-faint">Deadline:</dt>
          <dd className="text-ink-muted">{formatDate(project.deadline)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <UserRound size={14} className="text-ink-faint" />
          <dt className="text-ink-faint">Manager:</dt>
          <dd className="text-ink-muted">{manager?.name ?? '-'}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Flag size={14} className="text-ink-faint" />
          <dt className="text-ink-faint">Source:</dt>
          <dd className="text-ink-muted">{languageName(project.sourceLanguage)}</dd>
        </div>
      </dl>
    </div>
  );
}
