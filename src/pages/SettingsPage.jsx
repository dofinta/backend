import { useState } from 'react';
import { Building2, Bell, ShieldCheck, Palette, Save, CheckCircle2, RotateCcw, StickyNote, Trash2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Avatar } from '@/components/common/Avatar';
import Can from '@/components/auth/Can';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { seedFirestore } from '@/services/dataStore';
import { ROLE_LABELS_EXTENDED } from '@/services/permissions';

const inputClass = 'h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/50 focus:ring-1 focus:ring-accent/30';
const SETTINGS_KEY = 'dofinta.workspace.settings';
const DEFAULT_SETTINGS = {
  workspaceName: 'Dofinta Talent Workspace',
  organization: '',
  notifications: { assessments: true, gaps: true, profiles: true },
  preferences: { compact: false, density: true },
  notes: [],
};
function loadSettings() { try { const raw = localStorage.getItem(SETTINGS_KEY); return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS; } catch { return DEFAULT_SETTINGS; } }
function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div><p className="text-sm font-medium text-ink">{label}</p><p className="mt-0.5 text-xs text-ink-faint">{description}</p></div>
      <button type="button" onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${checked ? 'border-accent bg-accent' : 'border-line bg-elevated'}`} aria-label={label} aria-pressed={checked}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, profile, role } = useAuth();
  const [settings, setSettings] = useState(loadSettings);
  const [dirty, setDirty] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const account = profile ?? { name: user?.displayName || user?.email?.split('@')[0] || 'Workspace User', email: user?.email ?? '', role, avatarUrl: user?.photoURL ?? null };
  const update = (patch) => { setSettings((c) => ({ ...c, ...patch })); setDirty(true); };
  const save = () => { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); setDirty(false); toast('Workspace settings were saved.'); } catch (e) { toast(e.message, 'error'); } };
  const reset = () => { try { localStorage.removeItem(SETTINGS_KEY); setSettings(DEFAULT_SETTINGS); setDirty(false); setResetOpen(false); toast('Workspace settings were reset to defaults.'); } catch (e) { toast(e.message,'error'); } };
  const noteFields = [{ key:'title', label:'Note title', required:true }, { key:'body', label:'Note', type:'textarea', required:true }];
  const addNote = (payload) => { setSettings((c)=>({ ...c, notes:[...(c.notes ?? []), { id:`note-${Date.now()}`, title: payload.title, body: payload.body }] })); setDirty(true); setNoteOpen(false); toast('Note added. Save changes to persist it.'); };
  const removeNote = (id) => { setSettings((c)=>({ ...c, notes:(c.notes ?? []).filter((n)=>n.id!==id) })); setDirty(true); };

  return (
    <div>
      <PageHeader title="Settings" description="Configure workspace details, notifications, and preferences for your Dofinta workspace."
        actions={<div className="flex flex-wrap items-center gap-2">
          <Can permission="data.seed"><Button icon={CheckCircle2} onClick={async ()=>{ try { await seedFirestore(); toast('Sample workspace data was written to Firestore.'); } catch(e){ toast(e.message,'error'); } }}>Seed Sample Data</Button></Can>
          <Can permission="settings.write"><Button icon={StickyNote} onClick={()=>setNoteOpen(true)}>Add Note</Button><Button icon={RotateCcw} onClick={()=>setResetOpen(true)}>Reset</Button><Button variant="primary" icon={Save} onClick={save} disabled={!dirty}>Save Changes{dirty ? ' *' : ''}</Button></Can>
        </div>} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-lg border border-line bg-card p-5">
            <div className="mb-4 flex items-center gap-2"><Building2 size={16} className="text-accent" /><h2 className="font-display text-sm font-semibold text-ink">Workspace Details</h2></div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-ink-muted">Workspace name</label><input className={inputClass} value={settings.workspaceName} onChange={(e)=>update({workspaceName:e.target.value})} /></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-ink-muted">Organization</label><input className={inputClass} value={settings.organization || ''} onChange={(e)=>update({organization:e.target.value})} placeholder="Your organization name" /></div>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-card p-5">
            <div className="mb-2 flex items-center gap-2"><Bell size={16} className="text-accent" /><h2 className="font-display text-sm font-semibold text-ink">Notifications</h2></div>
            <div className="divide-y divide-line">
              <Toggle label="Assessment updates" description="Notify when new skill assessments are recorded." checked={settings.notifications.assessments} onChange={(v)=>update({notifications:{...settings.notifications, assessments:v}})} />
              <Toggle label="Skill gap alerts" description="Notify when high-priority gaps are identified or updated." checked={settings.notifications.gaps} onChange={(v)=>update({notifications:{...settings.notifications, gaps:v}})} />
              <Toggle label="Profile changes" description="Notify when employee profiles or roles are updated." checked={settings.notifications.profiles} onChange={(v)=>update({notifications:{...settings.notifications, profiles:v}})} />
            </div>
          </section>

          <section className="rounded-lg border border-line bg-card p-5">
            <div className="mb-2 flex items-center gap-2"><Palette size={16} className="text-accent" /><h2 className="font-display text-sm font-semibold text-ink">Interface Preferences</h2></div>
            <div className="divide-y divide-line">
              <Toggle label="Compact tables" description="Show more records per page in list views." checked={settings.preferences.compact} onChange={(v)=>update({preferences:{...settings.preferences, compact:v}})} />
              <Toggle label="High density mode" description="Reduce spacing across dashboard cards." checked={settings.preferences.density} onChange={(v)=>update({preferences:{...settings.preferences, density:v}})} />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-card p-5">
            <div className="mb-4 flex items-center gap-2"><ShieldCheck size={16} className="text-accent" /><h2 className="font-display text-sm font-semibold text-ink">Current Account</h2></div>
            <div className="flex items-center gap-3"><Avatar user={account } size="lg" /><div className="min-w-0"><p className="truncate font-medium text-ink">{(account ).name}</p><p className="truncate text-xs text-ink-faint">{(account ).email}</p></div></div>
            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><span className="text-ink-faint">Role</span><span className="text-ink">{(ROLE_LABELS_EXTENDED )[role]}</span></div>
              <div className="flex justify-between"><span className="text-ink-faint">Status</span><span className="flex items-center gap-1 text-ok"><CheckCircle2 size={13} /> Active</span></div>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-card p-5">
            <h2 className="font-display text-sm font-semibold text-ink">Workspace Notes</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">Workspace data is stored in Firestore. Preferences are saved in this browser.</p>
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              {(settings.notes ?? []).map((note) => (
                <div key={note.id} className="flex items-start justify-between gap-2 rounded-md border border-line bg-surface p-3">
                  <div className="min-w-0"><p className="text-sm font-medium text-ink">{note.title}</p><p className="mt-0.5 text-xs text-ink-muted">{note.body}</p></div>
                  <button type="button" aria-label={`Delete note ${note.title}`} onClick={() => removeNote(note.id)} className="shrink-0 text-ink-faint transition-colors hover:text-bad"><Trash2 size={14} /></button>
                </div>
              ))}
              {!(settings.notes ?? []).length && <p className="text-xs text-ink-faint">No notes yet.</p>}
            </div>
          </section>
        </div>
      </div>

      <CreateRecordModal controlledOpen={noteOpen} onCloseControlled={()=>setNoteOpen(false)} title="Add Workspace Note" subtitle="Save an internal note for this workspace." submitLabel="Add Note" fields={noteFields} onCreate={addNote} />
      <ConfirmDialog open={resetOpen} onClose={()=>setResetOpen(false)} onConfirm={reset} title="Reset settings" message="Reset workspace settings to defaults? This does not affect Firestore data." />
    </div>
  );
}
