import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Loader2 } from 'lucide-react';
import DashboardSidebar from './DashboardSidebar';
import DashboardHeader from './DashboardHeader';
import { useSidebar } from '../../hooks/useSidebar';
import { useStore } from '../../hooks/useDashboardData';

const pageTitles = {
  '/dashboard': ['Workspace', 'Overview'],
  '/dashboard/employees': ['Talent', 'Employee Profiles'],
  '/dashboard/roles': ['Talent', 'Role Requirements'],
  '/dashboard/skills': ['Talent', 'Skills Catalog'],
  '/dashboard/assessments': ['Development', 'Skills Assessments'],
  '/dashboard/gaps': ['Development', 'Skills Gaps'],
  '/dashboard/reports': ['Insights', 'Reports & Analytics'],
  '/dashboard/team': ['Governance', 'Users & Access'],
  '/dashboard/activity': ['Governance', 'Activity Logs'],
  '/dashboard/settings': ['Governance', 'Settings'],
};

export default function DashboardLayout() {
  const sidebar = useSidebar();
  const { gaps, loading, syncError } = useStore();
  const openGaps = gaps.filter((g) => g.status === 'open' || g.status === 'in_progress').length;
  const location = useLocation();

  if (location.pathname === '/') return <Navigate to="/dashboard" replace />;

  const employeeDetail = location.pathname.match(/^\/dashboard\/employees\/[^/]+$/);
  const roleDetail = location.pathname.match(/^\/dashboard\/roles\/[^/]+$/);
  const breadcrumb = employeeDetail
    ? { root: 'Talent', page: 'Employee Profile' }
    : roleDetail
    ? { root: 'Talent', page: 'Role Profile' }
    : (() => {
        const t = pageTitles[location.pathname];
        return t ? { root: t[0], page: t[1] } : { root: 'Workspace', page: 'Overview' };
      })();

  return (
    <div className="min-h-screen bg-base">
      <DashboardSidebar
        collapsed={sidebar.collapsed}
        onToggleCollapse={sidebar.toggleCollapsed}
        mobileOpen={sidebar.mobileOpen}
        onCloseMobile={sidebar.closeMobile}
        openGaps={openGaps}
      />
      <div className={`flex min-h-screen flex-col pt-14 transition-[padding] duration-200 ${sidebar.collapsed ? 'lg:pl-[68px]' : 'lg:pl-60'}`}>
        <DashboardHeader breadcrumb={breadcrumb} onOpenMobileNav={sidebar.openMobile} collapsed={sidebar.collapsed} />
        <main className="flex-1 bg-surface px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mx-auto max-w-7xl"
          >
            {syncError && (
              <div className="mb-4 flex items-start gap-2 rounded-md border border-bad/30 bg-bad-soft px-4 py-3 text-xs text-bad">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <span>Firestore sync error: {syncError}. Check your Firestore rules and project configuration.</span>
              </div>
            )}
            {loading && !syncError && (
              <div className="mb-4 flex items-center gap-2 rounded-md border border-info/30 bg-info-soft px-4 py-3 text-xs text-info">
                <Loader2 size={15} className="animate-spin" />
                Loading workspace data from Firestore...
              </div>
            )}
            <Outlet />
          </motion.div>
        </main>
        <footer className="border-t border-line px-4 py-3 text-center text-[11px] text-ink-faint sm:px-6 lg:px-8">
          Dofinta - Workforce Skills & Talent Intelligence
        </footer>
      </div>
    </div>
  );
}
