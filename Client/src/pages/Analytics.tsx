import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  CartesianGrid,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  PieChart as LucidePie, 
  TrendingUp, 
  Target, 
  Users, 
  AlertCircle, 
  HelpCircle,
  FileCheck,
  TrendingDown,
  Activity
} from 'lucide-react';

import { leadService } from '../services/leadService';
import { Lead } from '../types';

export default function Analytics() {
  // Fetch all leads for comprehensive metrics aggregation
  const { data, isLoading, isError } = useQuery({
    queryKey: ['analytics-leads'],
    queryFn: () => leadService.getLeads({ limit: 1000 }),
  });

  const leads = data?.data || [];

  // ============================================================
  // 1. DATA AGGREGATION & FORMATTING
  // ============================================================

  // Leads by Status
  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Leads by Source
  const sourceCounts = leads.reduce((acc, lead) => {
    acc[lead.source] = (acc[lead.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sourceData = Object.entries(sourceCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Monthly Lead Growth
  const monthlyCounts = leads.reduce((acc, lead) => {
    const date = new Date(lead.createdAt);
    const monthYear = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    acc[monthYear] = (acc[monthYear] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Sort monthly growth chronologically
  const monthlyData = Object.entries(monthlyCounts)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => {
      const dateA = new Date(`01 ${a.month}`);
      const dateB = new Date(`01 ${b.month}`);
      return dateA.getTime() - dateB.getTime();
    });

  // Basic Metrics
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const qualifiedLeads = leads.filter((l) => l.status === 'Qualified').length;
  const contactedLeads = leads.filter((l) => l.status === 'Contacted').length;
  const lostLeads = leads.filter((l) => l.status === 'Lost').length;

  const conversionRatio = totalLeads > 0 
    ? Math.round((qualifiedLeads / (totalLeads - newLeads)) * 100) || 0
    : 0;

  // Chart Styling Constants
  const STATUS_COLORS: Record<string, string> = {
    New: '#0ea5e9',       // Sky
    Contacted: '#f59e0b', // Amber
    Qualified: '#10b981', // Emerald
    Lost: '#ef4444',      // Rose
  };

  const SOURCE_COLORS = ['#8b5cf6', '#6366f1', '#3b82f6'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] glass-card p-8 rounded-3xl text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Failed to load analytics</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm">
          Could not communicate with the database. Please verify the MongoDB connection in your server settings.
        </p>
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
      {/* Header Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Platform Telemetry
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Drill deep into pipelines growth, conversion rates, and proportional source generation.
        </p>
      </div>

      {isLoading ? (
        // Loading State Skeletons
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-80 rounded-3xl skeleton-shimmer" />
            <div className="h-80 rounded-3xl skeleton-shimmer" />
          </div>
        </div>
      ) : leads.length === 0 ? (
        // Empty State
        <div className="flex flex-col items-center justify-center min-h-[50vh] glass-card p-8 rounded-3xl text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-dark-900 flex items-center justify-center text-slate-400">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">No Telemetry Available</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
            Analytics will populate dynamically once you add lead pipelines into the system.
          </p>
        </div>
      ) : (
        <>
          {/* 2. Key Telemetry Metrics Grid */}
          <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Conversion */}
            <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">Conversion Rate</span>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{conversionRatio}%</h3>
                <p className="text-[10px] text-slate-450">Qualified / (Total Active - New)</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Target className="w-5 h-5 animate-pulse" />
              </div>
            </motion.div>

            {/* Qualified count */}
            <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">Qualified Leads</span>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{qualifiedLeads}</h3>
                <p className="text-[10px] text-slate-455">High-intent conversion leads</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <FileCheck className="w-5 h-5" />
              </div>
            </motion.div>

            {/* Contacted count */}
            <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">Contacted Pipelines</span>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{contactedLeads}</h3>
                <p className="text-[10px] text-slate-455">Prospects logged and emailed</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </motion.div>

            {/* Global Active */}
            <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">Total Database Leads</span>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalLeads}</h3>
                <p className="text-[10px] text-slate-455">Total pipeline registries logged</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </motion.div>
          </motion.div>

          {/* 3. Charts Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chart 1: Monthly Growth (Takes 2 Columns) */}
            <motion.div
              variants={cardVariants}
              className="lg:col-span-2 glass-card rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Lead Growth</h3>
              </div>

              <div className="h-80 w-full text-xs">
                {monthlyData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400">Not enough data to map growth timeline</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.08)" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="count" 
                        stroke="#8b5cf6" 
                        strokeWidth={2.5}
                        fillOpacity={1} 
                        fill="url(#colorGrowth)" 
                        name="Leads Registered"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>

            {/* Chart 2: Leads by Status (Takes 1 Column) */}
            <motion.div
              variants={cardVariants}
              className="glass-card rounded-3xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2">
                <LucidePie className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Leads by Status</h3>
              </div>

              <div className="h-64 w-full flex items-center justify-center text-xs relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={STATUS_COLORS[entry.name] || '#94a3b8'} 
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                {/* Centered Total Indicator */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total</span>
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalLeads}</span>
                </div>
              </div>

              {/* Proportional Badge Legends */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                {statusData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-50/50 dark:bg-dark-950/20 border border-slate-100/40 dark:border-slate-800/20">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: STATUS_COLORS[entry.name] }}
                    />
                    <div className="truncate flex-1">
                      <span className="font-semibold block text-slate-850 dark:text-slate-200">{entry.name}</span>
                      <span className="text-[10px] text-slate-400">{entry.value} leads</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Chart 3: Proportional Lead Generation by Source */}
          <div className="grid grid-cols-1 gap-8">
            <motion.div
              variants={cardVariants}
              className="glass-card rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Proportional Channels Generation</h3>
              </div>

              <div className="h-80 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sourceData} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.08)" />
                    <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} fontSize={11} />
                    <YAxis stroke="#94a3b8" tickLine={false} fontSize={11} />
                    <Tooltip />
                    <Bar 
                      dataKey="value" 
                      radius={[8, 8, 0, 0]} 
                      name="Lead Registry Count"
                      maxBarSize={45}
                    >
                      {sourceData.map((_, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </motion.div>
  );
}
