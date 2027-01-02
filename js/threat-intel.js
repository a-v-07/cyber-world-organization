(() => {
  const scene = document.getElementById('threat-intelligence');
  const refreshButton = document.getElementById('intel-refresh');
  const storiesNode = document.getElementById('intel-stories');
  const updatedNode = document.getElementById('intel-updated');
  const countNode = document.getElementById('intel-story-count');
  const generatedNode = document.getElementById('intel-generated');
  const searchNode = document.getElementById('intel-search');
  if (!scene || !refreshButton || !storiesNode || !searchNode) return;
  let stories = [], activeFilter = 'all', generatedAt = null, isLoading = false, lastSuccess = 0, sourceHealth = [];
  const coverageSourcesNode = document.getElementById('intel-coverage-sources');
  const coverageStoriesNode = document.getElementById('intel-coverage-stories');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeStoryUrl = value => {
    if (typeof value !== 'string') return '';
    try { const url = new URL(value); return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url.href : ''; }
    catch (_) { return ''; }
  };
  const dateValue = value => { const date = value ? new Date(value) : null; return date && !Number.isNaN(date.getTime()) ? date : null; };
  const fullDate = value => {
    const date = dateValue(value);
    return date ? new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(date) : 'Date not verified by article page';
  };
  const countryLabel = codes => {
    const names={US:'United States',IN:'India',GB:'United Kingdom',AU:'Australia',CA:'Canada',DE:'Germany',FR:'France',NL:'Netherlands',PL:'Poland',JP:'Japan',KR:'South Korea',SG:'Singapore',CN:'China',RU:'Russia',UA:'Ukraine',IL:'Israel',IR:'Iran',PK:'Pakistan',NZ:'New Zealand',BR:'Brazil',MX:'Mexico',AR:'Argentina',ZA:'South Africa',NG:'Nigeria',KE:'Kenya',AE:'United Arab Emirates',SA:'Saudi Arabia',PH:'Philippines',ID:'Indonesia',TW:'Taiwan',HK:'Hong Kong',ES:'Spain',IT:'Italy',SE:'Sweden',CH:'Switzerland',BE:'Belgium',AT:'Austria',TR:'Türkiye',VN:'Vietnam',TH:'Thailand',EG:'Egypt'};
    const found=(Array.isArray(codes)?codes:[]).map(code=>names[code]||code).filter(Boolean);
    return found.length?[...new Set(found)].join(', '):'Country not stated in report';
  };
  const severityOf = item => {
    const text=[item.title,item.summary,item.attackType,(item.categories||[]).join(' ')].join(' ').toLowerCase();
    if(/actively exploited|zero.day|zero-day|critical severity|critical vulnerability|confirmed ransomware|widespread compromise|mass exploitation/.test(text))return 'CRITICAL';
    if(/ransomware|data breach|data leak|credential theft|malware|phishing|fraud|account takeover|ddos|compromis|exposed database|exploitation/.test(text))return 'HIGH';
    return 'MODERATE';
  };
  const ageLabel = value => {
    const date = dateValue(value);
    if (!date) return 'age unavailable';
    const seconds = Math.max(0,Math.floor((Date.now()-date.getTime())/1000));
    if(seconds<60) return 'just now';
    if(seconds<3600) return Math.floor(seconds/60)+' min ago';
    if(seconds<86400) return Math.floor(seconds/3600)+' hr ago';
    const days=Math.floor(seconds/86400);
    return days===1?'1 day ago':days+' days ago';
  };
  function updateFreshness() {
    if (generatedNode) generatedNode.textContent = generatedAt ? 'Feed built '+ageLabel(generatedAt)+' · '+fullDate(generatedAt) : 'Feed generation time unavailable';
    storiesNode.querySelectorAll('.intel-story time[data-age-date] .intel-age').forEach(node => { node.textContent = ageLabel(node.parentElement.dataset.ageDate); });
    if (updatedNode && !isLoading) updatedNode.textContent = (stories.length ? stories.length+' STORIES LOADED' : 'Waiting for feed')+(lastSuccess?' · checked '+ageLabel(lastSuccess):'');
  }
  function render() {
    const term=(searchNode.value||'').trim().toLowerCase();
    const filtered=stories.filter(item=>{
      const categoryMatch=activeFilter==='all'||(item.categories||[]).includes(activeFilter);
      const searchMatch=!term||[item.title,item.source,item.summary,item.attackType,item.affectedOrganization,countryLabel(item.countries),(item.categories||[]).join(' ')].join(' ').toLowerCase().includes(term);
      return categoryMatch&&searchMatch;
    });
    countNode.textContent=filtered.length+(filtered.length===1?' STORY':' STORIES');
    if(!filtered.length){storiesNode.innerHTML='<div class="intel-empty">No matching stories in this feed. Try another category or search term.</div>';return;}
    storiesNode.innerHTML=filtered.map(item=>{
      const cats=(item.categories||[]).slice(0,3).map(cat=>'<span class="intel-tag">'+escapeHTML(cat)+'</span>').join('');
      const date=item.published||item.feedDate||'';
      const dateLabel=item.dateConfidence==='article'?'PUBLISHED':'FEED DATE · NOT ARTICLE-VERIFIED';
      const severity=severityOf(item);
      const contextTags='<span class="intel-context-tag">'+escapeHTML(item.attackType||'Cybersecurity report')+'</span><span class="intel-context-tag">'+escapeHTML(countryLabel(item.countries))+'</span><span class="intel-context-tag">'+escapeHTML(item.affectedOrganization||'Organization not identified in report')+'</span><span class="intel-severity intel-severity-'+severity.toLowerCase()+'">'+severity+'</span>';
      return '<article class="intel-story"><div class="intel-story-meta"><span class="intel-source">'+escapeHTML(item.source||'News source')+'</span><time datetime="'+escapeHTML(date)+'"><strong>'+dateLabel+'</strong> · '+escapeHTML(fullDate(date))+' · '+escapeHTML(ageLabel(date))+'</time></div><h3><a href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(item.title)+'</a></h3><p>'+escapeHTML(item.summary||'Open the original report for details and context.')+'</p><div class="intel-context-tags">'+contextTags+'</div><div class="intel-story-bottom"><div class="intel-tags">'+cats+'</div><a class="intel-read" href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer">Read original ↗</a></div></article>';
    }).join('');
  }
  async function loadFeed(manual=false) {
    if(isLoading)return;
    isLoading=true;refreshButton.disabled=true;
    if(manual&&updatedNode)updatedNode.textContent='Checking the latest available feed…';
    try{
      const response=await fetch('data/threat-news.json?ts='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw new Error('Feed unavailable');
      const payload=await response.json();
      if(!Array.isArray(payload.stories))throw new Error('Invalid feed data');
      stories=payload.stories.filter(item=>item&&typeof item.title==='string'&&safeStoryUrl(item.url)).map(item=>({
        title:item.title.slice(0,260),url:safeStoryUrl(item.url),
        source:typeof item.source==='string'?item.source.slice(0,120):'News source',
        summary:typeof item.summary==='string'?item.summary.slice(0,600):'',
        published:typeof item.published==='string'?item.published:'',
        feedDate:typeof item.feedDate==='string'?item.feedDate:(typeof item.published==='string'?item.published:''),
        dateConfidence:item.dateConfidence==='article'?'article':'feed',
        countries:Array.isArray(item.countries)?item.countries.filter(code=>typeof code==='string').slice(0,8):[],
        attackType:typeof item.attackType==='string'?item.attackType:'Cybersecurity report',
        affectedOrganization:typeof item.affectedOrganization==='string'&&item.affectedOrganization.trim()?item.affectedOrganization:'Organization not identified in report',
        categories:Array.isArray(item.categories)?item.categories.filter(cat=>typeof cat==='string').slice(0,3):[]
      }));
      generatedAt=payload.generatedAt||null;sourceHealth=Array.isArray(payload.sourcesChecked)?payload.sourcesChecked:[];lastSuccess=Date.now();
      if(coverageSourcesNode)coverageSourcesNode.textContent=sourceHealth.filter(source=>source.status==='ok').length+' / '+sourceHealth.length;
      if(coverageStoriesNode)coverageStoriesNode.textContent=String(stories.length);
      render();
    }catch(error){
      if(!stories.length)storiesNode.innerHTML='<div class="intel-empty">The feed is temporarily unavailable. Try “Check feed” again shortly.</div>';
      if(updatedNode)updatedNode.textContent='Feed check failed · showing last successful data if available';
    }finally{isLoading=false;refreshButton.disabled=false;updateFreshness();}
  }
  refreshButton.textContent='Check feed ↻';
  refreshButton.addEventListener('click',()=>loadFeed(true));
  searchNode.addEventListener('input',render);
  document.querySelectorAll('[data-intel-filter]').forEach(button=>button.addEventListener('click',()=>{
    activeFilter=button.dataset.intelFilter;
    document.querySelectorAll('[data-intel-filter]').forEach(item=>item.classList.toggle('is-active',item===button));
    render();
  }));
  loadFeed();
  // The visible age/freshness labels tick every second; the actual static feed is checked once a minute.
  window.setInterval(updateFreshness,1000);
  window.setInterval(()=>loadFeed(false),60000);
  window.addEventListener('cwo:scene-destination',event=>{if(event.detail&&event.detail.key==='threat-intelligence'&&Date.now()-lastSuccess>60000)loadFeed(false);});
})();