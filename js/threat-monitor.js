(() => {
  'use strict';
  const panel = document.querySelector('#domains .world-map-panel');
  const feed = document.querySelector('#domains .attack-feed');
  const svg = panel && panel.querySelector('.world-map-svg');
  if (!panel || !feed || !svg) return;

  const shapeLayer = svg.querySelector('.world-country-shapes');
  const clock = document.getElementById('attack-feed-live-clock');
  const regionsNode = document.getElementById('threat-regions');
  const levelNode = document.getElementById('threat-alert-level');
  const networkNode = document.getElementById('threat-network-state');
  const ns = 'http://www.w3.org/2000/svg';
  const W = 960, H = 480;
  const countryMeta = {
    IN:{name:'India',lon:78.96,lat:20.59}, US:{name:'United States',lon:-98.58,lat:39.83},
    GB:{name:'United Kingdom',lon:-3.44,lat:55.38}, CN:{name:'China',lon:103.82,lat:35.86},
    RU:{name:'Russia',lon:105.32,lat:61.52}, UA:{name:'Ukraine',lon:31.17,lat:48.38},
    IL:{name:'Israel',lon:34.85,lat:31.05}, IR:{name:'Iran',lon:53.69,lat:32.43},
    PK:{name:'Pakistan',lon:69.35,lat:30.38}, JP:{name:'Japan',lon:138.25,lat:36.2},
    KR:{name:'South Korea',lon:127.98,lat:36.64}, DE:{name:'Germany',lon:10.45,lat:51.17},
    FR:{name:'France',lon:2.21,lat:46.23}, CA:{name:'Canada',lon:-106.35,lat:56.13},
    AU:{name:'Australia',lon:133.78,lat:-25.27}, SG:{name:'Singapore',lon:103.82,lat:1.35},
    BR:{name:'Brazil',lon:-51.93,lat:-14.24}, ZA:{name:'South Africa',lon:22.94,lat:-30.56},
    NG:{name:'Nigeria',lon:8.68,lat:9.08}, KE:{name:'Kenya',lon:37.91,lat:-0.02},
    MX:{name:'Mexico',lon:-102.55,lat:23.63}, AR:{name:'Argentina',lon:-63.62,lat:-38.42},
    ID:{name:'Indonesia',lon:113.92,lat:-0.79}, TR:{name:'Türkiye',lon:35.24,lat:38.96},
    NL:{name:'Netherlands',lon:5.29,lat:52.13}, ES:{name:'Spain',lon:-3.75,lat:40.46},
    IT:{name:'Italy',lon:12.57,lat:41.87}, PL:{name:'Poland',lon:19.15,lat:51.92},
    TW:{name:'Taiwan',lon:120.96,lat:23.7}, NZ:{name:'New Zealand',lon:174.89,lat:-40.9},
    AE:{name:'United Arab Emirates',lon:53.85,lat:23.42}, SA:{name:'Saudi Arabia',lon:45.08,lat:23.89},
    PH:{name:'Philippines',lon:121.77,lat:12.88}, VN:{name:'Vietnam',lon:108.28,lat:14.06},
    TH:{name:'Thailand',lon:100.99,lat:15.87}, EG:{name:'Egypt',lon:30.8,lat:26.82},
    SE:{name:'Sweden',lon:18.64,lat:60.13}, CH:{name:'Switzerland',lon:8.23,lat:46.82},
    BE:{name:'Belgium',lon:4.47,lat:50.5}, AT:{name:'Austria',lon:14.55,lat:47.52}
  };
  let projection = null, pathGenerator = null, signals = [], stories = [], mapLoaded = false, refreshing = false;
  const nowClock = () => new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());
  const el = (tag, attrs={}) => { const node=document.createElementNS(ns,tag); Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v))); return node; };
  const safeUrl = value => { try { const u=new URL(value,location.href); return u.protocol==='https:' && u.hostname ? u.href : ''; } catch (_) { return ''; } };
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateOf = item => { const d=new Date(item.published || item.feedDate || ''); return Number.isNaN(d.getTime())?null:d; };
  const age = item => { const d=dateOf(item); if(!d)return 'date unverified'; const mins=Math.max(0,Math.floor((Date.now()-d.getTime())/60000)); return mins<1?'just now':mins<60?mins+'m ago':mins<1440?Math.floor(mins/60)+'h ago':Math.floor(mins/1440)+'d ago'; };
  function project(lon,lat) {
    if(projection){ const p=projection([lon,lat]); if(p && Number.isFinite(p[0]) && Number.isFinite(p[1])) return p; }
    return [(lon+180)/360*W, (90-lat)/180*H];
  }
  function vanillaRingPath(ring) {
    let d='', prev=null;
    for(const coord of ring){
      const lon=coord[0],lat=coord[1],p=project(lon,lat);
      if(!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;
      if(!prev || Math.abs(lon-prev[0])>180) d+='M'+p[0].toFixed(2)+','+p[1].toFixed(2);
      else d+='L'+p[0].toFixed(2)+','+p[1].toFixed(2);
      prev=coord;
    }
    return d+'Z';
  }
  function vanillaGeometryPath(geometry) {
    if(!geometry)return '';
    if(geometry.type==='Polygon')return geometry.coordinates.map(vanillaRingPath).join('');
    if(geometry.type==='MultiPolygon')return geometry.coordinates.map(poly=>poly.map(vanillaRingPath).join('')).join('');
    return '';
  }
  function featurePath(feature) { return pathGenerator ? pathGenerator(feature) : vanillaGeometryPath(feature.geometry); }
  function renderMap(geo) {
    if(window.d3 && typeof window.d3.geoNaturalEarth1==='function'){
      projection=window.d3.geoNaturalEarth1().fitExtent([[10,10],[W-10,H-10]],geo);
      pathGenerator=window.d3.geoPath(projection);
    }
    shapeLayer.replaceChildren();
    const frag=document.createDocumentFragment();
    (geo.features||[]).forEach(feature=>{
      const d=featurePath(feature);
      if(!d)return;
      const name=feature.properties && (feature.properties.name || feature.properties.ADMIN || feature.properties.name_en) || 'Country';
      frag.appendChild(el('path',{d,'data-country-name':name,'aria-label':name}));
    });
    shapeLayer.appendChild(frag);
    if(!shapeLayer.children.length)throw new Error('No country shapes were rendered');
    mapLoaded=true;
    panel.classList.add('map-loaded');
    panel.classList.remove('map-data-fallback');
    drawNewsDots();
  }
  function currentCountries() {
    const seen=new Map();
    signals.forEach(s=>{
      const code=String(s.country||'').toUpperCase();
      if(countryMeta[code]&&!seen.has(code))seen.set(code,{...countryMeta[code],code,signal:s});
    });
    return Array.from(seen.values());
  }
  function markerPoint(country) {
    const base=project(country.lon,country.lat);
    // Keep random movement close to the reported country; never draw a route line.
    const spread=['RU','US','CA','CN','BR','AU'].includes(country.code)?12:5.5;
    return [Math.max(8,Math.min(W-8,base[0]+(Math.random()-.5)*spread*2)),Math.max(8,Math.min(H-8,base[1]+(Math.random()-.5)*spread*2))];
  }
  function drawNewsDots() {
    if(!mapLoaded)return;
    svg.querySelector('.news-country-dots')?.remove();
    const layer=el('g',{class:'news-country-dots','aria-label':'Country markers from public cyber news'});
    svg.appendChild(layer);
    const countries=currentCountries();
    if(!countries.length){
      panel.classList.add('no-news-country-signals');
      updateStatus();
      return;
    }
    panel.classList.remove('no-news-country-signals');
    // A handful of independent dots; there are deliberately no connecting lines.
    const count=Math.min(12,Math.max(5,countries.length+2));
    for(let i=0;i<count;i++){
      const country=countries[Math.floor(Math.random()*countries.length)];
      const [x,y]=markerPoint(country);
      const dot=el('circle',{cx:x,cy:y,r:3.4+Math.random()*1.8,class:'news-attack-dot',fill:'#ff304f','data-country':country.code,'aria-label':'News mention: '+country.name});
      const halo=el('circle',{cx:x,cy:y,r:7,class:'news-attack-halo','data-country':country.code});
      layer.append(halo,dot);
      moveDot(dot,halo,countries,1800+Math.random()*3200);
    }
    updateStatus();
  }
  function moveDot(dot,halo,countries,delay) {
    window.setTimeout(()=>{
      if(!dot.isConnected)return;
      const options=countries.filter(c=>c.code!==dot.dataset.country);
      const target=options.length?options[Math.floor(Math.random()*options.length)]:countries[Math.floor(Math.random()*countries.length)];
      if(!target)return;
      const [x0,y0]=[Number(dot.getAttribute('cx')),Number(dot.getAttribute('cy'))];
      const [x1,y1]=markerPoint(target);
      const start=performance.now(),duration=1600+Math.random()*1800;
      dot.dataset.country=target.code;halo.dataset.country=target.code;
      function step(now){
        if(!dot.isConnected)return;
        const t=Math.min(1,(now-start)/duration),e=t*t*(3-2*t);
        const x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);halo.setAttribute('cx',x);halo.setAttribute('cy',y);
        dot.setAttribute('opacity',String(.4+.6*Math.sin(Math.PI*t)));
        halo.setAttribute('opacity',String(.7*(1-t)));
        if(t<1)requestAnimationFrame(step);
        else{dot.setAttribute('opacity','1');halo.setAttribute('opacity','.75');moveDot(dot,halo,countries,700+Math.random()*1800);}
      }
      requestAnimationFrame(step);
    },delay);
  }
  function renderFeed() {
    if(!feed)return;
    const source=stories.filter(s=>Array.isArray(s.countries)&&s.countries.length).slice(0,5);
    const rows=(source.length?source:stories.slice(0,5));
    feed.replaceChildren();
    if(!rows.length){
      const empty=document.createElement('div');empty.className='attack-feed-empty';empty.textContent='Waiting for the next published cyber-news update…';feed.appendChild(empty);return;
    }
    rows.forEach(item=>{
      const row=document.createElement('article');row.className='attack-feed-row is-entering';
      const dot=document.createElement('span');dot.className='attack-feed-dot';dot.setAttribute('aria-hidden','true');
      const content=document.createElement('div');content.className='attack-feed-story';
      const link=document.createElement('a');link.href=safeUrl(item.url)||'#';link.target='_blank';link.rel='noopener noreferrer';link.textContent=item.title||'Cybersecurity report';
      const meta=document.createElement('small');
      const countryNames=(item.countries||[]).map(code=>countryMeta[code]?.name).filter(Boolean);
      meta.textContent=[item.source||'Public news source',countryNames.length?countryNames.join(', ')+' mentioned':'no country identified',age(item)].join(' · ');
      content.append(link,meta);row.append(dot,content);feed.appendChild(row);
    });
  }
  function updateStatus() {
    const countries=currentCountries();
    if(clock)clock.textContent=nowClock();
    if(regionsNode)regionsNode.textContent=String(countries.length).padStart(2,'0')+' IN NEWS';
    if(levelNode)levelNode.textContent=String(signals.length).padStart(2,'0')+' REPORTS';
    if(networkNode)networkNode.textContent=signals.length?'RSS UPDATED':'WAITING';
    const status=panel.querySelector('.world-map-status');
    if(status)status.lastChild.textContent=signals.length?' NEWS-LINKED COUNTRIES':' WAITING FOR COUNTRY NEWS';
  }
  async function loadNews() {
    if(refreshing)return;
    refreshing=true;
    try{
      const response=await fetch('data/threat-news.json?ts='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw new Error('News JSON unavailable');
      const payload=await response.json();
      stories=Array.isArray(payload.stories)?payload.stories.filter(s=>s&&typeof s.title==='string'&&safeUrl(s.url)): [];
      signals=Array.isArray(payload.mapSignals)?payload.mapSignals.filter(s=>countryMeta[String(s.country||'').toUpperCase()]&&safeUrl(s.url)): [];
      // Backward compatibility while the hourly GitHub Action refreshes the existing feed.
      if(!signals.length){
        signals=stories.flatMap(s=>(Array.isArray(s.countries)?s.countries:[]).map(code=>({country:code,title:s.title,url:s.url,source:s.source,published:s.published,feedDate:s.feedDate,categories:s.categories})));
      }
      renderFeed();updateStatus();
      if(mapLoaded)drawNewsDots();
      const note=panel.querySelector('.threat-feed-note');
      if(note)note.textContent='Country dots reflect countries explicitly mentioned in public cyber-news reports. They do not prove attack origin or represent a live sensor network.';
    }catch(error){
      if(networkNode)networkNode.textContent='FEED OFFLINE';
      const note=panel.querySelector('.threat-feed-note');
      if(note)note.textContent='News feed temporarily unavailable. The map remains local; country markers will resume when the news feed is reachable.';
    }finally{refreshing=false;}
  }
  async function loadMap(){
    try{
      // Use the exact same country-boundary dataset as the main CWO globe.
      // Prefer the copy bundled with this site; then use the globe's same public mirrors.
      const sources=[
        new URL('./data/world.geojson',document.baseURI).href,
        'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson',
        'https://cdn.jsdelivr.net/gh/holtzy/D3-graph-gallery@master/DATA/world.geojson'
      ];
      let geo=null,lastError=null;
      for(const source of sources){
        try{
          const response=await fetch(source,{cache:'force-cache'});
          if(!response.ok)throw new Error('HTTP '+response.status);
          const candidate=await response.json();
          if(!candidate||candidate.type!=='FeatureCollection'||!Array.isArray(candidate.features)||!candidate.features.length)throw new Error('Invalid country GeoJSON');
          geo=candidate;break;
        }catch(error){lastError=error;console.warn('[CWO Threat Monitor] Country data source failed:',source,error);}
      }
      if(!geo)throw lastError||new Error('All country map sources unavailable');
      renderMap(geo);
    }catch(error){
      panel.classList.add('map-data-fallback');
      const status=panel.querySelector('.world-map-status');
      if(status)status.lastChild.textContent=' MAP DATA UNAVAILABLE';
      console.error('[CWO Threat Monitor] Local world map failed:',error);
    }
  }
  // The map data is same-origin, so the site's strict connect-src policy allows it.
  loadMap();loadNews();
  window.setInterval(()=>{if(clock)clock.textContent=nowClock();},1000);
  window.setInterval(loadNews,60000);
  window.addEventListener('cwo:scene-destination',event=>{
    if(event.detail&&event.detail.key==='domains'){panel.classList.add('is-rescanning');setTimeout(()=>panel.classList.remove('is-rescanning'),1000);loadNews();}
  });
  window.addEventListener('cwo:scene-reset',loadNews);
})();