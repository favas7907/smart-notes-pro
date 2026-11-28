export type MoodType =
  | 'productive'
  | 'creative'
  | 'reflective'
  | 'urgent'
  | 'positive'
  | 'negative'
  | 'neutral';

export type AIStatus = 'pending' | 'gemini' | 'fallback' | 'error';

export type EnrichmentProvider = 'gemini' | 'local-fallback';

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
  summary: string;
  tags: string[];
  mood: MoodType;
  aiStatus?: AIStatus;
  aiProvider?: EnrichmentProvider;
  aiGeneratedAt?: string;
}

export type SortOrder = 'newest' | 'oldest';

export type Theme = 'light' | 'dark';

export type ExportFormat = 'json' | 'txt';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastNotification {
  id: string;
  message: string;
  variant: ToastVariant;
}
