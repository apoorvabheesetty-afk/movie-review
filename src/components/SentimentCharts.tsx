import React, { useMemo } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  ChartOptions,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { BarChart3, PieChart as PieChartIcon, Play } from 'lucide-react';
import { ReviewHistoryItem, ThemeMode } from '../types/sentiment';

// Register required Chart.js modules
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface SentimentChartsProps {
  reviews: ReviewHistoryItem[];
  theme: ThemeMode;
  onRunSampleBatch?: () => void;
}

export const SentimentCharts: React.FC<SentimentChartsProps> = ({
  reviews,
  theme,
  onRunSampleBatch,
}) => {
  const counts = useMemo(() => {
    let positive = 0;
    let negative = 0;
    let neutral = 0;
    let confidenceSum = 0;

    for (const item of reviews) {
      if (item.sentiment === 'Positive') positive++;
      else if (item.sentiment === 'Negative') negative++;
      else neutral++;
      confidenceSum += item.confidence;
    }

    const total = reviews.length;
    const avgConfidence = total > 0 ? Math.round((confidenceSum / total) * 10) / 10 : 0;
    const dominant =
      total === 0
        ? 'None'
        : positive >= negative && positive >= neutral
          ? 'Positive'
          : negative >= positive && negative >= neutral
            ? 'Negative'
            : 'Neutral';

    return { positive, negative, neutral, total, avgConfidence, dominant };
  }, [reviews]);

  const isDark = theme === 'dark';
  const textColor = isDark ? '#CBD5E1' : '#334155';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';

  const pieData = useMemo(
    () => ({
      labels: ['Positive', 'Negative', 'Neutral'],
      datasets: [
        {
          label: 'Reviews',
          data: [counts.positive, counts.negative, counts.neutral],
          backgroundColor: [
            'rgba(22, 163, 74, 0.85)',
            'rgba(220, 38, 38, 0.85)',
            'rgba(217, 119, 6, 0.85)',
          ],
          borderColor: isDark ? '#0F172A' : '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    }),
    [counts.positive, counts.negative, counts.neutral, isDark]
  );

  const pieOptions: ChartOptions<'pie'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            padding: 16,
            font: {
              family: 'Plus Jakarta Sans, sans-serif',
              size: 12,
              weight: 500,
            },
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const value = Number(ctx.raw || 0);
              const pct = counts.total > 0 ? ((value / counts.total) * 100).toFixed(1) : '0.0';
              return ` ${ctx.label}: ${value} (${pct}%)`;
            },
          },
        },
      },
    }),
    [textColor, counts.total]
  );

  const barData = useMemo(
    () => ({
      labels: ['Positive', 'Negative', 'Neutral'],
      datasets: [
        {
          label: 'Number of Reviews',
          data: [counts.positive, counts.negative, counts.neutral],
          backgroundColor: [
            'rgba(22, 163, 74, 0.85)',
            'rgba(220, 38, 38, 0.85)',
            'rgba(217, 119, 6, 0.85)',
          ],
          borderRadius: 8,
          maxBarThickness: 56,
        },
      ],
    }),
    [counts.positive, counts.negative, counts.neutral]
  );

  const barOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.raw} review${Number(ctx.raw) === 1 ? '' : 's'}`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: textColor,
            font: {
              family: 'Plus Jakarta Sans, sans-serif',
              size: 12,
              weight: 600,
            },
          },
          grid: {
            display: false,
          },
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0,
            color: textColor,
            font: {
              family: 'JetBrains Mono, monospace',
              size: 11,
            },
          },
          grid: {
            color: gridColor,
          },
        },
      },
    }),
    [textColor, gridColor]
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Sentiment Analytics &amp; Visualization
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live Chart.js distribution updated automatically after every movie review classification.
          </p>
        </div>

        {/* Summary Metrics Strip */}
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Analyzed
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {counts.total}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Avg Confidence
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {counts.avgConfidence.toFixed(1)}%
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Dominant
            </p>
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {counts.dominant}
            </p>
          </div>
        </div>
      </div>

      {counts.total === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No analyzed reviews yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Analyze a movie review above or run the built-in sample reviews to populate the Pie and Bar charts with real NLP predictions.
          </p>
          {onRunSampleBatch && (
            <button
              type="button"
              onClick={onRunSampleBatch}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Play className="h-4 w-4" />
              <span>Analyze 3 Sample Reviews</span>
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Pie Chart */}
          <div className="flex flex-col">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PieChartIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Sentiment Distribution (Pie Chart)
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                n = {counts.total}
              </span>
            </div>
            <div className="h-64 w-full">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </div>

          {/* Bar Chart */}
          <div className="flex flex-col">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Positive vs. Negative vs. Neutral Counts (Bar Chart)
                </h3>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{counts.positive}
                </span>
                <span className="text-red-600 dark:text-red-400">
                  -{counts.negative}
                </span>
                <span className="text-amber-600 dark:text-amber-400">
                  ~{counts.neutral}
                </span>
              </div>
            </div>
            <div className="h-64 w-full">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
