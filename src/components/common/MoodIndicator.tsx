import React from 'react';
import { MOOD_META } from '../../constants';
import { MoodType } from '../../types';
import { cn } from '../../utils/format';

interface MoodIndicatorProps {
  mood: MoodType;
  className?: string;
}

export const MoodIndicator: React.FC<MoodIndicatorProps> = ({ mood, className }) => {
  const safeMood: MoodType = mood in MOOD_META ? mood : 'neutral';

  // Omit generic "Neutral" label from visual cards so metadata stays meaningful and uncluttered
  if (safeMood === 'neutral') {
    return null;
  }

  const meta = MOOD_META[safeMood];

  return (
    <span
      className={cn(
        'inline-flex items-center text-[11px] font-medium tracking-tight whitespace-nowrap shrink-0',
        meta.textClass,
        className
      )}
      title={`Tone: ${meta.label}`}
    >
      {meta.label}
    </span>
  );
};
