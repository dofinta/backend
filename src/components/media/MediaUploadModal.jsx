import { useState } from 'react';
import { Upload } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FilterDropdown from '../common/FilterDropdown';
import { validateRequired } from '../../utils/validation';
import { supportedLanguages } from '../../data/languages';
import { formatFileSize, formatDuration } from '../../utils/formatFileSize';
import { mediaService } from '../../services/dataStore';
import { useStore } from '../../hooks/useDashboardData';
import { useToast } from '../../hooks/useToast';

function ProjectSelect({ value, onChange }) {
  const { projects } = useStore();
  return (
    <FilterDropdown
      value={value}
      onChange={onChange}
      options={[{ value: '', label: 'No project' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
      label="Associated project"
    />
  );
}

const ASSET_TYPES = [
  { value: 'video', label: 'Video' },
  { value: 'audio', label: 'Audio' },
  { value: 'subtitle', label: 'Subtitle' },
  { value: 'document', label: 'Document' },
  { value: 'image', label: 'Image' },
];

const inputClass =
  'h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/50 focus:ring-1 focus:ring-accent/30';

const EMPTY_FORM = { name: '', projectId: '', type: 'video', sourceLanguage: 'en', description: '', tags: '' };

export default function MediaUploadModal({ trigger, onUploaded, controlledOpen = null, onCloseControlled }) {
  const { toast } = useToast();
  const [openState, setOpen] = useState(false);
  const open = controlledOpen ?? openState;
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(EMPTY_FORM);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const close = () => {
    if (controlledOpen !== null) onCloseControlled?.();
    else setOpen(false);
    setFile(null);
    setProgress(0);
    setErrors({});
    setForm(EMPTY_FORM);
  };

  const onFile = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setFile(picked);
    if (!form.name) set('name', picked.name.replace(/\.[^.]+$/, ''));
  };

  const startUpload = () => {
    const errs = validateRequired({ ...form, file }, ['name', 'file']);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setUploading(true);
    setProgress(0);
    // Mock upload: progress ticks locally, nothing leaves the browser.
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + 10;
      });
    }, 120);
    setTimeout(async () => {
      clearInterval(timer);
      setProgress(100);
      setUploading(false);
      try {
        const asset = await mediaService.create({
          name: file.name,
          type: form.type,
          sizeBytes: file.size,
          durationSeconds: null,
          sourceLanguage: form.sourceLanguage,
          projectId: form.projectId || null,
          tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
          description: form.description,
        });
        onUploaded?.(asset);
        close();
        setFile(null);
        setProgress(0);
        setForm({ name: '', projectId: '', type: 'video', sourceLanguage: 'en', description: '', tags: '' });
      } catch (error) {
        toast(error.message, 'error');
      }
    }, 1400);
  };

  return (
    <>
      {controlledOpen === null && (
        <span onClick={() => setOpen(true)} className="inline-flex">
          {trigger}
        </span>
      )}
      <Modal
        open={open}
        onClose={close}
        title="Upload Media"
        subtitle="Attach a source file to the library (demo - files stay in your browser)"
        wide
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" icon={Upload} onClick={startUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">File *</label>
            <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-line bg-surface px-4 py-6 text-center transition-colors hover:border-accent/40">
              <input type="file" className="sr-only" onChange={onFile} />
              {file ? (
                <span className="text-sm text-ink">
                  {file.name} <span className="text-ink-faint">({formatFileSize(file.size)})</span>
                </span>
              ) : (
                <span className="text-sm text-ink-faint">Click to choose a file</span>
              )}
            </label>
            {errors.file && <p className="mt-1 text-xs text-bad">{errors.file}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Asset Name *</label>
            <input className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. keynote_hero_master" />
            {errors.name && <p className="mt-1 text-xs text-bad">{errors.name}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Asset Category</label>
            <FilterDropdown value={form.type} onChange={(v) => set('type', v)} options={ASSET_TYPES} label="Asset category" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Source Language</label>
            <FilterDropdown value={form.sourceLanguage} onChange={(v) => set('sourceLanguage', v)} options={supportedLanguages.map((l) => ({ value: l.code, label: l.name }))} label="Source language" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Associated Project</label>
            <ProjectSelect value={form.projectId} onChange={(v) => set('projectId', v)} />
          </div>          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Description</label>
            <input className={inputClass} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What is this asset for?" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-muted">Tags (comma separated)</label>
            <input className={inputClass} value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="master, hero, broadcast" />
          </div>
          {uploading && (
            <div className="sm:col-span-2">
              <div className="mb-1 flex items-center justify-between text-xs text-ink-muted">
                <span>Uploading {file?.name}...</span>
                <span className="tabular-nums">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

