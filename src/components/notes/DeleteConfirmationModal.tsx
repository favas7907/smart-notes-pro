import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Note } from '../../types';

interface DeleteConfirmationModalProps {
  note: Note | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  note,
  onCancel,
  onConfirm,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!note) return;

    const timer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [note, onCancel]);

  const displayTitle = note?.title.trim() || 'Untitled';

  return (
    <AnimatePresence>
      {note && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onCancel}
            className="absolute inset-0 bg-zinc-950/45 dark:bg-black/75 backdrop-blur-[2px]"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-2xl p-5"
          >
            <h2
              id="delete-dialog-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Delete note?
            </h2>

            <p
              id="delete-dialog-description"
              className="mt-2 text-sm text-stone-600 dark:text-zinc-400 leading-relaxed break-words"
            >
              <span className="font-medium text-zinc-900 dark:text-zinc-200">
                &ldquo;{displayTitle}&rdquo;
              </span>{' '}
              will be permanently removed from your workspace.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={onCancel}
                className="h-8 px-3.5 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(note.id)}
                className="h-8 px-3.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
