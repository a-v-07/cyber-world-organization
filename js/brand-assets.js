/* ==========================================================================
   CWO BRAND ASSET HANDLER
   Keep the official logo visible when an image host is temporarily unavailable.
   A text wordmark is safer than inventing a circle, icon, or replacement logo.
   ========================================================================== */
(() => {
  'use strict';

  const BRAND_IMAGE_SELECTOR = [
    '.cwo-main-brand img',
    '.about-globe img',
    '.domain-orbit-core img',
    '.directory-brand img',
    '.cwo-footer-logo img'
  ].join(',');

  function showWordmarkFallback(image) {
    if (!image || image.dataset.brandFallback === 'shown') return;
    image.dataset.brandFallback = 'shown';

    const wordmark = document.createElement('span');
    wordmark.className = 'cwo-brand-text-fallback';
    wordmark.textContent = 'CYBER WORLD ORGANIZATION';
    wordmark.setAttribute('role', 'img');
    wordmark.setAttribute('aria-label', 'Cyber World Organization official logo');

    image.replaceWith(wordmark);
  }

  // Register once and also catch images that failed before this file executed.
  document.querySelectorAll(BRAND_IMAGE_SELECTOR).forEach(image => {
    image.addEventListener('error', () => showWordmarkFallback(image), { once: true });
    if (image.complete && image.naturalWidth === 0) showWordmarkFallback(image);
  });
})();
