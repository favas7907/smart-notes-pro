import React from 'react';
import { Plus } from 'lucide-react';

interface EmptyStateProps {
  isFiltering: boolean;
  searchQuery: string;
  selectedTag: string | null;
  onClearFilters: () => void;
  onAdd: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  isFiltering,
  searchQuery,
  selectedTag,
  onClearFilters,
  onAdd,
}) => {
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="flex flex-col items-start sm:items-center justify-center rounded-xl border border-stone-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-[#141417]/60 py-16 px-6 sm:text-center">
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
        {isFiltering ? 'No matching notes' : 'No notes yet'}
      </h3>

      <p className="text-sm text-stone-500 dark:text-zinc-400 max-w-md mb-5 leading-relaxed">
        {isFiltering ? (
          <>
            Nothing matched
            {trimmedQuery && (
              <>
                {' '}
                <span className="font-medium text-zinc-800 dark:text-zinc-200 break-all">
                  &ldquo;{trimmedQuery}&rdquo;
                </span>
              </>
            )}
            {trimmedQuery && selectedTag && ' in'}
            {selectedTag && (
              <>
                {' '}
                <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                  #{selectedTag}
                </span>
              </>
            )}
            . Try another search term or clear your active filter.
          </>
        ) : (
          'Write down an idea, meeting summary, or checklist. Notes are saved locally in your browser and indexed automatically.'
        )}
      </p>

      {isFiltering ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center justify-center h-8 px-3.5 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          Clear filters
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Create first note</span>
        </button>
      )}
    </div>
  );
};
