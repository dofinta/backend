import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, HelpCircle, Menu, User, Settings as SettingsIcon, LogOut, Check, Users, AlertTriangle, ClipboardCheck } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS_EXTENDED } from '@/services/permissions';
import { timeAgo } from '../../utils/formatDate';
import { useStore } from '../../hooks/useDashboardData';
import { notificationService } from '../../services/dataStore';

const dropdownMotion = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.14, ease: 'easeOut' },
};

function useClickOutside(onOutside) {
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onOutside(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onOutside]);
  return ref;
}

function NotificationBell() {
  const { notifications } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const unread = (notifications || []).filter((n) => !n.read).length;
  const kindIcon = { employee: Users, assessment: ClipboardCheck, gap: AlertTriangle, role: Check, system: Bell };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-md p-2 text-ink-muted transition-colors hover:bg-elevated hover:text-ink" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
        <Bell size={17} strokeWidth={1.8} />
        {unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div {...dropdownMotion} className="fixed inset-x-3 top-16 z-40 overflow-hidden rounded-lg border border-line bg-card shadow-xl shadow-black/40 sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-80">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-sm font-semibold text-ink">Notifications</p>
              {unread > 0 && <button onClick={() => notificationService.markAllRead()} className="text-xs text-accent hover:underline">Mark all read</button>}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {(notifications || []).length === 0 && <p className="px-4 py-6 text-center text-sm text-ink-faint">You're all caught up.</p>}
              {(notifications || []).slice(0, 20).map((n) => {
                const Icon = kindIcon[n.kind] ?? Bell;
                return (
                  <button key={n.id} onClick={() => notificationService.markRead(n.id)} className={`flex w-full gap-3 border-b border-line/60 px-4 py-3 text-left transition-colors last:border-0 hover:bg-elevated/60 ${n.read ? 'opacity-60' : ''}`}>
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-elevated"><Icon size={13} className="text-accent" /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{n.title}</span>
                      <span className="block text-xs leading-snug text-ink-muted">{n.body}</span>
                      <span className="mt-0.5 block text-[10px] text-ink-faint">{timeAgo(n.createdAt)}</span>
                    </span>
                    {!n.read && <span className="ml-auto mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const navigate = useNavigate();
  const { user, profile, role, signOut } = useAuth();
  const displayUser = profile ?? { name: user?.displayName || user?.email?.split('@')[0] || 'Workspace User', email: user?.email ?? '', avatarUrl: user?.photoURL ?? null };
  const items = [
    { icon: User, label: 'My Profile', to: '/dashboard/settings' },
    { icon: SettingsIcon, label: 'Account Settings', to: '/dashboard/settings' },
  ];
  const handleSignOut = async () => { setOpen(false); await signOut(); navigate('/login', { replace: true }); };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-md px-1.5 py-1 transition-colors hover:bg-elevated" aria-label="Open profile menu">
        <Avatar user={displayUser } size="md" />
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-medium leading-tight text-ink">{(displayUser ).name}</span>
          <span className="block text-[11px] leading-tight text-ink-faint">{(ROLE_LABELS_EXTENDED )[role]}</span>
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div {...dropdownMotion} className="absolute right-0 top-12 z-40 w-52 overflow-hidden rounded-lg border border-line bg-card shadow-xl shadow-black/40">
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-sm font-medium text-ink">{(displayUser ).name}</p>
              <p className="truncate text-xs text-ink-faint">{(displayUser ).email}</p>
            </div>
            <div className="py-1.5">
              {items.map((item) => (
                <button key={item.label} onClick={() => { setOpen(false); navigate(item.to); }} className="flex w-full items-center gap-2.5 px-4 py-1.5 text-left text-sm text-ink-muted transition-colors hover:bg-elevated hover:text-ink">
                  <item.icon size={14} className="text-ink-faint" /> {item.label}
                </button>
              ))}
            </div>
            <div className="border-t border-line py-1.5">
              <button onClick={() => void handleSignOut()} className="flex w-full items-center gap-2.5 px-4 py-1.5 text-left text-sm text-bad transition-colors hover:bg-elevated">
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardHeader({ breadcrumb, onOpenMobileNav, collapsed }) {
  return (
    <header className={`fixed inset-x-0 top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur transition-[left] duration-200 sm:px-6 ${collapsed ? 'lg:left-[68px]' : 'lg:left-60'}`}>
      <button onClick={onOpenMobileNav} className="rounded-md p-2 text-ink-muted transition-colors hover:bg-elevated hover:text-ink lg:hidden" aria-label="Open menu"><Menu size={18} /></button>
      {breadcrumb && (
        <p className="hidden whitespace-nowrap text-sm text-ink-faint sm:block">
          {breadcrumb.root} <span className="mx-1 text-line">/</span> <span className="font-medium text-ink">{breadcrumb.page}</span>
        </p>
      )}
      <div className="flex flex-1 items-center justify-end gap-2">
        <button className="hidden rounded-md p-2 text-ink-muted transition-colors hover:bg-elevated hover:text-ink sm:block" aria-label="Help"><HelpCircle size={17} strokeWidth={1.8} /></button>
        <NotificationBell />
        <div className="mx-1 hidden h-5 w-px bg-line sm:block" />
        <ProfileMenu />
      </div>
    </header>
  );
}
