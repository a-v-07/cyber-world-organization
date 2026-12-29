(() => {
  const canvas = document.getElementById('starfield');
  const ctx = canvas && canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [], width = 0, height = 0, frame = 0;
  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(150, Math.floor(width * height / 8500));
    stars = Array.from({length: count}, () => ({x: Math.random()*width,y:Math.random()*height,r:Math.random()*1.25+.25,a:Math.random()*.6+.15,p:Math.random()*Math.PI*2,s:Math.random()*.008+.002}));
  }
  function draw() {
    if (!ctx || reduceMotion) return;
    ctx.clearRect(0,0,width,height);
    for (const star of stars) {
      star.p += star.s;
      const alpha = star.a * (.7 + .3 * Math.sin(star.p));
      ctx.beginPath(); ctx.arc(star.x,star.y,star.r,0,Math.PI*2);
      ctx.fillStyle = 'rgba(170,224,255,' + alpha.toFixed(3) + ')'; ctx.fill();
    }
    frame = requestAnimationFrame(draw);
  }
  if (canvas && ctx) { resize(); if (!reduceMotion) draw(); window.addEventListener('resize', () => { cancelAnimationFrame(frame); resize(); draw(); }, {passive:true}); }
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }));
  }
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), {threshold:.12});
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();