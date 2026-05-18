import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ToastContainer from '../components/ToastContainer';

export default function DashboardLayout() {
  const { isAuthenticated } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Protected Route Guard: If not logged in, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-slate-100 flex transition-colors duration-300">
      {/* 1. Sidebar Panel */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* 2. Main Page Container */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0 min-h-screen">
        {/* Header bar */}
        <Header onMenuToggle={() => setIsSidebarOpen((prev) => !prev)} />

        {/* Ambient background blur orbs for premium aesthetics */}
        <div className="relative flex-1 overflow-x-hidden overflow-y-auto px-6 py-8">
          <div className="glow-orb w-[300px] h-[300px] bg-brand-500 top-20 right-10" />
          <div className="glow-orb w-[250px] h-[250px] bg-indigo-500 bottom-10 left-10" />

          {/* Router Content Outlet */}
          <main className="relative z-10 max-w-7xl mx-auto w-full">
            <Outlet />
          </main>
        </div>
      </div>

      {/* 3. Global Toast Notifications Container */}
      <ToastContainer />
    </div>
  );
}
