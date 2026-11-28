import { MoodType } from '../types';

export interface SmartEnrichmentResult {
  summary: string;
  tags: string[];
  mood: MoodType;
}

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'also', 'am', 'an', 'and',
  'any', 'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between',
  'both', 'but', 'by', 'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during',
  'each', 'even', 'every', 'few', 'for', 'from', 'further', 'get', 'got', 'had', 'has',
  'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
  'however', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'keep', 'know',
  'like', 'make', 'many', 'may', 'me', 'might', 'more', 'most', 'much', 'my', 'myself',
  'need', 'new', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'one', 'only',
  'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'really', 'same', 'see',
  'she', 'should', 'since', 'so', 'some', 'still', 'such', 'take', 'than', 'that', 'the',
  'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'thing',
  'things', 'this', 'those', 'through', 'time', 'to', 'too', 'under', 'until', 'up', 'use',
  'using', 'very', 'want', 'was', 'way', 'we', 'well', 'were', 'what', 'when', 'where',
  'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'without', 'would', 'yet', 'you',
  'your', 'yours', 'yourself', 'yourselves', 'note', 'notes',
]);

interface MoodRule {
  mood: MoodType;
  weight: number;
  keywords: string[];
}

const MOOD_RULES: MoodRule[] = [
  {
    mood: 'urgent',
    weight: 1.35,
    keywords: [
      'urgent', 'asap', 'deadline', 'critical', 'immediately', 'emergency', 'blocker',
      'priority', 'overdue', 'hotfix', 'incident', 'alert', 'must', 'today', 'tonight',
      'crucial', 'escalation', 'p0', 'p1',
    ],
  },
  {
    mood: 'negative',
    weight: 1.15,
    keywords: [
      'error', 'bug', 'bugs', 'broken', 'fail', 'failed', 'failure', 'crash', 'crashed',
      'issue', 'issues', 'problem', 'problems', 'regression', 'slow', 'stuck', 'frustrated',
      'worried', 'risk', 'risks', 'delay', 'delayed', 'wrong', 'blocked', 'outage',
    ],
  },
  {
    mood: 'positive',
    weight: 1.1,
    keywords: [
      'great', 'awesome', 'success', 'successful', 'celebrate', 'win', 'won', 'happy',
      'excited', 'amazing', 'excellent', 'achieved', 'milestone', 'proud', 'love',
      'grateful', 'resolved', 'fixed', 'smooth', 'delighted', 'thrilled', 'perfect',
    ],
  },
  {
    mood: 'creative',
    weight: 1.05,
    keywords: [
      'design', 'idea', 'ideas', 'brainstorm', 'concept', 'prototype', 'sketch', 'visual',
      'palette', 'typography', 'layout', 'aesthetic', 'story', 'draft', 'wireframe',
      'branding', 'illustration', 'creative', 'inspiration', 'imagine', 'explore', 'theme',
    ],
  },
  {
    mood: 'productive',
    weight: 1.0,
    keywords: [
      'roadmap', 'sprint', 'plan', 'planning', 'agenda', 'meeting', 'action', 'deliverable',
      'ship', 'release', 'launch', 'implement', 'architecture', 'workflow', 'checklist',
      'task', 'tasks', 'todo', 'schedule', 'deploy', 'deployment', 'optimize', 'refactor',
      'review', 'audit', 'build', 'completed', 'done', 'milestone', 'strategy', 'goals',
    ],
  },
  {
    mood: 'reflective',
    weight: 1.0,
    keywords: [
      'reflect', 'reflection', 'journal', 'learned', 'learning', 'lesson', 'lessons',
      'retrospective', 'perspective', 'thought', 'thoughts', 'wonder', 'wondering',
      'mindful', 'habit', 'habits', 'growth', 'memory', 'grateful', 'philosophy',
      'clarity', 'focus', 'balance', 'takeaway', 'takeaways', 'insight', 'insights',
    ],
  },
];

/**
 * Strips lightweight Markdown syntax to extract clean prose for deterministic analysis.
 */
export function stripMarkdown(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/(\*\*|__|\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\r\n/g, '\n')
    .trim();
}

function truncateAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace > maxLength * 0.6 ? lastSpace : maxLength;
  return `${sliced.slice(0, cutoff).replace(/[,;:\-\s]+$/, '')}...`;
}

/**
 * Extracts 3 to 5 meaningful, normalized keyword tags from title and content
 * (fewer when the note does not contain enough distinct keywords).
 */
