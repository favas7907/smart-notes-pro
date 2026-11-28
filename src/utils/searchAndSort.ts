import { Note, SortOrder } from '../types';

export interface HighlightSegment {
  text: string;
  isMatch: boolean;
}

/**
 * Escapes special regular expression metacharacters so arbitrary user queries
 * (including symbols, brackets, or emoji) never throw or misbehave.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits text into safe segments indicating case-insensitive matches.
 * Uses a non-global comparison check per segment to avoid stateful regex bugs.
 */
export function splitBySearchMatch(text: string, query: string): HighlightSegment[] {
  const normalizedQuery = query.trim();
  if (!normalizedQuery || !text) {
    return [{ text, isMatch: false }];
  }

  const escaped = escapeRegExp(normalizedQuery);
  const splitRegex = new RegExp(`(${escaped})`, 'gi');
  const lowerQuery = normalizedQuery.toLowerCase();

  return text
    .split(splitRegex)
    .filter((segment) => segment.length > 0)
    .map((segment) => ({
      text: segment,
      isMatch: segment.toLowerCase() === lowerQuery,
    }));
}

function compareByCreatedAt(a: Note, b: Note, sortOrder: SortOrder): number {
  const createdA = typeof a.createdAt === 'number' ? a.createdAt : 0;
  const createdB = typeof b.createdAt === 'number' ? b.createdAt : 0;

  if (createdA !== createdB) {
    return sortOrder === 'newest' ? createdB - createdA : createdA - createdB;
  }

  return a.id.localeCompare(b.id);
}

/**
 * Pure, non-mutating sort:
 * 1. Separates pinned and unpinned notes.
 * 2. Sorts both groups chronologically by createdAt independently.
 * 3. Combines pinned group strictly before unpinned group.
 */
export function sortNotes(notes: readonly Note[], sortOrder: SortOrder): Note[] {
  const pinned: Note[] = [];
  const unpinned: Note[] = [];

  for (const note of notes) {
    if (note.pinned) {
      pinned.push(note);
    } else {
      unpinned.push(note);
    }
  }

  pinned.sort((a, b) => compareByCreatedAt(a, b, sortOrder));
  unpinned.sort((a, b) => compareByCreatedAt(a, b, sortOrder));

  return [...pinned, ...unpinned];
}

/**
 * Pure, non-mutating case-insensitive search across title, content, summary, and tags,
 * optionally combined with an exact (case-insensitive) tag filter.
 */
export function filterNotes(
  notes: readonly Note[],
  query: string,
  selectedTag: string | null = null
): Note[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedTag = selectedTag ? selectedTag.trim().toLowerCase() : null;

  if (!normalizedQuery && !normalizedTag) {
    return [...notes];
  }

  return notes.filter((note) => {
    if (normalizedTag) {
      const hasTag = note.tags.some((t) => t.toLowerCase() === normalizedTag);
      if (!hasTag) return false;
    }

    if (!normalizedQuery) return true;

    return (
      note.title.toLowerCase().includes(normalizedQuery) ||
      note.content.toLowerCase().includes(normalizedQuery) ||
      note.summary.toLowerCase().includes(normalizedQuery) ||
      note.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );
  });
}

/**
 * Combined derived pipeline:
 * 1. Separate pinned and unpinned notes and sort each group chronologically.
 * 2. Combine pinned before unpinned.
 * 3. Apply search query and optional tag filter without mutating stored notes.
 */
export function getVisibleNotes(
  notes: readonly Note[],
  query: string,
  sortOrder: SortOrder,
  selectedTag: string | null = null
): Note[] {
  const ordered = sortNotes(notes, sortOrder);
  return filterNotes(ordered, query, selectedTag);
}
