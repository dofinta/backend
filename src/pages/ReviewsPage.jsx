import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ClipboardCheck, AlertTriangle, CheckCircle2, FolderOpen } from 'lucide-react';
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
import LanguageBadge, { Avatar } from '@/components/common/Avatar';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { reviewService } from '@/services/dataStore';
import { reviewStatusLabels, reviewContentTypeLabels, reviewContentTypes } from '@/data/reviews';
import { supportedLanguages } from '@/data/languages';
import { timeAgo } from '@/utils/formatDate';

export default function ReviewsPage() {
  const { toast } = useToast();
  const { reviews, projects, users } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [contentType, setContentType] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((review) => {
      const project = projects.find((p) => p.id === review.projectId);
      if (q && !`${review.title} ${project?.name ?? ''} ${review.localizedContent}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && review.status !== status) return false;
      if (contentType !== 'all' && review.contentType !== contentType) return false;
      return true;
    });
  }, [reviews, projects, query, status, contentType]);

  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);
  const pending = reviews.filter((review) => ['pending', 'in_review'].includes(review.status)).length;
  const urgent = reviews.filter((review) => review.priority === 'urgent' && review.status !== 'approved').length;
  const approved = reviews.filter((review) => review.status === 'approved').length;
  const projectOptions = projects.map((project) => ({ value: project.id, label: project.name }));
  const languageOptions = supportedLanguages.map((language) => ({ value: language.code, label: language.name }));
  const reviewerOptions = users.map((user) => ({ value: user.id, label: user.name }));
  const fields = [
    { key: 'title', label: 'Review Title', required: true },
    { key: 'projectId', label: 'Project', type: 'select', options: projectOptions, required: true },
    { key: 'languageCode', label: 'Language', type: 'select', options: languageOptions, required: true },
    { key: 'contentType', label: 'Content Type', type: 'select', options: reviewContentTypes.map((item) => ({ value: item, label: reviewContentTypeLabels[item] })), required: true, defaultValue: 'translation' },
    { key: 'reviewerId', label: 'Reviewer', type: 'select', options: reviewerOptions, required: false },
    { key: 'priority', label: 'Priority', type: 'select', options: ['low', 'medium', 'high', 'urgent'].map((item) => ({ value: item, label: item })), required: true, defaultValue: 'medium' },
    { key: 'status', label: 'Status', type: 'select', options: Object.entries(reviewStatusLabels).map(([value, label]) => ({ value, label })), required: false },
    { key: 'localizedContent', label: 'Localized Content', type: 'textarea', required: false },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await reviewService.remove(deleting.id);
      toast(`"${deleting.title}" was deleted.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const decide = async (review, decision) => {
    try {
      await reviewService.decide(review.id, decision);
      toast(decision === 'approved' ? `"${review.title}" was approved.` : `Changes requested on "${review.title}".`, decision === 'approved' ? 'ok' : 'info');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Review Item',
      render: (review) => (
        <div className="max-w-sm">
          <p className="truncate font-medium text-ink">{review.title}</p>
          <p className="mt-0.5 text-xs text-ink-faint">{reviewContentTypeLabels[review.contentType]}</p>
        </div>
      ),
    },
    {
      key: 'project',
      header: 'Project',
      render: (review) => {
        const project = projects.find((p) => p.id === review.projectId);
        return project ? (
          <Link to={`/dashboard/projects/${project.id}`} className="text-sm text-accent hover:underline">
            {project.name}
          </Link>
        ) : (
          <span className="text-ink-faint">-</span>
        );
      },
    },
    { key: 'language', header: 'Language', render: (review) => <LanguageBadge code={review.languageCode} /> },
    {
      key: 'reviewer',
      header: 'Reviewer',
      render: (review) => {
        const reviewer = users.find((u) => u.id === review.reviewerId);
        return (
          <div className="flex items-center gap-2">
            <Avatar user={reviewer} size="xs" />
            <span className="whitespace-nowrap text-sm text-ink-muted">{reviewer?.name ?? 'Unassigned'}</span>
          </div>
        );
      },
    },
    { key: 'priority', header: 'Priority', render: (review) => <StatusBadge status={review.priority} size="sm" /> },
    { key: 'status', header: 'Status', render: (review) => <StatusBadge status={review.status} label={reviewStatusLabels[review.status]} size="sm" /> },
    { key: 'submittedAt', header: 'Submitted', render: (review) => <span className="whitespace-nowrap text-ink-muted">{timeAgo(review.submittedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (review) => (
        <div className="flex flex-wrap items-center gap-1">
          <Can permission="reviews.write">
            {review.status === 'approved' ? (
              <span className="whitespace-nowrap text-xs text-ink-faint">Complete</span>
            ) : (
              <div className="flex gap-1">
                <Button size="sm" variant="primary" onClick={() => void decide(review, 'approved')}>
                  Approve
                </Button>
                <Button size="sm" onClick={() => void decide(review, 'changes_requested')}>
                  Request changes
                </Button>
              </div>
            )}
          </Can>
          <CrudRowActions
            permission="reviews.write"
            name={`review "${review.title}"`}
            onEdit={() => setEditing(review)}
            onDelete={() => setDeleting(review)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Reviews & Quality"
        description="Approve localized content or send it back with changes before delivery."
        actions={
          <>
            <AddButton label="Add Review" icon={ClipboardCheck} onClick={() => setCreateOpen(true)} />
            <CreateRecordModal
              controlledOpen={createOpen}
              onCloseControlled={() => setCreateOpen(false)}
              title="Add Review"
              subtitle="Submit localized content for quality review."
              wide
              fields={fields}
              onCreate={async (payload) => {
                await reviewService.create(payload);
                toast('Review created.');
              }}
            />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Reviews" value={pending} icon={ClipboardCheck} sub="Pending or in review" />
        <StatCard label="Urgent" value={urgent} icon={AlertTriangle} trendTone={urgent > 0 ? 'bad' : 'ok'} sub="Need immediate attention" />
        <StatCard label="Approved" value={approved} icon={CheckCircle2} sub="Cleared for delivery" />
        <StatCard label="Total Reviews" value={reviews.length} icon={BadgeCheck} sub="All quality checks" />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="grid grid-cols-1 gap-3 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
          <SearchBar value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search reviews..." />
          <FilterDropdown
            label="Review status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={[{ value: 'all', label: 'All statuses' }, ...Object.entries(reviewStatusLabels).map(([value, label]) => ({ value, label }))]}
          />
          <FilterDropdown
            label="Content type"
            value={contentType}
            onChange={(value) => { setContentType(value); setPage(1); }}
            options={[{ value: 'all', label: 'All content types' }, ...Object.entries(reviewContentTypeLabels).map(([value, label]) => ({ value, label }))]}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageItems}
          emptyState={
            <div className="p-6">
              <EmptyState icon={FolderOpen} title="No reviews found" message="Try a different search or filter." />
            </div>
          }
        />
        <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
      </div>

      {editing ? (
        <Can permission="reviews.write">
          <CreateRecordModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialRecord={editing}
            title="Edit Review"
            subtitle="Update review details and status."
            submitLabel="Save Changes"
            wide
            fields={fields}
            onCreate={async (payload) => {
              await reviewService.update(editing.id, payload);
              toast('Review updated.');
              setEditing(null);
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete review"
        message={deleting ? `Delete "${deleting.title}"? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
