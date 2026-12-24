import { useEffect, useRef, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FilterDropdown from '../common/FilterDropdown';
import { validateRequired } from '../../utils/validation';
import { supportedLanguages } from '../../data/languages';
import { userService } from '../../services/dataStore';

const CATEGORIES = ['Product Marketing', 'Brand Campaign', 'Documentary', 'E-Learning', 'Film', 'Other'];
const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const inputClass =
  'h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/50 focus:ring-1 focus:ring-accent/30';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Product Marketing',
  sourceLanguage: 'en',
  targetLanguages: [],
  managerId: '',
  teamMemberIds: [],
  deadline: '',
  priority: 'medium',
  thumbnail: '',
};

export default function CreateProjectModal({ trigger, onCreate, initialData = null, title = 'Create Project', submitLabel = 'Create Project', controlledOpen = null, onCloseControlled }) {
  const [openState, setOpen] = useState(false);
  const open = controlledOpen ?? openState;
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, ...(initialData ?? {}) }));
  const wasOpen = useRef(open);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setForm({ ...EMPTY_FORM, ...(initialData ?? {}) });
      setErrors({});
    }
    wasOpen.current = open;
  }, [open, initialData]);

  const users = userService.list();
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const toggleTarget = (code) => {
    setForm((f) => ({
      ...f,
      targetLanguages: f.targetLanguages.includes(code) ? f.targetLanguages.filter((c) => c !== code) : [...f.targetLanguages, code],
    }));
  };

  const toggleMember = (id) => {
    setForm((f) => ({
      ...f,
      teamMemberIds: f.teamMemberIds.includes(id) ? f.teamMemberIds.filter((i) => i !== id) : [...f.teamMemberIds, id],
    }));
  };

  const close = () => {
    if (controlledOpen !== null && onCloseControlled) onCloseControlled();
    else setOpen(false);
    setErrors({});
  };

  const submit = () => {
    const errs = validateRequired(form, ['name', 'sourceLanguage', 'targetLanguages', 'deadline']);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onCreate?.({
      ...form,
      thumbnail: form.thumbnail || null,
      teamMemberIds: form.managerId && !form.teamMemberIds.includes(form.managerId) ? [...form.teamMemberIds, form.managerId] : form.teamMemberIds,
    });
    close();
    setForm({ ...EMPTY_FORM, ...(initialData ?? {}) });
  };

  const triggerNode = trigger ?? (
    <button className="hidden" aria-hidden tabIndex={-1} />
  );

  return (
    <>
      {controlledOpen === null && (
        <span onClick={() => setOpen(true)} className="inline-flex">
          {triggerNode}
        </span>
      )}
      <Modal
        open={open}
        onClose={close}
        title={title}
        subtitle={initialData ? 'Update this localization project' : 'Set up a new localization project'}
        wide
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" onClick={submit}>
              {submitLabel}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Project Name *</label>
            <input className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Global Product Launch" />
            {errors.name && <p className="mt-1 text-xs text-bad">{errors.name}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Description</label>
            <textarea className={`${inputClass} h-20 py-2`} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Short summary of the project scope" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Category</label>
            <FilterDropdown value={form.category} onChange={(v) => set('category', v)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} label="Category" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Source Language *</label>
            <FilterDropdown value={form.sourceLanguage} onChange={(v) => set('sourceLanguage', v)} options={supportedLanguages.map((l) => ({ value: l.code, label: `${l.name} (${l.code.toUpperCase()})` }))} label="Source language" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Target Languages *</label>
            <div className="flex flex-wrap gap-1.5">
              {supportedLanguages
                .filter((l) => l.code !== form.sourceLanguage)
                .map((l) => {
                  const selected = form.targetLanguages.includes(l.code);
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => toggleTarget(l.code)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected ? 'border-accent/50 bg-accent-soft text-accent' : 'border-line bg-surface text-ink-muted hover:border-line/80 hover:text-ink'
                      }`}
                    >
                      {l.name}
                    </button>
                  );
                })}
            </div>
            {errors.targetLanguages && <p className="mt-1 text-xs text-bad">{errors.targetLanguages}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Deadline *</label>
            <input type="date" className={inputClass} value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
            {errors.deadline && <p className="mt-1 text-xs text-bad">{errors.deadline}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Priority</label>
            <FilterDropdown value={form.priority} onChange={(v) => set('priority', v)} options={PRIORITIES} label="Priority" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Thumbnail URL (optional)</label>
            <input className={inputClass} value={form.thumbnail} onChange={(e) => set('thumbnail', e.target.value)} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Team Members</label>
            <div className="flex flex-wrap gap-1.5">
              {users
                .filter((u) => u.id !== form.managerId)
                .map((u) => {
                  const selected = form.teamMemberIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => toggleMember(u.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected ? 'border-accent/50 bg-accent-soft text-accent' : 'border-line bg-surface text-ink-muted hover:border-line/80 hover:text-ink'
                      }`}
                    >
                      {u.name}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
