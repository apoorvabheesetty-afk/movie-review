import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  History as HistoryIcon,
  MinusCircle,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ReviewHistoryItem, SentimentLabel } from '../types/sentiment';

interface HistoryViewProps {
  reviews: ReviewHistoryItem[];
  onDeleteReview: (id: string) => void;
  onClearAll: () => void;
  onInspectReview: (item: ReviewHistoryItem) => void;
  onGoToAnalyzer: () => void;
  onRunSampleBatch: () => void;
}

type SentimentFilter = 'All' | SentimentLabel;

export const HistoryView: React.FC<HistoryViewProps> = ({
  reviews,
  onDeleteReview,
  onClearAll,
  onInspectReview,
  onGoToAnalyzer,
  onRunSampleBatch,
}) => {
  const [filter, setFilter] = useState<SentimentFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((item) => {
      if (filter !== 'All' && item.sentiment !== filter) return false;
      if (!q) return true;
      return (
        item.reviewText.toLowerCase().includes(q) ||
        (item.movieTitle && item.movieTitle.toLowerCase().includes(q)) ||
        item.sentiment.toLowerCase().includes(q)
      );
    });
  }, [reviews, filter, searchQuery]);

  const counts = useMemo(() => {
    let pos = 0;
    let neg = 0;
    let neu = 0;
    for (const r of reviews) {
      if (r.sentiment === 'Positive') pos++;
      else if (r.sentiment === 'Negative') neg++;
      else neu++;
    }
    return { all: reviews.length, Positive: pos, Negative: neg, Neutral: neu };
  }, [reviews]);

  const handleExportCsv = () => {
    if (reviews.length === 0) return;
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = [
      'Movie Title',
      'Review Text',
      'Predicted Sentiment',
      'Confidence (%)',
      'Positive (%)',
      'Negative (%)',
      'Neutral (%)',
      'Analyzed Date',
    ].join(',');

    const rows = reviews.map((r) =>
      [
        escapeCsv(r.movieTitle || 'Untitled'),
        escapeCsv(r.reviewText),
        r.sentiment,
        r.confidence.toFixed(1),
        r.scores.positive.toFixed(1),
        r.scores.negative.toFixed(1),
        r.scores.neutral.toFixed(1),
        escapeCsv(new Date(r.analyzedAt).toISOString()),
      ].join(',')
    );

    const blob = new Blob([header + '\n' + rows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'movie_sentiment_history.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Review Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            All analyzed movie reviews are persisted automatically in Local Storage across sessions.
          </p>
        </div>

        {reviews.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/70"
              >
                <Trash2 className="h-4 w-4" />
                <span>Clear All History</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 dark:border-red-800 dark:bg-red-950/60">
                <span className="text-xs font-medium text-red-800 dark:text-red-300">
                  Delete all {reviews.length} records?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                  }}
                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      {reviews.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(['All', 'Positive', 'Negative', 'Neutral'] as SentimentFilter[]).map((tab) => {
              const count = tab === 'All' ? counts.all : counts[tab];
              const isActive = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab}{' '}
                  <span className="ml-1 font-mono tabular-nums text-slate-400">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reviews or movie titles..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
        </div>
      )}

      {/* Empty State */}
      {reviews.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <HistoryIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            No review history stored yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Every movie review you analyze is saved here with its sentiment prediction, confidence score, and date.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGoToAnalyzer}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Analyze a Review
            </button>
            <button
              type="button"
              onClick={onRunSampleBatch}
              className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Run 3 Sample Reviews
            </button>
          </div>
        </section>
      ) : filteredReviews.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No reviews match the current filter or search query.
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {filteredReviews.map((item) => {
            const isPos = item.sentiment === 'Positive';
            const isNeg = item.sentiment === 'Negative';
            const sentimentColor = isPos
              ? 'text-emerald-700 dark:text-emerald-400'
              : isNeg
                ? 'text-red-700 dark:text-red-400'
                : 'text-amber-700 dark:text-amber-400';

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  {/* Metadata Line (Zero-Pill discipline) */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className={`inline-flex items-center gap-1 font-semibold ${sentimentColor}`}>
                      {isPos ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isNeg ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <MinusCircle className="h-3.5 w-3.5" />
                      )}
                      {item.sentiment}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      {item.confidence.toFixed(1)}% confidence
                    </span>
                    {item.movieTitle && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {item.movieTitle}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <time
                      dateTime={item.analyzedAt}
                      className="font-mono tabular-nums text-slate-500 dark:text-slate-400"
                    >
                      {formatDate(item.analyzedAt)}
                    </time>
                  </div>

                  {/* Review Text */}
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    &ldquo;{item.reviewText}&rdquo;
                  </p>

                  {/* Sub-scores */}
                  <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    <span>Pos: {item.scores.positive.toFixed(1)}%</span>
                    <span>Neg: {item.scores.negative.toFixed(1)}%</span>
                    <span>Neu: {item.scores.neutral.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Row Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onInspectReview(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReview(item.id)}
                    aria-label="Delete review from history"
                    title="Delete review"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
