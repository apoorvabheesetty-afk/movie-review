/**
 * Centralized, safe client-side environment configuration for Vite & Vercel.
 * Only VITE_-prefixed variables are exposed to the browser by Vite.
 */

export const APP_ENV = {
  appTitle:
    (import.meta.env.VITE_APP_TITLE as string | undefined)?.trim() ||
    'CineSense NLP',
  baseUrl: import.meta.env.BASE_URL || '/',
  apiBaseUrl:
    (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '',
  isProd: import.meta.env.PROD,
};
