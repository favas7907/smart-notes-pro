import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { HighlightedText } from '../common/HighlightedText';
import { cn } from '../../utils/format';

interface SafeMarkdownPreviewProps {
  content: string;
  searchQuery?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Recursively wraps string children with HighlightedText while preserving
 * React elements produced by react-markdown (bold, italic, lists, etc.).
 */
function highlightChildren(children: React.ReactNode, query: string): React.ReactNode {
  if (!query.trim()) return children;

  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      return <HighlightedText text={child} highlight={query} />;
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.props?.children) {
      return React.cloneElement(child, {
        ...child.props,
        children: highlightChildren(child.props.children, query),
      });
    }
    return child;
  });
}

export const SafeMarkdownPreview: React.FC<SafeMarkdownPreviewProps> = ({
  content,
  searchQuery = '',
  className,
  compact = false,
}) => {
  const normalizedContent = content.replace(/\r\n/g, '\n');

  const components: Components = {
    p: ({ children }) => <p>{highlightChildren(children, searchQuery)}</p>,
    li: ({ children }) => <li>{highlightChildren(children, searchQuery)}</li>,
    strong: ({ children }) => <strong>{highlightChildren(children, searchQuery)}</strong>,
    em: ({ children }) => <em>{highlightChildren(children, searchQuery)}</em>,
    blockquote: ({ children }) => (
      <blockquote>{highlightChildren(children, searchQuery)}</blockquote>
    ),
    code: ({ children }) => <code>{highlightChildren(children, searchQuery)}</code>,
    h1: ({ children }) => (
      <p className="font-semibold text-slate-900 dark:text-slate-100">
        {highlightChildren(children, searchQuery)}
      </p>
    ),
    h2: ({ children }) => (
      <p className="font-semibold text-slate-900 dark:text-slate-100">
        {highlightChildren(children, searchQuery)}
      </p>
    ),
    h3: ({ children }) => (
      <p className="font-semibold text-slate-900 dark:text-slate-100">
        {highlightChildren(children, searchQuery)}
      </p>
    ),
    a: ({ href, children }) => {
      const safeHref =
        href && /^(https?:|mailto:)/i.test(href) ? href : undefined;
      return safeHref ? (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {highlightChildren(children, searchQuery)}
        </a>
      ) : (
        <span>{highlightChildren(children, searchQuery)}</span>
      );
    },
  };

  // Preserve single line breaks cleanly as hard Markdown line breaks
  const withLineBreaks = normalizedContent.replace(/(?<!\s)\n(?!\n)/g, '  \n');

  return (
    <div
      className={cn(
        'note-prose',
        compact ? 'text-sm' : 'text-[15px]',
        className
      )}
    >
      <ReactMarkdown components={components}>{withLineBreaks}</ReactMarkdown>
    </div>
  );
};
