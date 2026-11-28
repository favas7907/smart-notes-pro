import React from 'react';
import { splitBySearchMatch } from '../../utils/searchAndSort';

interface HighlightedTextProps {
  text: string;
  highlight: string;
}

export const HighlightedText: React.FC<HighlightedTextProps> = ({ text, highlight }) => {
  if (!highlight.trim() || !text) {
    return <>{text}</>;
  }

  const segments = splitBySearchMatch(text, highlight);

  return (
    <>
      {segments.map((segment, index) =>
        segment.isMatch ? (
          <mark
            key={`${index}-${segment.text}`}
            className="bg-amber-200/80 dark:bg-amber-400/25 text-zinc-950 dark:text-amber-100 rounded-[2px] px-0.5 font-medium"
          >
            {segment.text}
          </mark>
        ) : (
          <React.Fragment key={index}>{segment.text}</React.Fragment>
        )
      )}
    </>
  );
};
