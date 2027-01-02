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
  // Organization context is separate from incident geography. HQ is never presented as attack origin.
  const orgRegistry = [
    {names:['Microsoft','Azure','Windows','Microsoft 365'],canonical:'Microsoft',country:'US',countryName:'United States',hq:'Redmond, Washington, United States',domain:'microsoft.com',multi:true},
    {names:['Google','Alphabet','Gmail','Chrome','Google Cloud'],canonical:'Google / Alphabet',country:'US',countryName:'United States',hq:'Mountain View, California, United States',domain:'about.google',multi:true},
    {names:['Apple','iPhone','iOS','MacOS'],canonical:'Apple',country:'US',countryName:'United States',hq:'Cupertino, California, United States',domain:'apple.com',multi:true},
    {names:['Amazon Web Services','AWS','Amazon'],canonical:'Amazon / AWS',country:'US',countryName:'United States',hq:'Seattle, Washington, United States',domain:'aboutamazon.com',multi:true},
    {names:['Meta','Facebook','Instagram','WhatsApp'],canonical:'Meta',country:'US',countryName:'United States',hq:'Menlo Park, California, United States',domain:'about.meta.com',multi:true},
    {names:['Cloudflare'],canonical:'Cloudflare',country:'US',countryName:'United States',hq:'San Francisco, California, United States',domain:'cloudflare.com',multi:true},
    {names:['Cisco'],canonical:'Cisco',country:'US',countryName:'United States',hq:'San Jose, California, United States',domain:'cisco.com',multi:true},
    {names:['Oracle'],canonical:'Oracle',country:'US',countryName:'United States',hq:'Austin, Texas, United States',domain:'oracle.com',multi:true},
    {names:['Adobe'],canonical:'Adobe',country:'US',countryName:'United States',hq:'San Jose, California, United States',domain:'adobe.com',multi:true},
    {names:['Salesforce'],canonical:'Salesforce',country:'US',countryName:'United States',hq:'San Francisco, California, United States',domain:'salesforce.com',multi:true},
    {names:['CrowdStrike'],canonical:'CrowdStrike',country:'US',countryName:'United States',hq:'Austin, Texas, United States',domain:'crowdstrike.com',multi:true},
    {names:['Palo Alto Networks'],canonical:'Palo Alto Networks',country:'US',countryName:'United States',hq:'Santa Clara, California, United States',domain:'paloaltonetworks.com',multi:true},
    {names:['Fortinet'],canonical:'Fortinet',country:'US',countryName:'United States',hq:'Sunnyvale, California, United States',domain:'fortinet.com',multi:true},
    {names:['Okta'],canonical:'Okta',country:'US',countryName:'United States',hq:'San Francisco, California, United States',domain:'okta.com',multi:true},
    {names:['Snowflake'],canonical:'Snowflake',country:'US',countryName:'United States',hq:'Bozeman, Montana, United States',domain:'snowflake.com',multi:true},
    {names:['MGM Resorts'],canonical:'MGM Resorts',country:'US',countryName:'United States',hq:'Las Vegas, Nevada, United States',domain:'mgmresorts.com',multi:true},
    {names:['Change Healthcare','UnitedHealth Group'],canonical:'UnitedHealth Group / Change Healthcare',country:'US',countryName:'United States',hq:'Minnetonka, Minnesota, United States',domain:'unitedhealthgroup.com',multi:true},
    {names:['Marriott'],canonical:'Marriott International',country:'US',countryName:'United States',hq:'Bethesda, Maryland, United States',domain:'marriott.com',multi:true},
    {names:['Toyota'],canonical:'Toyota Motor Corporation',country:'JP',countryName:'Japan',hq:'Toyota City, Aichi, Japan',domain:'global.toyota',multi:true},
    {names:['Qantas'],canonical:'Qantas',country:'AU',countryName:'Australia',hq:'Mascot, New South Wales, Australia',domain:'qantas.com',multi:true},
    {names:['British Airways'],canonical:'British Airways',country:'GB',countryName:'United Kingdom',hq:'Harmondsworth, England, United Kingdom',domain:'ba.com',multi:true},
    {names:['NHS'],canonical:'National Health Service (NHS)',country:'GB',countryName:'United Kingdom',hq:'United Kingdom (public health system; not a single multinational company)',domain:'england.nhs.uk',multi:false},
    {names:['HaloPSA','Halo2Shell','Halo Service Solutions'],canonical:'Halo Service Solutions / HaloPSA',country:'GB',countryName:'United Kingdom',hq:'Leicester, England, United Kingdom',domain:'halopsa.com',multi:true},
    {names:['HDFC Bank'],canonical:'HDFC Bank',country:'IN',countryName:'India',hq:'Mumbai, Maharashtra, India',domain:'hdfcbank.com',multi:true},
    {names:['ICICI Bank'],canonical:'ICICI Bank',country:'IN',countryName:'India',hq:'Mumbai, Maharashtra, India',domain:'icicibank.com',multi:true},
    {names:['State Bank of India','SBI'],canonical:'State Bank of India',country:'IN',countryName:'India',hq:'Mumbai, Maharashtra, India',domain:'sbi.co.in',multi:true},
    {names:['Axis Bank'],canonical:'Axis Bank',country:'IN',countryName:'India',hq:'Mumbai, Maharashtra, India',domain:'axisbank.com',multi:true},
    {names:['Paytm'],canonical:'One 97 Communications / Paytm',country:'IN',countryName:'India',hq:'Noida, Uttar Pradesh, India',domain:'paytm.com',multi:true},
    {names:['PhonePe'],canonical:'PhonePe',country:'IN',countryName:'India',hq:'Bengaluru, Karnataka, India',domain:'phonepe.com',multi:true},
    {names:['CERT-In','Indian Computer Emergency Response Team'],canonical:'CERT-In',country:'IN',countryName:'India',hq:'New Delhi, India (government agency)',domain:'cert-in.org.in',multi:false},
    {names:['CISA','Cybersecurity and Infrastructure Security Agency'],canonical:'CISA',country:'US',countryName:'United States',hq:'Washington, D.C., United States (government agency)',domain:'cisa.gov',multi:false},
    {names:['NSA','National Security Agency'],canonical:'National Security Agency',country:'US',countryName:'United States',hq:'Fort Meade, Maryland, United States (government agency)',domain:'nsa.gov',multi:false},
    {names:['ProjectDiscovery'],canonical:'ProjectDiscovery',country:'US',countryName:'United States',hq:'United States (public company profile should be checked for precise address)',domain:'projectdiscovery.io',multi:true},
    {names:['Ivanti'],canonical:'Ivanti',country:'US',countryName:'United States',hq:'South Jordan, Utah, United States',domain:'ivanti.com',multi:true},
    {names:['ServiceNow'],canonical:'ServiceNow',country:'US',countryName:'United States',hq:'Santa Clara, California, United States',domain:'servicenow.com',multi:true},
    {names:['SAP'],canonical:'SAP',country:'DE',countryName:'Germany',hq:'Walldorf, Baden-Württemberg, Germany',domain:'sap.com',multi:true},
    {names:['Foxit'],canonical:'Foxit',country:'US',countryName:'United States',hq:'Fremont, California, United States',domain:'foxit.com',multi:true},
    {names:['Zapier'],canonical:'Zapier',country:'US',countryName:'United States',hq:'United States (distributed company; confirm current corporate profile)',domain:'zapier.com',multi:true}
  ];
  function orgContext(text, supplied='') {
    const haystack = (String(supplied||'')+' '+String(text||'')).toLowerCase();
    return orgRegistry.find(org => org.names.some(name => {
      const needle=name.toLowerCase();
      let at=haystack.indexOf(needle);
      while(at!==-1){
        const before=at===0?'':haystack[at-1], after=haystack[at+needle.length]||'';
        if(!/[a-z0-9]/.test(before)&&!/[a-z0-9]/.test(after))return true;
        at=haystack.indexOf(needle,at+1);
      }
      return false;
    })) || null;
  }
  function organizationDetails(item) {
    const text = [item.title,item.summary,item.affectedOrganization].join(' ');
    const org = orgContext(text,item.affectedOrganization);
    if (!org) return {name:item.affectedOrganization||'Organization not identified in report',hqCountry:'',hq:'',officialDomain:'',multinational:null,confidence:'not matched'};
    return {name:org.canonical,hqCountry:org.countryName,hq:org.hq,officialDomain:org.domain,multinational:org.multi,confidence:'known organization registry; official profile link provided'};
  }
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
    const layer=el('g',{class:'news-country-dots','aria-label':'Markers for countries mentioned in recent cyber reports'});
    svg.appendChild(layer);
    const counts=new Map();
    signals.forEach(s=>{
      const code=String(s.country||'').toUpperCase();if(!countryMeta[code])return;
      const severity=severityOf(s),old=counts.get(code);
      if(!old)counts.set(code,{count:1,severity,signal:s});
      else {old.count++;if(severity.rank>old.severity.rank){old.severity=severity;old.signal=s;}}
    });
    const countries=Array.from(counts,([code,data])=>({...countryMeta[code],code,...data})).sort((a,b)=>b.count-a.count||b.severity.rank-a.severity.rank||a.name.localeCompare(b.name));
    if(!countries.length){panel.classList.add('no-news-country-signals');updateStatus();return;}
    panel.classList.remove('no-news-country-signals');
    countries.forEach(c=>{
      const [x,y]=project(c.lon,c.lat);
      const color=c.severity.rank>=3?'#ff304f':c.severity.rank===2?'#ff8a32':'#ffd34d';
      const halo=el('circle',{cx:x,cy:y,r:7,class:'news-attack-halo severity-'+c.severity.color,'data-country':c.code,stroke:color});
      const dot=el('circle',{cx:x,cy:y,r:3.8,class:'news-attack-dot severity-'+c.severity.color,fill:color,'data-country':c.code,'aria-label':c.name+' mentioned in '+c.count+' reports; severity '+c.severity.label});
      layer.append(halo,dot);
      pulseDot(dot,halo,x,y,Math.random()*900);
    });updateStatus();
  }
  function pulseDot(dot,halo,x,y,delay) {
    // Keep markers anchored to their country; animate only the glow, never their position.
    window.setTimeout(()=>{if(!dot.isConnected)return;const phase=Math.random()*6.28,start=performance.now();
      function frame(now){if(!dot.isConnected)return;const t=(now-start)/1000,p=.5+.5*Math.sin(t*1.15+phase);
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r',3.5+p*.65);dot.setAttribute('opacity',.78+p*.22);
        halo.setAttribute('cx',x);halo.setAttribute('cy',y);halo.setAttribute('r',7.5+p*2);halo.setAttribute('opacity',.12+p*.22);
        requestAnimationFrame(frame);
      }requestAnimationFrame(frame);
    },delay);
  }
  function severityOf(item){
    const t=[item.title,item.summary,(item.categories||[]).join(' ')].join(' ').toLowerCase();
    if(/actively exploited|exploitation in the wild|critical|confirmed ransomware|massive breach|data exfiltrat|confirmed data theft|zero.day exploited|wiper malware|destructive attack/.test(t))return {label:'CRITICAL',rank:3,color:'red'};
    if(/breach|stolen|compromis|cyberattack|fraud|ransom|extortion|unauthori[sz]ed access|credential theft|phishing campaign|malware campaign|ddos|data leak/.test(t))return {label:'HIGH',rank:2,color:'orange'};
    return {label:'MODERATE',rank:1,color:'yellow'};
  }
  function attackTypeOf(item){
    if(item.attackType && item.attackType !== 'Cybersecurity incident') return item.attackType.toUpperCase();
    const t=[item.title,item.summary,(item.categories||[]).join(' ')].join(' ').toLowerCase();
    if(/ransomware|ransom|extortion/.test(t))return 'RANSOMWARE / EXTORTION';
    if(/phish|smish|vish|spoof|social engineering/.test(t))return 'PHISHING / SOCIAL ENGINEERING';
    if(/ddos|denial.of.service/.test(t))return 'DENIAL-OF-SERVICE (DDoS)';
    if(/vulnerab|cve-\d{4}-\d+|zero.day|security flaw|patch|advisory|exploit kit/.test(t))return 'VULNERABILITY / ADVISORY';
    if(/malware|trojan|spyware|botnet|infostealer/.test(t))return 'MALWARE / CREDENTIAL THEFT';
    if(/data breach|data leak|exfiltrat|exposed database|breach exposes/.test(t))return 'DATA EXPOSURE / BREACH';
    if(/\b(?:financial fraud|bank fraud|payment fraud|investment scam|cyber fraud|fraud scheme|scam campaign|fraudsters|scammers)\b/.test(t))return 'FINANCIAL FRAUD / SCAM';
    if(/credential|account takeover|identity theft|password/.test(t))return 'IDENTITY / CREDENTIAL ABUSE';
    if(/investigat|arrest|police|law enforcement/.test(t))return 'CYBERCRIME INVESTIGATION';
    return 'CYBERSECURITY INCIDENT';
  }
  function affectedEntity(item){
    const title=String(item.title||'');
    const text=[title,item.summary,item.affectedOrganization].join(' ');
    const org=organizationDetails(item);
    if(org.confidence!=='not matched') return org.name; 
    if(item.affectedOrganization && item.affectedOrganization !== 'Not identified in report' && item.affectedOrganization !== 'Organization not named in source') return item.affectedOrganization;
    const known=/\b(?:HDFC Bank|ICICI Bank|State Bank of India|SBI|Axis Bank|Bank of Baroda|Punjab National Bank|Canara Bank|Kotak Mahindra Bank|Paytm|PhonePe|Google Pay|NPCI|RBI|CERT-In|CISA|Microsoft|Apple|Google|Amazon Web Services|AWS|Cloudflare|Cisco|Fortinet|Palo Alto Networks|Ivanti|ServiceNow|Oracle|SAP|Adobe|Meta|Facebook|WhatsApp|Telegram|Salesforce|Okta|Snowflake|CrowdStrike|MGM Resorts|Change Healthcare|UnitedHealth Group|Marriott|Toyota|Qantas|British Airways|NHS|European Commission|ProjectDiscovery|Anthropic|Sift|Foxit|Zapier|Chemist Warehouse|HaloPSA|iOS|iPhone|Android|Windows|Linux|Chrome|Firefox)\b/i.exec(text);
    if(known) return known[0].replace(/\bSBI\b/i,'State Bank of India').replace(/\bAWS\b/i,'Amazon Web Services').replace(/\biPhone\b|\biOS\b/i,'iOS / iPhone users');
    const lead=/^([A-Z][A-Za-z0-9&.'’-]*(?:\s+[A-Z][A-Za-z0-9&.'’-]*){0,3})(?=\s+(?:Confirms|Admits|Reports|Discloses|Says|Suffers|Breach|Hack|Warns|Urges|Fixes|Patches|Exposes|Faces|Investigates|Targets|Launches|Finds|Reveals|Orders|Pushes|Own|Hit|Shuts|Affected|Customers|Users)\b)/.exec(title);
    if(lead && !/^(New Year|Security Researchers|Cybersecurity Researchers|New iOS)$/i.test(lead[1])) return lead[1];
    if(/\b(?:iOS|iPhone|Android|Windows|Linux|Chrome|Firefox)\b/i.test(text))return 'Affected platform / users';
    return 'Organization not named in source';
  }
  function countryNames(item){
    const codes=Array.isArray(item.countries)?item.countries:(item.country?[item.country]:[]);
    const names=Array.from(new Set(codes.map(code=>countryMeta[String(code).toUpperCase()]?.name||String(code)).filter(Boolean)));
    if(names.length)return names.join(', ');
    const org=organizationDetails(item);
    if(org.hqCountry)return 'Company HQ: '+org.hqCountry+' (not attack origin)';
    const text=[item.title,item.summary].join(' ').toLowerCase();
    if(/global|worldwide|multi.region|international|across (?:the )?globe/i.test(text))return 'Global / multi-region';
    if(/vulnerab|security advisory|cve-\d{4}-\d+|exploit kit|security flaw|patch|advisory/.test(text))return 'Not country-specific';
    return 'Location unverified — not stated in report';
  }
  function severityText(item){return severityOf(item).label;}
  function recentStories(){return stories.slice().sort((a,b)=>(dateOf(b)?.getTime()||0)-(dateOf(a)?.getTime()||0)).slice(0,120);}
  function renderFeed(){
    if(!feed)return;const rows=recentStories();feed.replaceChildren();
    if(!rows.length){const empty=document.createElement('div');empty.className='attack-feed-empty';empty.textContent='Waiting for recent public cyber reports…';feed.appendChild(empty);return;}
    const head=document.createElement('div');head.className='attack-feed-table-head';
    ['COUNTRY / REGION REPORTED','ATTACK CLASSIFICATION','AFFECTED ORGANIZATION','ASSESSED SEVERITY'].forEach(t=>{const c=document.createElement('span');c.textContent=t;head.appendChild(c);});feed.appendChild(head);
    const track=document.createElement('div');track.className='attack-feed-track';track.setAttribute('aria-label','Continuously scrolling recent cyber reports');
    const addRow=item=>{
      const row=document.createElement('div');row.className='attack-feed-row';
      const rowIndex=track.children.length;
      if(rowIndex<3){row.classList.add('urgent-cycle','urgent-cycle-'+(rowIndex+1));row.style.setProperty('--urgent-index',rowIndex);}
      const sev=severityOf(item);
      const details=organizationDetails(item);
      const shownCountry=item.countryBasis==='company-hq'?'Company HQ: '+(item.companyCountry||details.hqCountry)+' (not attack origin)':countryNames(item);
      const values=[shownCountry,attackTypeOf(item),affectedEntity(item),severityText(item)];
      values.forEach((value,i)=>{const cell=document.createElement(i===0?'strong':'span');cell.className=['attack-feed-country','attack-feed-type','attack-feed-entity','attack-feed-severity severity-'+sev.color][i];cell.textContent=value;cell.title=value;row.appendChild(cell);});
      row.title=[item.source||'Public source',age(item),item.title||''].join(' · ');track.appendChild(row);
    };
    rows.forEach(addRow);rows.forEach(item=>{const before=track.children.length;addRow(item);track.children[before].setAttribute('aria-hidden','true');});
    track.style.setProperty('--feed-scroll-duration',Math.max(180,rows.length*3.2)+'s');feed.appendChild(track);
  }
  function updateStatus(){
    const countries=currentCountries(),cutoff=Date.now()-86400000;
    const past24=stories.filter(item=>{const d=dateOf(item);return d&&d.getTime()>=cutoff&&d.getTime()<=Date.now()+43200000;});
    const targetCounts=new Map();let maxSeverity=null;
    past24.forEach(item=>{const sev=severityOf(item);if(!maxSeverity||sev.rank>maxSeverity.rank)maxSeverity=sev;
      (item.countries||[]).forEach(code=>{const c=countryMeta[String(code).toUpperCase()];if(c)targetCounts.set(c.name,(targetCounts.get(c.name)||0)+1);});
    });
    const target=Array.from(targetCounts.entries()).sort((a,b)=>b[1]-a[1])[0];
    if(clock)clock.textContent=nowClock();
    if(regionsNode)regionsNode.textContent=String(countries.length).padStart(2,'0');
    if(levelNode)levelNode.textContent=String(past24.length).padStart(2,'0');
    const sevNode=document.getElementById('threat-severity');if(sevNode)sevNode.textContent=maxSeverity?maxSeverity.label:'--';
    const targetNode=document.getElementById('threat-target');if(targetNode)targetNode.textContent=target?target[0]+' · '+target[1]:'--';
    if(networkNode)networkNode.textContent=stories.length?'ONLINE':'WAITING';
    const status=panel.querySelector('.world-map-status');if(status)status.lastChild.textContent=signals.length?' NEWS-LINKED COUNTRIES':' WAITING FOR COUNTRY NEWS';
  }
  async function loadNews() {
    if(refreshing)return;
    refreshing=true;
    try{
      const response=await fetch('data/threat-news.json?ts='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw new Error('News JSON unavailable');
      const payload=await response.json();
      stories=Array.isArray(payload.stories)?payload.stories.filter(s=>s&&typeof s.title==='string'&&safeUrl(s.url)): [];
      const newestThirty=new Set(stories.slice().sort((a,b)=>(dateOf(b)?.getTime()||0)-(dateOf(a)?.getTime()||0)).slice(0,120).map(s=>s.url));
      const rawSignals=Array.isArray(payload.mapSignals)?payload.mapSignals.filter(s=>safeUrl(s.url)&&newestThirty.has(s.url)):[];
      const byUrl=new Map(stories.map(s=>[s.url,s]));
      // Prefer a country explicitly named in the article/feed. If absent, use a known organization's HQ
      // only as a clearly labelled company-context marker; this is not evidence of attack origin.
      signals=rawSignals.map(s=>{
        const story=byUrl.get(s.url)||s;
        const explicit=String(s.country||'').toUpperCase();
        if(countryMeta[explicit])return {...story,...s,country:explicit,countryBasis:'reported'};
        const codes=Array.isArray(story.countries)?story.countries:[];
        const valid=codes.map(v=>String(v).toUpperCase()).find(code=>countryMeta[code]);
        if(valid)return {...story,...s,country:valid,countryBasis:'reported'};
        const org=organizationDetails({...story,...s});
        return org.hqCountry?{...story,...s,country:org.country,countryBasis:'company-hq',companyCountry:org.countryName,companyName:org.name,officialDomain:org.officialDomain}: {...story,...s,country:'',countryBasis:'unknown'};
      }).filter(s=>countryMeta[String(s.country||'').toUpperCase()]);
      if(!signals.length){
        signals=stories.filter(s=>newestThirty.has(s.url)).flatMap(s=>{
          const explicit=(Array.isArray(s.countries)?s.countries:[]).map(v=>String(v).toUpperCase()).find(code=>countryMeta[code]);
          if(explicit)return [{...s,country:explicit,countryBasis:'reported'}];
          const org=organizationDetails(s);
          return org.hqCountry&&countryMeta[org.country]? [{...s,country:org.country,countryBasis:'company-hq',companyCountry:org.countryName,companyName:org.name,officialDomain:org.officialDomain}]:[];
        });
      }
      renderFeed();updateStatus();
      if(mapLoaded)drawNewsDots();
      const note=panel.querySelector('.threat-feed-note');
      if(note)note.textContent='Markers prefer countries explicitly reported by sources. Where absent, a known company HQ may be shown as context only — never as confirmed attack origin. Official profiles are linked in the article context.';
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