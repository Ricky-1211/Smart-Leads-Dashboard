import { Menu, Sun, Moon, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDarkMode } from '../hooks/useDarkMode';

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useDarkMode();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="flex items-center justify-between h-20 px-6 border-b border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-dark-900/40 backdrop-blur-md sticky top-0 z-30">
      {/* Left side: Hamburger Toggle & Greeting */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-2 -ml-2 rounded-xl lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            {getGreeting()}, {user?.name.split(' ')[0]}! <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Here's what's happening with your leads today.
          </p>
        </div>
      </div>

      {/* Right side: Tools & Profile */}
      <div className="flex items-center gap-4">

        {/* Premium Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all duration-300 hover:rotate-12"
          aria-label="Toggle Dark Mode"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-500" />
          )}
        </button>

        {/* Quick User Avatar */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200/50 dark:border-slate-800/40">
          <div className="flex flex-col text-right hidden sm:block">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {user?.name}
            </span>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {user?.role}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-500 p-[1.5px] shadow-md shadow-brand-500/10">
            <div className="w-full h-full rounded-[10px] bg-white dark:bg-dark-900 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm">
              {user?.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
