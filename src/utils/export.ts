import { APP_NAME, MOOD_META } from '../constants';
import { ExportFormat, Note } from '../types';
import { formatDate } from './format';

function getExportFilename(format: ExportFormat): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `liltnote-export-${yyyy}-${mm}-${dd}.${format}`;
}

export function serializeNotesToJSON(notes: readonly Note[]): string {
  const payload = {
    app: APP_NAME,
    exportedAt: new Date().toISOString(),
    totalNotes: notes.length,
    pinnedNotes: notes.filter((n) => n.pinned).length,
    notes: notes.map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      summary: note.summary,
      tags: note.tags,
      mood: note.mood,
      aiStatus: note.aiStatus ?? 'fallback',
      aiProvider: note.aiProvider ?? (note.aiStatus === 'gemini' ? 'gemini' : 'local-fallback'),
      pinned: note.pinned,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      createdAtISO: new Date(note.createdAt).toISOString(),
      updatedAtISO: new Date(note.updatedAt).toISOString(),
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function serializeNotesToTXT(notes: readonly Note[]): string {
  const exportedDate = formatDate(Date.now());
  const pinnedCount = notes.filter((n) => n.pinned).length;

  const header = [
    `${APP_NAME} — Notes Export`,
    `Exported: ${exportedDate}`,
    `Total Notes: ${notes.length} (${pinnedCount} Pinned)`,
    '================================================================',
    '',
  ].join('\n');

  const body = notes
    .map((note, index) => {
      const displayTitle = note.title.trim() || 'Untitled Note';
      const moodLabel = MOOD_META[note.mood]?.label || note.mood;
      const tagsLine = note.tags.length > 0 ? note.tags.map((t) => `#${t}`).join(', ') : 'None';
      const sourceLabel = note.aiStatus === 'gemini' ? 'Google Gemini AI' : 'Local Rule-Based';
      const lines = [
        `${index + 1}. ${displayTitle}${note.pinned ? ' [PINNED]' : ''}`,
        `   Mood: ${moodLabel} | Pinned: ${note.pinned ? 'Yes' : 'No'} | Insights: ${sourceLabel}`,
        `   Created: ${formatDate(note.createdAt)} | Updated: ${formatDate(note.updatedAt)}`,
        `   Tags: ${tagsLine}`,
      ];

      if (note.summary.trim()) {
        lines.push(`   Summary: ${note.summary.trim()}`);
      }

      lines.push('');
      lines.push(note.content.trim() || '(No content)');
      lines.push('');
      lines.push('----------------------------------------------------------------');
      return lines.join('\n');
    })
    .join('\n\n');

  return `${header}${body}\n`;
}

export function downloadNotesExport(notes: readonly Note[], format: ExportFormat): boolean {
  if (notes.length === 0) return false;

  const content =
    format === 'json' ? serializeNotesToJSON(notes) : serializeNotesToTXT(notes);
  const mimeType =
    format === 'json'
      ? 'application/json;charset=utf-8'
      : 'text/plain;charset=utf-8';

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getExportFilename(format);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
