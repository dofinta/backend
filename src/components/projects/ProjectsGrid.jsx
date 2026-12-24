import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film } from 'lucide-react';
import CrudRowActions from '../common/CrudRowActions';
import StatusBadge from '../common/StatusBadge';
import ProgressBar from '../common/ProgressBar';
import { Avatar } from '../common/Avatar';
import { projectProgress } from '../../data/projects';
import { languageName } from '../../data/languages';
import { formatDate, deadlineLabel } from '../../utils/formatDate';

export function ProjectThumb({ project, className = 'h-9 w-12' }) {
  if (project.thumbnail) {
    return <img src={project.thumbnail} alt="" loading="lazy" className={`${className} shrink-0 rounded border border-line object-cover`} />;
  }
  return (
    <span className={`${className} flex shrink-0 items-center justify-center rounded border border-line bg-elevated`}>
      <Film size={14} className="text-ink-faint" />
    </span>
  );
}

export function ProjectCard({ project, manager, onEdit, onDelete }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="relative">
      <Link
        to={`/dashboard/projects/${project.id}`}
        className="group block overflow-hidden rounded-lg border border-line bg-card transition-colors hover:border-line/80 hover:bg-elevated/40"
      >
        <div className="relative h-28 w-full overflow-hidden bg-elevated">
          {project.thumbnail ? (
            <img src={project.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          ) : (
            <span className="flex h-full items-center justify-center">
              <Film size={22} className="text-ink-faint" />
            </span>
          )}
          <span className="absolute right-2 top-2">
            <StatusBadge status={project.status} size="sm" />
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-display text-sm font-semibold text-ink">{project.name}</h3>
            <StatusBadge status={project.priority} size="sm" />
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-ink-faint">{project.description}</p>
          <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
            <span>
              {languageName(project.sourceLanguage)} → {project.targetLanguages.length} languages
            </span>
            <span className="flex items-center gap-1.5">
              <Avatar user={manager} size="xs" />
              {manager?.name.split(' ')[0] ?? '-'}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={projectProgress(project)} size="sm" showLabel />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-ink-faint">
            <span>Due {formatDate(project.deadline)}</span>
            <span className={deadlineLabel(project.deadline).includes('overdue') ? 'text-bad' : ''}>{deadlineLabel(project.deadline)}</span>
          </div>
        </div>
      </Link>
      {(onEdit || onDelete) && (
        <div className="absolute left-2 top-2 rounded-md border border-line bg-card/95 p-0.5 shadow-sm backdrop-blur">
          <CrudRowActions permission="projects.write" name={`project "${project.name}"`} onEdit={onEdit} onDelete={onDelete} />
        </div>
      )}
    </motion.div>
  );
}

export function ProjectsTable({ projects, users, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line">
            {['Project', 'ID', 'Source', 'Targets', 'Manager', 'Team', 'Created', 'Deadline', 'Progress', 'Status', 'Actions'].map((h) => (
              <th key={h} className="whitespace-nowrap px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => {
            const manager = users.find((u) => u.id === p.managerId);
            return (
              <tr key={p.id} className="border-b border-line/60 transition-colors last:border-0 hover:bg-elevated/50">
                <td className="px-4 py-3">
                  <Link to={`/dashboard/projects/${p.id}`} className="flex items-center gap-3">
                    <ProjectThumb project={p} />
                    <span className="max-w-[180px]">
                      <span className="block truncate text-sm font-medium text-ink group-hover:text-accent">{p.name}</span>
                      <span className="block truncate text-xs text-ink-faint">{p.description}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-ink-faint">{p.id}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{languageName(p.sourceLanguage)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{p.targetLanguages.length}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{manager?.name ?? '-'}</td>
                <td className="px-4 py-3">
                  <div className="flex -space-x-1.5">
                    {p.teamMemberIds.slice(0, 3).map((id) => {
                      const member = users.find((u) => u.id === id);
                      return <Avatar key={id} user={member} size="xs" className="ring-2 ring-card" />;
                    })}
                    {p.teamMemberIds.length > 3 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-line bg-elevated text-[9px] text-ink-muted ring-2 ring-card">
                        +{p.teamMemberIds.length - 3}
                      </span>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{formatDate(p.createdAt)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{formatDate(p.deadline)}</td>
                <td className="px-4 py-3">
                  <ProgressBar value={projectProgress(p)} size="sm" showLabel className="w-24" />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3">
                  <CrudRowActions
                    permission="projects.write"
                    name={`project "${p.name}"`}
                    onEdit={onEdit ? () => onEdit(p) : undefined}
                    onDelete={onDelete ? () => onDelete(p) : undefined}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
