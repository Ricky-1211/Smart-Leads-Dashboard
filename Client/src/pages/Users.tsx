import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ShieldCheck, UserCheck, ShieldAlert, Loader2, Users, AlertCircle, HelpCircle } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { User } from '../types';

export default function ManageUsers() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const { addToast } = useToastStore();

  // Role Gate: Strictly enforce Admin role visibility
  if (currentUser?.role !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] glass-card p-8 rounded-3xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/20 flex items-center justify-center text-rose-500 border border-rose-100 dark:border-rose-900/30">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Access Denied</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm">
          You do not have permission to view the administrative user control panel. Please contact the administrator.
        </p>
      </div>
    );
  }

  // Fetch Users List
  const { data: usersResponse, isLoading, isError } = useQuery({
    queryKey: ['users-admin-list'],
    queryFn: () => userService.getUsers(),
  });

  const users = usersResponse?.data || [];

  // Update Role Mutation
  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: 'Admin' | 'Sales' }) => 
      userService.updateUserRole(id, role),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['users-admin-list'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      addToast(`Role for "${res.data.name}" updated to ${res.data.role} successfully.`, 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to update user role', 'error');
    },
  });

  const handleRoleChange = (userId: string, currentRole: 'Admin' | 'Sales') => {
    const targetRole = currentRole === 'Admin' ? 'Sales' : 'Admin';
    
    // Prevent changing your own role to avoid lockout
    if (userId === currentUser.id) {
      addToast('Security Lockout: You cannot demote your own administrator privileges.', 'error');
      return;
    }

    updateRoleMutation.mutate({ id: userId, role: targetRole });
  };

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
          Manage Users
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Adjust agent profiles, toggle administrator roles, and audit access permissions.
        </p>
      </div>

      {/* Database Users Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-10 glass-card text-center space-y-2">
          <AlertCircle className="w-10 h-10 text-rose-500" />
          <p className="text-sm font-semibold">Failed to fetch users list</p>
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 glass-card text-center space-y-2">
          <HelpCircle className="w-10 h-10 text-slate-400" />
          <p className="text-sm font-semibold">No users registered</p>
        </div>
      ) : (
        <motion.div 
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {users.map((u: User) => (
            <motion.div
              key={u.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:translate-y-[-2px] hover:border-brand-500/20 transition-all duration-300 relative overflow-hidden"
            >
              {/* Inner glowing effect for Admins */}
              {u.role === 'Admin' && (
                <div className="absolute top-0 right-0 w-20 h-20 bg-rose-500/5 blur-[20px] pointer-events-none rounded-full" />
              )}

              {/* User Identity Info */}
              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                  u.role === 'Admin' 
                    ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500 border-rose-100 dark:border-rose-900/30'
                    : 'bg-indigo-50 dark:bg-indigo-950/20 text-brand-500 border-brand-100 dark:border-brand-900/30'
                }`}>
                  {u.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {u.name}
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-slate-455 truncate mt-0.5">
                    {u.email}
                  </p>
                  
                  {/* Role Badges */}
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 mt-2 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    u.role === 'Admin'
                      ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500 dark:text-rose-450 border border-rose-100 dark:border-rose-900/20'
                      : 'bg-indigo-50 dark:bg-indigo-950/20 text-brand-500 dark:text-brand-400 border border-brand-100 dark:border-brand-900/20'
                  }`}>
                    {u.role === 'Admin' ? <ShieldCheck className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                    {u.role}
                  </span>
                </div>
              </div>

              {/* Role Toggle Switch / Action footer */}
              <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between gap-3">
                <span className="text-[10px] text-slate-400 font-medium">
                  Demote / Promote Privileges
                </span>

                <button
                  onClick={() => handleRoleChange(u.id, u.role)}
                  disabled={updateRoleMutation.isPending && updateRoleMutation.variables?.id === u.id}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-[0.98] disabled:opacity-50 ${
                    u.role === 'Admin'
                      ? 'border border-rose-500/20 dark:border-rose-500/10 text-rose-500 hover:bg-rose-500/5'
                      : 'border border-brand-500/20 dark:border-brand-500/10 text-brand-500 hover:bg-brand-500/5'
                  }`}
                >
                  {updateRoleMutation.isPending && updateRoleMutation.variables?.id === u.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span>Change to {u.role === 'Admin' ? 'Sales' : 'Admin'}</span>
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
