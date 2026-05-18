import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserPlus, 
  CheckCircle, 
  TrendingUp, 
  HelpCircle, 
  Flame, 
  Briefcase, 
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { leadService } from '../services/leadService';
import { useAuthStore } from '../store/authStore';
import { Lead } from '../types';

export default function Dashboard() {
  const { user } = useAuthStore();

  // Fetch leads with default filters
  const { data, isLoading, error } = useQuery({
    queryKey: ['leads', { limit: 100 }],
    queryFn: () => leadService.getLeads({ limit: 100 }),
  });

  const leads = data?.data || [];

  // Calculate metrics
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const contactedLeads = leads.filter((l) => l.status === 'Contacted').length;
  const qualifiedLeads = leads.filter((l) => l.status === 'Qualified').length;
  const lostLeads = leads.filter((l) => l.status === 'Lost').length;

  const conversionRate = totalLeads > 0 
    ? Math.round((qualifiedLeads / (totalLeads - newLeads)) * 100) || 0
    : 0;

  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  };

  // Stat Card Configs
  const stats = [
    {
      title: 'Total Active Leads',
      value: isLoading ? '...' : totalLeads,
      icon: Users,
      color: 'from-brand-500 to-indigo-500',
      description: user?.role === 'Sales' ? 'Assigned specifically to you' : 'Global system database leads',
      shadow: 'shadow-brand-500/10',
    },
    {
      title: 'New Pipelines',
      value: isLoading ? '...' : newLeads,
      icon: Flame,
      color: 'from-sky-500 to-blue-500',
      description: 'Awaiting primary contact',
      shadow: 'shadow-sky-500/10',
    },
    {
      title: 'Qualified Partners',
      value: isLoading ? '...' : qualifiedLeads,
      icon: CheckCircle,
      color: 'from-emerald-500 to-teal-500',
      description: 'High conversion intent',
      shadow: 'shadow-emerald-500/10',
    },
    {
      title: 'Lead Conversion',
      value: isLoading ? '...' : `${conversionRate}%`,
      icon: TrendingUp,
      color: 'from-amber-500 to-orange-500',
      description: 'Ratio of Qualified vs Contacted',
      shadow: 'shadow-amber-500/10',
    },
  ];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] glass-card border border-rose-500/20 dark:border-rose-500/10 p-8 rounded-3xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/20 flex items-center justify-center text-rose-500 border border-rose-100 dark:border-rose-900/30">
          <TrendingDown className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Failed to Load Dashboard Data</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">
          There was an error communicating with the node server. Please ensure MongoDB is running and your JWT token is valid.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-semibold shadow-md shadow-brand-500/20 transition-all duration-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* 1. Welcome Card Banner */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden"
      >
        <div className="space-y-2 relative z-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Manage your leads, close the deals.
          </h2>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-xl">
            Welcome to the Smart Leads agent hub. You are logged in as a{' '}
            <span className="font-bold text-brand-500 dark:text-brand-400">{user?.role} User</span>.
            {user?.role === 'Admin' 
              ? ' You have full privileges to configure records, assign leads, adjust roles, and export telemetry.' 
              : ' You can create pipelines, log updates, and edit leads assigned to your queue.'}
          </p>
        </div>

        <div className="flex gap-3 shrink-0 relative z-10">
          <Link
            to="/leads?create=true"
            className="flex items-center gap-2 px-5 py-3 bg-brand-500 hover:bg-brand-600 active:scale-[0.98] text-white rounded-xl font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-500/35 transition-all duration-200"
          >
            <UserPlus className="w-5 h-5" />
            Quick Lead
          </Link>
          <Link
            to="/analytics"
            className="flex items-center gap-2 px-5 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-all duration-200"
          >
            View Analytics
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>

      {/* 2. Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="glass-card-interactive rounded-2xl p-5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">
                  {stat.title}
                </span>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                </h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-450 leading-relaxed max-w-[160px]">
                  {stat.description}
                </p>
              </div>

              <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr ${stat.color} text-white shadow-lg ${stat.shadow}`}>
                <Icon className="w-5 h-5 animate-pulse" />
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* 3. Columns Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Leads Feed (Takes 2 columns) */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Recent Pipelines
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                The latest prospects added to your sales channels.
              </p>
            </div>
            <Link
              to="/leads"
              className="text-sm font-bold text-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1"
            >
              All Leads
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3.5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          ) : recentLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-2">
              <HelpCircle className="w-8 h-8 text-slate-400" />
              <p className="text-sm font-semibold text-slate-555 dark:text-slate-400">No active pipelines found</p>
              <p className="text-xs text-slate-400 dark:text-slate-455">Add your first lead using the Quick Add button above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((lead: Lead) => (
                <Link
                  key={lead._id}
                  to={`/leads?id=${lead._id}`}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-100/50 dark:hover:bg-dark-950/30 border border-transparent hover:border-slate-150 dark:hover:border-slate-800/40 transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-dark-950/40 border border-slate-200/50 dark:border-slate-800/30 text-slate-600 dark:text-slate-400 font-semibold group-hover:scale-95 transition-transform">
                      {lead.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {lead.name}
                      </h4>
                      <p className="text-xs text-slate-400 dark:text-slate-455 mt-0.5">
                        {lead.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Source Badges */}
                    <span className="hidden sm:inline-flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-950/20 border border-slate-200/30 dark:border-slate-800/20">
                      {lead.source}
                    </span>

                    {/* Status Badge */}
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      lead.status === 'Qualified'
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/20'
                        : lead.status === 'Contacted'
                          ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 border border-amber-100 dark:border-amber-900/20'
                          : lead.status === 'Lost'
                            ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/20'
                            : 'bg-sky-50 dark:bg-sky-950/20 text-sky-655 dark:text-sky-400 border border-sky-100 dark:border-sky-900/20'
                    }`}>
                      {lead.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        {/* Right Column: Platform Info Quick Actions (Takes 1 column) */}
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-brand-500 animate-pulse" />
              Agent Hub Insights
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              Smart Leads is structured using clean engineering standards. Explore key facets of your client database inside the platform:
            </p>

            <ul className="space-y-3.5">
              <li className="flex items-start gap-2.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                <div>
                  <strong className="text-slate-800 dark:text-slate-200">Role-Based Gateways (RBAC)</strong>
                  <p className="text-slate-400 mt-0.5">Admins manage role definitions, assignments, and deletion. Sales focus onassigned queues.</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                <div>
                  <strong className="text-slate-800 dark:text-slate-200">Advanced Telemetry</strong>
                  <p className="text-slate-400 mt-0.5">Filter by sources and status on the Leads page, or drill deep using Recharts telemetry graphs.</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                <div>
                  <strong className="text-slate-800 dark:text-slate-200">JWT Security Token Rotation</strong>
                  <p className="text-slate-400 mt-0.5">Automatic access refresh mechanisms occur seamlessly under the hood without interrupting UX flow.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-55/30 dark:bg-dark-950/20 border border-slate-100 dark:border-slate-800/40 text-[11px] text-slate-400 dark:text-slate-455">
            Smart Leads Dashboard v1.0.0 MERN + TypeScript Architecture
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
