import { Pencil, Trash2 } from 'lucide-react';
import Can from '../auth/Can';
import Button from './Button';

export default function CrudRowActions({ permission, permissionEdit = permission, permissionDelete = permission, onEdit, onDelete, name = 'record', disabled = false }) {
  return (
    <Can
      permission={permission}
      fallback={<span className="whitespace-nowrap text-xs text-ink-faint">Read only</span>}
    >
      <div className="flex items-center gap-1">
        {onEdit ? (
          <Can permission={permissionEdit}>
            <Button
              size="sm"
              variant="ghost"
              className="px-2"
              aria-label={`Edit ${name}`}
              title={`Edit ${name}`}
              onClick={onEdit}
              disabled={disabled}
            >
              <Pencil size={14} />
            </Button>
          </Can>
        ) : null}
        {onDelete ? (
          <Can permission={permissionDelete}>
            <Button
              size="sm"
              variant="ghost"
              className="px-2 text-bad hover:text-bad"
              aria-label={`Delete ${name}`}
              title={`Delete ${name}`}
              onClick={onDelete}
              disabled={disabled}
            >
              <Trash2 size={14} />
            </Button>
          </Can>
        ) : null}
      </div>
    </Can>
  );
}
