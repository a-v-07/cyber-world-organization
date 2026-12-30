/* CWO main-page helpers. Kept external so the site's CSP can block inline scripts. */
(() => {
  'use strict';
  // Update the footer year without changing the page's security policy.
  document.getElementById("cwo-scroll-year")?.replaceChildren(String(new Date().getFullYear()));

  // Show a readable text fallback when a collaboration logo cannot load.
  document.querySelectorAll('.cwo-partner-logo').forEach(img => {
    const showFallback = () => {
      if (img.dataset.fallbackShown) return;
      img.dataset.fallbackShown = '1';
      img.hidden = true;
      const card = img.closest('.cwo-partner-item');
      if (!card) return;
      const fallback = document.createElement('div');
      fallback.className = 'cwo-logo-fallback';
      const alt = (img.alt || 'Organisation').toLowerCase();
      const brand = alt.includes('udyam') ? 'UDYAM' : alt.includes('msme') ? 'MSME' : alt.includes('befojji') ? 'BeFojji' : alt.includes('aicte') ? 'AICTE' : alt.includes('cyber crime') ? 'CCA' : alt.includes('forensic') ? 'DFOTL' : alt.includes('suraksha') ? 'CYBER SURAKSHA' : alt.includes('council') ? 'CSCI' : alt.includes('ncs') ? 'NCS' : alt.includes('dpiit') ? 'DPIIT' : 'PARTNER';
      const title = document.createElement('strong');
      title.textContent = brand;
      const note = document.createElement('span');
      note.textContent = 'LOGO UNAVAILABLE';
      fallback.append(title, note);
      img.after(fallback);
    };
    img.addEventListener('error', showFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) showFallback();
  });

  // Keep CWO itself out of the external-collaborator list.
  document.querySelectorAll('.cwo-partner-item').forEach(card => {
    const title = (card.querySelector('strong')?.textContent || '').trim().toLowerCase();
    const src = (card.querySelector('img')?.getAttribute('src') || '').toLowerCase();
    if (title === 'cwo' || title.includes('cyber world organization') || src.includes('/cwo-logo.')) card.remove();
  });
})();
