import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  BookOpen,
  ClipboardCheck,
  AlertTriangle,
  BarChart3,
  Shield,
  ScrollText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { can, ROLE_LABELS_EXTENDED, ROUTE_PERMISSIONS } from '@/services/permissions';
import logo from '@/assets/Logo.png';
import favicon from '@/assets/Logo.png';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
      { to: '/dashboard/employees', icon: Users, label: 'Employee Profiles' },
      { to: '/dashboard/roles', icon: Briefcase, label: 'Role Requirements' },
      { to: '/dashboard/skills', icon: BookOpen, label: 'Skills Catalog' },
    ],
  },
  {
    label: 'Development',
    items: [
      { to: '/dashboard/assessments', icon: ClipboardCheck, label: 'Skills Assessments' },
      { to: '/dashboard/gaps', icon: AlertTriangle, label: 'Skills Gaps', countKey: 'openGaps' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/dashboard/reports', icon: BarChart3, label: 'Reports & Analytics' },
    ],
  },
  {
    label: 'Governance',
    items: [
      { to: '/dashboard/team', icon: Shield, label: 'Users & Access' },
      { to: '/dashboard/activity', icon: ScrollText, label: 'Activity Logs' },
      { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export function OdevicoLogo({ compact = false }) {
  return (
    <Link to="/dashboard" className="flex items-center overflow-hidden" aria-label="Dofinta home">
      <img
        src={compact ? favicon : logo}
        alt="Dofinta"
        className={compact ? 'h-8 w-8 shrink-0 object-contain' : 'h-8 max-w-[160px] shrink-0 object-contain'}
      />
    </Link>
  );
}

export default function DashboardSidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile, openGaps }) {
  const { role, user, signOut, busy } = useAuth();
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(role, ROUTE_PERMISSIONS[item.to] )),
  })).filter((group) => group.items.length > 0);

  const nav = (
    <nav className="flex-1 overflow-y-auto px-2 py-3">
      {visibleGroups.map((group) => (
        <div key={group.label} className="mb-4">
          {!collapsed && (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">{group.label}</p>
          )}
          {collapsed && <div className="mx-3 mb-2 border-t border-line" />}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const badge = item.countKey === 'openGaps' && openGaps > 0 ? openGaps : null;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors duration-150 ${
                        collapsed ? 'justify-center' : ''
                      } ${isActive ? 'bg-accent-soft font-medium text-accent' : 'text-ink-muted hover:bg-elevated hover:text-ink'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-accent" />}
                        <item.icon size={16} strokeWidth={1.8} className="shrink-0" />
                        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                        {!collapsed && badge && (
                          <span className="rounded bg-accent px-1.5 py-px text-[10px] font-semibold text-white">{badge}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const collapseToggle = (
    <div className={`hidden border-t border-line p-2 lg:block ${collapsed ? 'px-2' : ''}`}>
      <button
        onClick={onToggleCollapse}
        className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-ink-faint transition-colors hover:bg-elevated hover:text-ink ${collapsed ? 'justify-center' : ''}`}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </div>
  );

  const accountFooter = (
    <div className={`border-t border-line p-2 ${collapsed ? 'px-2' : ''}`}>
      {!collapsed && (
        <div className="px-3 pb-2 pt-1">
          <p className="truncate text-xs font-medium text-ink">{user?.displayName || user?.email?.split('@')[0] || 'Workspace User'}</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wide text-ink-faint">{(ROLE_LABELS_EXTENDED )[role]}</p>
        </div>
      )}
      <button
        onClick={() => void signOut()}
        disabled={busy}
        title="Sign out"
        className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-ink-faint transition-colors hover:bg-elevated hover:text-bad disabled:opacity-50 ${collapsed ? 'justify-center' : ''}`}
      >
        <LogOut size={15} />
        {!collapsed && <span>Sign out</span>}
      </button>
    </div>
  );

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-sidebar transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className={`flex h-14 items-center border-b border-line px-4 ${collapsed ? 'justify-center px-2' : ''}`}>
          <OdevicoLogo compact={collapsed} />
        </div>
        {nav}
        {accountFooter}
        {collapseToggle}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-line bg-sidebar">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <OdevicoLogo />
              <button onClick={onCloseMobile} className="rounded-md p-1.5 text-ink-muted hover:bg-elevated hover:text-ink" aria-label="Close menu">
                <X size={16} />
              </button>
            </div>
            {nav}
            {accountFooter}
          </aside>
        </div>
      )}
    </>
  );
}
