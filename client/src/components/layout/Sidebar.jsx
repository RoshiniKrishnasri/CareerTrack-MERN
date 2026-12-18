import {
  BarChart3,
  Briefcase,
  CalendarClock,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'My Applications', icon: FolderKanban },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/portal', label: 'Role Portals', icon: Users },
];

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-violet-600 text-white shadow-sm shadow-violet-200'
      : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
  }`;

const SidebarContent = ({ onNavigate }) => (
  <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
    <div>
      <div className="flex items-center justify-between px-2 pb-6">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-sm shadow-violet-200">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              CareerTrack
            </span>
            <span className="block text-[11px] font-medium text-violet-600">
              Application Tracker
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-1.5" aria-label="Sidebar navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={navClass}>
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 transition group-hover:text-violet-600'
                  }`}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-purple-50/70 p-4">
      <p className="text-xs font-semibold text-slate-800">Track Every Opportunity</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">
        Log applications, interview rounds, and status changes directly to MongoDB Atlas.
      </p>
      <Link
        to="/applications/new"
        onClick={onNavigate}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-violet-700"
      >
        <Plus className="h-3.5 w-3.5" />
        Add Application
      </Link>
    </div>
  </div>
);

const Sidebar = ({ mobileOpen, onClose }) => (
  <>
    <aside className="hidden border-r border-violet-100 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
      <SidebarContent />
    </aside>

    {mobileOpen && (
      <div className="fixed inset-0 z-50 flex lg:hidden">
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 w-72 max-w-[85vw] border-r border-violet-100 bg-white shadow-xl">
          <SidebarContent onNavigate={onClose} />
        </aside>
      </div>
    )}
  </>
);

export default Sidebar;
