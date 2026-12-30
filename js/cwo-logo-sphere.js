/* CWO emblem sphere. The official logo forms the rotating surface; its central dove stays still. */
(function(){
  'use strict';
  function mountLogoSphere(){
    document.querySelectorAll('.about-globe img[src*="cwo-logo"]').forEach(function(img){
      var host=img.parentElement;
      if(!host || host.dataset.cwoSphereMounted==='true') return;
      host.dataset.cwoSphereMounted='true';
      host.classList.add('cwo-logo-sphere');
      img.classList.add('cwo-sphere-surface');
      var center=img.cloneNode(false);
      center.removeAttribute('id');
      center.removeAttribute('loading');
      center.removeAttribute('fetchpriority');
      center.removeAttribute('width');
      center.removeAttribute('height');
      center.className='cwo-sphere-center';
      center.alt='';
      center.setAttribute('aria-hidden','true');
      host.appendChild(center);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountLogoSphere,{once:true});
  else mountLogoSphere();
})();
