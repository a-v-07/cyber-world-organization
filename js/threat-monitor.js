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
let mapReady=false;
function renderAccurateWorldMap(){
 if(mapReady||!mapSvg||!shapeLayer||!window.d3||!window.topojson)return;
 mapReady=true;
 const width=960,height=480;
 const projection=window.d3.geoNaturalEarth1().fitExtent([[12,12],[width-12,height-12]],{type:'Sphere'});
 const path=window.d3.geoPath(projection);
 fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',{cache:'force-cache'})
  .then(response=>{if(!response.ok)throw new Error('Country boundary dataset unavailable');return response.json()})
  .then(topology=>{
   const countriesGeo=window.topojson.feature(topology,topology.objects.countries);
   const borders=window.topojson.mesh(topology,topology.objects.countries,(a,b)=>a!==b);
   shapeLayer.replaceChildren();
   const countryPaths=document.createDocumentFragment();
   countriesGeo.features.forEach(feature=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',path(feature));p.setAttribute('data-country-id',feature.id||'');countryPaths.appendChild(p)});
   shapeLayer.appendChild(countryPaths);
   let borderLayer=mapSvg.querySelector('.world-country-borders');
   if(!borderLayer){borderLayer=document.createElementNS('http://www.w3.org/2000/svg','path');borderLayer.setAttribute('class','world-country-borders');mapSvg.insertBefore(borderLayer,mapSvg.querySelector('.world-equator'));}
   borderLayer.setAttribute('d',path(borders));
   borderLayer.setAttribute('fill','none');
   borderLayer.setAttribute('pointer-events','none');
   borderLayer.setAttribute('stroke','#b4fff9');
   borderLayer.setAttribute('stroke-opacity','.62');
   borderLayer.setAttribute('stroke-width','.7');
   borderLayer.setAttribute('vector-effect','non-scaling-stroke');
  }).catch(()=>{mapReady=false;panel.classList.add('map-data-fallback');});
}

const sampleBlocks=['198.51.100.','203.0.113.','192.0.2.'];
const countries=['US','DE','GB','IN','SG','JP','FR','NL','BR','AU','CA','SE','PL','KR','AE','ZA'];
const events=['Credential probing','Port scan','Botnet signal','DNS anomaly','Phishing indicator','Suspicious request','Malware beacon','Login burst','API enumeration','Traffic spike'];
const pad=n=>String(n).padStart(2,'0');
const nowClock=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
function makeIP(){return sampleBlocks[Math.floor(Math.random()*sampleBlocks.length)]+(10+Math.floor(Math.random()*240));}
function makeRow(){
 const row=document.createElement('div');row.className='attack-feed-row is-entering';
 const dot=document.createElement('span');dot.className='attack-feed-dot';
 const ip=document.createElement('code');ip.textContent=makeIP();
 const route=document.createElement('strong');let from=countries[Math.floor(Math.random()*countries.length)],to=countries[Math.floor(Math.random()*countries.length)];while(to===from)to=countries[Math.floor(Math.random()*countries.length)];route.textContent=from+' → '+to;
 const event=document.createElement('em');event.textContent=events[Math.floor(Math.random()*events.length)];
 row.append(dot,ip,route,event);return row;
}
function tick(){
 if(clock)clock.textContent=nowClock();
 const row=makeRow();feed.append(row);
 while(feed.children.length>5){const old=feed.firstElementChild;old.classList.add('is-exiting');old.remove();}
 if(Math.random()<.28){row.classList.add('is-glitching');window.setTimeout(()=>row.classList.remove('is-glitching'),260);}
 if(Math.random()<.23){panel.classList.add('is-glitching');window.setTimeout(()=>panel.classList.remove('is-glitching'),180+Math.random()*180);}
 if(Math.random()<.18){panel.classList.add('is-rescanning');window.setTimeout(()=>panel.classList.remove('is-rescanning'),1200);}
 if(regions)regions.textContent=pad(4+Math.floor(Math.random()*9))+' TRACKED';
 if(level)level.textContent=['ELEVATED','HIGH','GUARDED','ELEVATED'][Math.floor(Math.random()*4)];
 if(network)network.textContent=['SCANNING','ANALYSING','MONITORING'][Math.floor(Math.random()*3)];
}
function refresh(){
 feed.replaceChildren();
 for(let i=0;i<4;i++)feed.appendChild(makeRow());
 if(clock)clock.textContent=nowClock();
 panel.classList.remove('is-rescanning');void panel.offsetWidth;panel.classList.add('is-rescanning');
}
renderAccurateWorldMap();
refresh();
window.setInterval(tick,1800+Math.random()*650);
window.addEventListener('cwo:scene-destination',event=>{if(event.detail&&event.detail.key==='domains'){panel.classList.add('is-rescanning');window.setTimeout(()=>panel.classList.remove('is-rescanning'),1300);}});
window.addEventListener('cwo:scene-reset',refresh);
})();