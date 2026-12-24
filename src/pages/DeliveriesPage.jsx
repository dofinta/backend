import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, PackageCheck, ShieldCheck, AlertTriangle, FolderOpen } from 'lucide-react';
import AddButton from '@/components/common/AddButton';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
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
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { deliveryService } from '@/services/dataStore';
import { deliveryStatusLabels } from '@/data/deliveries';
import { supportedLanguages } from '@/data/languages';
import { formatDate } from '@/utils/formatDate';

export default function DeliveriesPage() {
  const { toast } = useToast();
  const { deliveries, projects } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deliveries.filter((delivery) => {
      const project = projects.find((p) => p.id === delivery.projectId);
      if (q && !`${delivery.name} ${project?.name ?? ''} ${delivery.destination}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && delivery.deliveryStatus !== status) return false;
      return true;
    });
  }, [deliveries, projects, query, status]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const delivered = deliveries.filter((delivery) => delivery.deliveryStatus === 'delivered').length;
  const inFlight = deliveries.filter((delivery) => ['preparing', 'quality_check', 'ready'].includes(delivery.deliveryStatus)).length;
  const qualityIssues = deliveries.filter((delivery) => delivery.qualityStatus === 'failed' || delivery.deliveryStatus === 'failed').length;
  const projectOptions = projects.map((project) => ({ value: project.id, label: project.name }));
  const languageOptions = supportedLanguages.map((language) => ({ value: language.code, label: language.name }));
  const fields = [
    { key: 'name', label: 'Delivery Name', required: true },
    { key: 'projectId', label: 'Project', type: 'select', options: projectOptions, required: true },
    { key: 'languageCode', label: 'Language', type: 'select', options: languageOptions, required: true },
    { key: 'destination', label: 'Destination', required: true },
    { key: 'mediaVersion', label: 'Media Version', required: true, defaultValue: 'v1' },
    { key: 'subtitleVersion', label: 'Subtitle Version', required: false, defaultValue: 'v1' },
    { key: 'audioVersion', label: 'Audio Version', required: false, defaultValue: 'v1' },
    { key: 'deliveryDate', label: 'Delivery Date', type: 'date', required: false, defaultValue: new Date().toISOString().slice(0, 10) },
    { key: 'qualityStatus', label: 'Quality Status', type: 'select', options: ['pending', 'passed', 'failed'].map((value) => ({ value, label: value })), required: false },
    { key: 'deliveryStatus', label: 'Delivery Status', type: 'select', options: Object.entries(deliveryStatusLabels).map(([value, label]) => ({ value, label })), required: false },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await deliveryService.remove(deleting.id);
      toast(`"${deleting.name}" was deleted.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const markDelivered = async (delivery) => {
    try {
      await deliveryService.markStatus(delivery.id, 'delivered');
      toast(`"${delivery.name}" was marked as delivered.`);
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Delivery',
      render: (delivery) => (
        <div className="max-w-xs">
          <p className="truncate font-medium text-ink">{delivery.name}</p>
          <p className="mt-0.5 truncate text-xs text-ink-faint">{delivery.destination}</p>
        </div>
      ),
    },
    {
      key: 'project',
      header: 'Project',
      render: (delivery) => {
        const project = projects.find((p) => p.id === delivery.projectId);
        return project ? (
          <Link to={`/dashboard/projects/${project.id}`} className="text-sm text-accent hover:underline">
            {project.name}
          </Link>
        ) : (
          <span className="text-ink-faint">-</span>
        );
      },
    },
    { key: 'language', header: 'Language', render: (delivery) => <LanguageBadge code={delivery.languageCode} /> },
    {
      key: 'versions',
      header: 'Versions',
      render: (delivery) => (
        <div className="whitespace-nowrap text-xs text-ink-muted">
          <p>Media: {delivery.mediaVersion}</p>
          <p>Subs: {delivery.subtitleVersion}</p>
          <p>Audio: {delivery.audioVersion}</p>
        </div>
      ),
    },
    { key: 'quality', header: 'Quality', render: (delivery) => <StatusBadge status={delivery.qualityStatus} size="sm" /> },
    { key: 'status', header: 'Delivery', render: (delivery) => <StatusBadge status={delivery.deliveryStatus} label={deliveryStatusLabels[delivery.deliveryStatus]} size="sm" /> },
    { key: 'date', header: 'Delivery Date', render: (delivery) => <span className="whitespace-nowrap text-ink-muted">{formatDate(delivery.deliveryDate)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (delivery) => (
        <div className="flex flex-wrap items-center gap-1">
          <Can permission="deliveries.write">
            {delivery.deliveryStatus === 'delivered' ? (
              <span className="whitespace-nowrap text-xs text-ink-faint">Complete</span>
            ) : (
              <Button size="sm" variant="primary" onClick={() => void markDelivered(delivery)}>
                Mark delivered
              </Button>
            )}
          </Can>
          <CrudRowActions
            permission="deliveries.write"
            name={`delivery "${delivery.name}"`}
            onEdit={() => setEditing(delivery)}
            onDelete={() => setDeleting(delivery)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Deliveries"
        description="Track packaged outputs, quality checks, and handoff to client destinations."
        actions={
          <>
            <AddButton label="Add Delivery" icon={Send} onClick={() => setCreateOpen(true)} />
            <CreateRecordModal
              controlledOpen={createOpen}
              onCloseControlled={() => setCreateOpen(false)}
              title="Add Delivery"
              subtitle="Create a delivery package for a project language."
              wide
              fields={fields}
              onCreate={async (payload) => {
                await deliveryService.create(payload);
                toast('Delivery created.');
              }}
            />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Deliveries" value={deliveries.length} icon={Send} sub="All outbound packages" />
        <StatCard label="Delivered" value={delivered} icon={PackageCheck} sub="Successfully handed off" />
        <StatCard label="In Flight" value={inFlight} icon={ShieldCheck} sub="Preparing or in quality check" />
        <StatCard label="Quality Issues" value={qualityIssues} icon={AlertTriangle} trendTone={qualityIssues > 0 ? 'bad' : 'ok'} sub="Require attention" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search deliveries or destinations..." />
          <FilterDropdown
            label="Delivery status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={[{ value: 'all', label: 'All statuses' }, ...Object.entries(deliveryStatusLabels).map(([value, label]) => ({ value, label }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={FolderOpen} title="No deliveries found" message="Try a different search or filter." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="deliveries.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Delivery"
            subtitle="Update delivery package details."
            submitLabel="Save Changes"
            wide
            fields={fields}
            onCreate={async (payload) => {
              await deliveryService.update(editing.id, payload);
              toast('Delivery updated.');
              setEditing(null);
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete delivery"
        message={deleting ? `Delete "${deleting.name}"? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
