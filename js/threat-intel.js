(() => {
  const overlay = document.getElementById('threat-intel-overlay');
  const openButton = document.getElementById('open-threat-intel');
  const closeButton = document.getElementById('close-threat-intel');
  const refreshButton = document.getElementById('intel-refresh');
  const storiesNode = document.getElementById('intel-stories');
  const updatedNode = document.getElementById('intel-updated');
  const countNode = document.getElementById('intel-story-count');
  const generatedNode = document.getElementById('intel-generated');
  const searchNode = document.getElementById('intel-search');
  if (!overlay || !openButton || !storiesNode) return;
  let stories = [];
  let activeFilter = 'all';
  let lastFocus = null;
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeStoryUrl = value => {
    if (typeof value !== 'string') return '';
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return '';
      return url.href;
    } catch (_) {
      return '';
    }
  };
  const timeLabel = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Publication time unavailable';
    return new Intl.DateTimeFormat(undefined, {dateStyle:'medium',timeStyle:'short'}).format(date);
  };
  function render() {
    const term = (searchNode.value || '').trim().toLowerCase();
    const filtered = stories.filter(item => {
      const categoryMatch = activeFilter === 'all' || (item.categories || []).includes(activeFilter);
      const searchMatch = !term || [item.title,item.source,item.summary,(item.categories || []).join(' ')].join(' ').toLowerCase().includes(term);
      return categoryMatch && searchMatch;
    });
    countNode.textContent = filtered.length + (filtered.length === 1 ? ' STORY' : ' STORIES');
    if (!filtered.length) {
      storiesNode.innerHTML = '<div class="intel-empty">No matching stories in the current feed. Try another category or search term.</div>';
      return;
    }
    storiesNode.innerHTML = filtered.map(item => {
      const cats = (item.categories || []).slice(0,3).map(cat => '<span class="intel-tag">'+escapeHTML(cat)+'</span>').join('');
      return '<article class="intel-story"><div class="intel-story-meta"><span class="intel-source">'+escapeHTML(item.source || 'News source')+'</span><time datetime="'+escapeHTML(item.published || '')+'">'+escapeHTML(timeLabel(item.published))+'</time></div><h3><a href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(item.title)+'</a></h3><p>'+escapeHTML(item.summary || 'Open the original report for details and context.')+'</p><div class="intel-story-bottom"><div class="intel-tags">'+cats+'</div><a class="intel-read" href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer">Read source ↗</a></div></article>';
    }).join('');
  }
  async function loadFeed() {
    refreshButton.disabled = true;
    updatedNode.textContent = 'Loading the latest published feed…';
    try {
      const response = await fetch('data/threat-news.json?ts=' + Date.now(), {cache:'no-store'});
      if (!response.ok) throw new Error('Feed unavailable');
      const payload = await response.json();
      if (!Array.isArray(payload.stories)) throw new Error('Invalid feed data');
      stories = payload.stories
        .filter(item => item && typeof item.title === 'string' && safeStoryUrl(item.url))
        .map(item => ({
          title: item.title.slice(0, 260),
          url: safeStoryUrl(item.url),
          source: typeof item.source === 'string' ? item.source.slice(0, 120) : 'News source',
          summary: typeof item.summary === 'string' ? item.summary.slice(0, 600) : '',
          published: typeof item.published === 'string' ? item.published : '',
          categories: Array.isArray(item.categories) ? item.categories.filter(cat => typeof cat === 'string').slice(0, 3) : []
        }));
      updatedNode.textContent = payload.generatedAt ? 'Feed generated ' + timeLabel(payload.generatedAt) : 'Latest available source updates';
      generatedNode.textContent = payload.nextScheduledUpdate ? 'Scheduled refresh: ' + timeLabel(payload.nextScheduledUpdate) : 'Scheduled refresh every 6 hours';
      render();
    } catch (error) {
      updatedNode.textContent = 'Could not load the news feed';
      generatedNode.textContent = 'Please try again later.';
      storiesNode.innerHTML = '<div class="intel-empty">The news feed is temporarily unavailable. The portal is still here—try Refresh feed in a moment.</div>';
    } finally { refreshButton.disabled = false; }
  }
  function openPortal() {
    lastFocus = document.activeElement;
    const nav = document.getElementById('main-nav');
    const menu = document.querySelector('.menu-toggle');
    if (nav) nav.classList.remove('open');
    if (menu) menu.setAttribute('aria-expanded', 'false');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden','false');
    document.body.classList.add('intel-open');
    if (!stories.length) loadFeed();
    window.setTimeout(() => searchNode.focus(), 80);
  }
  function closePortal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden','true');
    document.body.classList.remove('intel-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  openButton.addEventListener('click', openPortal);
  closeButton.addEventListener('click', closePortal);
  overlay.addEventListener('click', event => { if (event.target === overlay) closePortal(); });
  refreshButton.addEventListener('click', loadFeed);
  searchNode.addEventListener('input', render);
  document.querySelectorAll('[data-intel-filter]').forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.intelFilter;
    document.querySelectorAll('[data-intel-filter]').forEach(item => item.classList.toggle('is-active', item === button));
    render();
  }));
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && overlay.classList.contains('is-open')) closePortal(); });
})();