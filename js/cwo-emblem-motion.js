/* CWO official emblem animation. The globe is animated; the central dove crop remains fixed. */
(function(){
  'use strict';
  function mountCwoEmblemMotion(){
    const selectors=['.about-globe img[src*="cwo-logo"]','.domain-orbit-core img[src*="cwo-logo"]'];
    document.querySelectorAll(selectors.join(',')).forEach(function(img){
      if(img.dataset.cwoMotionMounted==='true') return;
      const host=img.parentElement;
      if(!host) return;
      img.dataset.cwoMotionMounted='true';
      host.classList.add('cwo-emblem-motion');
      const globe=document.createElement('span');
      globe.className='cwo-emblem-globe';
      globe.setAttribute('aria-hidden','true');
      host.insertBefore(globe,img);
      img.classList.add('cwo-emblem-original');
      const dove=img.cloneNode(false);
      dove.removeAttribute('id');
      dove.removeAttribute('loading');
      dove.removeAttribute('fetchpriority');
      dove.className='cwo-emblem-dove';
      dove.alt='';
      dove.setAttribute('aria-hidden','true');
      dove.removeAttribute('width');
      dove.removeAttribute('height');
      host.appendChild(dove);
      img.style.opacity='0';
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountCwoEmblemMotion,{once:true});
  else mountCwoEmblemMotion();
})();
