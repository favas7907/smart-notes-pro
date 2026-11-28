import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/common/Header';
import { Notification } from './components/common/Notification';
import { SearchBar } from './components/common/SearchBar';
import { SortControl } from './components/common/SortControl';
import { StatsBar } from './components/common/StatsBar';
import { TagFilterBar } from './components/common/TagFilterBar';
import { DeleteConfirmationModal } from './components/notes/DeleteConfirmationModal';
import { NoteEditorModal } from './components/notes/NoteEditorModal';
import { NoteGrid } from './components/notes/NoteGrid';
import { APP_TAGLINE } from './constants';
import { useNotes } from './hooks/useNotes';
import { useTheme } from './hooks/useTheme';
import { ExportFormat, Note, ToastNotification, ToastVariant } from './types';
import { downloadNotesExport } from './utils/export';

export default function App() {
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }

    setToast({
      id: `${Date.now()}-${Math.random()}`,
      message,
      variant,
    });

    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const {
    notes,
    allNotes,
    totalCount,
    pinnedCount,
    filteredCount,
    availableTags,
    addNote,
    updateNote,
    reEnrichNote,
    deleteNote,
    togglePin,
    aiEnabled,
    toggleAiEnabled,
    searchQuery,
    setSearchQuery,
    selectedTag,
    toggleTagFilter,
    clearTagFilter,
    clearFilters,
    sortOrder,
    setSortOrder,
  } = useNotes({ onNotify: showToast });

  const { theme, toggleTheme } = useTheme();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [notePendingDelete, setNotePendingDelete] = useState<Note | null>(null);

  const handleOpenCreate = useCallback(() => {
    setEditingNote(null);
    setIsEditorOpen(true);
  }, []);

  const handleOpenEdit = useCallback((note: Note) => {
    setEditingNote(note);
    setIsEditorOpen(true);
  }, []);

  const handleCloseEditor = useCallback(() => {
    setIsEditorOpen(false);
    setEditingNote(null);
  }, []);

  const handleSaveNote = useCallback(
    (title: string, content: string, pinned: boolean) => {
      if (!title.trim() && !content.trim()) return;

      if (editingNote) {
        updateNote(editingNote.id, { title, content, pinned });
        showToast('Note updated', 'success');
      } else {
        addNote({ title, content, pinned });
        showToast('Note saved', 'success');
      }
    },
    [editingNote, updateNote, addNote, showToast]
  );

  const handleToggleAi = useCallback(() => {
    const nextState = !aiEnabled;
    toggleAiEnabled();
    showToast(
      nextState
        ? 'Auto-summary set to Google Gemini'
        : 'Auto-summary set to local offline mode',
      'info'
    );
  }, [aiEnabled, toggleAiEnabled, showToast]);

  const handleRequestDelete = useCallback((note: Note) => {
    setNotePendingDelete(note);
  }, []);

  const handleConfirmDelete = useCallback(
    (id: string) => {
      deleteNote(id);
      setNotePendingDelete(null);
      showToast('Note deleted', 'info');
    },
    [deleteNote, showToast]
  );

  const handleTogglePin = useCallback(
    (id: string) => {
      const target = allNotes.find((n) => n.id === id);
      if (!target) return;
      togglePin(id);
      showToast(target.pinned ? 'Unpinned' : 'Pinned to top', 'info');
    },
    [allNotes, togglePin, showToast]
  );

  const handleExport = useCallback(
    (format: ExportFormat) => {
      if (allNotes.length === 0) {
        showToast('Create a note before exporting', 'error');
        return;
      }

      const exported = downloadNotesExport(allNotes, format);
      if (exported) {
        showToast(
          `Exported ${allNotes.length} ${allNotes.length === 1 ? 'note' : 'notes'} as .${format}`,
          'success'
        );
      }
    },
    [allNotes, showToast]
  );

  const hasSearchQuery = searchQuery.trim().length > 0;
  const isFiltering = hasSearchQuery || Boolean(selectedTag);

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--color-canvas-light)] dark:bg-[var(--color-canvas-dark)] text-zinc-900 dark:text-zinc-100 transition-colors duration-150 overflow-x-clip"
    >
      <Header
        totalNotes={totalCount}
        onAddNote={handleOpenCreate}
        onExport={handleExport}
        theme={theme}
        onToggleTheme={toggleTheme}
        aiEnabled={aiEnabled}
        onToggleAi={handleToggleAi}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Editorial Workspace Header & Quiet Metadata Counters */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Notes
            </h1>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400">
              {APP_TAGLINE}
            </p>
          </div>

          <StatsBar
            total={totalCount}
            pinned={pinnedCount}
            filtered={filteredCount}
            isFiltering={isFiltering}
          />
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mb-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            resultCount={filteredCount}
            totalCount={totalCount}
          />
          <SortControl value={sortOrder} onChange={setSortOrder} />
        </div>

        {/* Interactive Tag Filter Bar */}
        <TagFilterBar
          availableTags={availableTags}
          selectedTag={selectedTag}
          hasSearchQuery={hasSearchQuery}
          onSelectTag={toggleTagFilter}
          onClearTag={clearTagFilter}
          onResetAll={clearFilters}
        />

        {/* Notes Grid */}
        <NoteGrid
          notes={notes}
          onEdit={handleOpenEdit}
          onRequestDelete={handleRequestDelete}
          onTogglePin={handleTogglePin}
          onReEnrich={reEnrichNote}
          onSelectTag={toggleTagFilter}
          selectedTag={selectedTag}
          isFiltering={isFiltering}
          searchQuery={searchQuery}
          onClearFilters={clearFilters}
          onAddNote={handleOpenCreate}
        />
      </main>

      {/* Create / Edit Note Modal */}
      <NoteEditorModal
        isOpen={isEditorOpen}
        onClose={handleCloseEditor}
        onSave={handleSaveNote}
        initialNote={editingNote}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationModal
        note={notePendingDelete}
        onCancel={() => setNotePendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notification System */}
      <Notification toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
