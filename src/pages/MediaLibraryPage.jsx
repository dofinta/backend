import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Upload, HardDrive, CheckCircle2, Clock3, FolderOpen } from 'lucide-react';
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
import LanguageBadge from '@/components/common/Avatar';
import { Pagination, usePagination } from '@/components/common/Pagination';
import MediaUploadModal from '@/components/media/MediaUploadModal';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { mediaTypes, mediaStatuses } from '@/data/media';
import { supportedLanguages } from '@/data/languages';
import { mediaService } from '@/services/dataStore';
import { formatFileSize, formatDuration } from '@/utils/formatFileSize';
import { timeAgo } from '@/utils/formatDate';

const toLabel = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

export default function MediaLibraryPage() {
  const { toast } = useToast();
  const { media, projects } = useStore();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((asset) => {
      if (q && !`${asset.name} ${asset.description} ${asset.tags.join(' ')}`.toLowerCase().includes(q)) return false;
      if (type !== 'all' && asset.type !== type) return false;
      if (status !== 'all' && asset.status !== status) return false;
      return true;
    });
  }, [media, query, type, status]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const ready = media.filter((asset) => asset.status === 'ready').length;
  const processing = media.filter((asset) => asset.status === 'processing').length;
  const totalBytes = media.reduce((sum, asset) => sum + asset.sizeBytes, 0);
  const fields = [
    { key: 'name', label: 'Asset Name', required: true },
    { key: 'type', label: 'Type', type: 'select', options: mediaTypes.map((item) => ({ value: item, label: toLabel(item) })), required: true },
    { key: 'projectId', label: 'Project', type: 'select', options: projects.map((project) => ({ value: project.id, label: project.name })), required: false },
    { key: 'sourceLanguage', label: 'Source Language', type: 'select', options: supportedLanguages.map((item) => ({ value: item.code, label: item.name })), required: true },
    { key: 'sizeBytes', label: 'Size (bytes)', type: 'number', min: 0, defaultValue: 0, required: false },
    { key: 'status', label: 'Status', type: 'select', options: mediaStatuses.map((item) => ({ value: item, label: toLabel(item) })), required: false },
    { key: 'description', label: 'Description', type: 'textarea', required: false },
    { key: 'tags', label: 'Tags (comma separated)', type: 'list', required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await mediaService.remove(deleting.id);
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
      header: 'Asset',
      render: (asset) => (
        <div className="min-w-[220px]">
          <p className="font-medium text-ink">{asset.name}</p>
          <p className="mt-0.5 max-w-xs truncate text-xs text-ink-faint">{asset.description || 'No description'}</p>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (asset) => <span className="text-ink-muted">{toLabel(asset.type)}</span> },
    {
      key: 'project',
      header: 'Project',
      render: (asset) => {
        const project = projects.find((p) => p.id === asset.projectId);
        return project ? (
          <Link to={`/dashboard/projects/${project.id}`} className="text-sm text-accent hover:underline">
            {project.name}
          </Link>
        ) : (
          <span className="text-ink-faint">Unassigned</span>
        );
      },
    },
    { key: 'language', header: 'Source', render: (asset) => <LanguageBadge code={asset.sourceLanguage} /> },
    {
      key: 'size',
      header: 'Size / Duration',
      render: (asset) => (
        <div className="whitespace-nowrap text-ink-muted">
          <span>{formatFileSize(asset.sizeBytes)}</span>
          {asset.durationSeconds ? <span className="block text-xs text-ink-faint">{formatDuration(asset.durationSeconds)}</span> : null}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (asset) => <StatusBadge status={asset.status} size="sm" /> },
    { key: 'uploadedAt', header: 'Uploaded', render: (asset) => <span className="whitespace-nowrap text-ink-muted">{timeAgo(asset.uploadedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (asset) => (
        <CrudRowActions
          permission="media.write"
          name={`asset "${asset.name}"`}
          onEdit={() => setEditing(asset)}
          onDelete={() => setDeleting(asset)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Media Library"
        description="Source files, audio, subtitles, and production assets across every project."
        actions={
          <>
            <AddButton label="Upload Media" icon={Upload} onClick={() => setMediaOpen(true)} />
            <MediaUploadModal
              controlledOpen={mediaOpen}
              onCloseControlled={() => setMediaOpen(false)}
              onUploaded={(asset) => toast(`"${asset.name}" was added to the library.`)}
            />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Assets" value={media.length} icon={Film} sub="Files in the workspace library" />
        <StatCard label="Ready" value={ready} icon={CheckCircle2} sub="Available for localization" />
        <StatCard label="Processing" value={processing} icon={Clock3} sub="Awaiting ingestion" />
        <StatCard label="Storage Used" value={formatFileSize(totalBytes)} icon={HardDrive} sub="Across all media assets" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search assets, tags, or descriptions..." />
          <FilterDropdown
            label="Asset type"
            value={type}
            onChange={(value) => { setType(value); setPage(1); }}
            options={[{ value: 'all', label: 'All types' }, ...mediaTypes.map((item) => ({ value: item, label: toLabel(item) }))]}
          />
          <FilterDropdown
            label="Asset status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={[{ value: 'all', label: 'All statuses' }, ...mediaStatuses.map((item) => ({ value: item, label: toLabel(item) }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={FolderOpen} title="No media assets found" message="Try a different search or upload a new asset." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="media.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Media Asset"
            subtitle="Update asset metadata and processing status."
            submitLabel="Save Changes"
            wide
            fields={fields}
            onCreate={async (payload) => {
              await mediaService.update(editing.id, payload);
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
        title="Delete media asset"
        message={deleting ? `Delete "${deleting.name}" from the library? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
