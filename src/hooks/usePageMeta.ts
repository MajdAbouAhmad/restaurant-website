import { useEffect } from 'react';

const BASE_TITLE = 'One More Bite — Seasonal kitchen, Portland';

function upsertMeta(attribute: 'name' | 'property', key: string, content: string | null) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (content === null) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function upsertCanonical(href: string | null) {
  let tag = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href === null) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.rel = 'canonical';
    document.head.appendChild(tag);
  }
  tag.href = href;
}

interface PageMetaOptions {
  /** Keep auth, account, checkout, admin, and 404 pages out of search results. */
  noindex?: boolean;
}

/** React 19 has native metadata support, but this keeps the SPA honest across routes. */
export function usePageMeta(
  title?: string,
  description?: string,
  { noindex = false }: PageMetaOptions = {},
): void {
  useEffect(() => {
    const fullTitle = title ? `${title} — One More Bite` : BASE_TITLE;
    const url = `${window.location.origin}${window.location.pathname}`;
    // Social scrapers ignore relative image URLs, so make it absolute at runtime.
    const imageUrl = new URL('/og-image.jpg', window.location.origin).href;

    document.title = fullTitle;
    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
    }
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:url', noindex ? null : url);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : null);
    upsertCanonical(noindex ? null : url);
  }, [title, description, noindex]);
}
