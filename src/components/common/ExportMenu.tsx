import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileCode2, FileText } from 'lucide-react';
import { ExportFormat } from '../../types';
import { cn } from '../../utils/format';

interface ExportMenuProps {
  totalNotes: number;
  onExport: (format: ExportFormat) => void;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({ totalNotes, onExport }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (format: ExportFormat) => {
    setOpen(false);
    onExport(format);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Export notes"
        className={cn(
          'inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
          open
            ? 'border-stone-400 dark:border-zinc-600 bg-stone-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
            : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-white'
        )}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Export</span>
        <ChevronDown
          className={cn(
            'w-3 h-3 text-stone-400 transition-transform duration-150',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Export format options"
          className="absolute right-0 mt-1.5 w-56 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg p-1.5 z-50"
        >
          <div className="px-2.5 py-1.5 border-b border-stone-100 dark:border-zinc-800 mb-1">
            <p className="text-[11px] font-medium text-stone-500 dark:text-zinc-400 font-mono tabular-nums">
              {totalNotes === 0
                ? 'No saved notes'
                : `Export ${totalNotes} ${totalNotes === 1 ? 'note' : 'notes'}`}
            </p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('txt')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-xs text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-medium text-zinc-900 dark:text-zinc-100">
                Plain text (.txt)
              </div>
              <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                Readable document
              </div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('json')}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-xs text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-medium text-zinc-900 dark:text-zinc-100">
                JSON archive (.json)
              </div>
              <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                Full structured backup
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
