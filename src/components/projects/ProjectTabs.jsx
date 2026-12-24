import { useMemo, useState } from 'react';
import { Film, Languages as LanguagesIcon, Captions, Mic, BadgeCheck, Send, Info, ArrowLeft } from 'lucide-react';
import { useStore } from '../../hooks/useDashboardData';
import { projectProgress } from '../../data/projects';
import { languageFlag, languageName } from '../../data/languages';
import ProgressBar from '../common/ProgressBar';
import StatusBadge from '../common/StatusBadge';
import { Avatar } from '../common/Avatar';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import { formatDuration } from '../../utils/formatFileSize';
import EmptyState from '../common/EmptyState';

const TABS = ['Overview', 'Media', 'Languages', 'Subtitles', 'Dubbing', 'Reviews', 'Deliveries', 'Activity'];

export default function ProjectTabs({ project }) {
  const store = useStore();
  const [tab, setTab] = useState('Overview');

  const media = store.media.filter((m) => m.projectId === project.id);
  const translations = store.translations.filter((t) => t.projectId === project.id);
  const subs = store.subtitles.filter((s) => s.projectId === project.id);
  const dubs = store.dubbing.filter((d) => d.projectId === project.id);
  const revs = store.reviews.filter((r) => r.projectId === project.id);
  const dels = store.deliveries.filter((d) => d.projectId === project.id);
  const acts = store.activity.filter((a) => a.projectId === project.id);
  const team = useMemo(() => project.teamMemberIds.map((id) => store.users.find((u) => u.id === id)).filter(Boolean), [project.teamMemberIds, store.users]);

  const handleTabChange = (name) => {
    setTab(name);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const tabBtn = (name) => (
    <button
      key={name}
      onClick={() => handleTabChange(name)}
      className={`relative whitespace-nowrap px-3 py-2 text-sm transition-colors ${tab === name ? 'font-medium text-accent' : 'text-ink-muted hover:text-ink'}`}
    >
      {name}
      {tab === name && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent" />}
    </button>
  );

  const section = (title, icon, content) => (
    <div className="rounded-lg border border-line bg-card">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        {icon}
        <h3 className="font-display text-sm font-semibold text-ink">{title}</h3>
      </div>
      <div className="p-5">{content}</div>
    </div>
  );

  return (
    <div>
      <div className="mb-5 overflow-x-auto border-b border-line scrollbar-none">
        <div className="flex min-w-max gap-1">{TABS.map(tabBtn)}</div>
      </div>

      {tab === 'Overview' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {section('Project Overview', <Info size={14} className="text-ink-faint" />, (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-ink-muted">{project.description}</p>
                <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-ink-faint">Source language</dt>
                    <dd className="mt-0.5 text-ink">{languageName(project.sourceLanguage)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-faint">Target languages</dt>
                    <dd className="mt-0.5 text-ink">{project.targetLanguages.length}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-faint">Priority</dt>
                    <dd className="mt-0.5"><StatusBadge status={project.priority} size="sm" /></dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-faint">Created</dt>
                    <dd className="mt-0.5 text-ink">{formatDate(project.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-faint">Deadline</dt>
                    <dd className="mt-0.5 text-ink">{formatDate(project.deadline)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-faint">Manager</dt>
                    <dd className="mt-0.5 text-ink">{store.users.find((u) => u.id === project.managerId)?.name ?? '-'}</dd>
                  </div>
                </dl>
                <div>
                  <p className="mb-1.5 text-xs text-ink-faint">Overall completion</p>
                  <ProgressBar value={projectProgress(project)} showLabel />
                </div>
              </div>
            ))}
            <div className="rounded-lg border border-line bg-card">
              <div className="flex items-center gap-2 border-b border-line px-5 py-3">
                <LanguagesIcon size={14} className="text-ink-faint" />
                <h3 className="font-display text-sm font-semibold text-ink">Target Languages</h3>
              </div>
              <div className="flex flex-wrap gap-2 p-5">
                {project.targetLanguages.map((code) => {
                  const langTasks = translations.filter((t) => t.languageCode === code);
                  const approved = langTasks.filter((t) => t.status === 'approved').length;
                  const pct = langTasks.length ? (approved / langTasks.length) * 100 : 0;
                  return (
                    <div key={code} className="w-full rounded-md border border-line bg-surface p-3 sm:w-52">
                      <p className="flex items-center gap-2 text-sm text-ink">
                        <span aria-hidden>{languageFlag(code)}</span> {languageName(code)}
                        <span className="ml-auto text-xs text-ink-faint">{Math.round(pct)}%</span>
                      </p>
                      <ProgressBar value={pct} size="sm" tone={pct >= 70 ? 'ok' : 'accent'} className="mt-2" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-card p-5">
            <h3 className="font-display text-sm font-semibold text-ink">Team Members</h3>
            <ul className="mt-3 space-y-3">
              {team.map((member) => (
                <li key={member.id} className="flex items-center gap-3">
                  <Avatar user={member} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{member.name}</p>
                    <p className="truncate text-xs text-ink-faint">{member.role.replace('_', ' ')}</p>
                  </div>
                </li>
              ))}
              {team.length === 0 && <p className="text-sm text-ink-faint">No team members assigned yet.</p>}
            </ul>
          </div>
        </div>
      )}

      {tab === 'Media' &&
        section('Project Media', <Film size={14} className="text-ink-faint" />, media.length ? (
          <ul className="divide-y divide-line/60">
            {media.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <Film size={15} className="text-ink-faint" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{m.name}</span>
                  <span className="block text-xs text-ink-faint">
                    {m.type} · {formatDuration(m.durationSeconds)} · uploaded {formatDate(m.uploadedAt)}
                  </span>
                </span>
                <StatusBadge status={m.status} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Film} title="No media yet" message="Assets uploaded to this project will appear here." />
        ))}

      {tab === 'Languages' &&
        section('Translation Records', <LanguagesIcon size={14} className="text-ink-faint" />, translations.length ? (
          <ul className="divide-y divide-line/60">
            {translations.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{languageName(t.languageCode)} - v{t.version}</span>
                  <span className="block truncate text-xs text-ink-faint">{t.sourceText}</span>
                </span>
                <span className="text-xs text-ink-faint">{formatDate(t.updatedAt)}</span>
                <StatusBadge status={t.status} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={LanguagesIcon} title="No translations yet" message="Translation records for this project will appear here." />
        ))}

      {tab === 'Subtitles' &&
        section('Subtitle Versions', <Captions size={14} className="text-ink-faint" />, subs.length ? (
          <ul className="divide-y divide-line/60">
            {subs.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">
                    {s.name} · {s.format.toUpperCase()} v{s.version}
                  </span>
                  <span className="block text-xs text-ink-faint">{languageName(s.languageCode)} · updated {formatDate(s.updatedAt)}</span>
                </span>
                <StatusBadge status={s.reviewStatus} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Captions} title="No subtitles yet" message="Subtitle versions for this project will appear here." />
        ))}

      {tab === 'Dubbing' &&
        section('Dubbing Records', <Mic size={14} className="text-ink-faint" />, dubs.length ? (
          <ul className="divide-y divide-line/60">
            {dubs.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">
                    {languageName(d.languageCode)} - {d.audioVersion}
                  </span>
                  <span className="block text-xs text-ink-faint">
                    {d.voiceArtist} · {formatDuration(d.durationSeconds)}
                  </span>
                </span>
                <StatusBadge status={d.productionStatus} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Mic} title="No dubbing records yet" message="Audio production records will appear here." />
        ))}

      {tab === 'Reviews' &&
        section('Review History', <BadgeCheck size={14} className="text-ink-faint" />, revs.length ? (
          <ul className="divide-y divide-line/60">
            {revs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{r.title}</span>
                  <span className="block text-xs text-ink-faint">{formatDate(r.submittedAt)}</span>
                </span>
                <StatusBadge status={r.status} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={BadgeCheck} title="No reviews yet" message="Quality reviews for this project will appear here." />
        ))}

      {tab === 'Deliveries' &&
        section('Deliveries', <Send size={14} className="text-ink-faint" />, dels.length ? (
          <ul className="divide-y divide-line/60">
            {dels.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{d.name}</span>
                  <span className="block text-xs text-ink-faint">
                    {languageName(d.languageCode)} · {d.destination}
                  </span>
                </span>
                <StatusBadge status={d.deliveryStatus} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Send} title="No deliveries yet" message="Delivery records for this project will appear here." />
        ))}

      {tab === 'Activity' &&
        section('Project Activity', <ArrowLeft size={14} className="text-ink-faint" />, acts.length ? (
          <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-line">
            {acts.map((entry) => {
              const user = store.users.find((u) => u.id === entry.userId);
              return (
                <li key={entry.id} className="relative flex gap-3">
                  <Avatar user={user} size="sm" className="z-10 ring-2 ring-card" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-muted">
                      <span className="font-medium text-ink">{user?.name ?? 'System'}</span> {entry.action.toLowerCase()}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-faint">{entry.details}</p>
                    <p className="mt-0.5 text-[11px] text-ink-faint">{formatDateTime(entry.createdAt)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <EmptyState icon={Info} title="No activity yet" message="Project events will appear here." />
        ))}
    </div>
  );
}
