import React from 'react';
import { AnimatePresence } from 'motion/react';
import { Note } from '../../types';
import { NoteCard } from './NoteCard';
import { EmptyState } from './EmptyState';

interface NoteGridProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onRequestDelete: (note: Note) => void;
  onTogglePin: (id: string) => void;
  onReEnrich: (id: string) => void;
  onSelectTag: (tag: string) => void;
  selectedTag: string | null;
  isFiltering: boolean;
  searchQuery: string;
  onClearFilters: () => void;
  onAddNote: () => void;
}

export const NoteGrid: React.FC<NoteGridProps> = ({
  notes,
  onEdit,
  onRequestDelete,
  onTogglePin,
  onReEnrich,
  onSelectTag,
  selectedTag,
  isFiltering,
  searchQuery,
  onClearFilters,
  onAddNote,
}) => {
  if (notes.length === 0) {
    return (
      <EmptyState
        isFiltering={isFiltering}
        searchQuery={searchQuery}
        selectedTag={selectedTag}
        onClearFilters={onClearFilters}
        onAdd={onAddNote}
      />
    );
  }

  const pinnedNotes = notes.filter((n) => n.pinned);
  const unpinnedNotes = notes.filter((n) => !n.pinned);
  const showSectionHeaders = pinnedNotes.length > 0 && unpinnedNotes.length > 0;

  return (
    <div className="space-y-8">
      {pinnedNotes.length > 0 && (
        <section aria-label="Pinned notes">
          <div className="flex items-center gap-1.5 mb-3 text-xs font-medium text-stone-500 dark:text-zinc-400">
            <span>Pinned</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-stone-400 dark:text-zinc-500">
              {pinnedNotes.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={onEdit}
                  onRequestDelete={onRequestDelete}
                  onTogglePin={onTogglePin}
                  onReEnrich={onReEnrich}
                  onSelectTag={onSelectTag}
                  selectedTag={selectedTag}
                  searchQuery={searchQuery}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      {unpinnedNotes.length > 0 && (
        <section aria-label={showSectionHeaders ? 'All other notes' : 'Notes'}>
          {showSectionHeaders && (
            <div className="flex items-center gap-1.5 mb-3 text-xs font-medium text-stone-500 dark:text-zinc-400">
              <span>Notes</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-stone-400 dark:text-zinc-500">
                {unpinnedNotes.length}
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {unpinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={onEdit}
                  onRequestDelete={onRequestDelete}
                  onTogglePin={onTogglePin}
                  onReEnrich={onReEnrich}
                  onSelectTag={onSelectTag}
                  selectedTag={selectedTag}
                  searchQuery={searchQuery}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}
    </div>
  );
};
