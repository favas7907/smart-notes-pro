import React from 'react';
import { Plus } from 'lucide-react';
import { APP_NAME } from '../../constants';
import { ExportFormat, Theme } from '../../types';
import { cn } from '../../utils/format';
import { ExportMenu } from './ExportMenu';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  totalNotes: number;
  onAddNote: () => void;
  onExport: (format: ExportFormat) => void;
  theme: Theme;
  onToggleTheme: () => void;
  aiEnabled: boolean;
  onToggleAi: () => void;
}

const AI_PRIVACY_TOOLTIP =
  'When Smart Digest is On, newly saved or edited notes are sent to Google Gemini on the server to generate concise summaries and tags. Click to switch to local offline analysis.';

export const Header: React.FC<HeaderProps> = ({
  totalNotes,
  onAddNote,
  onExport,
  theme,
  onToggleTheme,
  aiEnabled,
  onToggleAi,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/90 dark:bg-[#0C0C0E]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Clean Single-Element Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-base sm:text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0"
        >
          {APP_NAME}
        </a>

        {/* Zone 2 & 3: Understated Workspace Controls & Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Compact Smart Digest Toggle with Privacy Disclosure Tooltip */}
          <div className="relative group">
            <button
              type="button"
              onClick={onToggleAi}
              aria-pressed={aiEnabled}
              aria-label={
                aiEnabled
                  ? 'Smart Digest enabled (Google Gemini). Click to use local offline analysis only.'
                  : 'Smart Digest disabled (local offline mode). Click to enable Google Gemini analysis.'
              }
              title={AI_PRIVACY_TOOLTIP}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                aiEnabled
                  ? 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  : 'border-stone-200 dark:border-zinc-800 bg-transparent text-stone-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              )}
            >
              <span>Auto-Summary:</span>
              <span
                className={cn(
                  'font-mono text-[11px]',
                  aiEnabled
                    ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                    : 'text-stone-400 dark:text-zinc-500'
                )}
              >
                {aiEnabled ? 'Gemini' : 'Local'}
              </span>
            </button>

            {/* Accessible Hover/Focus Privacy Disclosure Tooltip */}
            <div
              role="tooltip"
              className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 mt-2 w-72 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-lg text-xs text-stone-600 dark:text-zinc-300 leading-relaxed z-50 hidden sm:block"
            >
              <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                {aiEnabled ? 'Gemini Synthesis Enabled' : 'Local Offline Synthesis'}
              </p>
              <p>
                When set to Gemini, new or edited note text is processed server-side via Google Gemini to extract a summary and topic tags. Switch to Local anytime for offline rule-based indexing.
              </p>
            </div>
          </div>

          <ExportMenu totalNotes={totalNotes} onExport={onExport} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onAddNote}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.99]"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>New Note</span>
          </button>
        </div>
      </div>
    </header>
  );
};
