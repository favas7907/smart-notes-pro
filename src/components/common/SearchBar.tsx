import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  resultCount,
  totalCount,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleSlashFocus = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleSlashFocus);
    return () => window.removeEventListener('keydown', handleSlashFocus);
  }, []);

  const hasQuery = value.trim().length > 0;

  return (
    <div className="relative flex-1 w-full">
      <label htmlFor="notes-search-input" className="sr-only">
        Search notes by title, content, summary, or tags
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 dark:text-zinc-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id="notes-search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Filter by title, content, or #tag…"
        autoComplete="off"
        spellCheck={false}
        className="w-full h-9 rounded-lg border border-stone-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] pl-9 pr-20 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:border-zinc-400 dark:focus:border-zinc-600 focus:outline-none transition-colors [&::-webkit-search-cancel-button]:hidden"
      />

      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
        {hasQuery ? (
          <>
            <span className="text-[11px] font-mono tabular-nums text-stone-400 dark:text-zinc-500 hidden sm:inline">
              {resultCount}/{totalCount}
            </span>
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex items-center justify-center w-6 h-6 rounded text-stone-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-mono text-stone-400 dark:text-zinc-500 border border-stone-200 dark:border-zinc-800 rounded bg-stone-50 dark:bg-zinc-900"
          >
            /
          </kbd>
        )}
      </div>
    </div>
  );
};
