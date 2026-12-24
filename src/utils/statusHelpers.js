export function formatRole(role) {
  switch (role) {
    case 'administrator': return 'Administrator';
    case 'hr_manager': return 'HR Manager';
    case 'department_manager': return 'Department Manager';
    case 'employee': return 'Employee';
    default: return role || 'Unknown';
  }
}

export function formatStatus(status) {
  return String(status || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const STATUS = {
  active: { label: 'Active', className: 'bg-[#6B8F71]/10 text-[#6B8F71]' },
  inactive: { label: 'Inactive', className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' },
  on_leave: { label: 'On Leave', className: 'bg-[#D9A557]/10 text-[#D9A557]' },
  draft: { label: 'Draft', className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' },
  archived: { label: 'Archived', className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' },
  scheduled: { label: 'Scheduled', className: 'bg-[#D9A557]/10 text-[#D9A557]' },
  in_progress: { label: 'In Progress', className: 'bg-[#5B8FB9]/10 text-[#5B8FB9]' },
  completed: { label: 'Completed', className: 'bg-[#6B8F71]/10 text-[#6B8F71]' },
  cancelled: { label: 'Cancelled', className: 'bg-[#D95C5C]/10 text-[#D95C5C]' },
  open: { label: 'Open', className: 'bg-[#D95C5C]/10 text-[#D95C5C]' },
  resolved: { label: 'Resolved', className: 'bg-[#6B8F71]/10 text-[#6B8F71]' },
  deferred: { label: 'Deferred', className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' },
};

export function statusMeta(status) {
  var meta = STATUS[String(status || '').toLowerCase()];
  if (meta) return meta;
  return { label: formatStatus(status), className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' };
}

export function priorityMeta(priority) {
  switch (String(priority || '').toLowerCase()) {
    case 'critical': return { label: 'Critical', className: 'bg-[#D95C5C]/10 text-[#D95C5C]' };
    case 'high': return { label: 'High', className: 'bg-[#D9A557]/10 text-[#D9A557]' };
    case 'medium': return { label: 'Medium', className: 'bg-[#5B8FB9]/10 text-[#5B8FB9]' };
    case 'low': return { label: 'Low', className: 'bg-[#6B8F71]/10 text-[#6B8F71]' };
    default: return { label: formatStatus(priority), className: 'bg-[#8A8A8A]/10 text-[#8A8A8A]' };
  }
}

export function proficiencyLabel(level) {
  var n = Number(level);
  if (!n) return '-';
  return 'L' + n;
}

export const ROLE_LABELS = {
  administrator: 'Administrator',
  hr_manager: 'HR Manager',
  department_manager: 'Department Manager',
  employee: 'Employee',
};
