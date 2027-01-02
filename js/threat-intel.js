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
      const org=organizationDetails(item);
      const articleCountries=countryLabel(item.countries);
      const locationLabel=articleCountries!=='Country not stated in report'?articleCountries:(org.hqCountry?'Company HQ: '+org.hqCountry+' (not attack origin)':'Country not stated / not verified');
      const orgLabel=org.confidence!=='not matched'?org.name:(item.affectedOrganization||'Organization not identified in report');
      const orgDetails=org.confidence!=='not matched'?'<span class="intel-context-tag">HQ: '+escapeHTML(org.hq)+'</span><a class="intel-context-tag intel-official-profile" href="https://'+escapeHTML(org.officialDomain)+'" target="_blank" rel="noopener noreferrer">Official company website ↗</a>':'<span class="intel-context-tag">Company HQ not verified</span>';
      const contextTags='<span class="intel-context-tag">'+escapeHTML(item.attackType||'Cybersecurity report')+'</span><span class="intel-context-tag">'+escapeHTML(locationLabel)+'</span><span class="intel-context-tag">'+escapeHTML(orgLabel)+'</span>'+orgDetails+'<span class="intel-severity intel-severity-'+severity.toLowerCase()+'">'+severity+'</span>';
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