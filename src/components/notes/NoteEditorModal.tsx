import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Bold,
  Italic,
  List,
  Pin,
  X,
} from 'lucide-react';
import { Note } from '../../types';
import { cn } from '../../utils/format';
import { SafeMarkdownPreview } from './SafeMarkdownPreview';

interface NoteEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, pinned: boolean) => void;
  initialNote: Note | null;
}

type EditorTab = 'write' | 'preview';

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialNote,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>('write');
  const [validationError, setValidationError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialNote) {
      setTitle(initialNote.title);
      setContent(initialNote.content);
      setPinned(initialNote.pinned);
    } else {
      setTitle('');
      setContent('');
      setPinned(false);
    }
    setActiveTab('write');
    setValidationError(null);

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [initialNote, isOpen]);

  const handleSave = useCallback(() => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle && !trimmedContent) {
      setValidationError('Enter a title or note content before saving.');
      setActiveTab('write');
      titleInputRef.current?.focus();
      return;
    }

    setValidationError(null);
    onSave(trimmedTitle, trimmedContent, pinned);
    onClose();
  }, [title, content, pinned, onSave, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        handleSave();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleSave, onClose]);

  const applyFormat = (type: 'bold' | 'italic' | 'list') => {
    if (activeTab !== 'write') {
      setActiveTab('write');
    }

    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end);

    let nextValue = content;
    let nextSelectionStart = start;
    let nextSelectionEnd = end;

    if (type === 'bold') {
      const placeholder = selected || 'bold text';
      const insertion = `**${placeholder}**`;
      nextValue = content.slice(0, start) + insertion + content.slice(end);
      nextSelectionStart = start + 2;
      nextSelectionEnd = start + 2 + placeholder.length;
    } else if (type === 'italic') {
      const placeholder = selected || 'italic text';
      const insertion = `*${placeholder}*`;
      nextValue = content.slice(0, start) + insertion + content.slice(end);
      nextSelectionStart = start + 1;
      nextSelectionEnd = start + 1 + placeholder.length;
    } else {
      const lines = (selected || 'List item').split('\n');
      const bulleted = lines
        .map((line) => (line.trim().startsWith('- ') ? line : `- ${line}`))
        .join('\n');
      const needsLeadingNewline = start > 0 && content[start - 1] !== '\n';
      const prefix = needsLeadingNewline ? '\n' : '';
      const insertion = `${prefix}${bulleted}`;
      nextValue = content.slice(0, start) + insertion + content.slice(end);
      nextSelectionStart = start + prefix.length + 2;
      nextSelectionEnd = start + insertion.length;
    }

    setContent(nextValue);
    if (validationError) setValidationError(null);

    window.requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(nextSelectionStart, nextSelectionEnd);
    });
  };

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="absolute inset-0 bg-zinc-950/45 dark:bg-black/75 backdrop-blur-[2px]"
          />

          {/* Modal Surface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-stone-200/80 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2
                  id="note-editor-title"
                  className="text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-zinc-400"
                >
                  {initialNote ? 'Edit note' : 'New note'}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPinned((prev) => !prev)}
                  aria-pressed={pinned}
                  className={cn(
                    'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    pinned
                      ? 'border-zinc-900 dark:border-zinc-200 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                      : 'border-stone-200 dark:border-zinc-800 bg-transparent text-stone-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  )}
                >
                  <Pin
                    className={cn('w-3 h-3', pinned && 'fill-current')}
                    aria-hidden="true"
                  />
                  <span>{pinned ? 'Pinned' : 'Pin'}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close editor"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-400 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {validationError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Title Input */}
              <div>
                <label htmlFor="note-title-input" className="sr-only">
                  Note title
                </label>
                <input
                  ref={titleInputRef}
                  id="note-title-input"
                  type="text"
                  placeholder="Untitled note"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  className="w-full text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 placeholder:text-stone-300 dark:placeholder:text-zinc-600 bg-transparent border-0 focus:outline-none p-0"
                />
              </div>

              {/* Write / Preview Tabs + Formatting Shortcuts */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-100 dark:border-zinc-800/80">
                <div
                  role="tablist"
                  aria-label="Editor mode"
                  className="inline-flex items-center gap-4"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'write'}
                    onClick={() => setActiveTab('write')}
                    className={cn(
                      'text-xs font-medium pb-1 -mb-2.5 border-b-2 transition-colors cursor-pointer',
                      activeTab === 'write'
                        ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
                        : 'border-transparent text-stone-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    )}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'preview'}
                    onClick={() => setActiveTab('preview')}
                    className={cn(
                      'text-xs font-medium pb-1 -mb-2.5 border-b-2 transition-colors cursor-pointer',
                      activeTab === 'preview'
                        ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
                        : 'border-transparent text-stone-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    )}
                  >
                    Preview
                  </button>
                </div>

                {/* Formatting Toolbar */}
                <div
                  role="toolbar"
                  aria-label="Markdown formatting shortcuts"
                  className="flex items-center gap-0.5"
                >
                  <button
                    type="button"
                    onClick={() => applyFormat('bold')}
                    title="Bold (**text**)"
                    aria-label="Insert bold formatting"
                    className="inline-flex items-center justify-center w-7 h-7 rounded text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormat('italic')}
                    title="Italic (*text*)"
                    aria-label="Insert italic formatting"
                    className="inline-flex items-center justify-center w-7 h-7 rounded text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormat('list')}
                    title="Bullet list (- item)"
                    aria-label="Insert bullet list"
                    className="inline-flex items-center justify-center w-7 h-7 rounded text-stone-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <List className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Write vs Preview Area */}
              {activeTab === 'write' ? (
                <div>
                  <label htmlFor="note-content-input" className="sr-only">
                    Note content
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="note-content-input"
                    placeholder="Start writing… (Markdown supported)"
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    rows={10}
                    className="w-full min-h-[220px] resize-y text-[15px] leading-relaxed text-stone-700 dark:text-zinc-200 placeholder:text-stone-400 dark:placeholder:text-zinc-600 bg-transparent border-0 focus:outline-none p-0"
                  />
                </div>
              ) : (
                <div className="min-h-[220px] py-1">
                  {content.trim() ? (
                    <SafeMarkdownPreview content={content} />
                  ) : (
                    <p className="text-sm text-stone-400 dark:text-zinc-600">
                      Nothing to preview yet.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-stone-200/80 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-stone-400 dark:text-zinc-500 font-mono tabular-nums">
                <span>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{content.length} chars</span>
                <span className="hidden sm:inline">· ⌘/Ctrl+Enter</span>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 px-3.5 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center justify-center h-8 px-4 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {initialNote ? 'Save changes' : 'Save note'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
