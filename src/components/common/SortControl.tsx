import React from 'react';
import { SortOrder } from '../../types';
import { cn } from '../../utils/format';

interface SortControlProps {
  value: SortOrder;
  onChange: (order: SortOrder) => void;
}

export const SortControl: React.FC<SortControlProps> = ({ value, onChange }) => {
  return (
    <div
      role="group"
      aria-label="Sort notes by creation date"
      className="inline-flex items-center p-0.5 h-9 rounded-lg border border-stone-200/90 dark:border-zinc-800 bg-stone-100/70 dark:bg-zinc-900 shrink-0 w-full sm:w-auto"
    >
      <button
        type="button"
        onClick={() => onChange('newest')}
        aria-pressed={value === 'newest'}
        className={cn(
          'flex-1 sm:flex-initial inline-flex items-center justify-center h-7 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
          value === 'newest'
            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
            : 'text-stone-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        )}
      >
        Newest
      </button>

      <button
        type="button"
        onClick={() => onChange('oldest')}
        aria-pressed={value === 'oldest'}
        className={cn(
          'flex-1 sm:flex-initial inline-flex items-center justify-center h-7 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
          value === 'oldest'
            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
            : 'text-stone-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        )}
      >
        Oldest
      </button>
    </div>
  );
};
