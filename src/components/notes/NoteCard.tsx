import React from 'react';
import { motion } from 'motion/react';
import {
  Loader2,
  Pencil,
  Pin,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AIStatus, Note } from '../../types';
import { cn, formatDate, formatShortDate } from '../../utils/format';
import { HighlightedText } from '../common/HighlightedText';
import { MoodIndicator } from '../common/MoodIndicator';
import { SafeMarkdownPreview } from './SafeMarkdownPreview';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onRequestDelete: (note: Note) => void;
  onTogglePin: (id: string) => void;
  onReEnrich: (id: string) => void;
  onSelectTag: (tag: string) => void;
  selectedTag: string | null;
  searchQuery?: string;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onEdit,
  onRequestDelete,
  onTogglePin,
  onReEnrich,
  onSelectTag,
  selectedTag,
  searchQuery = '',
}) => {
  const displayTitle = note.title.trim() || 'Untitled';
  const wasEdited = note.updatedAt > note.createdAt + 1000;
  const aiStatus: AIStatus = note.aiStatus ?? 'fallback';
  const showReEnrichAction = aiStatus === 'fallback' || aiStatus === 'error';
  const hasVisibleMood = note.mood && note.mood !== 'neutral';

  // Only show the summary digest if it isn't an exact duplicate of short body text
  const cleanSummary = note.summary.trim();
  const cleanContent = note.content.trim();
  const showSummary =
    Boolean(cleanSummary) &&
    cleanSummary.toLowerCase() !== cleanContent.toLowerCase() &&
    cleanSummary.toLowerCase() !== displayTitle.toLowerCase();

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group flex flex-col h-full rounded-xl border p-5 transition-colors duration-150',
        'bg-white dark:bg-[#141417]',
        note.pinned
          ? 'border-stone-400/80 dark:border-zinc-700'
          : 'border-stone-200/90 dark:border-zinc-800/90 hover:border-stone-300 dark:hover:border-zinc-700'
      )}
    >
      {/* Top Unboxed Editorial Metadata Row */}
      <div className="flex items-center justify-between gap-2 mb-2.5 text-[11px] text-stone-400 dark:text-zinc-500">
        <div className="flex items-center gap-1.5 min-w-0">
          <time
            dateTime={new Date(note.createdAt).toISOString()}
            title={`Created ${formatDate(note.createdAt)}${wasEdited ? ` · Updated ${formatDate(note.updatedAt)}` : ''}`}
            className="font-mono tabular-nums whitespace-nowrap shrink-0"
          >
            {formatShortDate(note.createdAt)}
          </time>

          {note.pinned && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-200 whitespace-nowrap shrink-0">
                Pinned
              </span>
            </>
          )}

          {hasVisibleMood && (
            <>
              <span aria-hidden="true">·</span>
              <MoodIndicator mood={note.mood} />
            </>
          )}
        </div>

        {aiStatus === 'pending' && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-stone-400 dark:text-zinc-500 whitespace-nowrap shrink-0">
            <Loader2 className="w-3 h-3 animate-spin shrink-0" aria-hidden="true" />
            <span>Summarizing</span>
          </span>
        )}
      </div>

      {/* Primary Clickable Note Content */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onEdit(note)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEdit(note);
          }
        }}
        aria-label={`Open note: ${displayTitle}`}
        className="flex-1 text-left cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-200"
      >
        <h3 className="text-[16px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-snug mb-2 break-words line-clamp-2">
          <HighlightedText text={displayTitle} highlight={searchQuery} />
        </h3>

        {cleanContent ? (
          <div className="max-h-28 overflow-hidden relative">
            <SafeMarkdownPreview
              content={note.content}
              searchQuery={searchQuery}
              compact
              className="line-clamp-4"
            />
          </div>
        ) : (
          <p className="text-sm text-stone-400 dark:text-zinc-600">
            Empty note
          </p>
        )}

        {showSummary && (
          <p className="mt-3 text-xs leading-relaxed text-stone-500 dark:text-zinc-400 line-clamp-2 break-words">
            <HighlightedText text={cleanSummary} highlight={searchQuery} />
          </p>
        )}
      </div>

      {/* Single Hairline Footer: Tags & Quiet Action Affordances */}
      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
          {note.tags.length > 0 ? (
            note.tags.map((tag) => {
              const normalized = tag.toLowerCase();
              const isActive = selectedTag === normalized;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTag(tag);
                  }}
                  aria-pressed={isActive}
                  title={
                    isActive
                      ? `Clear #${tag} filter`
                      : `Filter notes by #${tag}`
                  }
                  className={cn(
                    'text-[11px] font-mono transition-colors truncate max-w-[130px] cursor-pointer',
                    isActive
                      ? 'font-semibold text-zinc-900 dark:text-zinc-100 underline underline-offset-4'
                      : 'text-stone-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                  )}
                >
                  #<HighlightedText text={tag} highlight={searchQuery} />
                </button>
              );
            })
          ) : (
            <span className="text-[11px] font-mono text-stone-300 dark:text-zinc-700">
              untagged
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          {showReEnrichAction && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReEnrich(note.id);
              }}
              aria-label={`Refresh summary and tags for ${displayTitle}`}
              title="Refresh summary & tags with Gemini"
              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(note.id);
            }}
            aria-label={note.pinned ? `Unpin ${displayTitle}` : `Pin ${displayTitle}`}
            aria-pressed={note.pinned}
            title={note.pinned ? 'Unpin note' : 'Pin to top'}
            className={cn(
              'inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors cursor-pointer',
              note.pinned
                ? 'text-zinc-900 dark:text-zinc-100 bg-stone-100 dark:bg-zinc-800'
                : 'text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800'
            )}
          >
            <Pin
              className={cn('w-3.5 h-3.5', note.pinned && 'fill-current')}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
            aria-label={`Edit ${displayTitle}`}
            title="Edit note"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRequestDelete(note);
            }}
            aria-label={`Delete ${displayTitle}`}
            title="Delete note"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
};
