import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { useToastStore, Toast } from '../store/toastStore';

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast: Toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9, transition: { duration: 0.2 } }}
            layout
            className="pointer-events-auto"
          >
            <div className={`flex items-start gap-3 p-4 rounded-2xl glass-card border shadow-lg ${
              toast.type === 'success' 
                ? 'border-emerald-500/20 dark:border-emerald-500/10 shadow-emerald-500/5' 
                : toast.type === 'error' 
                  ? 'border-rose-500/20 dark:border-rose-500/10 shadow-rose-500/5' 
                  : 'border-blue-500/20 dark:border-blue-500/10 shadow-blue-500/5'
            }`}>
              {/* Type Icons */}
              {toast.type === 'success' && (
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5 animate-bounce" />
              )}
              {toast.type === 'error' && (
                <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
              )}
              {toast.type === 'info' && (
                <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              )}

              {/* Message */}
              <div className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">
                {toast.message}
              </div>

              {/* Close Button */}
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors p-0.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
