import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eraser,
  Film,
  Loader2,
  MinusCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SAMPLE_REVIEWS } from '../data/sampleReviews';
import {
  ReviewHistoryItem,
  SampleReview,
  SentimentAnalysisResult,
  ThemeMode,
} from '../types/sentiment';
import { SentimentCharts } from './SentimentCharts';

interface AnalyzerViewProps {
  reviewInput: string;
  movieTitleInput: string;
  onReviewInputChange: (val: string) => void;
  onMovieTitleInputChange: (val: string) => void;
  currentResult: SentimentAnalysisResult | null;
  isAnalyzing: boolean;
  validationError: string | null;
  onAnalyze: () => void;
  onClear: () => void;
  onLoadSample: (sample: SampleReview) => void;
  onRunSampleBatch: () => void;
  onViewHistory: () => void;
  reviews: ReviewHistoryItem[];
  theme: ThemeMode;
}

type InspectorTab = 'preprocessing' | 'tokens' | 'features';

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  reviewInput,
  movieTitleInput,
  onReviewInputChange,
  onMovieTitleInputChange,
  currentResult,
  isAnalyzing,
  validationError,
  onAnalyze,
  onClear,
  onLoadSample,
  onRunSampleBatch,
  onViewHistory,
  reviews,
  theme,
}) => {
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('features');

  // Reset inspector to features when a new prediction arrives
  useEffect(() => {
    if (currentResult) {
      setInspectorTab('features');
    }
  }, [currentResult]);

  const wordCount = reviewInput.trim() ? reviewInput.trim().split(/\s+/).length : 0;
  const charCount = reviewInput.length;

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isAnalyzing) {
      e.preventDefault();
      onAnalyze();
    }
  };

  const getSentimentStyles = (sentiment: SentimentAnalysisResult['sentiment']) => {
    if (sentiment === 'Positive') {
      return {
        banner:
          'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800/70 dark:bg-emerald-950/35',
        badgeText: 'text-emerald-700 dark:text-emerald-400',
        barColor: 'bg-emerald-600 dark:bg-emerald-500',
        icon: <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
      };
    }
    if (sentiment === 'Negative') {
      return {
        banner: 'border-red-200 bg-red-50/80 dark:border-red-800/70 dark:bg-red-950/35',
        badgeText: 'text-red-700 dark:text-red-400',
        barColor: 'bg-red-600 dark:bg-red-500',
        icon: <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />,
      };
    }
    return {
      banner: 'border-amber-200 bg-amber-50/80 dark:border-amber-800/70 dark:bg-amber-950/35',
      badgeText: 'text-amber-700 dark:text-amber-400',
      barColor: 'bg-amber-500 dark:bg-amber-400',
      icon: <MinusCircle className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
    };
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Analyze Movie Review
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Enter a movie review or choose a sample below to run the NLP preprocessing and sentiment classification pipeline.
          </p>
        </div>
        {reviews.length > 0 && (
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>View History ({reviews.length}) →</span>
          </button>
        )}
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Movie Review Input */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Movie Review Input
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {wordCount} words · {charCount} chars
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {/* Optional Movie Title */}
            <div>
              <label
                htmlFor="movie-title-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Movie Title (Optional)
              </label>
              <div className="relative mt-1.5">
                <Film className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="movie-title-input"
                  type="text"
                  value={movieTitleInput}
                  onChange={(e) => onMovieTitleInputChange(e.target.value)}
                  placeholder="e.g., Interstellar, Inception, The Dark Knight"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {/* Review Textarea */}
            <div>
              <label
                htmlFor="review-textarea"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Review Text
              </label>
              <textarea
                id="review-textarea"
                rows={7}
                value={reviewInput}
                onChange={(e) => onReviewInputChange(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Type or paste a movie review here... (Press Ctrl+Enter to analyze)"
                className={`mt-1.5 w-full resize-y rounded-xl border p-4 text-sm leading-relaxed text-slate-900 placeholder-slate-400 transition-colors focus:outline-none dark:text-slate-100 dark:placeholder-slate-500 ${
                  validationError
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 dark:border-red-700 dark:bg-red-950/20'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:focus:border-blue-400 dark:focus:bg-slate-900'
                }`}
              />
            </div>

            {/* Validation Error */}
            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing Sentiment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Analyze Sentiment</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClear}
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Eraser className="h-4 w-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Sample Review Quick Selector */}
          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sample Reviews (Click to load)
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                6 test cases
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_REVIEWS.map((sample) => {
                const tagColor =
                  sample.expectedSentiment === 'Positive'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : sample.expectedSentiment === 'Negative'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-amber-700 dark:text-amber-400';

                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onLoadSample(sample)}
                    className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-500 dark:hover:bg-blue-950/30"
                  >
                    <div className="flex w-full items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 truncate dark:text-slate-200">
                        {sample.title}
                      </span>
                      <span className={`font-medium shrink-0 ${tagColor}`}>
                        {sample.expectedSentiment}
                      </span>
                    </div>
                    <span className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {sample.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: Results Dashboard */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Sentiment Analysis Results
            </h2>
            {currentResult && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Processed in {currentResult.processingTimeMs} ms
              </span>
            )}
          </div>

          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
              <p className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Running NLP Pipeline...
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Cleaning text, removing stop words, extracting weighted features, and classifying sentiment.
              </p>
            </div>
          ) : !currentResult ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Ready for Sentiment Analysis
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                Enter a movie review on the left or pick a sample review to inspect the predicted sentiment, confidence score, and token-level NLP features.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              {/* Verdict Card */}
              {(() => {
                const style = getSentimentStyles(currentResult.sentiment);
                return (
                  <div className={`rounded-xl border p-5 ${style.banner}`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {style.icon}
                        <div>
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Predicted Sentiment
                          </p>
                          <p className={`font-display text-2xl font-bold ${style.badgeText}`}>
                            {currentResult.sentiment}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Confidence Score
                        </p>
                        <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {currentResult.confidence.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {currentResult.explanation}
                    </p>
                  </div>
                );
              })()}

              {/* Probability Breakdown Bars */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Class Probability Distribution
                </h3>

                {/* Positive Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-emerald-700 dark:text-emerald-400">Positive</span>
                    <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {currentResult.scores.positive.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
                      style={{ width: `${currentResult.scores.positive}%` }}
                    />
                  </div>
                </div>

                {/* Negative Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-red-700 dark:text-red-400">Negative</span>
                    <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {currentResult.scores.negative.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-red-600 transition-all duration-300 dark:bg-red-500"
                      style={{ width: `${currentResult.scores.negative}%` }}
                    />
                  </div>
                </div>

                {/* Neutral Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-amber-700 dark:text-amber-400">Neutral</span>
                    <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {currentResult.scores.neutral.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300 dark:bg-amber-400"
                      style={{ width: `${currentResult.scores.neutral}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* NLP Pipeline Trace Inspector */}
              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    NLP Pipeline Inspector
                  </h3>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setInspectorTab('features')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        inspectorTab === 'features'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Features ({currentResult.pipeline.extractedFeatures.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectorTab('tokens')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        inspectorTab === 'tokens'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Tokens ({currentResult.pipeline.tokens.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectorTab('preprocessing')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        inspectorTab === 'preprocessing'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Cleaned Text
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  {inspectorTab === 'features' && (
                    <div>
                      {currentResult.pipeline.extractedFeatures.length === 0 ? (
                        <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                          No polarized lexicon unigrams or bigrams detected; text was classified using neutral priors.
                        </p>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                              <tr>
                                <th className="px-3 py-2 font-semibold">Feature</th>
                                <th className="px-3 py-2 font-semibold">Polarity</th>
                                <th className="px-3 py-2 font-semibold">Context</th>
                                <th className="px-3 py-2 text-right font-semibold">Weight</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                              {currentResult.pipeline.extractedFeatures.map((feat, idx) => (
                                <tr key={`${feat.term}-${idx}`} className="bg-white dark:bg-slate-900">
                                  <td className="px-3 py-2 font-mono font-medium text-slate-900 dark:text-slate-100">
                                    {feat.surfaceForm}
                                  </td>
                                  <td className="px-3 py-2">
                                    <span
                                      className={`font-semibold capitalize ${
                                        feat.polarity === 'positive'
                                          ? 'text-emerald-700 dark:text-emerald-400'
                                          : feat.polarity === 'negative'
                                            ? 'text-red-700 dark:text-red-400'
                                            : 'text-amber-700 dark:text-amber-400'
                                      }`}
                                    >
                                      {feat.polarity}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                                    {[
                                      feat.negated ? 'negated' : null,
                                      feat.modifier ? `mod: ${feat.modifier}` : null,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ') || 'direct'}
                                  </td>
                                  <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                                    {feat.weight > 0 ? `+${feat.weight.toFixed(2)}` : feat.weight.toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {inspectorTab === 'tokens' && (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Retained Normalized Tokens ({currentResult.pipeline.normalizedTokens.length}):
                        </span>
                        <p className="mt-1 font-mono leading-relaxed text-slate-800 dark:text-slate-200">
                          {currentResult.pipeline.normalizedTokens.length > 0
                            ? currentResult.pipeline.normalizedTokens.join(', ')
                            : 'None'}
                        </p>
                      </div>
                      <div className="border-t border-slate-200 pt-2.5 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Stop Words Removed ({currentResult.pipeline.removedStopWords.length}):
                        </span>
                        <p className="mt-1 font-mono leading-relaxed text-slate-500 dark:text-slate-400">
                          {currentResult.pipeline.removedStopWords.length > 0
                            ? currentResult.pipeline.removedStopWords.join(', ')
                            : 'None'}
                        </p>
                      </div>
                    </div>
                  )}

                  {inspectorTab === 'preprocessing' && (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Lowercased &amp; Cleaned Text:
                        </span>
                        <p className="mt-1 font-mono leading-relaxed text-slate-800 dark:text-slate-200">
                          {currentResult.pipeline.cleanedText || '—'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-2.5 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                        <span>
                          Negations:{' '}
                          <strong className="font-mono text-slate-800 dark:text-slate-200">
                            {currentResult.pipeline.negationsDetected.length > 0
                              ? currentResult.pipeline.negationsDetected.join(', ')
                              : 'None'}
                          </strong>
                        </span>
                        <span>
                          Intensifiers:{' '}
                          <strong className="font-mono text-slate-800 dark:text-slate-200">
                            {currentResult.pipeline.intensifiersDetected.length > 0
                              ? currentResult.pipeline.intensifiersDetected.join(', ')
                              : 'None'}
                          </strong>
                        </span>
                        <span>
                          Contrastive Shift:{' '}
                          <strong className="font-mono text-slate-800 dark:text-slate-200">
                            {currentResult.pipeline.contrastiveShiftDetected ? 'Yes' : 'No'}
                          </strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Live Data Visualization Dashboard */}
      <SentimentCharts
        reviews={reviews}
        theme={theme}
        onRunSampleBatch={onRunSampleBatch}
      />
    </div>
  );
};
