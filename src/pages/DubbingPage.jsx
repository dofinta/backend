import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, AudioLines, Clock3, CheckCircle2, FolderOpen } from 'lucide-react';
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
import { dubbingProductionStatusLabels } from '@/data/dubbing';
import { supportedLanguages } from '@/data/languages';
import { dubbingService } from '@/services/dataStore';
import { formatDuration } from '@/utils/formatFileSize';
import { timeAgo } from '@/utils/formatDate';

const REVIEW_STATUSES = ['pending', 'in_review', 'approved', 'changes_requested'];

export default function DubbingPage() {
  const { toast } = useToast();
  const { dubbing, projects, users } = useStore();
  const [query, setQuery] = useState('');
  const [production, setProduction] = useState('all');
  const [review, setReview] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dubbing.filter((record) => {
      const project = projects.find((p) => p.id === record.projectId);
      if (q && !`${record.voiceArtist} ${record.audioVersion} ${project?.name ?? ''} ${record.notes}`.toLowerCase().includes(q)) return false;
      if (production !== 'all' && record.productionStatus !== production) return false;
      if (review !== 'all' && record.reviewStatus !== review) return false;
      return true;
    });
  }, [dubbing, projects, query, production, review]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const inProduction = dubbing.filter((record) => ['recording', 'editing'].includes(record.productionStatus)).length;
  const readyForReview = dubbing.filter((record) => record.productionStatus === 'ready_for_review' || record.reviewStatus === 'in_review').length;
  const completed = dubbing.filter((record) => record.productionStatus === 'completed').length;
  const totalDuration = dubbing.reduce((sum, record) => sum + record.durationSeconds, 0);
  const projectOptions = projects.map((project) => ({ value: project.id, label: project.name }));
  const languageOptions = supportedLanguages.map((language) => ({ value: language.code, label: language.name }));
  const userOptions = users.map((user) => ({ value: user.id, label: user.name }));
  const fields = [
    { key: 'projectId', label: 'Project', type: 'select', options: projectOptions, required: true },
    { key: 'languageCode', label: 'Language', type: 'select', options: languageOptions, required: true },
    { key: 'voiceArtist', label: 'Voice Artist', required: true },
    { key: 'audioVersion', label: 'Audio Version', required: true, defaultValue: 'v1.0' },
    { key: 'assigneeId', label: 'Assignee', type: 'select', options: userOptions, required: false },
    { key: 'durationSeconds', label: 'Duration (seconds)', type: 'number', defaultValue: 0, min: 0 },
    { key: 'productionStatus', label: 'Production Stage', type: 'select', options: Object.entries(dubbingProductionStatusLabels).map(([value, label]) => ({ value, label })), required: false },
    { key: 'reviewStatus', label: 'Review Status', type: 'select', options: REVIEW_STATUSES.map((value) => ({ value, label: value.replaceAll('_', ' ') })), required: false },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await dubbingService.remove(deleting.id);
      toast('Dubbing assignment deleted.');
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'voiceArtist',
      header: 'Voice Artist / Version',
      render: (record) => (
        <div>
          <p className="font-medium text-ink">{record.voiceArtist}</p>
          <p className="mt-0.5 text-xs text-ink-faint">{record.audioVersion}</p>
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
    { key: 'duration', header: 'Duration', render: (record) => <span className="whitespace-nowrap text-ink-muted">{formatDuration(record.durationSeconds)}</span> },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (record) => {
        const assignee = users.find((u) => u.id === record.assigneeId);
        return (
          <div className="flex items-center gap-2">
            <Avatar user={assignee} size="xs" />
            <span className="whitespace-nowrap text-sm text-ink-muted">{assignee?.name ?? 'Unassigned'}</span>
          </div>
        );
      },
    },
    { key: 'productionStatus', header: 'Production', render: (record) => <StatusBadge status={record.productionStatus} label={dubbingProductionStatusLabels[record.productionStatus]} size="sm" /> },
    { key: 'reviewStatus', header: 'Review', render: (record) => <StatusBadge status={record.reviewStatus} size="sm" /> },
    { key: 'updatedAt', header: 'Updated', render: (record) => <span className="whitespace-nowrap text-ink-muted">{timeAgo(record.updatedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (record) => (
        <CrudRowActions
          permission="dubbing.write"
          name={`assignment for ${record.voiceArtist}`}
          onEdit={() => setEditing(record)}
          onDelete={() => setDeleting(record)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dubbing & Voice-over"
        description="Manage voice artist assignments, recording stages, and audio review."
        actions={
          <>
            <AddButton label="Add Assignment" icon={Mic} onClick={() => setCreateOpen(true)} />
            <CreateRecordModal
              controlledOpen={createOpen}
              onCloseControlled={() => setCreateOpen(false)}
              title="Add Dubbing Assignment"
              subtitle="Assign a voice artist and audio version to a project language."
              wide
              fields={fields}
              onCreate={async (payload) => {
                await dubbingService.create(payload);
                toast('Dubbing assignment created.');
              }}
            />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assignments" value={dubbing.length} icon={Mic} sub="Across all projects and languages" />
        <StatCard label="In Production" value={inProduction} icon={AudioLines} sub="Recording or editing" />
        <StatCard label="Ready for Review" value={readyForReview} icon={CheckCircle2} sub="Awaiting audio approval" />
        <StatCard label="Total Audio" value={formatDuration(totalDuration)} icon={Clock3} sub="Recorded and scheduled" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_190px_170px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search voice artists, versions, or notes..." />
          <FilterDropdown
            label="Production status"
            value={production}
            onChange={(value) => { setProduction(value); setPage(1); }}
            options={[{ value: 'all', label: 'All stages' }, ...Object.entries(dubbingProductionStatusLabels).map(([value, label]) => ({ value, label }))]}
          />
          <FilterDropdown
            label="Review status"
            value={review}
            onChange={(value) => { setReview(value); setPage(1); }}
            options={[{ value: 'all', label: 'All reviews' }, ...REVIEW_STATUSES.map((value) => ({ value, label: value.replaceAll('_', ' ') }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={FolderOpen} title="No dubbing assignments found" message="Try a different search or filter." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="dubbing.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Dubbing Assignment"
            subtitle="Update assignment details and production status."
            submitLabel="Save Changes"
            wide
            fields={fields}
            onCreate={async (payload) => {
              await dubbingService.update(editing.id, payload);
              toast('Dubbing assignment updated.');
              setEditing(null);
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete dubbing assignment"
        message={deleting ? `Delete the ${deleting.languageCode?.toUpperCase() ?? ''} assignment for "${deleting.voiceArtist}"? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
