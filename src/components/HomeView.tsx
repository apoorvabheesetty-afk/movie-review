import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Filter,
  Layers,
  MinusCircle,
  PieChart,
  Scissors,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SAMPLE_REVIEWS } from '../data/sampleReviews';
import { NavigationPage, ReviewHistoryItem, SampleReview } from '../types/sentiment';

interface HomeViewProps {
  reviews: ReviewHistoryItem[];
  onStartAnalysis: () => void;
  onSelectSample: (sample: SampleReview) => void;
  onNavigate: (page: NavigationPage) => void;
}

interface WorkflowStage {
  id: string;
  step: string;
  title: string;
  summary: string;
  exampleIn: string;
  exampleOut: string;
  icon: React.ReactNode;
}

const NLP_WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'raw',
    step: '01',
    title: 'Raw Movie Review',
    summary: 'Unstructured user critique containing punctuation, mixed casing, contractions, and discourse cues.',
    exampleIn: '"The movie wasn\'t bad, honestly! The acting was AMAZING."',
    exampleOut: '57 chars · 9 words · 2 sentences',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    id: 'clean',
    step: '02',
    title: 'Text Cleaning',
    summary: 'Converts text to lowercase, expands contractions ("wasn\'t" → "was not"), and strips punctuation.',
    exampleIn: '"The movie wasn\'t bad, honestly!"',
    exampleOut: '"the movie was not bad honestly the acting was amazing"',
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    id: 'tokenize',
    step: '03',
    title: 'Tokenization',
    summary: 'Segments cleaned sentences into discrete word tokens while preserving sentence boundaries.',
    exampleIn: '"the movie was not bad honestly"',
    exampleOut: '["the", "movie", "was", "not", "bad", "honestly", ...]',
    icon: <Scissors className="h-4 w-4" />,
  },
  {
    id: 'stopwords',
    step: '04',
    title: 'Stop Word Removal',
    summary: 'Filters non-informative filler words while intentionally retaining negation and intensifier cues.',
    exampleIn: '["the", "movie", "was", "not", "bad"]',
    exampleOut: 'Retained: ["not", "bad", "honestly", "amazing"] · Removed: ["the", "movie", "was"]',
    icon: <Filter className="h-4 w-4" />,
  },
  {
    id: 'features',
    step: '05',
    title: 'Feature Extraction',
    summary: 'Normalizes lemmas, detects bigrams, applies negation windows, intensifiers, and contrastive weights.',
    exampleIn: '["not", "bad", "amazing"]',
    exampleOut: 'not_bad (+1.80, negated), amazing (+2.50)',
    icon: <Layers className="h-4 w-4" />,
  },
  {
    id: 'classify',
    step: '06',
    title: 'Sentiment Classification',
    summary: 'Computes Naive Bayes log-likelihood evidence and softmax probabilities across Positive, Negative, Neutral.',
    exampleIn: 'Pos: 4.30 · Neg: 0.00 · Neu: 0.65',
    exampleOut: 'Positive (91.4% confidence)',
    icon: <Cpu className="h-4 w-4" />,
  },
  {
    id: 'visualize',
    step: '07',
    title: 'Result Visualization',
    summary: 'Displays color-coded predictions, token-level explanations, persistent history, and live Chart.js plots.',
    exampleIn: 'Saved to Local Storage',
    exampleOut: 'Pie & Bar distributions updated dynamically',
    icon: <PieChart className="h-4 w-4" />,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  reviews,
  onStartAnalysis,
  onSelectSample,
  onNavigate,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>('clean');

  const stats = useMemo(() => {
    let pos = 0;
    let neg = 0;
    let neu = 0;
    for (const r of reviews) {
      if (r.sentiment === 'Positive') pos++;
      else if (r.sentiment === 'Negative') neg++;
      else neu++;
    }
    return { total: reviews.length, pos, neg, neu };
  }, [reviews]);

  const activeStage =
    NLP_WORKFLOW_STAGES.find((s) => s.id === selectedStageId) ?? NLP_WORKFLOW_STAGES[0];

  const featuredSamples = SAMPLE_REVIEWS.slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/70 p-8 sm:p-10 lg:p-12 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Natural Language Processing &amp; Sentiment Classification
          </p>
          <h1
            className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15] dark:text-slate-100"
            style={{ textWrap: 'balance' }}
          >
            Movie Review Sentiment Analysis System Using Natural Language Processing Techniques
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Analyze audience critiques in real time through text cleaning, tokenization, stop-word filtering, negation-aware feature extraction, and probabilistic classification into Positive, Negative, or Neutral sentiment.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartAnalysis}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <span>Start Analysis</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span>About Project &amp; ML Model</span>
            </button>
          </div>
        </div>

        {/* Live KPI Summary Row */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200 pt-7 sm:grid-cols-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Reviews Analyzed
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {stats.total}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Positive Predictions
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {stats.pos}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-red-700 dark:text-red-400">
              Negative Predictions
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-red-700 dark:text-red-400">
              {stats.neg}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Neutral Predictions
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-400">
              {stats.neu}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive NLP Workflow Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              End-to-End NLP Processing Pipeline
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select any stage below to inspect how raw movie review text is transformed into a sentiment prediction.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAnalysis}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Test with live text →
          </button>
        </div>

        {/* Pipeline Stepper */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {NLP_WORKFLOW_STAGES.map((stage) => {
            const isSelected = stage.id === selectedStageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStageId(stage.id)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/80 text-slate-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-slate-100'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-xs font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                    {stage.step}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{stage.icon}</span>
                </div>
                <span className="mt-2.5 text-xs font-semibold leading-snug">
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Details */}
        <div className="mt-5 grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-950">
          <div>
            <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
              Stage {activeStage.step}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {activeStage.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {activeStage.summary}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Input Representation
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              {activeStage.exampleIn}
            </pre>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Output Transformation
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-emerald-700 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
              {activeStage.exampleOut}
            </pre>
          </div>
        </div>
      </section>

      {/* Quick Sample Reviews Section */}
      <section className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Quick Sample Movie Reviews
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select a sample critique below to open the workspace and run live NLP classification immediately.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredSamples.map((sample) => {
            const isPos = sample.expectedSentiment === 'Positive';
            const isNeg = sample.expectedSentiment === 'Negative';
            const labelColor = isPos
              ? 'text-emerald-700 dark:text-emerald-400'
              : isNeg
                ? 'text-red-700 dark:text-red-400'
                : 'text-amber-700 dark:text-amber-400';

            return (
              <article
                key={sample.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      {sample.movieTitle}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${labelColor}`}>
                      {isPos ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isNeg ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <MinusCircle className="h-3.5 w-3.5" />
                      )}
                      {sample.expectedSentiment} Case
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {sample.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    &ldquo;{sample.text}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-blue-600 hover:border-blue-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-blue-500 dark:hover:border-blue-500 dark:hover:text-white"
                >
                  <span>Analyze Sample</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
