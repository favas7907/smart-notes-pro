import React from 'react';

interface StatsBarProps {
  total: number;
  pinned: number;
  filtered: number;
  isFiltering: boolean;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  total,
  pinned,
  filtered,
  isFiltering,
}) => {
  return (
    <div
      aria-label="Workspace overview"
      className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400 font-mono tabular-nums"
    >
      <span>
        {total} {total === 1 ? 'note' : 'notes'}
      </span>

      {pinned > 0 && (
        <>
          <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700">
            ·
          </span>
          <span>{pinned} pinned</span>
        </>
      )}

      {isFiltering && (
        <>
          <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700">
            ·
          </span>
          <span className="text-zinc-900 dark:text-zinc-200 font-medium">
            {filtered} matching
          </span>
        </>
      )}
    </div>
  );
};
