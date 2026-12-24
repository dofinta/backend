import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Languages, CheckCircle2, ListChecks, TrendingUp, Globe2 } from 'lucide-react';
import AddButton from '@/components/common/AddButton';
import PageHeader from '@/components/common/PageHeader';
import Can from '@/components/auth/Can';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import CrudRowActions from '@/components/common/CrudRowActions';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import DataTable from '@/components/common/DataTable';
import SearchBar from '@/components/common/SearchBar';
import FilterDropdown from '@/components/common/FilterDropdown';
import EmptyState from '@/components/common/EmptyState';
import StatCard from '@/components/common/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import ProgressBar from '@/components/common/ProgressBar';
import LanguageBadge, { Avatar } from '@/components/common/Avatar';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useLanguageStats } from '@/hooks/useLanguageStats';
import { useToast } from '@/hooks/useToast';
import { translationStatuses, translationStatusLabels } from '@/data/translations';
import { supportedLanguages } from '@/data/languages';
import { languageService } from '@/services/dataStore';
import { timeAgo } from '@/utils/formatDate';

export default function LanguagesPage() {
  const { toast } = useToast();
  const { translations, projects, users } = useStore();
  const languageStats = useLanguageStats();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [language, setLanguage] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return translations.filter((record) => {
      const project = projects.find((p) => p.id === record.projectId);
      if (q && !`${record.sourceText} ${record.translatedText} ${project?.name ?? ''}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && record.status !== status) return false;
      if (language !== 'all' && record.languageCode !== language) return false;
      return true;
    });
  }, [translations, projects, query, status, language]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const activeLanguages = languageStats.filter((stat) => stat.status === 'active').length;
  const totalTasks = languageStats.reduce((sum, stat) => sum + stat.translationTasks, 0);
  const completedTasks = languageStats.reduce((sum, stat) => sum + stat.completedTasks, 0);
  const approved = translations.filter((record) => record.status === 'approved').length;
  const projectOptions = projects.map((project) => ({ value: project.id, label: project.name }));
  const languageOptions = supportedLanguages.map((language) => ({ value: language.code, label: language.name }));
  const translatorOptions = users.map((user) => ({ value: user.id, label: user.name }));
  const fields = [
    { key: 'projectId', label: 'Project', type: 'select', options: projectOptions, required: true },
    { key: 'languageCode', label: 'Language', type: 'select', options: languageOptions, required: true },
    { key: 'translatorId', label: 'Translator', type: 'select', options: translatorOptions, required: false },
    { key: 'sourceText', label: 'Source Text', type: 'textarea', required: true },
    { key: 'translatedText', label: 'Translation', type: 'textarea', required: false },
    { key: 'status', label: 'Status', type: 'select', options: translationStatuses.map((item) => ({ value: item, label: translationStatusLabels[item] })), required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await languageService.removeTranslation(deleting.id);
      toast('Translation record deleted.');
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'content',
      header: 'Source / Translation',
      render: (record) => (
        <div className="max-w-sm">
          <p className="truncate font-medium text-ink">{record.sourceText}</p>
          <p className="mt-0.5 truncate text-xs text-ink-faint">{record.translatedText || 'Not translated yet'}</p>
        </div>
      ),
    },
    {
      key: 'project',
      header: 'Project',
      render: (record) => {
        const project = projects.find((p) => p.id === record.projectId);
        return project ? (
          <Link to={`/dashboard/projects/${project.id}`} className="text-sm text-accent hover:underline">
            {project.name}
          </Link>
        ) : (
          <span className="text-ink-faint">-</span>
        );
      },
    },
    { key: 'language', header: 'Language', render: (record) => <LanguageBadge code={record.languageCode} /> },
    {
      key: 'translator',
      header: 'Translator',
      render: (record) => {
        const translator = users.find((u) => u.id === record.translatorId);
        return (
          <div className="flex items-center gap-2">
            <Avatar user={translator} size="xs" />
            <span className="whitespace-nowrap text-sm text-ink-muted">{translator?.name ?? 'Unassigned'}</span>
          </div>
        );
      },
    },
    { key: 'version', header: 'Version', render: (record) => <span className="text-ink-muted">v{record.version}</span> },
    { key: 'status', header: 'Status', render: (record) => <StatusBadge status={record.status} label={translationStatusLabels[record.status]} size="sm" /> },
    { key: 'updatedAt', header: 'Updated', render: (record) => <span className="whitespace-nowrap text-ink-muted">{timeAgo(record.updatedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (record) => (
        <CrudRowActions
          permission="languages.write"
          name={`translation "${record.sourceText}"`}
          onEdit={() => setEditing(record)}
          onDelete={() => setDeleting(record)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Languages & Translations"
        description="Track language coverage, translation assignments, and localization progress."
        actions={
          <Can permission="languages.write">
            <AddButton label="Add Translation" icon={Languages} onClick={() => setCreateOpen(true)} />
            <CreateRecordModal
              controlledOpen={createOpen}
              onCloseControlled={() => setCreateOpen(false)}
              title="Add Translation"
              subtitle="Create a translation task for a project and language."
              wide
              fields={fields}
              onCreate={async (payload) => {
                await languageService.createTranslation(payload);
                toast('Translation task created.');
              }}
            />
          </Can>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Languages" value={activeLanguages} icon={Globe2} sub={`${languageStats.length} configured locales`} />
        <StatCard label="Translation Tasks" value={totalTasks} icon={ListChecks} sub="Across all languages" />
        <StatCard label="Completed Tasks" value={completedTasks} icon={CheckCircle2} sub={`${Math.round((completedTasks / Math.max(1, totalTasks)) * 100)}% completion rate`} />
        <StatCard label="Approved Records" value={approved} icon={TrendingUp} sub={`${translations.length} total records`} />
      </div>

      <div className="mb-6 rounded-lg border border-line bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Languages size={16} className="text-accent" />
          <h2 className="font-display text-sm font-semibold text-ink">Language Coverage</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {languageStats.map((stat) => {
            const percent = stat.translationTasks ? Math.round((stat.completedTasks / stat.translationTasks) * 100) : 0;
            return (
              <div key={stat.code} className="rounded-md border border-line bg-surface p-3">
                <div className="flex items-center justify-between">
                  <LanguageBadge code={stat.code} />
                  <StatusBadge status={stat.status} size="sm" />
                </div>
                <p className="mt-2 text-xs text-ink-faint">{stat.nativeName} · {stat.activeProjects} active projects</p>
                <div className="mt-2">
                  <ProgressBar value={percent} tone={stat.status === 'paused' ? 'warn' : 'accent'} />
                </div>
                <p className="mt-1.5 text-[11px] text-ink-faint">{stat.completedTasks} of {stat.translationTasks} tasks complete</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search translations..." />
          <FilterDropdown
            label="Translation status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={[{ value: 'all', label: 'All statuses' }, ...translationStatuses.map((item) => ({ value: item, label: translationStatusLabels[item] }))]}
          />
          <FilterDropdown
            label="Language"
            value={language}
            onChange={(value) => { setLanguage(value); setPage(1); }}
            options={[{ value: 'all', label: 'All languages' }, ...supportedLanguages.map((item) => ({ value: item.code, label: item.name }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={Languages} title="No translation records found" message="Try a different search or filter." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="languages.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Translation"
            subtitle="Update the translation content and status."
            submitLabel="Save Changes"
            wide
            fields={fields}
            onCreate={async (payload) => {
              await languageService.updateTranslation(editing.id, payload);
              toast('Translation updated.');
              setEditing(null);
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete translation"
        message={deleting ? `Delete the ${deleting.languageCode?.toUpperCase() ?? ''} translation for "${deleting.sourceText}"? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
