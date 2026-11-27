import React from 'react';
import { ArrowUp, Moon, Play, Sparkles, Sun } from 'lucide-react';
import { APP_ENV } from '../config/env';
import { NavigationPage, ThemeMode } from '../types/sentiment';
import { getPageHref } from '../utils/routing';

interface FooterProps {
  activePage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onRunSampleBatch: () => void;
  historyCount: number;
}

const FOOTER_PAGES: { id: NavigationPage; label: string; description: string }[] = [
  { id: 'home', label: 'Home', description: 'Overview & NLP workflow' },
  { id: 'analyze', label: 'Analyze Review', description: 'Live classifier & Chart.js' },
  { id: 'history', label: 'History', description: 'Saved predictions & CSV export' },
  { id: 'about', label: 'About', description: 'Methodology & ML architecture' },
];

export const Footer: React.FC<FooterProps> = ({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  onRunSampleBatch,
  historyCount,
}) => {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: NavigationPage
  ) => {
    e.preventDefault();
    onNavigate(page);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand & Project Summary */}
          <div className="md:col-span-5">
            <a
              href={getPageHref('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="font-display text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
            >
              {APP_ENV.appTitle}
            </a>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Movie Review Sentiment Analysis System Using Natural Language Processing Techniques. Built with React, TypeScript, Tailwind CSS, and Chart.js.
            </p>
            <p className="mt-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              Stored reviews: {historyCount}
            </p>
          </div>

          {/* Page Navigation */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Navigation
            </h2>
            <nav aria-label="Footer navigation" className="mt-3 flex flex-col gap-2">
              {FOOTER_PAGES.map((page) => {
                const isActive = activePage === page.id;
                return (
                  <a
                    key={page.id}
                    href={getPageHref(page.id)}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, page.id)}
                    className={`group flex items-baseline justify-between rounded-lg px-2 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-400'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span>{page.label}</span>
                    {page.id === 'history' && historyCount > 0 && (
                      <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                        {historyCount}
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Working Quick Action Buttons */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Quick Actions
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate('analyze')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Start Analysis</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onRunSampleBatch();
                  onNavigate('analyze');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Run Sample Batch</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>Light Theme</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark Theme</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBackToTop}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} CineSense NLP · Movie Review Sentiment Analysis System
          </p>
          <p>
            Local Storage persistence enabled · Client-side NLP &amp; Chart.js analytics
          </p>
        </div>
      </div>
    </footer>
  );
};
