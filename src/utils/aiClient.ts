import { MOOD_OPTIONS } from '../constants';
import { MoodType } from '../types';

export interface GeminiEnrichApiResponse {
  success: boolean;
  summary?: string;
  tags?: string[];
  mood?: string;
  provider?: 'gemini';
  generatedAt?: string;
  error?: string;
  code?: string;
}

export interface ValidatedClientEnrichment {
  summary: string;
  tags: string[];
  mood: MoodType;
  provider: 'gemini';
  generatedAt: string;
}

const VALID_MOODS = new Set<string>(MOOD_OPTIONS);

const REQUEST_TIMEOUT_MS = 18_000;

/**
 * Validates the server response from POST /api/notes/enrich on the client.
 */
export function validateClientGeminiResponse(
  payload: unknown
): ValidatedClientEnrichment {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid response from enrichment endpoint.');
  }

  const data = payload as GeminiEnrichApiResponse;
  if (!data.success) {
    throw new Error(data.error || 'Gemini enrichment request failed.');
  }

  if (typeof data.summary !== 'string' || !data.summary.trim()) {
    throw new Error('Gemini returned an empty summary.');
  }

  if (!Array.isArray(data.tags)) {
    throw new Error('Gemini returned invalid tags.');
  }

  const seen = new Set<string>();
  const tags: string[] = [];
  for (const rawTag of data.tags) {
    if (typeof rawTag !== 'string') continue;
    const normalized = rawTag.replace(/^#+/, '').trim().toLowerCase();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      tags.push(normalized);
    }
    if (tags.length >= 5) break;
  }

  const normalizedMood =
    typeof data.mood === 'string' ? data.mood.trim().toLowerCase() : '';
  const mood: MoodType = VALID_MOODS.has(normalizedMood)
    ? (normalizedMood as MoodType)
    : 'neutral';

  return {
    summary: data.summary.trim(),
    tags,
    mood,
    provider: 'gemini',
    generatedAt:
      typeof data.generatedAt === 'string'
        ? data.generatedAt
        : new Date().toISOString(),
  };
}

/**
 * Calls the server-side POST /api/notes/enrich endpoint with timeout,
 * cancellation signal support, and 1 automatic retry for transient network failures.
 */
export async function requestGeminiNoteEnrichment(
  title: string,
  content: string,
  externalSignal?: AbortSignal
): Promise<ValidatedClientEnrichment> {
  const maxAttempts = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (externalSignal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const timeoutController = new AbortController();
    const onExternalAbort = () => timeoutController.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    const timeoutId = window.setTimeout(() => {
      timeoutController.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/api/notes/enrich', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, content }),
        signal: timeoutController.signal,
      });

      const json = (await response.json().catch(() => null)) as
        | GeminiEnrichApiResponse
        | null;

      if (!response.ok || !json?.success) {
        const message =
          json?.error || `Gemini service returned HTTP ${response.status}`;
        // Do not retry client errors, missing keys, or rate limit errors
        if (response.status >= 400 && response.status < 500) {
          throw new Error(message);
        }
        if (json?.code === 'MISSING_API_KEY') {
          throw new Error(message);
        }
        lastError = new Error(message);
      } else {
        return validateClientGeminiResponse(json);
      }
    } catch (err: unknown) {
      if (externalSignal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      lastError =
        err instanceof Error ? err : new Error('Network request failed.');
      // Only retry transient errors on first attempt
      if (attempt === maxAttempts) {
        throw lastError;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 450));
    } finally {
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw lastError || new Error('Gemini enrichment failed.');
}
