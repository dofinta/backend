import { useEffect, useState } from 'react';

export function useSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (mobileOpen) {
      const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [mobileOpen]);

  return { collapsed, toggleCollapsed: () => setCollapsed((c) => !c), mobileOpen, openMobile: () => setMobileOpen(true), closeMobile: () => setMobileOpen(false) };
}
