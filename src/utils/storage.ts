import { MOOD_OPTIONS, STORAGE_KEYS } from '../constants';
import { AIStatus, EnrichmentProvider, MoodType, Note, SortOrder, Theme } from '../types';
import { enrichNote } from './enrichment';

const VALID_MOODS = new Set<string>(MOOD_OPTIONS);
const VALID_AI_STATUSES = new Set<string>(['pending', 'gemini', 'fallback', 'error']);

function isStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probeKey = '__liltnote_storage_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates and sanitizes an unknown record into a safe Note object, or returns null
 * if the entry is irrecoverably malformed.
 */
export function sanitizeStoredNote(raw: unknown): Note | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  const title = typeof candidate.title === 'string' ? candidate.title : '';
  const content = typeof candidate.content === 'string' ? candidate.content : '';
  if (!title.trim() && !content.trim()) return null;

  const id =
    typeof candidate.id === 'string' && candidate.id.trim().length > 0
      ? candidate.id
      : crypto.randomUUID();

  const now = Date.now();
  const createdAt =
    typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
      ? candidate.createdAt
      : now;

  const updatedAt =
    typeof candidate.updatedAt === 'number' && Number.isFinite(candidate.updatedAt)
      ? candidate.updatedAt
      : createdAt;

  const pinned = Boolean(candidate.pinned);

  const rawMood =
    typeof candidate.mood === 'string' ? candidate.mood.toLowerCase() : '';
  const hasValidMood = VALID_MOODS.has(rawMood);

  const hasValidTags =
    Array.isArray(candidate.tags) &&
    candidate.tags.every((item) => typeof item === 'string');

  const hasValidSummary =
    typeof candidate.summary === 'string' && candidate.summary.trim().length > 0;

  const fallbackEnrichment =
    !hasValidMood || !hasValidTags || !hasValidSummary
      ? enrichNote(title, content)
      : null;

  const summary = hasValidSummary
    ? (candidate.summary as string)
    : (fallbackEnrichment?.summary ?? '');

  const tags = hasValidTags
    ? Array.from(
        new Set(
          (candidate.tags as string[])
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        )
      ).slice(0, 5)
    : (fallbackEnrichment?.tags ?? []);

  const mood: MoodType = hasValidMood
    ? (rawMood as MoodType)
    : (fallbackEnrichment?.mood ?? 'neutral');

  const rawStatus =
    typeof candidate.aiStatus === 'string' ? candidate.aiStatus.toLowerCase() : '';
  // If a note was persisted while 'pending' before a page refresh, settle it to 'fallback'
  const aiStatus: AIStatus =
    rawStatus === 'pending'
      ? 'fallback'
      : VALID_AI_STATUSES.has(rawStatus)
        ? (rawStatus as AIStatus)
        : 'fallback';

  const aiProvider: EnrichmentProvider =
    aiStatus === 'gemini' ? 'gemini' : 'local-fallback';

  const aiGeneratedAt =
    typeof candidate.aiGeneratedAt === 'string'
      ? candidate.aiGeneratedAt
      : undefined;

  return {
    id,
    title,
    content,
    createdAt,
    updatedAt,
    pinned,
    summary,
    tags,
    mood,
    aiStatus,
    aiProvider,
    aiGeneratedAt,
  };
}

function parseNotesArray(rawJson: string | null): Note[] | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return null;

    const seenIds = new Set<string>();
    const validNotes: Note[] = [];

    for (const item of parsed) {
      const sanitized = sanitizeStoredNote(item);
      if (sanitized && !seenIds.has(sanitized.id)) {
        seenIds.add(sanitized.id);
        validNotes.push(sanitized);
      }
    }
    return validNotes;
  } catch {
    return null;
  }
}

export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    if (!isStorageAvailable()) return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set: <T>(key: string, value: T): boolean => {
    if (!isStorageAvailable()) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove: (key: string): void => {
    if (!isStorageAvailable()) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore removal errors
    }
  },
};

/**
 * Loads validated notes from versioned storage, preserving and migrating
 * any valid notes from the legacy key without ever deleting user data.
 */
export function loadNotes(): Note[] {
  if (!isStorageAvailable()) return [];

  const v2Raw = window.localStorage.getItem(STORAGE_KEYS.NOTES_V2);
  if (v2Raw !== null) {
    const v2Notes = parseNotesArray(v2Raw);
    if (v2Notes !== null) {
      return v2Notes;
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.NOTES_BACKUP, v2Raw);
    } catch {
      // Ignore backup write failures
    }
  }

  const legacyRaw = window.localStorage.getItem(STORAGE_KEYS.LEGACY_NOTES);
  if (legacyRaw !== null) {
    const legacyNotes = parseNotesArray(legacyRaw);
    if (legacyNotes !== null) {
      storage.set(STORAGE_KEYS.NOTES_V2, legacyNotes);
      return legacyNotes;
    }
  }

  return [];
}

export function saveNotes(notes: Note[]): boolean {
  return storage.set(STORAGE_KEYS.NOTES_V2, notes);
}

export function loadSortOrder(): SortOrder {
  if (!isStorageAvailable()) return 'newest';
  const raw =
    window.localStorage.getItem(STORAGE_KEYS.SORT) ||
    window.localStorage.getItem(STORAGE_KEYS.LEGACY_SORT);
  if (!raw) return 'newest';
  const cleaned = raw.replace(/^"|"$/g, '');
  return cleaned === 'oldest' ? 'oldest' : 'newest';
}

export function saveSortOrder(sortOrder: SortOrder): boolean {
  return storage.set(STORAGE_KEYS.SORT, sortOrder);
}

export function loadTheme(): Theme {
  if (!isStorageAvailable()) return 'light';
  const raw =
    window.localStorage.getItem(STORAGE_KEYS.THEME) ||
    window.localStorage.getItem(STORAGE_KEYS.LEGACY_THEME);
  if (raw) {
    const cleaned = raw.replace(/^"|"$/g, '');
    if (cleaned === 'dark' || cleaned === 'light') {
      return cleaned;
    }
  }
  return 'light';
}

export function saveTheme(theme: Theme): boolean {
  return storage.set(STORAGE_KEYS.THEME, theme);
}

export function loadAIEnabled(): boolean {
  if (!isStorageAvailable()) return true;
  const raw = window.localStorage.getItem(STORAGE_KEYS.AI_ENABLED);
  if (raw === null) return true;
  return raw !== 'false';
}

export function saveAIEnabled(enabled: boolean): boolean {
  return storage.set(STORAGE_KEYS.AI_ENABLED, enabled);
}
