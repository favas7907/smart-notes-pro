import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Note, SortOrder, ToastVariant } from '../types';
import { requestGeminiNoteEnrichment } from '../utils/aiClient';
import { enrichNote } from '../utils/enrichment';
import { getVisibleNotes } from '../utils/searchAndSort';
import {
  loadAIEnabled,
  loadNotes,
  loadSortOrder,
  saveAIEnabled,
  saveNotes,
  saveSortOrder,
} from '../utils/storage';

export interface NoteInput {
  title: string;
  content: string;
  pinned?: boolean;
}

export interface UseNotesOptions {
  onNotify?: (message: string, variant: ToastVariant) => void;
}

interface InFlightRequest {
  version: number;
  controller: AbortController;
}

export function useNotes(options?: UseNotesOptions) {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [sortOrder, setSortOrderState] = useState<SortOrder>(() => loadSortOrder());
  const [aiEnabled, setAiEnabledState] = useState<boolean>(() => loadAIEnabled());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const onNotifyRef = useRef(options?.onNotify);
  useEffect(() => {
    onNotifyRef.current = options?.onNotify;
  }, [options?.onNotify]);

  // Track latest notes snapshot and in-flight requests per noteId to prevent race conditions
  const notesRef = useRef<Note[]>(notes);
  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  const inFlightMapRef = useRef<Map<string, InFlightRequest>>(new Map());

  const hasHydratedNotesRef = useRef(false);
  const hasHydratedSortRef = useRef(false);
  const hasHydratedAIRef = useRef(false);

  useEffect(() => {
    if (!hasHydratedNotesRef.current) {
      hasHydratedNotesRef.current = true;
      return;
    }
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    if (!hasHydratedSortRef.current) {
      hasHydratedSortRef.current = true;
      return;
    }
    saveSortOrder(sortOrder);
  }, [sortOrder]);

  useEffect(() => {
    if (!hasHydratedAIRef.current) {
      hasHydratedAIRef.current = true;
      return;
    }
    saveAIEnabled(aiEnabled);
  }, [aiEnabled]);

  // Cleanup any in-flight requests on unmount
  useEffect(() => {
    const map = inFlightMapRef.current;
    return () => {
      for (const req of map.values()) {
        req.controller.abort();
      }
      map.clear();
    };
  }, []);

  const cancelInFlight = useCallback((noteId: string) => {
    const existing = inFlightMapRef.current.get(noteId);
    if (existing) {
      existing.controller.abort();
      inFlightMapRef.current.delete(noteId);
    }
  }, []);

  const triggerGeminiEnrichment = useCallback(
    async (
      noteId: string,
      expectedTitle: string,
      expectedContent: string,
      isManual = false
    ) => {
      cancelInFlight(noteId);

      const controller = new AbortController();
      const version = Date.now() + Math.random();
      inFlightMapRef.current.set(noteId, { version, controller });

      try {
        const result = await requestGeminiNoteEnrichment(
          expectedTitle,
          expectedContent,
          controller.signal
        );

        const active = inFlightMapRef.current.get(noteId);
        if (!active || active.version !== version) {
          return;
        }
        inFlightMapRef.current.delete(noteId);

        let applied = false;
        setNotes((prev) => {
          const next = prev.map((note) => {
            if (note.id !== noteId) return note;
            // Ignore stale response if title or content changed while request was running
            if (
              note.title !== expectedTitle ||
              note.content !== expectedContent
            ) {
              return note;
            }
            applied = true;
            return {
              ...note,
              summary: result.summary,
              tags: result.tags.length > 0 ? result.tags : note.tags,
              mood: result.mood,
              aiStatus: 'gemini' as const,
              aiProvider: 'gemini' as const,
              aiGeneratedAt: result.generatedAt,
            };
          });
          if (applied) saveNotes(next);
          return next;
        });

        if (applied && isManual) {
          onNotifyRef.current?.('Summary and tags updated', 'success');
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        const active = inFlightMapRef.current.get(noteId);
        if (!active || active.version !== version) {
          return;
        }
        inFlightMapRef.current.delete(noteId);

        const localFallback = enrichNote(expectedTitle, expectedContent);
        let appliedFallback = false;

        setNotes((prev) => {
          const next = prev.map((note) => {
            if (note.id !== noteId) return note;
            if (
              note.title !== expectedTitle ||
              note.content !== expectedContent
            ) {
              return note;
            }
            appliedFallback = true;
            return {
              ...note,
              summary: localFallback.summary,
              tags: localFallback.tags,
              mood: localFallback.mood,
              aiStatus: 'error' as const,
              aiProvider: 'local-fallback' as const,
            };
          });
          if (appliedFallback) saveNotes(next);
          return next;
        });

        if (appliedFallback && isManual) {
          onNotifyRef.current?.(
            'Gemini API key not configured yet — using local summary',
            'info'
          );
        }
      }
    },
    [cancelInFlight]
  );

  const setSortOrder = useCallback((order: SortOrder) => {
    setSortOrderState(order);
  }, []);

  const toggleAiEnabled = useCallback(() => {
    setAiEnabledState((prev) => {
      const next = !prev;
      saveAIEnabled(next);
      return next;
    });
  }, []);

  const toggleTagFilter = useCallback((tag: string) => {
    const normalized = tag.trim().toLowerCase();
    if (!normalized) return;
    setSelectedTag((prev) => (prev === normalized ? null : normalized));
  }, []);

  const clearTagFilter = useCallback(() => {
    setSelectedTag(null);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedTag(null);
  }, []);

  const addNote = useCallback(
    (input: NoteInput): Note | null => {
      const trimmedTitle = input.title.trim();
      const trimmedContent = input.content.trim();
      if (!trimmedTitle && !trimmedContent) return null;

      const now = Date.now();
      const localMeta = enrichNote(trimmedTitle, trimmedContent);
      const shouldCallGemini = aiEnabled;

      const newNote: Note = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        content: trimmedContent,
        createdAt: now,
        updatedAt: now,
        pinned: Boolean(input.pinned),
        summary: localMeta.summary,
        tags: localMeta.tags,
        mood: localMeta.mood,
        aiStatus: shouldCallGemini ? 'pending' : 'fallback',
        aiProvider: 'local-fallback',
      };

      setNotes((prev) => {
        const next = [newNote, ...prev];
        saveNotes(next);
        return next;
      });

      if (shouldCallGemini) {
        void triggerGeminiEnrichment(newNote.id, trimmedTitle, trimmedContent);
      }

      return newNote;
    },
    [aiEnabled, triggerGeminiEnrichment]
  );

  const updateNote = useCallback(
    (id: string, input: NoteInput): boolean => {
      const trimmedTitle = input.title.trim();
      const trimmedContent = input.content.trim();
      if (!trimmedTitle && !trimmedContent) return false;

      const existing = notesRef.current.find((n) => n.id === id);
      if (!existing) return false;

      const contentChanged =
        trimmedTitle !== existing.title || trimmedContent !== existing.content;
      const now = Date.now();

      if (contentChanged) {
        cancelInFlight(id);
      }

      const localMeta = contentChanged
        ? enrichNote(trimmedTitle, trimmedContent)
        : {
            summary: existing.summary,
            tags: existing.tags,
            mood: existing.mood,
          };

      const shouldCallGemini = contentChanged && aiEnabled;

      setNotes((prev) => {
        const next = prev.map((note) => {
          if (note.id !== id) return note;
          return {
            ...note,
            title: trimmedTitle,
            content: trimmedContent,
            pinned: input.pinned !== undefined ? input.pinned : note.pinned,
            summary: localMeta.summary,
            tags: localMeta.tags,
            mood: localMeta.mood,
            aiStatus: contentChanged
              ? shouldCallGemini
                ? ('pending' as const)
                : ('fallback' as const)
              : note.aiStatus,
            aiProvider: contentChanged
              ? ('local-fallback' as const)
              : note.aiProvider,
            updatedAt: contentChanged ? now : note.updatedAt,
          };
        });
        saveNotes(next);
        return next;
      });

      if (shouldCallGemini) {
        void triggerGeminiEnrichment(id, trimmedTitle, trimmedContent);
      }

      return true;
    },
    [aiEnabled, cancelInFlight, triggerGeminiEnrichment]
  );

  const reEnrichNote = useCallback(
    (id: string) => {
      const target = notesRef.current.find((n) => n.id === id);
      if (!target) return;

      if (!aiEnabled) {
        onNotifyRef.current?.(
          'Switch Auto-Summary to Gemini in the header first',
          'info'
        );
        return;
      }

      setNotes((prev) => {
        const next = prev.map((note) =>
          note.id === id ? { ...note, aiStatus: 'pending' as const } : note
        );
        saveNotes(next);
        return next;
      });

      void triggerGeminiEnrichment(id, target.title, target.content, true);
    },
    [aiEnabled, triggerGeminiEnrichment]
  );

  const deleteNote = useCallback(
    (id: string) => {
      cancelInFlight(id);
      setNotes((prev) => {
        const next = prev.filter((note) => note.id !== id);
        saveNotes(next);
        return next;
      });
    },
    [cancelInFlight]
  );

  const togglePin = useCallback((id: string) => {
    setNotes((prev) => {
      const next = prev.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      );
      saveNotes(next);
      return next;
    });
  }, []);

  const visibleNotes = useMemo(
    () => getVisibleNotes(notes, searchQuery, sortOrder, selectedTag),
    [notes, searchQuery, sortOrder, selectedTag]
  );

  const pinnedCount = useMemo(
    () => notes.reduce((acc, note) => (note.pinned ? acc + 1 : acc), 0),
    [notes]
  );

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      for (const tag of note.tags) {
        const normalized = tag.toLowerCase();
        counts.set(normalized, (counts.get(normalized) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])))
      .slice(0, 12)
      .map(([tag, count]) => ({ tag, count }));
  }, [notes]);

  return {
    notes: visibleNotes,
    allNotes: notes,
    totalCount: notes.length,
    pinnedCount,
    filteredCount: visibleNotes.length,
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
  };
}
