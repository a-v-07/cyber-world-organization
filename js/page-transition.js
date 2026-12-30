/* CWO cinematic transition layer: provides immediate visual feedback on navigation. */
(function(){
  if(window.__cwoTransitionInstalled)return;window.__cwoTransitionInstalled=true;
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay=document.createElement('div');overlay.id='cwo-page-transition';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<div class="cwo-pt-grid"></div><div class="cwo-pt-core" aria-hidden="true"><div class="cwo-pt-ring"></div><div class="cwo-pt-logo">CWO</div></div><div class="cwo-pt-label">Opening secure channel</div><div class="cwo-pt-sub">Preparing your next destination…</div><div class="cwo-pt-progress"></div><div class="cwo-pt-corner">CYBER WORLD ORGANISATION · SECURE · EDUCATE · EMPOWER</div>';
  document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(overlay)});
  if(document.body)document.body.appendChild(overlay);
  let pending=false;
  function show(){if(pending)return;pending=true;overlay.classList.add('is-active');overlay.setAttribute('aria-hidden','false');}
  document.addEventListener('click',function(event){
    const link=event.target.closest&&event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const href=link.getAttribute('href')||'';
    if(!href||href.startsWith('#')||href.startsWith('javascript:')||href.startsWith('mailto:')||href.startsWith('tel:')||link.hasAttribute('download')||link.target==='_blank')return;
    let url;try{url=new URL(href,location.href)}catch(_){return}
    if(url.origin!==location.origin)return;
    if(url.href===location.href)return;
    show();
  },true);
  window.addEventListener('pageshow',function(){pending=false;overlay.classList.remove('is-active');overlay.setAttribute('aria-hidden','true')});
  window.addEventListener('pagehide',function(){/* Keep the overlay visible while the next document is being requested. */});
  // Safety: never leave a visible overlay behind if a same-document handler cancels navigation.
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&pending){setTimeout(function(){if(!document.hidden&&location.href===location.href){pending=false;overlay.classList.remove('is-active');overlay.setAttribute('aria-hidden','true')}},1600)}});
})();
