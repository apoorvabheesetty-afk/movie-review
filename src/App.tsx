import { useCallback, useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AnalyzerView } from './components/AnalyzerView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { SAMPLE_REVIEWS } from './data/sampleReviews';
import { analyzeMovieReview } from './nlp/sentimentEngine';
import {
  NavigationPage,
  ReviewHistoryItem,
  SampleReview,
  SentimentAnalysisResult,
  ThemeMode,
} from './types/sentiment';
import { pushPageRoute, resolvePageFromLocation } from './utils/routing';
import {
  getStoredReviews,
  getStoredTheme,
  saveStoredReviews,
  saveStoredTheme,
} from './utils/storage';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activePage, setActivePage] = useState<NavigationPage>(() =>
    resolvePageFromLocation()
  );
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [reviews, setReviews] = useState<ReviewHistoryItem[]>(() => getStoredReviews());

  const [reviewInput, setReviewInput] = useState<string>('');
  const [movieTitleInput, setMovieTitleInput] = useState<string>('');
  const [currentResult, setCurrentResult] = useState<SentimentAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync Tailwind v4 `.dark` class with document root and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveStoredTheme(theme);
  }, [theme]);

  // Persist review history whenever it updates
  useEffect(() => {
    saveStoredReviews(reviews);
  }, [reviews]);

  // Keep browser Back/Forward buttons and hash navigation synchronized
  useEffect(() => {
    const syncFromUrl = () => {
      setActivePage(resolvePageFromLocation());
    };

    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleNavigate = useCallback((page: NavigationPage) => {
    setActivePage(page);
    pushPageRoute(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const runAnalysis = (textToAnalyze: string, titleToSave: string) => {
    const trimmed = textToAnalyze.trim();
    if (!trimmed) {
      setValidationError('Please enter a movie review before clicking Analyze Sentiment.');
      return;
    }
    const alphaMatches = trimmed.match(/[a-zA-Z]/g);
    if (!alphaMatches || alphaMatches.length < 2) {
      setValidationError('Please enter a valid movie review containing descriptive words.');
      return;
    }

    setValidationError(null);
    setIsAnalyzing(true);

    window.setTimeout(() => {
      try {
        const result = analyzeMovieReview(trimmed);
        setCurrentResult(result);

        const newItem: ReviewHistoryItem = {
          id: generateId(),
          reviewText: trimmed,
          movieTitle: titleToSave.trim() || undefined,
          sentiment: result.sentiment,
          confidence: result.confidence,
          scores: result.scores,
          explanation: result.explanation,
          pipeline: result.pipeline,
          analyzedAt: new Date().toISOString(),
        };

        setReviews((prev) => [newItem, ...prev]);
      } catch {
        setValidationError('An unexpected error occurred while analyzing the review. Please try again.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 240);
  };

  const handleAnalyzeClick = () => {
    runAnalysis(reviewInput, movieTitleInput);
  };

  const handleClear = () => {
    setReviewInput('');
    setMovieTitleInput('');
    setCurrentResult(null);
    setValidationError(null);
  };

  const handleLoadSample = (sample: SampleReview) => {
    setReviewInput(sample.text);
    setMovieTitleInput(sample.movieTitle);
    setValidationError(null);
    handleNavigate('analyze');
    runAnalysis(sample.text, sample.movieTitle);
  };

  const handleRunSampleBatch = () => {
    const coreSamples = SAMPLE_REVIEWS.slice(0, 3);
    const batchItems: ReviewHistoryItem[] = coreSamples.map((sample) => {
      const result = analyzeMovieReview(sample.text);
      return {
        id: generateId(),
        reviewText: sample.text,
        movieTitle: sample.movieTitle,
        sentiment: result.sentiment,
        confidence: result.confidence,
        scores: result.scores,
        explanation: result.explanation,
        pipeline: result.pipeline,
        analyzedAt: new Date().toISOString(),
      };
    });

    setReviews((prev) => [...batchItems, ...prev]);

    const first = coreSamples[0];
    setReviewInput(first.text);
    setMovieTitleInput(first.movieTitle);
    setCurrentResult(analyzeMovieReview(first.text));
    setValidationError(null);
  };

  const handleDeleteReview = (id: string) => {
    setReviews((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllHistory = () => {
    setReviews([]);
  };

  const handleInspectReview = (item: ReviewHistoryItem) => {
    setReviewInput(item.reviewText);
    setMovieTitleInput(item.movieTitle || '');
    setValidationError(null);
    setCurrentResult({
      sentiment: item.sentiment,
      confidence: item.confidence,
      scores: item.scores,
      explanation: item.explanation,
      pipeline: item.pipeline,
      processingTimeMs: 1,
    });
    handleNavigate('analyze');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        historyCount={reviews.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <ErrorBoundary onReset={() => handleNavigate('home')}>
          {activePage === 'home' && (
            <HomeView
              reviews={reviews}
              onStartAnalysis={() => handleNavigate('analyze')}
              onSelectSample={handleLoadSample}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'analyze' && (
            <AnalyzerView
              reviewInput={reviewInput}
              movieTitleInput={movieTitleInput}
              onReviewInputChange={(val) => {
                setReviewInput(val);
                if (validationError) setValidationError(null);
              }}
              onMovieTitleInputChange={setMovieTitleInput}
              currentResult={currentResult}
              isAnalyzing={isAnalyzing}
              validationError={validationError}
              onAnalyze={handleAnalyzeClick}
              onClear={handleClear}
              onLoadSample={handleLoadSample}
              onRunSampleBatch={handleRunSampleBatch}
              onViewHistory={() => handleNavigate('history')}
              reviews={reviews}
              theme={theme}
            />
          )}

          {activePage === 'history' && (
            <HistoryView
              reviews={reviews}
              onDeleteReview={handleDeleteReview}
              onClearAll={handleClearAllHistory}
              onInspectReview={handleInspectReview}
              onGoToAnalyzer={() => handleNavigate('analyze')}
              onRunSampleBatch={handleRunSampleBatch}
            />
          )}

          {activePage === 'about' && <AboutView onNavigate={handleNavigate} />}
        </ErrorBoundary>
      </main>

      <Footer
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onRunSampleBatch={handleRunSampleBatch}
        historyCount={reviews.length}
      />
    </div>
  );
}
