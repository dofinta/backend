import { Clapperboard, Languages as LanguagesIcon, Captions, Mic, BadgeCheck, CheckCircle2, Send, FolderOpen } from 'lucide-react';
import ProgressBar from '../common/ProgressBar';

const STEPS = [
  { key: 'media', label: 'Media Registration', icon: FolderOpen },
  { key: 'translation', label: 'Translation', icon: LanguagesIcon },
  { key: 'subtitles', label: 'Subtitle Preparation', icon: Captions },
  { key: 'dubbing', label: 'Dubbing', icon: Mic },
  { key: 'review', label: 'Review', icon: BadgeCheck },
  { key: 'approval', label: 'Approval', icon: CheckCircle2 },
  { key: 'delivery', label: 'Delivery', icon: Send },
];

const STAGE_STEP_INDEX = {
  planning: 0,
  ready: 0,
  in_progress: 1,
  translation: 1,
  dubbing: 3,
  review: 4,
  approved: 5,
  completed: 6,
  on_hold: 2,
};

export default function ProjectWorkflow({ project }) {
  const currentIdx = STAGE_STEP_INDEX[project.status] ?? 0;

  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink">Project Workflow</h3>
        <ProgressBar value={Math.round(((currentIdx + 1) / STEPS.length) * 100)} size="sm" showLabel className="w-28" />
      </div>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {STEPS.map((step, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <li
              key={step.key}
              className={`rounded-md border px-2.5 py-3 text-center transition-colors ${
                active ? 'border-accent/40 bg-accent-soft' : done ? 'border-ok/30 bg-ok-soft' : 'border-line bg-surface'
              }`}
            >
              <step.icon
                size={16}
                strokeWidth={1.8}
                className={`mx-auto ${active ? 'text-accent' : done ? 'text-ok' : 'text-ink-faint'}`}
              />
              <p className={`mt-1.5 text-[11px] font-medium leading-tight ${active ? 'text-accent' : done ? 'text-ok' : 'text-ink-muted'}`}>
                {step.label}
              </p>
              <p className="mt-0.5 text-[10px] text-ink-faint">{done ? 'Done' : active ? 'In progress' : 'Pending'}</p>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-faint">
        <Clapperboard size={12} /> Current stage: {STEPS[currentIdx]?.label ?? 'Planning'}
      </p>
    </div>
  );
}
