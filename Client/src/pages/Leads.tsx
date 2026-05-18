import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { CSVLink } from 'react-csv';
import { 
  Plus, 
  Search, 
  Download, 
  Eye, 
  Edit3, 
  Trash2, 
  HelpCircle, 
  Loader2, 
  X, 
  Calendar, 
  Mail, 
  FileText,
  UserCheck,
  TrendingUp,
  MapPin,
  Clock,
  UserMinus,
  Sparkles
} from 'lucide-react';

import { leadService } from '../services/leadService';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { useDebounce } from '../hooks/useDebounce';
import { Lead, LeadStatus, LeadSource, User } from '../types';
import Pagination from '../components/Pagination';

// Form validation schema
const leadFormSchema = z.object({
  name: z.string().min(1, 'Lead name is required').min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']),
  source: z.enum(['Website', 'Instagram', 'Referral']),
  notes: z.string().optional(),
  assignedTo: z.string().nullable().optional(),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

export default function Leads() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();

  // 1. Grid Filters & Pagination States
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [sortOption, setSortOption] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, sourceFilter, sortOption]);

  // 2. Fetch Leads Data with TanStack Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['leads', { status: statusFilter, source: sourceFilter, search: debouncedSearch, sort: sortOption, page: currentPage, limit }],
    queryFn: () => leadService.getLeads({ 
      status: statusFilter, 
      source: sourceFilter, 
      search: debouncedSearch, 
      sort: sortOption, 
      page: currentPage, 
      limit 
    }),
  });

  // Fetch ALL matching leads for CSV Export (Admin only)
  const { data: csvData } = useQuery({
    queryKey: ['leads-csv', { status: statusFilter, source: sourceFilter, search: debouncedSearch, sort: sortOption }],
    queryFn: () => leadService.getLeads({ 
      status: statusFilter, 
      source: sourceFilter, 
      search: debouncedSearch, 
      sort: sortOption,
      limit: 1000 // Large limit to fetch all matching results
    }),
    enabled: user?.role === 'Admin',
  });

  // Fetch Users for Assignment Dropdown (Admin only, or Sales to assign)
  const { data: usersResponse } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getUsers(),
  });

  const leads = data?.data || [];
  const systemUsers = usersResponse?.data || [];
  const totalPages = data?.meta?.pages || 1;

  // 3. Modals and Active Leads States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  // Check if routed with 'create=true' query parameter (Quick add)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('create') === 'true') {
      setIsFormOpen(true);
      // clean URL parameter after opening
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // 4. React Hook Form setups
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: '',
      email: '',
      status: 'New',
      source: 'Website',
      notes: '',
      assignedTo: '',
    },
  });

  // Handle opening Create Lead
  const handleOpenCreate = () => {
    setEditingLead(null);
    reset({
      name: '',
      email: '',
      status: 'New',
      source: 'Website',
      notes: '',
      assignedTo: user?.role === 'Sales' ? user.id : '',
    });
    setIsFormOpen(true);
  };

  // Handle opening Edit Lead
  const handleOpenEdit = (lead: Lead, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingLead(lead);
    reset({
      name: lead.name,
      email: lead.email,
      status: lead.status,
      source: lead.source,
      notes: lead.notes || '',
      assignedTo: lead.assignedTo?._id || lead.assignedTo?.id || '',
    });
    setIsFormOpen(true);
  };

  // Handle opening Delete Lead
  const handleOpenDelete = (lead: Lead, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedLead(lead);
    setIsDeleteOpen(true);
  };

  // Handle opening Lead Details
  const handleOpenDetail = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailOpen(true);
  };

  // 5. TanStack Query CRUD Mutations
  const createMutation = useMutation({
    mutationFn: leadService.createLead,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsFormOpen(false);
      addToast(`Lead "${res.data.name}" created successfully.`, 'success');
      reset();
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to create lead', 'error');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Lead> }) => 
      leadService.updateLead(id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsFormOpen(false);
      // Update selectedLead details if drawer is open
      if (selectedLead?._id === res.data._id) {
        setSelectedLead(res.data);
      }
      addToast(`Lead "${res.data.name}" updated successfully.`, 'success');
      setEditingLead(null);
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to update lead', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: leadService.deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsDeleteOpen(false);
      if (isDetailOpen && selectedLead) {
        setIsDetailOpen(false);
      }
      addToast('Lead deleted successfully.', 'success');
      setSelectedLead(null);
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to delete lead', 'error');
    },
  });

  // 6. Form Submission handler
  const onSubmitForm = (values: LeadFormValues) => {
    const formattedValues = {
      ...values,
      assignedTo: values.assignedTo === '' ? null : values.assignedTo,
    };

    if (editingLead) {
      updateMutation.mutate({ id: editingLead._id, data: formattedValues });
    } else {
      createMutation.mutate(formattedValues);
    }
  };

  // CSV Data parsing
  const getCsvData = () => {
    if (!csvData?.data) return [];
    return csvData.data.map((lead: Lead) => ({
      Name: lead.name,
      Email: lead.email,
      Status: lead.status,
      Source: lead.source,
      Notes: lead.notes || '',
      'Assigned To': lead.assignedTo?.name || 'Unassigned',
      'Created At': new Date(lead.createdAt).toLocaleDateString(),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Lead Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Log prospects, schedule conversions, and audit active sales streams.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* CSV Export Button (Admin Only) */}
          {user?.role === 'Admin' && csvData?.data && csvData.data.length > 0 && (
            <CSVLink
              data={getCsvData()}
              filename={`leads-export-${new Date().toISOString().slice(0,10)}.csv`}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-semibold text-sm transition-all duration-200"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </CSVLink>
          )}

          {/* Add Lead Button */}
          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.98] text-white font-semibold text-sm rounded-xl shadow-lg shadow-brand-500/25 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Advanced Filters Bar */}
      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
        {/* Search */}
        <div className="space-y-1.5 lg:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">
            Fuzzy Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="glass-input !pl-10 !py-2.5 w-full text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input !py-2.5 text-xs appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        {/* Source Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">
            Source
          </label>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="glass-input !py-2.5 text-xs appearance-none cursor-pointer"
          >
            <option value="all">All Sources</option>
            <option value="Website">Website</option>
            <option value="Instagram">Instagram</option>
            <option value="Referral">Referral</option>
          </select>
        </div>

        {/* Sort option */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400">
            Sort Order
          </label>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="glass-input !py-2.5 text-xs appearance-none cursor-pointer"
          >
            <option value="latest">Latest Created</option>
            <option value="oldest">Oldest Created</option>
          </select>
        </div>
      </div>

      {/* Leads Table Container */}
      <div className="glass-card rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 dark:border-slate-800/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-dark-900/45 border-b border-slate-200/50 dark:border-slate-800/40">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Name & Contact</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Source</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Assigned Agent</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Date Added</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/35">
              {isLoading ? (
                // 7. Loading Skeletons
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-32 bg-slate-200 dark:bg-dark-800 rounded mb-1.5" /><div className="h-3 w-40 bg-slate-150 dark:bg-dark-800/60 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-slate-200 dark:bg-dark-800 rounded-full" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-12 bg-slate-200 dark:bg-dark-800 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-5 w-24 bg-slate-200 dark:bg-dark-800 rounded-lg" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-20 bg-slate-200 dark:bg-dark-800 rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-8 w-24 bg-slate-200 dark:bg-dark-800 rounded-xl ml-auto" /></td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                // 8. Beautiful Empty State
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-4">
                      <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400">
                        <HelpCircle className="w-7 h-7" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">No Pipelines Found</h4>
                        <p className="text-xs text-slate-455">No lead entries match your current search and filter selections.</p>
                      </div>
                      {(statusFilter !== 'all' || sourceFilter !== 'all' || searchTerm !== '') && (
                        <button
                          onClick={() => {
                            setStatusFilter('all');
                            setSourceFilter('all');
                            setSearchTerm('');
                          }}
                          className="px-4 py-2 text-xs font-semibold text-brand-500 border border-brand-500/20 rounded-xl hover:bg-brand-500/5 transition-all"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map((lead: Lead) => (
                  <tr
                    key={lead._id}
                    onClick={() => handleOpenDetail(lead)}
                    className="hover:bg-slate-100/50 dark:hover:bg-dark-900/20 cursor-pointer transition-colors group"
                  >
                    {/* Name & Contact */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-950/20 text-brand-500 dark:text-brand-400 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-95 transition-transform">
                          {lead.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900 dark:text-white truncate block hover:underline">
                            {lead.name}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-455 truncate block">
                            {lead.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                        lead.status === 'Qualified'
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
                          : lead.status === 'Contacted'
                            ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
                            : lead.status === 'Lost'
                              ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30'
                              : 'bg-sky-50 dark:bg-sky-950/20 text-sky-655 dark:text-sky-400 border-sky-100 dark:border-sky-900/30'
                      }`}>
                        {lead.status}
                      </span>
                    </td>

                    {/* Source */}
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {lead.source}
                      </span>
                    </td>

                    {/* Assigned Agent */}
                    <td className="px-6 py-4">
                      {lead.assignedTo ? (
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-brand-500" />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {lead.assignedTo.name}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <UserMinus className="w-3.5 h-3.5" />
                          <span className="text-xs italic">Unassigned</span>
                        </div>
                      )}
                    </td>

                    {/* Date Added */}
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-400 dark:text-slate-455 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenDetail(lead)}
                          className="p-2 text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleOpenEdit(lead, e)}
                          className="p-2 text-brand-500 hover:text-brand-600 dark:hover:text-brand-400 rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950/15 transition-colors"
                          title="Edit Lead"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Admin-only Delete Actions */}
                        {user?.role === 'Admin' && (
                          <button
                            onClick={(e) => handleOpenDelete(lead, e)}
                            className="p-2 text-rose-500 hover:text-rose-600 dark:hover:text-rose-455 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paging Actions */}
        {!isLoading && totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        )}
      </div>

      {/* ============================================================ */}
      {/* 9. CREATE/EDIT LEAD MODAL OVERLAY */}
      {/* ============================================================ */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              className="w-full max-w-lg rounded-3xl glass-card border border-slate-200 dark:border-slate-800 shadow-2xl relative z-10 overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-dark-900/45">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {editingLead ? 'Edit Prospect Lead' : 'Log New Prospect'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {editingLead ? 'Modify lead qualifications and assign agents.' : 'Populate core qualifications for pipelines.'}
                  </p>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmitForm)} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Prospect Name</label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      className={`glass-input ${errors.name ? 'border-rose-500 focus:ring-rose-500/20' : ''}`}
                      {...register('name')}
                    />
                    {errors.name && <p className="text-xs text-rose-500 font-semibold">{errors.name.message}</p>}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
                    <input
                      type="email"
                      placeholder="jane@example.com"
                      className={`glass-input ${errors.email ? 'border-rose-500 focus:ring-rose-500/20' : ''}`}
                      {...register('email')}
                    />
                    {errors.email && <p className="text-xs text-rose-500 font-semibold">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</label>
                    <select className="glass-input appearance-none cursor-pointer pr-10" {...register('status')}>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>

                  {/* Source */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Source</label>
                    <select className="glass-input appearance-none cursor-pointer pr-10" {...register('source')}>
                      <option value="Website">Website</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                </div>

                {/* Assigned Agent (Admin-editable, Sales Locked) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned Agent</label>
                  {user?.role === 'Admin' ? (
                    <select className="glass-input appearance-none cursor-pointer pr-10" {...register('assignedTo')}>
                      <option value="">Unassigned</option>
                      {systemUsers.map((u: User) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-100 dark:bg-dark-950/40 border border-slate-200/50 dark:border-slate-800 text-xs">
                      <UserCheck className="w-4 h-4 text-brand-500 shrink-0" />
                      <span className="font-semibold text-slate-655 dark:text-slate-300">
                        Automatically assigned to you ({user?.name})
                      </span>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Notes & Logs</label>
                  <textarea
                    rows={3.5}
                    placeholder="Provide background, intent, budget constraints..."
                    className="glass-input resize-none py-3"
                    {...register('notes')}
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800/40">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 font-semibold text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-850"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-500/10 transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    {editingLead ? 'Save Changes' : 'Submit Lead'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 10. LEAD DETAIL DRAWER (SLIDE OVER) */}
      {/* ============================================================ */}
      <AnimatePresence>
        {isDetailOpen && selectedLead && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            />

            {/* Slide-over panel */}
            <div className="fixed inset-y-0 right-0 flex max-w-full pl-10 pointer-events-none">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="w-screen max-w-md pointer-events-auto"
              >
                <div className="flex flex-col h-full bg-white dark:bg-dark-900 shadow-2xl border-l border-slate-200/50 dark:border-slate-800/40 relative">
                  {/* Ambient glowing orb inside drawer */}
                  <div className="glow-orb w-[150px] h-[150px] bg-brand-500/10 top-1/4 right-0" />

                  {/* Header */}
                  <div className="px-6 py-6 bg-slate-50/50 dark:bg-dark-950/45 border-b border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between shrink-0">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                        Pipeline Details
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        In-depth telemetry and logs for lead tracking.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsDetailOpen(false)}
                      className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Content Drawer Scrollable */}
                  <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 relative z-10">
                    {/* Primary Avatar Name Block */}
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-dark-950/40 border border-slate-100 dark:border-slate-800/30">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-brand-500/10 shrink-0">
                        {selectedLead.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-base font-bold text-slate-905 dark:text-white truncate">
                          {selectedLead.name}
                        </h4>
                        <span className="text-xs text-slate-400 dark:text-slate-455 truncate block flex items-center gap-1.5 mt-0.5">
                          <Mail className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                          {selectedLead.email}
                        </span>
                      </div>
                    </div>

                    {/* Metadata specs */}
                    <div className="space-y-4">
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1">
                        Core Qualifications
                      </h5>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-medium text-slate-400">Current Status</span>
                          <div className="pt-1">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                              selectedLead.status === 'Qualified'
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30'
                                : selectedLead.status === 'Contacted'
                                  ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 border-amber-100 dark:border-amber-900/30'
                                  : selectedLead.status === 'Lost'
                                    ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border-rose-100 dark:border-rose-900/30'
                                    : 'bg-sky-50 dark:bg-sky-950/20 text-sky-655 dark:text-sky-400 border-sky-100 dark:border-sky-900/30'
                            }`}>
                              {selectedLead.status}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-0.5">
                          <span className="text-[10px] font-medium text-slate-400">Source Stream</span>
                          <div className="pt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
                            {selectedLead.source}
                          </div>
                        </div>

                        <div className="space-y-0.5">
                          <span className="text-[10px] font-medium text-slate-400">Assigned Agent</span>
                          <div className="pt-1 text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            {selectedLead.assignedTo ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                                <span>{selectedLead.assignedTo.name}</span>
                              </>
                            ) : (
                              <>
                                <UserMinus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="italic text-slate-400 font-normal">Unassigned</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="space-y-0.5">
                          <span className="text-[10px] font-medium text-slate-400">Date Logged</span>
                          <div className="pt-1 text-xs text-slate-600 dark:text-slate-350 font-medium flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {new Date(selectedLead.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notes block */}
                    <div className="space-y-3">
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-450" />
                        Notes & Historical Context
                      </h5>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-950/40 border border-slate-100 dark:border-slate-800/40 text-xs text-slate-655 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {selectedLead.notes ? selectedLead.notes : 'No extra notes logged for this prospect.'}
                      </div>
                    </div>

                    {/* Activity Timeline (Activity timeline is a great bonus!) */}
                    <div className="space-y-3.5">
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-slate-450" />
                        Lead Activity Timeline
                      </h5>
                      
                      <div className="pl-3.5 border-l-2 border-slate-100 dark:border-slate-800 space-y-4">
                        {/* Event 1: Last edit */}
                        <div className="relative">
                          <span className="absolute -left-[20.5px] top-1 flex items-center justify-center w-2.5 h-2.5 rounded-full bg-brand-500 ring-4 ring-white dark:ring-dark-900 shrink-0" />
                          <div className="text-xs">
                            <span className="font-bold text-slate-900 dark:text-white block">Pipeline Metadata Adjusted</span>
                            <span className="text-slate-400 dark:text-slate-455 text-[10px] block mt-0.5">
                              {new Date(selectedLead.updatedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Event 2: Creation */}
                        <div className="relative">
                          <span className="absolute -left-[20.5px] top-1 flex items-center justify-center w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-dark-700 ring-4 ring-white dark:ring-dark-900 shrink-0" />
                          <div className="text-xs">
                            <span className="font-bold text-slate-900 dark:text-white block">Prospect Created</span>
                            <span className="text-slate-400 dark:text-slate-455 text-[10px] block mt-0.5">
                              Initialized via {selectedLead.source} stream • {new Date(selectedLead.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="px-6 py-5 bg-slate-50/50 dark:bg-dark-950/45 border-t border-slate-200/50 dark:border-slate-800/40 flex gap-3 shrink-0">
                    <button
                      onClick={(e) => {
                        setIsDetailOpen(false);
                        handleOpenEdit(selectedLead, e);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-500/10 active:scale-[0.98] transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                      Edit Prospect
                    </button>
                    {user?.role === 'Admin' && (
                      <button
                        onClick={(e) => handleOpenDelete(selectedLead, e)}
                        className="py-2.5 px-4 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold active:scale-[0.98] transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 11. DELETE CONFIRMATION MODAL (Admin Only) */}
      {/* ============================================================ */}
      <AnimatePresence>
        {isDeleteOpen && selectedLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Content card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="w-full max-w-sm rounded-3xl glass-card border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative z-10 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-900/30 flex items-center justify-center mx-auto">
                <Trash2 className="w-5 h-5" />
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">Delete Lead Entry?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                  Are you absolutely sure you want to delete <span className="font-bold text-slate-850 dark:text-slate-200">"{selectedLead.name}"</span>? 
                  This will destroy all history logs. This action is irreversible.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 font-semibold text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(selectedLead._id)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold active:scale-[0.98] transition-all shadow-lg shadow-rose-500/10 flex items-center justify-center gap-1.5"
                >
                  {deleteMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
