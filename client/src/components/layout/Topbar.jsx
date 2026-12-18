import { useRef } from 'react';
import { Database, Menu, Plus, Search } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ThemeToggle from '../common/ThemeToggle';

const getPageHeading = (pathname) => {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      subtitle: 'Live job search pipeline powered by MongoDB Atlas',
    };
  }
  if (pathname === '/applications') {
    return {
      title: 'My Applications',
      subtitle: 'Search, filter, and manage every submitted role',
    };
  }
  if (pathname === '/applications/new') {
    return {
      title: 'New Application',
      subtitle: 'Record a new opportunity in CareerTrack',
    };
  }
  if (pathname.startsWith('/applications/') && pathname.endsWith('/edit')) {
    return {
      title: 'Edit Application',
      subtitle: 'Update status, interview date, or notes',
    };
  }
  if (pathname.startsWith('/applications/')) {
    return {
      title: 'Application Details',
      subtitle: 'Complete role overview and timeline',
    };
  }
  if (pathname === '/interviews') {
    return {
      title: 'Interviews',
      subtitle: 'Upcoming interview schedule in chronological order',
    };
  }
  if (pathname === '/analytics') {
    return {
      title: 'Analytics',
      subtitle: 'Real-time funnel conversion and compensation metrics',
    };
  }
  if (pathname === '/settings') {
    return {
      title: 'Settings',
      subtitle: 'API health diagnostics and workspace configuration',
    };
  }
  return {
    title: 'CareerTrack',
    subtitle: 'Job Application Management System',
  };
};

const Topbar = ({ dbStatus, onOpenMobileMenu }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef(null);
  const urlSearch =
    location.pathname === '/applications' ? searchParams.get('search') || '' : '';

  const heading = getPageHeading(location.pathname);

  const statusPill = (() => {
    if (dbStatus === 'connected') {
      return {
        wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
        label: 'MongoDB Connected',
      };
    }
    if (dbStatus === 'checking') {
      return {
        wrapper: 'border-violet-200 bg-violet-50 text-violet-700',
        dot: 'bg-violet-400',
        label: 'Checking API...',
      };
    }
    return {
      wrapper: 'border-rose-200 bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
      label: 'API / DB Offline',
    };
  })();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = searchInputRef.current?.value.trim() || '';
    navigate(
      trimmed
        ? `/applications?search=${encodeURIComponent(trimmed)}`
        : '/applications'
    );
  };

  return (
    <header className="sticky top-0 z-20 border-b border-violet-100 bg-white/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-violet-100 bg-violet-50/70 text-violet-700 transition hover:bg-violet-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {heading.title}
            </h1>
            <p className="hidden text-xs text-slate-500 sm:block">{heading.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle compact />
          <form
            key={`${location.pathname}:${urlSearch}`}
            onSubmit={handleQuickSearch}
            className="relative hidden md:block"
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="search"
              defaultValue={urlSearch}
              placeholder="Search company or role..."
              className="w-56 rounded-xl border border-violet-100 bg-violet-50/40 py-2 pr-3 pl-9 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:w-64 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
            />
          </form>

          <span
            title="Live backend and MongoDB Atlas status"
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium xl:inline-flex ${statusPill.wrapper}`}
          >
            <Database className="h-3.5 w-3.5" />
            <span className={`h-1.5 w-1.5 rounded-full ${statusPill.dot}`} />
            {statusPill.label}
          </span>

          <Link
            to="/applications/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
