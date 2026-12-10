import { useEffect } from 'react';
import { APP_CONFIG } from './config';

interface PageSEOConfig {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
}

/**
 * Dynamically updates document title, meta description, OpenGraph, robots,
 * and canonical link per route (client-side counterpart to Next.js generateMetadata).
 */
export function usePageSEO({ title, description, path, noindex = false }: PageSEOConfig): void {
  useEffect(() => {
    document.title = title;

    const updateMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateMeta('name', 'description', description);
    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    updateMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    const resolvedPath = path ?? window.location.pathname;
    const normalizedPath = resolvedPath === '/' ? '/' : resolvedPath;
    const canonicalUrl = `${APP_CONFIG.siteUrl}${normalizedPath}`;
    updateMeta('property', 'og:url', canonicalUrl);

    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);
  }, [title, description, path, noindex]);
}