export function generateTags(title: string, content: string): string[] {
  const scores = new Map<string, number>();

  const tokenize = (input: string): string[] => {
    const plain = stripMarkdown(input).toLowerCase();
    const matches = plain.match(/[a-z0-9]+(?:-[a-z0-9]+)?/g) || [];
    return matches
      .map((token) => token.replace(/^-+|-+$/g, ''))
      .filter(
        (token) =>
          token.length >= 3 &&
          token.length <= 24 &&
          !/^\d+$/.test(token) &&
          !STOP_WORDS.has(token)
      );
  };

  // Explicit hashtags written by the user get strong weight
  const hashtagMatches = `${title} ${content}`.match(/#([a-zA-Z][a-zA-Z0-9_-]{2,20})/g) || [];
  for (const rawTag of hashtagMatches) {
    const normalized = rawTag.slice(1).toLowerCase();
    if (!STOP_WORDS.has(normalized)) {
      scores.set(normalized, (scores.get(normalized) || 0) + 4);
    }
  }

  // Title tokens carry higher semantic relevance
  for (const token of tokenize(title)) {
    scores.set(token, (scores.get(token) || 0) + 2.5);
  }

  // Body content tokens
  for (const token of tokenize(content)) {
    scores.set(token, (scores.get(token) || 0) + 1);
  }

  return Array.from(scores.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0]);
    })
    .slice(0, 5)
    .map(([tag]) => tag);
}

/**
 * Generates a concise, meaningful summary for every non-empty note
 * without duplicating the entire note verbatim.
 */
export function generateSummary(
  title: string,
  content: string,
  precomputedTags?: string[]
): string {
  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const cleanBody = stripMarkdown(content);
  const tags = precomputedTags ?? generateTags(title, content);

  if (!cleanBody) {
    if (!cleanTitle) return '';
    return `Title-only entry covering ${tags.length > 0 ? tags.slice(0, 3).join(', ') : `"${truncateAtWordBoundary(cleanTitle, 52)}"`}.`;
  }

  const lines = cleanBody
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return cleanTitle ? `Quick note titled "${truncateAtWordBoundary(cleanTitle, 52)}".` : '';
  }

  const normalizedFull = lines.join(' ');
  const sentences = normalizedFull
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Multi-item list or multi-line note: synthesize lead item + count
  if (lines.length >= 3 && lines[0].length <= 80) {
    const remaining = lines.length - 1;
    return `${truncateAtWordBoundary(lines[0], 86)} (+${remaining} more ${remaining === 1 ? 'point' : 'points'})`;
  }

  // Multi-sentence prose: extract first meaningful sentence
  if (sentences.length >= 2) {
    const firstSentence = sentences[0];
    if (firstSentence.length < normalizedFull.length) {
      return truncateAtWordBoundary(firstSentence, 118);
    }
  }

  // Single long sentence: condense to a crisp summary lead
  if (normalizedFull.length > 96) {
    return truncateAtWordBoundary(normalizedFull, 92);
  }

  // Short single-sentence note: produce a non-duplicative topical overview
  const wordCount = normalizedFull.split(/\s+/).filter(Boolean).length;
  if (tags.length > 0) {
    return `Brief note (${wordCount} ${wordCount === 1 ? 'word' : 'words'}) about ${tags.slice(0, 3).join(', ')}.`;
  }

  if (cleanTitle && cleanTitle.toLowerCase() !== normalizedFull.toLowerCase()) {
    return `Brief note under "${truncateAtWordBoundary(cleanTitle, 56)}".`;
  }

  return `Quick ${wordCount}-word capture.`;
}

/**
 * Deterministically classifies note mood using whole-word boundary keyword matching.
 */
export function detectMood(title: string, content: string): MoodType {
  const combined = `${title} ${stripMarkdown(content)}`.toLowerCase();
  if (!combined.trim()) return 'neutral';

  const tokenMatches = combined.match(/[a-z0-9]+/g) || [];
  if (tokenMatches.length === 0) return 'neutral';

  const wordCounts = new Map<string, number>();
  for (const word of tokenMatches) {
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  }

  let bestMood: MoodType = 'neutral';
  let bestScore = 0;

  for (const rule of MOOD_RULES) {
    let matchCount = 0;
    for (const kw of rule.keywords) {
      const count = wordCounts.get(kw);
      if (count) {
        matchCount += 1 + Math.min(count - 1, 2) * 0.35;
      }
    }
    const weighted = matchCount * rule.weight;
    if (weighted > bestScore) {
      bestScore = weighted;
      bestMood = rule.mood;
    }
  }

  return bestScore > 0 ? bestMood : 'neutral';
}

/**
 * Deterministic rule-based smart metadata enrichment engine.
 * Evaluates both title and content with zero external API calls.
 */
export function enrichNote(title: string, content: string): SmartEnrichmentResult {
  const tags = generateTags(title, content);
  const summary = generateSummary(title, content, tags);
  const mood = detectMood(title, content);
  return { summary, tags, mood };
}
