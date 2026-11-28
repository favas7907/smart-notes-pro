import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/format';

interface TagCount {
  tag: string;
  count: number;
}

interface TagFilterBarProps {
  availableTags: TagCount[];
  selectedTag: string | null;
  hasSearchQuery: boolean;
  onSelectTag: (tag: string) => void;
  onClearTag: () => void;
  onResetAll: () => void;
}

export const TagFilterBar: React.FC<TagFilterBarProps> = ({
  availableTags,
  selectedTag,
  hasSearchQuery,
  onSelectTag,
  onClearTag,
  onResetAll,
}) => {
  const hasAnyFilter = Boolean(selectedTag) || hasSearchQuery;

  if (availableTags.length === 0 && !hasAnyFilter) {
    return null;
  }

  return (
    <div
      aria-label="Filter notes by tag"
      className="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-stone-200/70 dark:border-zinc-800/80"
    >
      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
        {availableTags.map(({ tag, count }) => {
          const isActive = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              aria-pressed={isActive}
              className={cn(
                'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer',
                isActive
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                  : 'bg-stone-100/90 dark:bg-zinc-900 text-stone-600 dark:text-zinc-400 hover:bg-stone-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200'
              )}
            >
              <span>#{tag}</span>
              <span
                className={cn(
                  'font-mono tabular-nums text-[10px]',
                  isActive
                    ? 'text-stone-300 dark:text-zinc-600'
                    : 'text-stone-400 dark:text-zinc-500'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}

        {selectedTag && !availableTags.some((t) => t.tag === selectedTag) && (
          <button
            type="button"
            onClick={onClearTag}
            aria-label={`Remove tag filter ${selectedTag}`}
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 cursor-pointer"
          >
            <span>#{selectedTag}</span>
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {hasAnyFilter && (
        <div className="flex items-center gap-2 shrink-0">
          {selectedTag && (
            <button
              type="button"
              onClick={onClearTag}
              className="text-xs font-medium text-stone-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear #{selectedTag}
            </button>
          )}

          {selectedTag && hasSearchQuery && (
            <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700">
              ·
            </span>
          )}

          <button
            type="button"
            onClick={onResetAll}
            className="text-xs font-medium text-zinc-900 dark:text-zinc-200 underline underline-offset-4 hover:text-stone-600 dark:hover:text-zinc-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            Reset all
          </button>
        </div>
      )}
    </div>
  );
};
