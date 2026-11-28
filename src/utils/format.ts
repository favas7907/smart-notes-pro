import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';
import { stripMarkdown } from './enrichment';

/**
 * Safely merges Tailwind utility classes.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a timestamp into a complete, readable date-time string.
 */
export function formatDate(timestamp: number): string {
  try {
    return format(timestamp, 'MMM d, yyyy · h:mm a');
  } catch {
    return 'Unknown date';
  }
}

/**
 * Formats a compact card date string.
 */
export function formatShortDate(timestamp: number): string {
  try {
    return format(timestamp, 'MMM d, yyyy');
  } catch {
    return '';
  }
}

/**
 * Creates a clean plain-text preview snippet from Markdown content.
 */
export function getSnippet(content: string, maxLength = 200): string {
  const clean = stripMarkdown(content).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace > maxLength * 0.6 ? lastSpace : maxLength;
  return `${sliced.slice(0, cutoff)}...`;
}
