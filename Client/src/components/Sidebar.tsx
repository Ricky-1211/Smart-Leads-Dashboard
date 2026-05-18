import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, BarChart3, Settings, ShieldAlert, LogOut, X, TrendingUp } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, clearAuth } = useAuthStore();
  const { addToast } = useToastStore();

  const handleLogout = () => {
    clearAuth();
    addToast('Logged out successfully', 'info');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/leads', label: 'Leads', icon: Users },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  // Admin-only items
  if (user?.role === 'Admin') {
    navItems.splice(2, 0, { to: '/users', label: 'Manage Users', icon: ShieldAlert });
  }

  return (
    <>
      {/* Backdrop overlay for mobile sidebar */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-72 h-screen border-r border-slate-200/50 dark:border-slate-800/40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-md shadow-brand-500/20">
              <TrendingUp className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Smart Leads
              </h1>
     
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20 dark:shadow-brand-500/10'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/40 hover:text-slate-950 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Card / Logout */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-dark-950/40 border border-slate-100 dark:border-slate-800/20 mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 font-bold text-base shrink-0">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-850 dark:text-slate-100 truncate">
                {user?.name}
              </p>
              <span className={`inline-flex items-center px-2 py-0.5 mt-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                user?.role === 'Admin'
                  ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30'
                  : 'bg-indigo-50 dark:bg-indigo-950/20 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-900/30'
              }`}>
                {user?.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2.5 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-450 dark:hover:bg-rose-950/15 border border-transparent hover:border-rose-150 dark:hover:border-rose-900/20 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
