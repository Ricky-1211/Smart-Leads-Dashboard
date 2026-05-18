import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { TrendingUp } from 'lucide-react';
import ToastContainer from '../components/ToastContainer';

export default function AuthLayout() {
  const { isAuthenticated } = useAuthStore();

  // If already authenticated, redirect straight to the Dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-300">
      {/* Dynamic Glowing Ambient Orbs */}
      <div className="absolute w-[400px] h-[400px] rounded-full bg-brand-500/10 dark:bg-brand-500/15 blur-[120px] -top-20 -left-20 animate-pulse pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-[120px] -bottom-20 -right-20 animate-pulse pointer-events-none" />

      {/* Main Card Container */}
      <div className="w-full max-w-md relative z-10 flex flex-col items-center">
        {/* App Branding */}
        <div className="flex items-center gap-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-lg shadow-brand-500/35">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Smart Leads Dashboard
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-500">
              Enterprise Lead Management
            </p>
          </div>
        </div>

        {/* Child Form Card Outlet */}
        <div className="w-full rounded-3xl glass-card border p-8 shadow-xl">
          <Outlet />
        </div>
      </div>

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
}
