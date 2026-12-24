import { useMemo, useState } from 'react';
import { Upload, FolderKanban } from 'lucide-react';
import AddButton from '@/components/common/AddButton';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Can from '@/components/auth/Can';
import ProjectFilters from '@/components/projects/ProjectFilters';
import CreateProjectModal from '@/components/projects/CreateProjectModal';
import { ProjectCard, ProjectsTable } from '@/components/projects/ProjectsGrid';
import { useStore } from '@/hooks/useDashboardData';
import { projectService } from '@/services/dataStore';
import { statusLabels } from '@/data/projects';
import { supportedLanguages } from '@/data/languages';
import { useToast } from '@/hooks/useToast';

export default function ProjectsPage() {
  const { projects, users } = useStore();
  const { toast } = useToast();
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sourceLanguage, setSourceLanguage] = useState('all');
  const [manager, setManager] = useState('all');
  const [sort, setSort] = useState('deadline_asc');
  const [projectOpen, setProjectOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const statusOptions = [{ value: 'all', label: 'All statuses' }, ...Object.entries(statusLabels).map(([value, label]) => ({ value, label }))];
  const languageOptions = [{ value: 'all', label: 'All source languages' }, ...supportedLanguages.map((l) => ({ value: l.code, label: l.name }))];
  const managerOptions = [{ value: 'all', label: 'All managers' }, ...users.filter((u) => ['administrator', 'project_manager'].includes(u.role)).map((u) => ({ value: u.id, label: u.name }))];
  const sortOptions = [
    { value: 'deadline_asc', label: 'Deadline (soonest)' },
    { value: 'deadline_desc', label: 'Deadline (latest)' },
    { value: 'created_desc', label: 'Newest first' },
    { value: 'created_asc', label: 'Oldest first' },
    { value: 'name_asc', label: 'Name (A-Z)' },
  ];

  const filtered = useMemo(() => {
    let list = projects.filter((p) => {
      const q = query.trim().toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.id.includes(q)) return false;
      if (status !== 'all' && p.status !== status) return false;
      if (sourceLanguage !== 'all' && p.sourceLanguage !== sourceLanguage) return false;
      if (manager !== 'all' && p.managerId !== manager) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'deadline_desc':
          return new Date(b.deadline) - new Date(a.deadline);
        case 'created_asc':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'created_desc':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        default:
          return new Date(a.deadline) - new Date(b.deadline);
      }
    });
    return list;
  }, [projects, query, status, sourceLanguage, manager, sort]);

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await projectService.remove(deleting.id);
      toast(`Project "${deleting.name}" was deleted.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Localization Projects"
        description="Manage video projects, localization requirements, production progress, and delivery."
        actions={
          <>
            <AddButton label="Add Project" icon={FolderKanban} onClick={() => setProjectOpen(true)} />
            <Can permission="projects.write">
              <Button icon={Upload} onClick={() => toast('Import is not available in this preview yet.', 'info')}>
                Import Projects
              </Button>
            </Can>
            <CreateProjectModal
              controlledOpen={projectOpen}
              onCloseControlled={() => setProjectOpen(false)}
              onCreate={async (data) => {
                try {
                  const project = await projectService.create(data);
                  toast(`Project "${project.name}" was created.`);
                } catch (error) {
                  toast(error.message, 'error');
                }
              }}
            />
          </>
        }
      />

      <div className="mb-5">
        <ProjectFilters
          query={query}
          onQuery={setQuery}
          status={status}
          onStatus={setStatus}
          sourceLanguage={sourceLanguage}
          onSourceLanguage={setSourceLanguage}
          manager={manager}
          onManager={setManager}
          sort={sort}
          onSort={setSort}
          view={view}
          onView={setView}
          statusOptions={statusOptions}
          languageOptions={languageOptions}
          managerOptions={managerOptions}
          sortOptions={sortOptions}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-line bg-card">
          <EmptyState icon={FolderKanban} title="No projects match your filters" message="Try clearing the search or choosing different filters." />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              manager={users.find((u) => u.id === p.managerId)}
              onEdit={() => setEditing(p)}
              onDelete={() => setDeleting(p)}
            />
          ))}
        </div>
      ) : (
        <ProjectsTable projects={filtered} users={users} onEdit={setEditing} onDelete={setDeleting} />
      )}

      {editing ? (
        <Can permission="projects.write">
          <CreateProjectModal
            controlledOpen
            onCloseControlled={() => setEditing(null)}
            initialData={editing}
            title="Edit Project"
            submitLabel="Save Changes"
            onCreate={async (data) => {
              try {
                await projectService.update(editing.id, data);
                toast(`Project "${editing.name}" was updated.`);
                setEditing(null);
              } catch (error) {
                toast(error.message, 'error');
              }
            }}
          />
        </Can>
      ) : null}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete project"
        message={deleting ? `Delete "${deleting.name}" and its project record? This cannot be undone.` : ''}
        saving={saving}
      />
    </div>
  );
}
