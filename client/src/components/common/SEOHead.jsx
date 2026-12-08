import { useEffect } from 'react';

export function SEOHead({
  title = 'KMC Edutech | MBBS Abroad Admission Guidance',
  description = 'Transparent MBBS abroad counselling, university selection, admission processing, visa guidance, and 5+1 year student support across Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, and Nepal.',
  canonicalPath = '/',
  noIndex = false,
}) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector, attrName, attrVal, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    const canonicalUrl = `${window.location.origin}${canonicalPath}`;
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);
  }, [title, description, canonicalPath, noIndex]);

  return null;
}
