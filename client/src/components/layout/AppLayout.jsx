import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { checkHealth } from '../../services/jobService';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AppLayout = () => {
  const [dbStatus, setDbStatus] = useState('checking');
  const [healthData, setHealthData] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const verifyApi = useCallback(async () => {
    try {
      const result = await checkHealth();
      setHealthData(result);
      setDbStatus(result?.database?.connected ? 'connected' : 'offline');
    } catch {
      setHealthData(null);
      setDbStatus('offline');
    }
  }, []);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const result = await checkHealth();
        if (!active) return;
        setHealthData(result);
        setDbStatus(result?.database?.connected ? 'connected' : 'offline');
      } catch {
        if (active) {
          setHealthData(null);
          setDbStatus('offline');
        }
      }
    };

    run();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f5ff] text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          dbStatus={dbStatus}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet context={{ dbStatus, healthData, refreshHealth: verifyApi }} />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
