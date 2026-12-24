import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FolderKanban } from 'lucide-react';
import ProjectDetailsHeader from '../components/projects/ProjectDetailsHeader';
import ProjectWorkflow from '../components/projects/ProjectWorkflow';
import ProjectTabs from '../components/projects/ProjectTabs';
import CreateProjectModal from '../components/projects/CreateProjectModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { projectService } from '../services/dataStore';
import { can } from '../services/permissions';
import { useStore } from '../hooks/useDashboardData';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import EmptyState from '@/components/common/EmptyState';
import Can from '@/components/auth/Can';

export default function ProjectDetailsPage() {
  const { projectId } = useParams();
  const { projects, users } = useStore();
  const { role } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const project = projects.find((p) => p.id === projectId);
  const canWrite = can(role, 'projects.write');

  if (!project) {
    return (
      <div className="rounded-lg border border-line bg-card">
        <EmptyState
          icon={FolderKanban}
          title="Project not found"
          message="This project may have been removed or the link is incorrect."
          action={
            <Link to="/dashboard/projects" className="text-sm text-accent hover:underline">
              Back to projects
            </Link>
          }
        />
      </div>
    );
  }

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await projectService.remove(project.id);
      toast(`Project "${project.name}" was deleted.`);
      setDeleteOpen(false);
      navigate('/dashboard/projects');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('/dashboard/projects')} className="flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink">
        <ArrowLeft size={14} /> All projects
      </button>
      <ProjectDetailsHeader
        project={project}
        manager={users.find((u) => u.id === project.managerId)}
        onEdit={canWrite ? () => setEditOpen(true) : undefined}
        onDelete={canWrite ? () => setDeleteOpen(true) : undefined}
      />
      <ProjectWorkflow project={project} />
      <ProjectTabs project={project} />
      <Can permission="projects.write">
        <CreateProjectModal
          controlledOpen={editOpen}
          onCloseControlled={() => setEditOpen(false)}
          initialData={project}
          title="Edit Project"
          submitLabel="Save Changes"
          onCreate={async (data) => {
            try {
              await projectService.update(project.id, data);
              toast('Project updated.');
              setEditOpen(false);
            } catch (error) {
              toast(error.message, 'error');
            }
          }}
        />
      </Can>
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void confirmDelete()}
        title="Delete project"
        message={`Delete "${project.name}" and its project record? This cannot be undone.`}
        saving={saving}
      />
    </div>
  );
}
