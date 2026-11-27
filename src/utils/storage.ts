import { ReviewHistoryItem, ThemeMode } from '../types/sentiment';

const HISTORY_STORAGE_KEY = 'cinesense_nlp_review_history_v1';
const THEME_STORAGE_KEY = 'cinesense_nlp_theme_v1';

function isValidReviewItem(item: unknown): item is ReviewHistoryItem {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.reviewText === 'string' &&
    (candidate.sentiment === 'Positive' ||
      candidate.sentiment === 'Negative' ||
      candidate.sentiment === 'Neutral') &&
    typeof candidate.confidence === 'number' &&
    typeof candidate.analyzedAt === 'string' &&
    Boolean(candidate.scores) &&
    typeof candidate.scores === 'object' &&
    Boolean(candidate.pipeline) &&
    typeof candidate.pipeline === 'object'
  );
}

/**
 * Retrieves persisted review analysis history from browser Local Storage
 * with defensive validation against malformed records.
 */
export function getStoredReviews(): ReviewHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidReviewItem);
  } catch {
    return [];
  }
}

/**
 * Persists the updated review history list to Local Storage.
 */
export function saveStoredReviews(reviews: ReviewHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Gracefully ignore storage quota issues in restricted environments
  }
}

/**
 * Reads preferred theme mode from Local Storage or system preference.
 */
export function getStoredTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Fallback to light mode
  }
  return 'light';
}

/**
 * Saves preferred theme mode to Local Storage.
 */
export function saveStoredTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
