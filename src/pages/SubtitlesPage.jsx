import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Captions, CheckCircle2, FileText, ClipboardCheck, PenLine } from 'lucide-react';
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
import LanguageBadge, { Avatar } from '@/components/common/Avatar';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { subtitleFormats, subtitleReviewStatusLabels } from '@/data/subtitles';
import { supportedLanguages } from '@/data/languages';
import { subtitleService } from '@/services/dataStore';
import { timeAgo } from '@/utils/formatDate';

export default function SubtitlesPage() {
  const { toast } = useToast();
  const { subtitles, projects, users } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [format, setFormat] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subtitles.filter((record) => {
      const project = projects.find((p) => p.id === record.projectId);
      if (q && !`${record.name} ${project?.name ?? ''} ${record.format}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && record.reviewStatus !== status) return false;
      if (format !== 'all' && record.format !== format) return false;
      return true;
    });
  }, [subtitles, projects, query, status, format]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const inReview = subtitles.filter((record) => record.reviewStatus === 'in_review').length;
  const approved = subtitles.filter((record) => record.reviewStatus === 'approved').length;
  const drafts = subtitles.filter((record) => record.reviewStatus === 'draft' || record.reviewStatus === 'in_progress').length;
  const totalLines = subtitles.reduce((sum, record) => sum + record.lines.length, 0);
  const projectOptions = projects.map((project) => ({ value: project.id, label: project.name }));
  const languageOptions = supportedLanguages.map((language) => ({ value: language.code, label: language.name }));
  const linguistOptions = users.map((user) => ({ value: user.id, label: user.name }));
  const fields = [
    { key: 'name', label: 'Subtitle Name', required: true },
    { key: 'projectId', label: 'Project', type: 'select', options: projectOptions, required: true },
    { key: 'languageCode', label: 'Language', type: 'select', options: languageOptions, required: true },
    { key: 'format', label: 'Format', type: 'select', options: subtitleFormats.map((item) => ({ value: item, label: item.toUpperCase() })), required: true, defaultValue: 'srt' },
    { key: 'translatorId', label: 'Linguist', type: 'select', options: linguistOptions, required: false },
    { key: 'reviewStatus', label: 'Review Status', type: 'select', options: Object.entries(subtitleReviewStatusLabels).map(([value, label]) => ({ value, label })), required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await subtitleService.remove(deleting.id);
      toast(`"${deleting.name}" was deleted.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Subtitle File',
      render: (record) => (
        <div>
          <p className="font-medium text-ink">{record.name}</p>
          <p className="mt-0.5 text-xs uppercase text-ink-faint">{record.format} · v{record.version} · {record.lines.length} lines</p>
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
      header: 'Linguist',
      render: (record) => {
        const linguist = users.find((u) => u.id === record.translatorId);
        return (
          <div className="flex items-center gap-2">
            <Avatar user={linguist} size="xs" />
            <span className="whitespace-nowrap text-sm text-ink-muted">{linguist?.name ?? 'Unassigned'}</span>
          </div>
        );
      },
    },
    { key: 'status', header: 'Review Status', render: (record) => <StatusBadge status={record.reviewStatus} label={subtitleReviewStatusLabels[record.reviewStatus]} size="sm" /> },
    { key: 'updatedAt', header: 'Updated', render: (record) => <span className="whitespace-nowrap text-ink-muted">{timeAgo(record.updatedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (record) => (
        <CrudRowActions
          permission="subtitles.write"
          name={`subtitle "${record.name}"`}
          onEdit={() => setEditing(record)}
          onDelete={() => setDeleting(record)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Subtitles"
        description="Review subtitle versions, timing, and approval status for every localized asset."
        actions={
          <Can permission="subtitles.write">
            <AddButton label="Add Subtitle" icon={Captions} onClick={() => setCreateOpen(true)} />
            <CreateRecordModal
              controlledOpen={createOpen}
              onCloseControlled={() => setCreateOpen(false)}
              title="Add Subtitle File"
              subtitle="Create a new subtitle record for localization."
              fields={fields}
              onCreate={async (payload) => {
                await subtitleService.create(payload);
                toast('Subtitle record created.');
              }}
            />
          </Can>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Subtitle Files" value={subtitles.length} icon={Captions} sub={`${totalLines} timed lines`} />
        <StatCard label="In Review" value={inReview} icon={ClipboardCheck} sub="Awaiting reviewer decision" />
        <StatCard label="Approved" value={approved} icon={CheckCircle2} sub="Ready for delivery" />
        <StatCard label="Drafts" value={drafts} icon={PenLine} sub="Still in production" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_180px_160px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search subtitle files..." />
          <FilterDropdown
            label="Review status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={[{ value: 'all', label: 'All statuses' }, ...Object.entries(subtitleReviewStatusLabels).map(([value, label]) => ({ value, label }))]}
          />
          <FilterDropdown
            label="Format"
            value={format}
            onChange={(value) => { setFormat(value); setPage(1); }}
            options={[{ value: 'all', label: 'All formats' }, ...subtitleFormats.map((item) => ({ value: item, label: item.toUpperCase() }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={FileText} title="No subtitle files found" message="Try a different search or filter." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="subtitles.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Subtitle File"
            subtitle="Update subtitle metadata and review status."
            submitLabel="Save Changes"
            fields={fields}
            onCreate={async (payload) => {
              await subtitleService.update(editing.id, payload);
              toast(`"${editing.name}" was updated.`);
              setEditing(null);
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete subtitle file"
        message={deleting ? `Delete "${deleting.name}"? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
