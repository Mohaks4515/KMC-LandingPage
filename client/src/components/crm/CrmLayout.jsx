import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sparkles,
  CalendarClock,
  FileSpreadsheet,
  GraduationCap,
  Building2,
  UserCog,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { crmApi } from '../../api/crmApi';
import { useToast } from '../../context/ToastContext';

export function CrmLayout() {
  const { user, logout, isAdmin, isManagerOrAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => {
    crmApi
      .getDashboardStats()
      .then((res) => setOverdueCount(res.cards?.overdueFollowUps || 0))
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out of KMC CRM.');
    navigate('/CRM/login', { replace: true });
  };

  const navItems = [
    { to: '/CRM/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/CRM/leads', label: 'All Leads', icon: Users, show: true, exact: true },
    { to: '/CRM/leads?status=New', label: 'New Enquiries', icon: Sparkles, show: true },
    { to: '/CRM/followups', label: 'Follow-ups', icon: CalendarClock, show: true, badge: overdueCount },
    { to: '/CRM/applications', label: 'Applications', icon: FileSpreadsheet, show: true },
    { to: '/CRM/students', label: 'Students', icon: GraduationCap, show: true },
    { to: '/CRM/universities', label: 'Universities', icon: Building2, show: true },
    { to: '/CRM/team', label: 'Counsellors / Team', icon: UserCog, show: isManagerOrAdmin },
    { to: '/CRM/reports', label: 'Reports & Analytics', icon: BarChart3, show: true },
    { to: '/CRM/settings', label: 'Settings', icon: Settings, show: isAdmin },
  ].filter((item) => item.show);

  const isNavItemActive = (item) => {
    const currentFull = location.pathname + location.search;
    if (item.to.includes('?')) {
      return currentFull === item.to;
    }
    if (item.exact) {
      return location.pathname === item.to && !location.search.includes('status=New');
    }
    return location.pathname.startsWith(item.to);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-navy text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/CRM/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal text-white">
            <GraduationCap className="h-5 w-5 text-gold" />
          </div>
          <div>
            <span className="block font-display text-sm font-extrabold text-white">
              KMC Edutech
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-gold">
              Admissions CRM
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="CRM Sidebar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-royal text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg px-3.5 py-2 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-navy lg:hidden"
              aria-label="Open CRM menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-bold text-navy sm:text-base">
              KMC Edutech Admissions Workspace
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/CRM/followups?bucket=overdue"
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
            >
              <Bell className="h-4 w-4 text-royal" />
              <span className="hidden sm:inline">Overdue</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  overdueCount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {overdueCount}
              </span>
            </Link>

            <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-canvas px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-gold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-navy leading-none">{user?.name}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-royal leading-none">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
