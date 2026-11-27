import { NavigationPage } from '../types/sentiment';

const VALID_PAGES: NavigationPage[] = ['home', 'analyze', 'history', 'about'];

function normalizeBaseUrl(base: string): string {
  if (!base || base === '/') return '/';
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function getBasePath(): string {
  return normalizeBaseUrl(import.meta.env.BASE_URL || '/');
}

/**
 * Resolves the active SPA page from either the URL pathname (e.g. /analyze)
 * or hash (e.g. #analyze), respecting Vite's configured BASE_URL.
 */
export function resolvePageFromLocation(): NavigationPage {
  if (typeof window === 'undefined') return 'home';

  const hashSlug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_PAGES.includes(hashSlug as NavigationPage)) {
    return hashSlug as NavigationPage;
  }

  const base = getBasePath();
  let pathname = window.location.pathname || '/';
  if (base !== '/' && pathname.startsWith(base)) {
    pathname = pathname.slice(base.length);
  }
  const pathSlug = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_PAGES.includes(pathSlug as NavigationPage)) {
    return pathSlug as NavigationPage;
  }

  return 'home';
}

/**
 * Builds a clean BASE_URL-aware path for SPA navigation links.
 */
export function getPageHref(page: NavigationPage): string {
  const base = getBasePath();
  if (page === 'home') return base;
  return `${base}${page}`;
}

/**
 * Updates browser history cleanly without full-page reload.
 */
export function pushPageRoute(page: NavigationPage): void {
  if (typeof window === 'undefined') return;
  const targetHref = getPageHref(page);
  const current = `${window.location.pathname}${window.location.hash}`;
  if (current !== targetHref) {
    try {
      window.history.pushState({ page }, '', targetHref);
    } catch {
      window.location.hash = `#${page}`;
    }
  }
}
