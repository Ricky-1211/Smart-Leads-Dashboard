import { motion } from 'framer-motion';
import { 
  User, 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Database, 
  Activity, 
  ShieldAlert, 
  Server,
  FileCheck
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDarkMode } from '../hooks/useDarkMode';

export default function Settings() {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useDarkMode();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          System Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review profile details, adjust visual palettes, and monitor database telemetry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Profile Summary (2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Agent Profile */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <User className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Agent Credentials</h3>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</span>
                  <span className="text-sm font-bold text-slate-850 dark:text-slate-200 mt-1 block">{user?.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                  <span className="text-sm font-bold text-slate-850 dark:text-slate-200 mt-1 block">{user?.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Access Role</span>
                  <div className="pt-1">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                      user?.role === 'Admin'
                        ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500 border-rose-100 dark:border-rose-900/30'
                        : 'bg-indigo-50 dark:bg-indigo-950/20 text-brand-500 border-brand-100 dark:border-brand-900/30'
                    }`}>
                      {user?.role}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registration Timestamp</span>
                  <span className="text-sm font-bold text-slate-850 dark:text-slate-200 mt-1 block">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Section 2: Theme Settings */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sun className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Theme & UI Preferences</h3>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-sm text-slate-800 dark:text-slate-200">SaaS Interface Color Theme</strong>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Toggle between our obsidian slate dark mode or bright light theme.</p>
              </div>

              {/* Light/Dark Toggle Slider Buttons */}
              <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-dark-950 border border-slate-200/50 dark:border-slate-800 shrink-0">
                <button
                  onClick={theme === 'dark' ? toggleTheme : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    theme === 'light'
                      ? 'bg-white text-slate-805 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </button>
                <button
                  onClick={theme === 'light' ? toggleTheme : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    theme === 'dark'
                      ? 'bg-dark-900 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: System telemetry/status (1 Column) */}
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
              <SettingsIcon className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">API Parameters</h3>
            </div>

            <ul className="space-y-4 text-xs">
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 border border-emerald-100/50 dark:border-emerald-900/30 flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold block text-slate-800 dark:text-slate-200">MongoDB Connection</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-450 font-bold uppercase tracking-wider mt-0.5 block">ONLINE</span>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 border border-emerald-100/50 dark:border-emerald-900/30 flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold block text-slate-800 dark:text-slate-200">Server Heartbeat</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-450 font-bold uppercase tracking-wider mt-0.5 block">ACTIVE (200 OK)</span>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-950/20 text-brand-500 border border-brand-100/50 dark:border-brand-900/30 flex items-center justify-center shrink-0">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold block text-slate-800 dark:text-slate-200">Environment Node</span>
                  <span className="text-[10px] text-slate-455 block mt-0.5">development / local-api</span>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-950/20 text-brand-500 border border-brand-100/50 dark:border-brand-900/30 flex items-center justify-center shrink-0">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold block text-slate-800 dark:text-slate-200">Express Port</span>
                  <span className="text-[10px] text-slate-455 block mt-0.5">http://localhost:5000</span>
                </div>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
