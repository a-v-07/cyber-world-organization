/* CWO collaborations carousel and logo fallbacks. Externalized to comply with CSP. */
(() => {
  'use strict';
  const root = document.getElementById('collaborations');
  if (root) {
    const track = root.querySelector('#collab-track');
    const viewport = root.querySelector('#collab-carousel');
    const slides = [...root.querySelectorAll('[data-collaboration-card]')].filter(slide => {
      const title = (slide.querySelector('h3')?.textContent || '').trim().toLowerCase();
      const src = (slide.querySelector('img')?.getAttribute('src') || '').toLowerCase();
      if (title.includes('cyber world organization') || title === 'cwo' || src.includes('/cwo-logo.')) { slide.remove(); return false; }
      return true;
    });
    if (track && viewport && slides.length) {
      let index = 0, timer = null, startX = 0;
      const slugify = s => s.toLowerCase().replace(/&amp;/g, 'and').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      slides.forEach(slide => {
        const h = slide.querySelector('h3'), name = h ? h.textContent.trim() : 'Collaboration', slug = slugify(name);
        slide.dataset.collaboration = slug;
        slide.setAttribute('tabindex', '0');
        slide.setAttribute('role', 'link');
        slide.setAttribute('aria-label', 'View collaboration: ' + name);
        const open = () => { location.href = 'collaboration.html?name=' + encodeURIComponent(name) + '&slug=' + slug; };
        slide.addEventListener('click', e => { if (e.target.closest('a,button')) return; open(); });
        slide.addEventListener('keydown', e => { if (e.target === slide && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      });
      const visible = () => innerWidth >= 760 ? 3 : 1;
      function go(n) {
        const current = [...root.querySelectorAll('[data-collaboration-card]')];
        const max = Math.max(0, current.length - visible());
        index = n > max ? 0 : n < 0 ? max : n;
        const first = current[0];
        if (first) track.style.transform = 'translateX(' + (-index * (first.getBoundingClientRect().width + 12)) + 'px)';
        else track.style.transform = 'translateX(0)';
      }
      function start() { if (timer) clearInterval(timer); timer = setInterval(() => go(index + 1), 4200); }
      viewport.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
      viewport.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 45) { go(index + (dx < 0 ? 1 : -1)); start(); } }, { passive: true });
      addEventListener('resize', () => go(index));
      go(0); start();
    }
  }
  // Keep logo failures legible without drawing fake organisation marks.
  document.querySelectorAll('#collaborations .collab-slide img').forEach(img => {
    const showFallback = () => {
      if (img.dataset.fallbackShown) return;
      img.dataset.fallbackShown = '1'; img.hidden = true;
      const box = img.closest('.collab-logo-wrap'); if (!box) return;
      const fallback = document.createElement('div'); fallback.className = 'collab-logo-fallback';
      const alt = (img.alt || 'Organisation').toLowerCase();
      const brand = alt.includes('udyam') ? 'UDYAM REGISTRATION' : alt.includes('msme') ? 'MSME' : alt.includes('befojji') ? 'BeFojji' : alt.includes('aicte') ? 'AICTE' : alt.includes('cyber crime') ? 'CYBER CRIME AGENCY' : alt.includes('forensic') ? 'DFOTL' : alt.includes('suraksha') ? 'CYBER SURAKSHA' : alt.includes('council') ? 'CSCI' : 'COLLABORATOR';
      const title = document.createElement('strong'); title.textContent = brand;
      const note = document.createElement('span'); note.textContent = 'IMAGE FALLBACK';
      fallback.append(title, note); box.appendChild(fallback);
    };
    img.addEventListener('error', showFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) showFallback();
  });
})();
