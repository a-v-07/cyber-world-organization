(function(){
'use strict';
const panel=document.querySelector('#domains .world-map-panel');
const feed=document.querySelector('#domains .attack-feed');
if(!panel||!feed)return;
const clock=document.getElementById('attack-feed-live-clock');
const regions=document.getElementById('threat-regions');
const level=document.getElementById('threat-alert-level');
const network=document.getElementById('threat-network-state');
const mapSvg=panel.querySelector('.world-map-svg');
const shapeLayer=panel.querySelector('.world-country-shapes');
const ns='http://www.w3.org/2000/svg';
let projection=null, geoPath=null, mapReady=false, mapAttempt=0;
const locations=[
 ['US',-98,39],['CA',-106,56],['BR',-52,-10],['GB',-2,54],['DE',10,51],['FR',2,46],
 ['ZA',24,-29],['NG',8,9],['AE',54,24],['IN',78,22],['SG',104,1.3],['JP',138,37],
 ['KR',127,36],['AU',134,-25],['ID',118,-2],['TR',35,39],['SE',15,62],['PL',19,52],
 ['MX',-102,23],['AR',-64,-34],['EG',30,27],['KE',38,0],['TH',101,15],['NZ',172,-41]
];
const sampleBlocks=['198.51.100.','203.0.113.','192.0.2.'];
const events=['Credential probing','Port scan','Botnet signal','DNS anomaly','Phishing indicator','Suspicious request','Malware beacon','Login burst','API enumeration','Traffic spike'];
const pad=n=>String(n).padStart(2,'0');
const nowClock=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
function makeIP(){return sampleBlocks[Math.floor(Math.random()*sampleBlocks.length)]+(10+Math.floor(Math.random()*240));}
function makeRow(){
 const row=document.createElement('div');row.className='attack-feed-row is-entering';
 const dot=document.createElement('span');dot.className='attack-feed-dot';
 const ip=document.createElement('code');ip.textContent=makeIP();
 const route=document.createElement('strong');let from=locations[Math.floor(Math.random()*locations.length)][0],to=from;while(to===from)to=locations[Math.floor(Math.random()*locations.length)][0];route.textContent=from+' → '+to;
 const event=document.createElement('em');event.textContent=events[Math.floor(Math.random()*events.length)];
 row.append(dot,ip,route,event);return row;
}
function point(lon,lat){
 if(projection){const p=projection([lon,lat]);if(p&&Number.isFinite(p[0])&&Number.isFinite(p[1]))return p;}
 return [(lon+180)/360*960,(90-lat)/180*480];
}
function svgEl(tag,attrs){
 const el=document.createElementNS(ns,tag);
 Object.entries(attrs||{}).forEach(([k,v])=>el.setAttribute(k,String(v)));
 return el;
}
function renderFallbackMap(){
 if(!shapeLayer||shapeLayer.children.length)return;
 // A visible safety-net silhouette while the detailed country dataset retries.
 const paths=[
 'M65 115 L110 75 175 66 220 90 245 125 225 155 195 170 178 207 145 215 128 190 95 175 78 145Z',
 'M185 225 L220 240 238 278 225 325 205 370 185 345 174 300 160 270Z',
 'M400 112 L445 88 480 100 495 125 470 145 445 137 426 155 405 142Z',
 'M430 165 L470 155 505 178 520 230 495 285 470 330 447 300 433 255 420 210Z',
 'M500 110 L560 82 635 78 700 95 760 100 815 130 850 165 820 190 780 185 750 210 705 200 670 225 630 205 605 170 565 160 540 135Z',
 'M730 265 L780 250 820 275 830 315 800 345 760 330 740 300Z',
 'M850 355 L885 360 900 380 875 392 850 380Z'
 ];
 paths.forEach(d=>shapeLayer.appendChild(svgEl('path',{d,class:'world-map-fallback-land',fill:'rgba(49,157,177,.5)',stroke:'#8efff5','stroke-width':'1.1','stroke-opacity':'.8','stroke-linejoin':'round'})));
 panel.classList.add('map-data-fallback');
 startLiveRoutes();
}
function addLiveRoute(){
 if(!mapSvg)return;
 const routeLayer=mapSvg.querySelector('.live-attack-routes')||(()=>{const g=svgEl('g',{class:'live-attack-routes','pointer-events':'none'});mapSvg.appendChild(g);return g;})();
 const dotLayer=mapSvg.querySelector('.live-attack-dots')||(()=>{const g=svgEl('g',{class:'live-attack-dots','pointer-events':'none'});mapSvg.appendChild(g);return g;})();
 const source=locations[Math.floor(Math.random()*locations.length)];
 let target=source;while(target===source)target=locations[Math.floor(Math.random()*locations.length)];
 const a=point(source[1],source[2]),b=point(target[1],target[2]);
 const dx=b[0]-a[0],dy=b[1]-a[1];
 const lift=Math.min(95,Math.max(22,Math.hypot(dx,dy)*.18));
 const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2-lift;
 const d='M'+a[0].toFixed(2)+','+a[1].toFixed(2)+' Q'+cx.toFixed(2)+','+cy.toFixed(2)+' '+b[0].toFixed(2)+','+b[1].toFixed(2);
 const path=svgEl('path',{d,class:'live-attack-route',fill:'none',stroke:'#ff4a64','stroke-width':'1.8','stroke-linecap':'round','stroke-dasharray':'5 6',filter:'drop-shadow(0 0 4px rgba(255,50,79,.95))'});
 routeLayer.appendChild(path);
 const dot=svgEl('circle',{cx:a[0],cy:a[1],r:4.2,class:'live-attack-dot',fill:'#ff334f',stroke:'#fff0f2','stroke-width':'1.2',filter:'drop-shadow(0 0 7px rgba(255,35,65,1))'});
 const halo=svgEl('circle',{cx:a[0],cy:a[1],r:8,class:'live-attack-halo',fill:'none',stroke:'#ff5068','stroke-width':'1.4',opacity:'.7'});
 dotLayer.append(halo,dot);
 const length=path.getTotalLength(),duration=2600+Math.random()*3600,start=performance.now();
 function animate(now){
  if(!dot.isConnected)return;
  const t=Math.min(1,(now-start)/duration),p=path.getPointAtLength(length*t);
  dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);halo.setAttribute('cx',p.x);halo.setAttribute('cy',p.y);
  dot.setAttribute('opacity',String(.45+.55*Math.sin(t*Math.PI)));
  if(t<1)requestAnimationFrame(animate);
  else{path.remove();dot.remove();halo.remove();addLiveRoute();}
 }
 requestAnimationFrame(animate);
}
function startLiveRoutes(){if(mapSvg.dataset.liveRoutesStarted)return;mapSvg.dataset.liveRoutesStarted='1';for(let i=0;i<7;i++)setTimeout(addLiveRoute,i*320);}
function renderAccurateWorldMap(){
 if(mapReady)return;
 if(!window.d3||!window.topojson){
  mapAttempt++;if(mapAttempt<30){setTimeout(renderAccurateWorldMap,500);return;}
  renderFallbackMap();return;
 }
 mapReady=true;
 const width=960,height=480;
 projection=window.d3.geoNaturalEarth1().fitExtent([[12,12],[width-12,height-12]],{type:'Sphere'});
 geoPath=window.d3.geoPath(projection);
 fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json',{cache:'force-cache'})
 .then(response=>{if(!response.ok)throw new Error('Country boundary dataset unavailable');return response.json();})
 .then(topology=>{
  const countriesGeo=window.topojson.feature(topology,topology.objects.countries);
  const borders=window.topojson.mesh(topology,topology.objects.countries,(a,b)=>a!==b);
  shapeLayer.replaceChildren();
  countriesGeo.features.forEach(feature=>{
   const p=svgEl('path',{d:geoPath(feature),'data-country-id':feature.id||''});
   shapeLayer.appendChild(p);
  });
  const borderLayer=svgEl('path',{d:geoPath(borders),class:'world-country-borders',fill:'none','pointer-events':'none',stroke:'#b4fff9','stroke-opacity':'.62','stroke-width':'.7','vector-effect':'non-scaling-stroke'});
  const equator=mapSvg.querySelector('.world-equator');
  mapSvg.insertBefore(borderLayer,equator||mapSvg.firstChild);
  // Replace the old illustrative, fixed attack arcs/dots with live random routes.
  mapSvg.querySelector('.world-attack-paths')?.remove();
  mapSvg.querySelector('.world-attack-points')?.remove();
  panel.classList.remove('map-data-fallback');
  startLiveRoutes();
 }).catch(()=>{
  mapReady=false;renderFallbackMap();
  // Keep the map animated even if the detailed boundary CDN is temporarily unavailable.
  startLiveRoutes();
  if(mapAttempt<30){mapAttempt++;setTimeout(renderAccurateWorldMap,4000);}
 });
}
function tick(){
 if(clock)clock.textContent=nowClock();
 const row=makeRow();feed.append(row);
 while(feed.children.length>5)feed.firstElementChild.remove();
 if(Math.random()<.28){row.classList.add('is-glitching');setTimeout(()=>row.classList.remove('is-glitching'),260);}
 if(Math.random()<.23){panel.classList.add('is-glitching');setTimeout(()=>panel.classList.remove('is-glitching'),180+Math.random()*180);}
 if(Math.random()<.18){panel.classList.add('is-rescanning');setTimeout(()=>panel.classList.remove('is-rescanning'),1200);}
 if(regions)regions.textContent=pad(4+Math.floor(Math.random()*9))+' TRACKED';
 if(level)level.textContent=['ELEVATED','HIGH','GUARDED','ELEVATED'][Math.floor(Math.random()*4)];
 if(network)network.textContent=['SCANNING','ANALYSING','MONITORING'][Math.floor(Math.random()*3)];
}
function refresh(){
 feed.replaceChildren();for(let i=0;i<4;i++)feed.appendChild(makeRow());
 if(clock)clock.textContent=nowClock();
 panel.classList.remove('is-rescanning');void panel.offsetWidth;panel.classList.add('is-rescanning');
}
renderAccurateWorldMap();refresh();
window.setInterval(tick,1800+Math.random()*650);
window.addEventListener('cwo:scene-destination',event=>{if(event.detail&&event.detail.key==='domains'){panel.classList.add('is-rescanning');setTimeout(()=>panel.classList.remove('is-rescanning'),1300);}});
window.addEventListener('cwo:scene-reset',refresh);
})();