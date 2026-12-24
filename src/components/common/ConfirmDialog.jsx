import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', tone = 'danger', saving = false }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant={tone} onClick={onConfirm} disabled={saving}>
            {saving ? 'Working...' : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bad-soft">
          <AlertTriangle size={16} className="text-bad" />
        </div>
        <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
      </div>
    </Modal>
  );
}
