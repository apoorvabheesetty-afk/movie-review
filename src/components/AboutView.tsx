import React from 'react';
import {
  BookOpen,
  Cpu,
  Globe,
  Layers,
  Target,
  Terminal,
  Wrench,
} from 'lucide-react';

import { NavigationPage } from '../types/sentiment';

interface AboutViewProps {
  onNavigate: (page: NavigationPage) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
          Technical Documentation &amp; Project Overview
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          About the Movie Review Sentiment Analysis System
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          An end-to-end Natural Language Processing and Machine Learning application designed to transform unstructured movie critiques into structured, explainable sentiment classifications (Positive, Negative, and Neutral).
        </p>
      </section>

      {/* Core Sections Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Project Introduction */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Project Introduction
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Digital streaming platforms, cinema aggregators, and social networks generate millions of audience reviews daily. Manually reading and categorizing this feedback is slow and inconsistent. This system automates opinion mining for film reviews using deterministic NLP preprocessing combined with probabilistic sentiment classification, presenting immediate confidence scores, feature-level explanations, and interactive analytics.
          </p>
        </article>

        {/* 2. Problem Statement */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              02. Problem Statement
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Natural language reviews contain noisy punctuation, contractions, varying inflectional word forms, negations (e.g., &ldquo;not bad&rdquo; vs. &ldquo;bad&rdquo;), degree modifiers (&ldquo;absolutely fantastic&rdquo;), and contrastive clauses (&ldquo;good visuals, but boring story&rdquo;). Naive keyword counting fails on these nuances. The problem addressed is building a clean, interpretable NLP pipeline that handles linguistic context accurately while remaining fast and transparent.
          </p>
        </article>

        {/* 3. Project Objectives */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              03. Project Objectives
            </h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>• Implement a multi-stage NLP preprocessing pipeline (cleaning, tokenization, stop-word filtering, normalization).</li>
            <li>• Extract unigram, bigram, negation-scoped, intensifier-weighted, and contrastive sentiment features.</li>
            <li>• Classify movie reviews accurately into Positive, Negative, or Neutral categories with calibrated probability scores.</li>
            <li>• Visualize aggregate sentiment distributions dynamically using Chart.js Pie and Bar charts.</li>
            <li>• Persist analyzed review history locally with search, filtering, CSV export, and management controls.</li>
          </ul>
        </article>

        {/* 4. Technologies Used */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Wrench className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              04. Technologies Used
            </h2>
          </div>
          <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Frontend &amp; UI</dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                React 19, TypeScript, Tailwind CSS v4, Lucide Icons
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Visualization</dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                Chart.js &amp; react-chartjs-2 (Pie &amp; Bar Charts)
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">NLP &amp; ML Engine</dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                Client-side TypeScript NLP + Python FastAPI/NLTK/scikit-learn reference backend
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Persistence</dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                Browser Local Storage + CSV Export
              </dd>
            </div>
          </dl>
        </article>
      </div>

      {/* 5. NLP Techniques & 6. Machine Learning Algorithm */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              05. NLP Techniques Implemented
            </h2>
          </div>
          <ol className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Text Cleaning &amp; Contraction Expansion:</strong>{' '}
              Strips HTML/URLs, converts text to lowercase, expands contractions (e.g., &ldquo;wasn&apos;t&rdquo; → &ldquo;was not&rdquo;) so negations are never lost, and removes punctuation while tracking sentence boundaries.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Tokenization:</strong>{' '}
              Splits cleaned sentences into discrete lexical tokens ready for filtering and n-gram inspection.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Context-Safe Stop Word Removal:</strong>{' '}
              Filters common non-discriminative English stop words (NLTK list) while preserving negation cues (&ldquo;not&rdquo;, &ldquo;never&rdquo;), intensifiers (&ldquo;absolutely&rdquo;, &ldquo;very&rdquo;), and contrastive markers (&ldquo;but&rdquo;, &ldquo;however&rdquo;).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Normalization &amp; Lemmatization:</strong>{' '}
              Maps inflected review vocabulary (&ldquo;disappointing&rdquo;, &ldquo;wasted&rdquo;, &ldquo;acted&rdquo;) to canonical root forms (&ldquo;disappoint&rdquo;, &ldquo;waste&rdquo;, &ldquo;act&rdquo;).
            </li>
          </ol>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              06. Machine Learning Algorithm Explanation
            </h2>
          </div>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              The classifier combines <strong className="text-slate-900 dark:text-slate-100">Multinomial Naive Bayes log-likelihood feature weighting</strong> with contextual discourse rules:
            </p>
            <p>
              Each cinema-domain unigram and bigram carries a learned class log-likelihood weight across Positive, Negative, and Neutral classes. During inference, negation windows (up to 3 preceding tokens) invert polarity with damped magnitude, degree modifiers scale feature intensity, and clauses following contrastive conjunctions (&ldquo;but&rdquo;, &ldquo;however&rdquo;) receive heightened weight (<span className="font-mono">1.35×</span>).
            </p>
            <p>
              Finally, class log-evidence scores (including a Laplace-smoothed neutral prior that increases for mixed or factual reviews) are passed through a <strong className="text-slate-900 dark:text-slate-100">Softmax</strong> function to produce calibrated percentages summing to <span className="font-mono">100%</span>. The included Python backend (<span className="font-mono">backend/app.py</span>) demonstrates equivalent TF-IDF + Multinomial Naive Bayes / Logistic Regression training with <span className="font-mono">scikit-learn</span> and <span className="font-mono">NLTK</span>.
            </p>
          </div>
        </article>
      </div>

      {/* 7. Applications */}
      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            07. Real-World Applications of Sentiment Analysis
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Streaming &amp; Box Office Analytics
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Track opening-weekend audience reception and measure trailer vs. post-release sentiment shifts.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recommendation Engines
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Enrich collaborative filtering with review polarity so films loved for specific qualities surface accurately.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Content Moderation &amp; Triage
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Automatically surface constructive balanced critiques versus extreme negative or spam feedback.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Brand &amp; Market Research
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Monitor public perception across social media, forums, and product review portals at scale.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              View History
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Try the Sentiment Analyzer
          </button>
        </div>
      </article>
    </div>
  );
};
