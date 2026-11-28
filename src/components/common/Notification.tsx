import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { ToastNotification } from '../../types';
import { cn } from '../../utils/format';

interface NotificationProps {
  toast: ToastNotification | null;
  onDismiss: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ toast, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] w-[calc(100%-2.5rem)] max-w-xs flex justify-end"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 w-full px-3.5 py-2.5 rounded-lg border shadow-md',
              'bg-zinc-900 text-zinc-100 border-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-200'
            )}
          >
            <span className="text-xs font-medium flex-1 leading-snug">
              {toast.message}
            </span>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="inline-flex items-center justify-center w-5 h-5 rounded text-zinc-400 dark:text-zinc-500 hover:text-white dark:hover:text-zinc-900 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
