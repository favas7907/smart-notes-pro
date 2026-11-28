import { MoodType } from '../types';

export const APP_NAME = 'LiltNote';
export const APP_TAGLINE = 'Capture thoughts. Find clarity.';
export const APP_VERSION = '2.2.0';

/**
 * Storage keys intentionally preserved so existing user notes and preferences
 * are never disconnected across branding or version updates.
 */
export const STORAGE_KEYS = {
  NOTES_V2: 'smart-notes-pro:v2:notes',
  NOTES_BACKUP: 'smart-notes-pro:v2:notes:backup',
  LEGACY_NOTES: 'smart-notes-pro-db',
  SORT: 'smart-notes-pro:v2:sort',
  LEGACY_SORT: 'smart-notes-sort',
  THEME: 'smart-notes-pro:v2:theme',
  LEGACY_THEME: 'smart-notes-theme',
  AI_ENABLED: 'smart-notes-pro:v2:ai-enabled',
} as const;

export const MOOD_OPTIONS: MoodType[] = [
  'productive',
  'creative',
  'reflective',
  'urgent',
  'positive',
  'negative',
  'neutral',
];

export interface MoodDisplayMeta {
  label: string;
  textClass: string;
  dotBgClass: string;
}

export const MOOD_META: Record<MoodType, MoodDisplayMeta> = {
  productive: {
    label: 'Productive',
    textClass: 'text-stone-600 dark:text-zinc-400',
    dotBgClass: 'bg-stone-100 dark:bg-zinc-800',
  },
  creative: {
    label: 'Creative',
    textClass: 'text-stone-600 dark:text-zinc-400',
    dotBgClass: 'bg-stone-100 dark:bg-zinc-800',
  },
  reflective: {
    label: 'Reflective',
    textClass: 'text-stone-600 dark:text-zinc-400',
    dotBgClass: 'bg-stone-100 dark:bg-zinc-800',
  },
  urgent: {
    label: 'Urgent',
    textClass: 'text-amber-700 dark:text-amber-400',
    dotBgClass: 'bg-amber-50 dark:bg-amber-950/60',
  },
  positive: {
    label: 'Positive',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    dotBgClass: 'bg-emerald-50 dark:bg-emerald-950/60',
  },
  negative: {
    label: 'Needs attention',
    textClass: 'text-rose-700 dark:text-rose-400',
    dotBgClass: 'bg-rose-50 dark:bg-rose-950/60',
  },
  neutral: {
    label: 'Neutral',
    textClass: 'text-stone-500 dark:text-zinc-500',
    dotBgClass: 'bg-stone-100 dark:bg-zinc-800',
  },
};
