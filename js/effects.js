(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lightweight starfield remains available if WebGL or the 3D CDN is unavailable.
  const starCanvas = document.getElementById('starfield');
  const starContext = starCanvas && starCanvas.getContext('2d');
  let stars = [], starWidth = 0, starHeight = 0, starFrame = 0, matrixColumns = [], matrixFont = 12, shootingStars = [], satellites = [], novas = [], lastSatelliteAt = 0, lastNovaAt = 0;
  const matrixGlyphs = '0123'.split('');
  function resizeStars() {
    if (!starCanvas || !starContext) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.7);
    starWidth = window.innerWidth; starHeight = window.innerHeight;
    starCanvas.width = Math.floor(starWidth * ratio);
    starCanvas.height = Math.floor(starHeight * ratio);
    starCanvas.style.width = starWidth + 'px';
    starCanvas.style.height = starHeight + 'px';
    starContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(230, Math.floor(starWidth * starHeight / 5600));
    matrixFont = starWidth < 600 ? 10 : 12;
    // Sparse Matrix rain: reserve most of the view for the starfield and celestial events.
    const matrixCount = Math.max(4, Math.floor(starWidth / matrixFont * 0.095));
    matrixColumns = Array.from({length: matrixCount}, (_, i) => ({x: (i + Math.random() * .7) * starWidth / matrixCount, y: Math.random() * starHeight, speed: .65 + Math.random() * 1.5, chars: Array.from({length: 7 + Math.floor(Math.random() * 7)}, () => matrixGlyphs[Math.floor(Math.random() * matrixGlyphs.length)])}));
    stars = Array.from({length: count}, () => ({
      x: Math.random() * starWidth, y: Math.random() * starHeight,
      r: Math.random() * 1.45 + .2, a: Math.random() * .66 + .14,
      hue: [0, 32, 48, 165, 190, 205, 220, 285, 320, 350][Math.floor(Math.random() * 10)],
      phase: Math.random() * Math.PI * 2, speed: Math.random() * .009 + .002
    }));
  }
  function drawStars() {
    if (!starContext) return;
    starContext.clearRect(0, 0, starWidth, starHeight);
    // Projector-like deep-space nebulae: soft layered gas clouds and distant suns.
    const nebulae = [
      {x:.18,y:.27,r:.30,h:278,a:.075}, {x:.76,y:.19,r:.24,h:198,a:.065},
      {x:.68,y:.76,r:.34,h:330,a:.052}, {x:.34,y:.72,r:.22,h:34,a:.045}
    ];
    for (const n of nebulae) {
      const x=starWidth*n.x, y=starHeight*n.y, radius=Math.max(starWidth,starHeight)*n.r;
      const fog=starContext.createRadialGradient(x,y,0,x,y,radius);
      fog.addColorStop(0,'hsla('+n.h+',90%,62%,'+n.a+')');
      fog.addColorStop(.28,'hsla('+n.h+',85%,45%,'+(n.a*.62)+')');
      fog.addColorStop(.65,'hsla('+(n.h+22)+',75%,32%,'+(n.a*.24)+')');
      fog.addColorStop(1,'hsla('+n.h+',80%,20%,0)');
      starContext.fillStyle=fog; starContext.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    // A few distant suns, with restrained diffraction glints.
    const distantSuns=[{x:.86,y:.23,r:2.1,h:38},{x:.13,y:.66,r:1.5,h:195},{x:.58,y:.12,r:1.2,h:285}];
    for(const sun of distantSuns){const x=starWidth*sun.x,y=starHeight*sun.y; const halo=starContext.createRadialGradient(x,y,0,x,y,38);halo.addColorStop(0,'hsla('+sun.h+',100%,90%,.34)');halo.addColorStop(.15,'hsla('+sun.h+',100%,70%,.12)');halo.addColorStop(1,'hsla('+sun.h+',100%,60%,0)');starContext.fillStyle=halo;starContext.fillRect(x-38,y-38,76,76);starContext.fillStyle='rgba(245,250,255,.85)';starContext.fillRect(x-sun.r,y-sun.r,sun.r*2,sun.r*2);}
    for (const star of stars) {
      star.phase += star.speed;
      starContext.beginPath();
      starContext.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      starContext.fillStyle = 'hsla(' + star.hue + ',88%,88%,' + (star.a * (.58 + .42 * Math.sin(star.phase))).toFixed(3) + ')';
      starContext.shadowColor = 'rgba(225,242,255,.9)'; starContext.shadowBlur = star.r > 1.05 ? 8 : 2;
      starContext.fill();
      if (star.r > 1.28 && Math.sin(star.phase * 1.7) > .91) { starContext.save(); starContext.globalAlpha = Math.min(.82, star.a); starContext.strokeStyle = 'rgba(245,250,255,.96)'; starContext.lineWidth = .7; starContext.beginPath(); starContext.moveTo(star.x-4.2,star.y); starContext.lineTo(star.x+4.2,star.y); starContext.moveTo(star.x,star.y-4.2); starContext.lineTo(star.x,star.y+4.2); starContext.stroke(); starContext.restore(); }
      starContext.shadowBlur = 0;
    }
    if (!reduceMotion && novas.length < 1 && performance.now() - lastNovaAt > 22000 && Math.random() < .0018) { novas.push({x:starWidth*(.12+Math.random()*.76),y:starHeight*(.12+Math.random()*.62),r:2,life:1,hue:[190,215,285,330,35][Math.floor(Math.random()*5)]}); lastNovaAt=performance.now(); }
    for (let i=novas.length-1;i>=0;i--) { const n=novas[i]; n.r+=1.8; n.life-=.008; starContext.save(); starContext.globalAlpha=Math.max(0,n.life)*.22; const g=starContext.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*3); g.addColorStop(0,'hsla('+n.hue+',100%,95%,.85)'); g.addColorStop(.25,'hsla('+n.hue+',100%,70%,.28)'); g.addColorStop(1,'hsla('+n.hue+',100%,55%,0)'); starContext.fillStyle=g; starContext.beginPath(); starContext.arc(n.x,n.y,n.r*3,0,Math.PI*2); starContext.fill(); starContext.strokeStyle='hsla('+n.hue+',100%,88%,'+Math.max(0,n.life*.5)+')'; starContext.lineWidth=1; starContext.beginPath(); starContext.arc(n.x,n.y,n.r,0,Math.PI*2); starContext.stroke(); starContext.restore(); if(n.life<=0) novas.splice(i,1); }
    // Celestial events: meteors, occasional satellite passes, and a faint orbital glint.
    if (!reduceMotion && shootingStars.length < 3 && Math.random() < .0028) {
      shootingStars.push({
        x: Math.random() * starWidth * .85, y: Math.random() * starHeight * .42,
        vx: 4 + Math.random() * 7, vy: 1.5 + Math.random() * 3.2,
        length: 70 + Math.random() * 130, life: 1,
        hue: [195, 205, 220, 350, 0][Math.floor(Math.random() * 5)]
      });
    }
    const now = performance.now();
    if (!reduceMotion && satellites.length < 1 && now - lastSatelliteAt > 18000 && Math.random() < .004) {
      satellites.push({x: -50, y: starHeight * (.14 + Math.random() * .48), vx: 1.1 + Math.random() * .7, phase: Math.random() * Math.PI * 2, life: 1});
      lastSatelliteAt = now;
    }
    for (let i = satellites.length - 1; i >= 0; i--) {
      const sat = satellites[i];
      sat.x += sat.vx; sat.phase += .045; sat.life -= .0012;
      starContext.save();
      starContext.translate(sat.x, sat.y + Math.sin(sat.phase) * 3);
      starContext.rotate(-.12);
      starContext.globalAlpha = Math.min(1, sat.life * 3) * .65;
      starContext.strokeStyle = '#9edcff'; starContext.lineWidth = 1;
      starContext.shadowColor = '#5aaeff'; starContext.shadowBlur = 7;
      starContext.strokeRect(-10, -3, 6, 6); starContext.strokeRect(4, -3, 6, 6);
      starContext.beginPath(); starContext.moveTo(-4, 0); starContext.lineTo(4, 0); starContext.stroke();
      starContext.fillStyle = '#ffffff'; starContext.beginPath(); starContext.arc(0, 0, 1.7, 0, Math.PI * 2); starContext.fill();
      starContext.restore();
      if (sat.x > starWidth + 60 || sat.life <= 0) satellites.splice(i, 1);
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const meteor = shootingStars[i];
      meteor.x += meteor.vx; meteor.y += meteor.vy; meteor.life -= .018;
      const trail = starContext.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.length, meteor.y - meteor.length * .42);
      trail.addColorStop(0, 'hsla(' + meteor.hue + ',100%,92%,' + Math.max(0, meteor.life) + ')');
      trail.addColorStop(1, 'hsla(' + meteor.hue + ',100%,70%,0)');
      starContext.beginPath(); starContext.moveTo(meteor.x, meteor.y);
      starContext.lineTo(meteor.x - meteor.length, meteor.y - meteor.length * .42);
      starContext.strokeStyle = trail; starContext.lineWidth = 1.5;
      starContext.shadowBlur = 12; starContext.shadowColor = 'hsla(' + meteor.hue + ',100%,75%,.7)';
      starContext.stroke(); starContext.shadowBlur = 0;
      if (meteor.life <= 0 || meteor.x > starWidth + 150 || meteor.y > starHeight + 150) shootingStars.splice(i, 1);
    }
    starContext.font = '11px monospace';
    const matrixPalette = ['#37ff91','#ff4058','#ff9c38','#ffe35c','#52e6ff','#ff6b35','#b8ff62'];
    for (let i = 0; i < matrixColumns.length; i++) {
      const column = matrixColumns[i];
      column.y += column.speed;
      if (column.y > starHeight + 160) {
        column.y = -Math.random() * 260;
        column.x = (i + Math.random() * .7) * starWidth / matrixColumns.length;
        column.speed = .65 + Math.random() * 1.5;
        column.chars = Array.from({length: 7 + Math.floor(Math.random() * 7)}, () => matrixGlyphs[Math.floor(Math.random() * matrixGlyphs.length)]);
      }
      const hue = matrixPalette[i % matrixPalette.length];
      for (let j = 0; j < column.chars.length; j++) {
        const y = column.y - j * 13;
        if (y < 0 || y > starHeight) continue;
        const fade = 1 - j / column.chars.length;
        starContext.shadowBlur = j === 0 ? 10 : 2;
        starContext.shadowColor = hue;
        starContext.fillStyle = j === 0 ? '#ffffff' : hue;
        starContext.globalAlpha = j === 0 ? .38 : .012 + fade * .055;
        starContext.fillText(column.chars[j], column.x, y);
      }
    }
    starContext.globalAlpha = 1;
    starContext.shadowBlur = 0;
    starFrame = requestAnimationFrame(drawStars);
  }
  if (starCanvas && starContext) {
    resizeStars();
    drawStars();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(starFrame);
      resizeStars();
      drawStars();
    }, {passive: true});
  }

  // Mobile navigation and reveal-on-scroll.
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('main-nav');
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const opened = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(opened));
      menuButton.setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation');
    });
    const closeMobileNavigation = () => {
      navigation.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    };
    navigation.querySelectorAll('a, button').forEach(item => item.addEventListener('click', closeMobileNavigation));

    // On phones, tapping anywhere outside the open menu dismisses it.
    document.addEventListener('pointerdown', event => {
      if (!navigation.classList.contains('open')) return;
      if (navigation.contains(event.target) || menuButton.contains(event.target)) return;
      if (window.matchMedia('(max-width: 650px)').matches) closeMobileNavigation();
    }, { passive: true });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navigation.classList.contains('open')) closeMobileNavigation();
    });
  }
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }), {threshold: .12});
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Three.js is loaded from a pinned CDN version; the rest of the site remains static.
  const sceneCanvas = document.getElementById('cyberverse-canvas');
  const interactionArea = document.getElementById('experience') || document.body;
  const locationLabel = document.getElementById('scene-location');
  const motionButton = null;
  const activeDestinationButtons = document.querySelectorAll('button[data-scene-destination], a[data-scene-destination]');
  const destinations = {
    home: {label: 'HOME WORLD · CWO CORE', target: [0, 0, 0], camera: [0, .8, 18]},
    domains: {label: '01 · SECURITY DOMAINS', target: [-7, 1.4, -2], camera: [-7, 2, 10.5]},
    programs: {label: '02 · LEARNING PROGRAMS', target: [1.4, -6.5, -2], camera: [1.4, -5.8, 10]},
    divisions: {label: '03 · CWO DIVISIONS', target: [-7, -6.5, -2], camera: [-7, -5.8, 10]},
    network: {label: '04 · PARTNERS & COMMUNITY', target: [9, -6.5, -2], camera: [9, -5.8, 10]},
    about: {label: '05 · THE CWO COMMUNITY', target: [9, 1.6, -2], camera: [9, 2.2, 10.5]},
    events: {label: '06 · CWO EVENTS & LEGACY', target: [1.5, -12.5, -2], camera: [1.5, -11.8, 10]},
    'threat-intelligence': {label: '07 · THREAT INTELLIGENCE', target: [-1.5, -18.5, -2], camera: [-1.5, -17.8, 10]}
  };
  const destinationOrder = ['home', 'domains', 'programs', 'divisions', 'network', 'about', 'events', 'threat-intelligence'];
  let selectedDestination = 'home';
  function updateDestinationLabel(key) {
    selectedDestination = destinations[key] ? key : 'home';
    document.body.classList.toggle('scene-domains', selectedDestination === 'domains');
    if (locationLabel) locationLabel.textContent = destinations[selectedDestination].label;
    activeDestinationButtons.forEach(button => {
      const selected = button.dataset.sceneDestination === selectedDestination;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    window.dispatchEvent(new CustomEvent('cwo:scene-destination', {detail: {key: selectedDestination}}));
  }
  let mobileSceneTransitionToken = 0;

  // A persistent animated bridge prevents a blank frame from looking like a hang.
  const transitionBridge = document.createElement('div');
  transitionBridge.className = 'cwo-transition-bridge';
  transitionBridge.setAttribute('aria-hidden', 'true');
  transitionBridge.innerHTML = `
    <div class="cwo-bridge-core" role="status" aria-live="polite">
      <div class="cwo-bridge-orbit" aria-hidden="true"><i></i><img src="https://cwo.pages.dev/assets/cwo-logo.png" alt="" width="27" height="27"></div>
      <div class="cwo-bridge-kicker">SECURE ROUTE</div>
      <h2 class="cwo-bridge-title">Switching scene</h2>
      <div class="cwo-bridge-destination">ESTABLISHING CONNECTION</div>
      <div class="cwo-bridge-track" aria-hidden="true"><span></span></div>
      <div class="cwo-bridge-glitch" aria-hidden="true"><span></span><span></span><span></span><span>SYNC</span></div>
      <div class="cwo-bridge-foot">CYBER WORLD ORGANIZATION</div>
    </div>`;
  document.body.appendChild(transitionBridge);
  const bridgeDestination = transitionBridge.querySelector('.cwo-bridge-destination');
  let bridgeHideTimer = 0;
  function showTransitionBridge(key) {
    window.clearTimeout(bridgeHideTimer);
    const label = destinations[key] ? destinations[key].label : 'ESTABLISHING SECURE ROUTE';
    if (bridgeDestination) bridgeDestination.textContent = label;
    transitionBridge.classList.add('is-visible');
    transitionBridge.setAttribute('aria-hidden', 'false');
  }
  function hideTransitionBridge(delay = 360, token = mobileSceneTransitionToken) {
    window.clearTimeout(bridgeHideTimer);
    bridgeHideTimer = window.setTimeout(() => {
      if (token !== mobileSceneTransitionToken) return;
      transitionBridge.classList.remove('is-visible');
      transitionBridge.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('mobile-scene-transition');
    }, delay);
  }
  function scrollToDestination(key) {
    const scene = document.getElementById(key);
    if (!scene || !scene.classList.contains('experience-scene')) return;

    const mobile = window.matchMedia('(max-width: 650px)').matches;
    const currentScene = document.querySelector('.experience-scene.is-active');
    const token = ++mobileSceneTransitionToken;
    showTransitionBridge(key);

    const applyDestination = () => {
      if (token !== mobileSceneTransitionToken) return;
      document.querySelectorAll('.experience-scene').forEach(item => {
        const active = item.id === key;
        item.classList.toggle('is-active', active);
        item.classList.remove('leaving', 'scene-exit');
        item.setAttribute('aria-hidden', String(!active));
      });
      selectedDestination = key;
      updateDestinationLabel(key);
      document.querySelectorAll('.scene-dots [data-scene-destination]').forEach(dot => dot.classList.toggle('is-active', dot.dataset.sceneDestination === key));
      document.querySelectorAll('.main-nav [data-scene-destination]').forEach(link => link.classList.toggle('is-active', link.dataset.sceneDestination === key));
      scene.classList.remove('scene-enter');
      void scene.offsetWidth;
      scene.classList.add('scene-enter');
      history.replaceState(null, '', '#' + key);
      window.dispatchEvent(new CustomEvent('cwo:scene-destination', {detail: {key}}));
      hideTransitionBridge(420, token);
    };

    if (mobile && currentScene && currentScene !== scene) {
      document.body.classList.add('mobile-scene-transition');
      currentScene.classList.add('scene-exit');
      window.setTimeout(applyDestination, 340);
      return;
    }
    applyDestination();
  }

  // Navigation swaps full-screen scenes; the document itself never scrolls.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const key = link.getAttribute('href').slice(1);
      if (destinations[key]) { event.preventDefault(); updateDestinationLabel(key); scrollToDestination(key); }
    });
  });
  activeDestinationButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.sceneDestination;
    updateDestinationLabel(key);
    scrollToDestination(key);
  }));
  const sceneStepButtons = document.querySelectorAll('[data-scene-step]');
  sceneStepButtons.forEach(button => button.addEventListener('click', () => {
    const current = destinationOrder.indexOf(selectedDestination);
    const delta = Number(button.dataset.sceneStep) || 0;
    const next = (current + delta + destinationOrder.length) % destinationOrder.length;
    updateDestinationLabel(destinationOrder[next]);
    scrollToDestination(destinationOrder[next]);
  }));
  const resetButton = document.getElementById('scene-reset');
  if (resetButton) resetButton.addEventListener('click', () => {
    updateDestinationLabel(selectedDestination);
    window.dispatchEvent(new CustomEvent('cwo:scene-reset'));
  });
  if (motionButton) motionButton.addEventListener('click', () => {
    const enabled = motionButton.getAttribute('aria-pressed') !== 'true';
    motionButton.setAttribute('aria-pressed', String(enabled));
    motionButton.textContent = enabled ? 'Motion on' : 'Motion off';
    window.dispatchEvent(new CustomEvent('cwo:scene-motion', {detail: {enabled}}));
  });

  document.querySelectorAll('.experience-scene').forEach((scene, index) => {
    scene.setAttribute('aria-hidden', String(!scene.classList.contains('is-active')));
    scene.style.setProperty('--scene-index', index);
  });

  // Reuse the canonical order so next/previous controls cannot drift from scene navigation.
  const sceneOrder = destinationOrder;
  function stepScene(direction) {
    const index = sceneOrder.indexOf(selectedDestination);
    scrollToDestination(sceneOrder[(index + direction + sceneOrder.length) % sceneOrder.length]);
  }
  const prevScene = document.getElementById('scene-prev');
  const nextScene = document.getElementById('scene-next');
  if (prevScene) prevScene.addEventListener('click', () => stepScene(-1));
  if (nextScene) nextScene.addEventListener('click', () => stepScene(1));
  // Keep navigation discoverable during activity, then fade it away when the viewer pauses.
  const sceneNavigation = document.querySelector('.scene-navigation');
  if (sceneNavigation) {
    let sceneNavIdleTimer;
    const scheduleSceneNavIdle = () => {
      window.clearTimeout(sceneNavIdleTimer);
      sceneNavigation.classList.remove('is-idle');
      sceneNavIdleTimer = window.setTimeout(() => {
        if (sceneNavigation.matches(':hover') || sceneNavigation.contains(document.activeElement)) {
          scheduleSceneNavIdle();
          return;
        }
        sceneNavigation.classList.add('is-idle');
      }, 3600);
    };
    ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'focusin'].forEach(type => {
      document.addEventListener(type, scheduleSceneNavIdle, {passive: type !== 'keydown'});
    });
    sceneNavigation.addEventListener('pointerenter', () => {
      window.clearTimeout(sceneNavIdleTimer);
      sceneNavigation.classList.remove('is-idle');
    });
    sceneNavigation.addEventListener('pointerleave', scheduleSceneNavIdle);
    sceneNavigation.addEventListener('focusout', scheduleSceneNavIdle);
    scheduleSceneNavIdle();
  }
  document.querySelectorAll('.orbit-card').forEach(card => card.addEventListener('click', () => {
    const status = document.getElementById('domain-status');
    if (status) status.textContent = 'SELECTED FRONTIER · ' + card.dataset.domain.toUpperCase();
    const toast = document.getElementById('scene-toast');
    if (toast) {
      toast.textContent = card.dataset.domain + ' · Explore this learning path through CWO programmes.';
      toast.classList.add('visible');
      window.clearTimeout(toast._hideTimer);
      toast._hideTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
    }
  }));
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
    if (['ArrowRight', 'PageDown'].includes(event.key)) { event.preventDefault(); stepScene(1); }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); stepScene(-1); }
    if (event.key === 'Home') { event.preventDefault(); scrollToDestination('home'); }
    if (event.key === 'End') { event.preventDefault(); scrollToDestination('threat-intelligence'); }
  });
  let touchStartX = 0, touchStartY = 0;
  document.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; touchStartY = event.changedTouches[0].clientY; }, {passive:true});
  document.addEventListener('touchend', event => {
    const target = event.target instanceof Element ? event.target : null;
    // Horizontal gestures inside the collaboration strip should never navigate away from the page.
    if (target && target.closest('.cwo-partner-strip, .cwo-partner-track, input, textarea, select, [contenteditable="true"]')) return;
    const dx = event.changedTouches[0].clientX - touchStartX, dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.2) stepScene(dx < 0 ? 1 : -1);
  }, {passive:true});

  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
    .then(THREE => initCyberverse(THREE))
    .catch(error => {
      console.warn('CWO 3D scene could not be loaded; basic site navigation remains available.', error);
      const live = document.querySelector('.scene-live');
      if (live) live.innerHTML = '<i></i> 3D MODULE OFFLINE · WEB MODE';
      if (sceneCanvas) sceneCanvas.style.display = 'none';
    });

  function initCyberverse(THREE) {
    if (!sceneCanvas || !interactionArea) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: sceneCanvas, alpha: true, antialias: true,
        powerPreference: 'high-performance', stencil: false, depth: true
      });
    } catch (error) {
      console.warn('WebGL is not available in this browser.', error);
      const live = document.querySelector('.scene-live');
      if (live) live.innerHTML = '<i></i> WEBGL UNAVAILABLE · WEB MODE';
      sceneCanvas.style.display = 'none';
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050914, .0085);
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, .1, 180);
    renderer.setClearColor(0x050914, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    // Cinematic multi-colour grading lights: ice-cyan, turquoise, blue,
    // sea-green, warm white, amber and blood-red, balanced for a dark space scene.
    scene.add(new THREE.AmbientLight(0xa5d6d7, 1.05));
    const keyLight = new THREE.PointLight(0x7fffea, 150, 58, 1.65);
    keyLight.position.set(-4, 7, 10); scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x368cff, 155, 68, 1.65);
    rimLight.position.set(8, -3, -6); scene.add(rimLight);
    const mintLight = new THREE.PointLight(0x55e7a4, 92, 52, 1.8);
    mintLight.position.set(-11, -5, 3); scene.add(mintLight);
    const roseLight = new THREE.PointLight(0xb51235, 60, 44, 2);
    roseLight.position.set(10, 7, -8); scene.add(roseLight);
    const amberLight = new THREE.PointLight(0xffa63b, 42, 38, 2);
    amberLight.position.set(-7, -2, 7); scene.add(amberLight);
    const polarLight = new THREE.PointLight(0xffffff, 24, 34, 2);
    polarLight.position.set(0, 9, -1); scene.add(polarLight);

    const world = new THREE.Group();
    scene.add(world);

    // Procedural equirectangular map: no external image assets needed.
    function createWorldTexture() {
      const mapCanvas = document.createElement('canvas');
      mapCanvas.width = 2048; mapCanvas.height = 1024;
      const ctx = mapCanvas.getContext('2d');
      ctx.scale(2, 2); // 2x texture resolution; all existing map coordinates remain unchanged.
      const ocean = ctx.createRadialGradient(420, 190, 35, 500, 255, 720);
      ocean.addColorStop(0, '#1c7291');
      ocean.addColorStop(.24, '#176e82');
      ocean.addColorStop(.48, '#124f75');
      ocean.addColorStop(.72, '#0b2b4b');
      ocean.addColorStop(1, '#02040c');
      ctx.fillStyle = ocean; ctx.fillRect(0, 0, 1024, 512);
      // Recognisable stylised Earth continents, not arbitrary circuit polygons.
      const shapes = [
        [[74,106],[102,76],[142,65],[170,83],[195,91],[213,116],[205,139],[229,151],[215,176],[187,185],[175,210],[151,218],[134,198],[117,179],[95,170],[81,145]],
        [[177,224],[203,232],[224,258],[229,292],[215,326],[202,362],[185,398],[168,377],[158,342],[151,309],[143,276],[155,246]],
        [[385,100],[409,82],[435,86],[455,103],[479,98],[497,116],[487,134],[461,141],[443,160],[419,153],[402,132]],
        [[423,164],[451,169],[470,195],[477,224],[466,258],[451,294],[433,327],[416,311],[408,278],[399,248],[404,218],[395,190]],
        [[514,111],[544,88],[577,78],[610,89],[637,83],[666,96],[691,108],[720,104],[750,118],[778,131],[805,151],[791,171],[765,176],[742,165],[718,186],[694,201],[670,194],[651,214],[628,203],[609,183],[587,179],[572,157],[547,149],[529,134]],
        [[648,211],[674,219],[695,240],[700,266],[684,287],[670,313],[649,324],[631,303],[626,275],[633,246]],
        [[760,263],[789,244],[820,248],[849,265],[865,293],[850,318],[825,336],[796,326],[778,302]],
        [[910,142],[936,124],[961,131],[977,150],[968,174],[946,185],[925,168]],
        [[311,338],[329,329],[341,340],[337,354],[322,360]]
      ];
      // Multispectral terrain grade: cyan coastlines, sea-green lowlands, green
      // forests, yellow highlands, orange ridges and restrained blood-red hotspots.
      const landGradient = ctx.createLinearGradient(0, 30, 0, 485);
      landGradient.addColorStop(0, '#e7f3ed');
      landGradient.addColorStop(.10, '#c6d9b0');
      landGradient.addColorStop(.24, '#5f9d68');
      landGradient.addColorStop(.40, '#39794b');
      landGradient.addColorStop(.53, '#8eaa65');
      landGradient.addColorStop(.66, '#c5b17b');
      landGradient.addColorStop(.78, '#b48a60');
      landGradient.addColorStop(.90, '#e1d5b4');
      landGradient.addColorStop(1, '#f1f5f4');
      ctx.fillStyle = landGradient;
      ctx.strokeStyle = 'rgba(170,232,235,.22)'; ctx.lineWidth = .65;
      ctx.shadowColor = 'rgba(64,224,255,.20)'; ctx.shadowBlur = 4;
      shapes.forEach((points, shapeIndex) => {
        ctx.beginPath(); points.forEach((point, index) => index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1]));
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Clip each continent so elevation bands stay on land, like a topographic map.
        ctx.save();
        ctx.clip();
        const bounds = points.reduce((b, point) => ({
          minX: Math.min(b.minX, point[0]), maxX: Math.max(b.maxX, point[0]),
          minY: Math.min(b.minY, point[1]), maxY: Math.max(b.maxY, point[1])
        }), {minX:1024,maxX:0,minY:512,maxY:0});
        for (let ridge = 0; ridge < 18; ridge++) {
          const y = bounds.minY + (bounds.maxY - bounds.minY) * ridge / 18;
          ctx.beginPath();
          ctx.moveTo(bounds.minX - 12, y);
          ctx.bezierCurveTo(bounds.minX + (bounds.maxX-bounds.minX)*.28, y - 15 - shapeIndex,
            bounds.minX + (bounds.maxX-bounds.minX)*.68, y + 17 + shapeIndex,
            bounds.maxX + 12, y - 2);
          ctx.strokeStyle = ridge % 6 === 0 ? 'rgba(255,246,187,.48)' :
            ridge % 3 === 0 ? 'rgba(255,172,89,.25)' : 'rgba(3,27,40,.22)';
          ctx.lineWidth = ridge % 6 === 0 ? 1.35 : .7;
          ctx.stroke();
        }
        // Sparse highlight peaks and darker valleys add visual elevation cues.
        for (let peak = 0; peak < 22; peak++) {
          const px = bounds.minX + ((peak * 37 + shapeIndex * 19) % 101) / 101 * (bounds.maxX - bounds.minX);
          const py = bounds.minY + ((peak * 53 + shapeIndex * 11) % 97) / 97 * (bounds.maxY - bounds.minY);
          const glow = ctx.createRadialGradient(px, py, 0, px, py, 5 + peak % 7);
          glow.addColorStop(0, peak % 4 === 0 ? 'rgba(255,247,208,.72)' : 'rgba(6,35,42,.34)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(px - 12, py - 12, 24, 24);
        }
        ctx.restore();
      });
      ctx.shadowBlur = 0;

      // HD surface pass: deterministic fine-grain ocean relief and terrain shading.
      // Kept procedural so the planet has no fragile third-party image dependency.
      let terrainSeed = 41723;
      const terrainRandom = () => {
        terrainSeed = (terrainSeed * 16807) % 2147483647;
        return (terrainSeed - 1) / 2147483646;
      };
      for (let i = 0; i < 1900; i++) {
        const x = terrainRandom() * 1024;
        const y = 30 + terrainRandom() * 452;
        const radius = 1.2 + terrainRandom() * 8.5;
        const oceanMark = terrainRandom() > .36;
        ctx.beginPath();
        ctx.ellipse(x, y, radius * (1.2 + terrainRandom()), radius * .28, terrainRandom() * Math.PI, 0, Math.PI * 2);
        ctx.fillStyle = oceanMark
          ? (terrainRandom() > .5 ? 'rgba(83,164,226,.055)' : 'rgba(0,5,20,.09)')
          : (terrainRandom() > .5 ? 'rgba(184,218,255,.12)' : 'rgba(3,20,42,.16)');
        ctx.fill();
      }
      // Fine coast-following striations suggest elevation instead of flat vector land.
      ctx.save();
      ctx.globalAlpha = .2;
      ctx.lineWidth = .65;
      for (let i = 0; i < 420; i++) {
        const x = terrainRandom() * 1024;
        const y = 65 + terrainRandom() * 385;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 4, y - 3, x + 7, y + 5, x + 12, y + 1);
        ctx.strokeStyle = i % 3 === 0 ? '#c7e2ff' : '#102f54';
        ctx.stroke();
      }
      ctx.restore();

      // Polar ice and blue ocean relief add depth while keeping the map readable.
      ctx.fillStyle = 'rgba(220,239,255,.68)';
      ctx.beginPath(); ctx.ellipse(512, 22, 160, 17, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(512, 489, 190, 13, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(117,217,255,.18)'; ctx.lineWidth = 1;
      for (let y = 32; y < 512; y += 32) {
        ctx.beginPath(); ctx.ellipse(512, y, 510, 23, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let x = 0; x < 1024; x += 64) {
        ctx.beginPath(); ctx.ellipse(x, 256, 20, 256, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#75d9ff';
      for (let i = 0; i < 90; i++) {
        const x = (i * 137) % 1024, y = (i * 73) % 512;
        ctx.globalAlpha = .2 + (i % 5) * .1;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
      // Preserve the Earth-like map and restore a restrained CWO identity plaque on the central world.
      // Global colour grade blends turquoise, blue, sea-green, amber and blood-red
      // highlights over the dark oceans without flattening the terrain relief.
      const aurora = ctx.createLinearGradient(0, 40, 1024, 470);
      aurora.addColorStop(0, 'rgba(87,246,222,.10)');
      aurora.addColorStop(.18, 'rgba(0,190,170,.07)');
      aurora.addColorStop(.34, 'rgba(55,155,255,.09)');
      aurora.addColorStop(.50, 'rgba(255,255,255,.035)');
      aurora.addColorStop(.64, 'rgba(177,220,62,.045)');
      aurora.addColorStop(.77, 'rgba(255,155,52,.065)');
      aurora.addColorStop(.90, 'rgba(183,27,48,.075)');
      aurora.addColorStop(1, 'rgba(5,6,12,.12)');
      ctx.fillStyle = aurora; ctx.fillRect(0, 0, 1024, 512);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(2,10,20,.68)';
      ctx.beginPath(); ctx.ellipse(512, 268, 190, 35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'rgba(82,165,255,.92)'; ctx.shadowBlur = 28;
      ctx.strokeStyle = 'rgba(117,217,255,.98)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(512, 268, 190, 35, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '700 27px "Space Grotesk", Arial, sans-serif';
      ctx.fillStyle = '#f5fbff'; ctx.shadowColor = 'rgba(92,174,255,.98)'; ctx.shadowBlur = 24;
      ctx.font = '800 23px "Space Grotesk", Arial, sans-serif';
      ctx.letterSpacing = '1.1px';
      ctx.fillText('CYBER WORLD ORGANIZATION', 512, 263, 348);
      ctx.font = 'bold 12px monospace'; ctx.fillStyle = '#ff7580';
      ctx.shadowColor = 'rgba(255,75,95,.95)'; ctx.shadowBlur = 15;
      // Removed globe-wrap lettering to keep the sphere clean and prevent text crossing its edge.
      ctx.shadowBlur = 0;
      ctx.restore();
      const texture = new THREE.CanvasTexture(mapCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);

      // Replace the illustrative continent silhouettes with real Natural Earth
      // country geometry. The 1:110m dataset is appropriate for a full-globe view.
      // If the network is unavailable, the original procedural map remains as fallback.
      (async () => {
        try {
          const [topojson, response] = await Promise.all([
            import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm'),
            fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json', {cache: 'force-cache'})
          ]);
          if (!response.ok) throw new Error('World boundary dataset unavailable');
          const topology = await response.json();
          const countries = topojson.feature(topology, topology.objects.countries);
          const project = ([longitude, latitude]) => [
            (longitude + 180) / 360 * 1024,
            (90 - Math.max(-90, Math.min(90, latitude))) / 180 * 512
          ];
          const traceRing = ring => {
            ring.forEach((coordinate, index) => {
              const [x, y] = project(coordinate);
              if (index === 0) ctx.moveTo(x, y);
              else {
                const [prevX] = project(ring[index - 1]);
                // Avoid drawing a long false segment across the map seam.
                if (Math.abs(x - prevX) > 512) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); }
                else ctx.lineTo(x, y);
              }
            });
          };

          // Redraw the texture cleanly so no hand-drawn coastlines show beneath
          // the real geographic data.
          ctx.save();
          ctx.setTransform(2, 0, 0, 2, 0, 0);
          ctx.clearRect(0, 0, 1024, 512);
          const accurateOcean = ctx.createLinearGradient(0, 0, 1024, 512);
          accurateOcean.addColorStop(0, '#173b66');
          accurateOcean.addColorStop(.22, '#087f91');
          accurateOcean.addColorStop(.38, '#42d9c0');
          accurateOcean.addColorStop(.50, '#1261a4');
          accurateOcean.addColorStop(.68, '#12345b');
          accurateOcean.addColorStop(.84, '#071827');
          accurateOcean.addColorStop(1, '#02040c');
          ctx.fillStyle = accurateOcean;
          ctx.fillRect(0, 0, 1024, 512);

          const accurateLand = ctx.createLinearGradient(0, 25, 0, 485);
          accurateLand.addColorStop(0, '#e7f3ed');
          accurateLand.addColorStop(.10, '#c6d9b0');
          accurateLand.addColorStop(.24, '#5f9d68');
          accurateLand.addColorStop(.40, '#39794b');
          accurateLand.addColorStop(.53, '#8eaa65');
          accurateLand.addColorStop(.66, '#c5b17b');
          accurateLand.addColorStop(.78, '#b48a60');
          accurateLand.addColorStop(.90, '#e1d5b4');
          accurateLand.addColorStop(1, '#f1f5f4');

          // Draw all country polygons from the same global dataset; outlines
          // follow actual coastlines and international boundaries, not sketches.
          countries.features.forEach(feature => {
            const geometry = feature.geometry;
            if (!geometry) return;
            const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] :
              geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
            polygons.forEach(polygon => {
              const outer = polygon[0];
              if (!outer || outer.length < 3) return;
              ctx.beginPath();
              traceRing(outer);
              ctx.closePath();
              ctx.fillStyle = accurateLand;
              ctx.fill();
              ctx.strokeStyle = 'rgba(226,250,255,.82)';
              ctx.lineWidth = .72;
              ctx.shadowColor = 'rgba(64,224,255,.42)';
              ctx.shadowBlur = 4;
              ctx.stroke();
            });
          });
          ctx.shadowBlur = 0;

          // Fine, subtle topographic-style lines add terrain texture without
          // changing the underlying geographic borders.
          ctx.save();
          ctx.globalAlpha = .16;
          ctx.strokeStyle = '#fff1a8';
          ctx.lineWidth = .7;
          for (let y = 55; y < 470; y += 9) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(260, y - 18, 620, y + 21, 1024, y - 5);
            ctx.stroke();
          }
          ctx.restore();

          const auroraGrade = ctx.createLinearGradient(0, 40, 1024, 470);
          auroraGrade.addColorStop(0, 'rgba(87,246,222,.09)');
          auroraGrade.addColorStop(.22, 'rgba(0,190,170,.06)');
          auroraGrade.addColorStop(.40, 'rgba(55,155,255,.08)');
          auroraGrade.addColorStop(.62, 'rgba(177,220,62,.045)');
          auroraGrade.addColorStop(.78, 'rgba(255,155,52,.06)');
          auroraGrade.addColorStop(.92, 'rgba(183,27,48,.07)');
          auroraGrade.addColorStop(1, 'rgba(5,6,12,.12)');
          ctx.fillStyle = auroraGrade;
          ctx.fillRect(0, 0, 1024, 512);

          // Keep the original CWO identity plaque over the accurate map.
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(2,10,20,.68)';
          ctx.beginPath();
          ctx.ellipse(512, 268, 190, 35, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowColor = 'rgba(82,165,255,.92)';
          ctx.shadowBlur = 24;
          ctx.strokeStyle = 'rgba(117,217,255,.98)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(512, 268, 190, 35, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.font = '700 27px "Space Grotesk", Arial, sans-serif';
          ctx.fillStyle = '#f5fbff';
          ctx.shadowColor = 'rgba(92,174,255,.98)';
          ctx.shadowBlur = 22;
          ctx.font = '800 23px "Space Grotesk", Arial, sans-serif';
      ctx.letterSpacing = '1.1px';
      ctx.fillText('CYBER WORLD ORGANIZATION', 512, 263, 348);
          ctx.font = 'bold 12px monospace';
          ctx.fillStyle = '#ff7580';
          ctx.shadowColor = 'rgba(255,75,95,.95)';
          ctx.shadowBlur = 12;
          // Intentionally no lettering on the Earth texture.
          ctx.restore();
          texture.needsUpdate = true;
        } catch (error) {
          console.warn('Accurate country outlines could not load; keeping the fallback globe texture.', error);
        }
      })();

      return texture;
    }

    const core = new THREE.Group();
    core.position.set(1.4, 0, 0);
    world.add(core);
    // A much larger, physically shaded Earth sphere; no text or graphic overlays on its surface.
    const globeGeometry = new THREE.SphereGeometry(6.1, 192, 160);
    const globeMaterial = new THREE.MeshStandardMaterial({
      map: createWorldTexture(), color: 0xb4e8ff,
      roughness: .78, metalness: .04, emissive: 0x06101c, emissiveIntensity: .12
    });
    // Real surface-normal data adds subtle mountain and ocean relief under the key light.
    // The generated map remains the fallback if the texture host is unavailable.
    try {
      const surfaceLoader = new THREE.TextureLoader();
      surfaceLoader.load(
        'https://threejs.org/examples/textures/planets/earth_normal_2048.jpg',
        normalTexture => {
          normalTexture.colorSpace = THREE.NoColorSpace;
          normalTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
          globeMaterial.normalMap = normalTexture;
          globeMaterial.normalScale.set(.34, .34);
          globeMaterial.needsUpdate = true;
        },
        undefined,
        error => console.warn('Earth relief texture unavailable; using procedural surface shading.', error)
      );
    } catch (error) {
      console.warn('Earth relief texture could not be initialized.', error);
    }
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    core.add(globe);
    // Removed the decorative wireframe: it created the unwanted hard colour-separation lines.
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(6.42, 128, 96),
      new THREE.MeshBasicMaterial({color: 0x8ddfff, side: THREE.BackSide, transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false})
    );
    core.add(atmosphere);
    // Separate translucent cloud layer gives the Earth depth and gentle atmospheric motion.
    function createCloudTexture() {
      const cloudCanvas = document.createElement('canvas');
      cloudCanvas.width = 2048; cloudCanvas.height = 1024;
      const cloudCtx = cloudCanvas.getContext('2d');
      cloudCtx.scale(2, 2);
      cloudCtx.clearRect(0, 0, 1024, 512);
      let cloudSeed = 91271;
      const cloudRandom = () => {
        cloudSeed = (cloudSeed * 48271) % 2147483647;
        return (cloudSeed - 1) / 2147483646;
      };
      for (let i = 0; i < 260; i++) {
        const x = cloudRandom() * 1024;
        const y = 35 + cloudRandom() * 442;
        const w = 12 + cloudRandom() * 72;
        const h = 1.5 + cloudRandom() * 8;
        const cloud = cloudCtx.createLinearGradient(x - w / 2, y, x + w / 2, y);
        cloud.addColorStop(0, 'rgba(215,239,255,0)');
        cloud.addColorStop(.5, 'rgba(215,239,255,' + (0.025 + cloudRandom() * .11).toFixed(3) + ')');
        cloud.addColorStop(1, 'rgba(215,239,255,0)');
        cloudCtx.fillStyle = cloud;
        cloudCtx.beginPath();
        cloudCtx.ellipse(x, y, w / 2, h, (cloudRandom() - .5) * .28, 0, Math.PI * 2);
        cloudCtx.fill();
      }
      const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
      cloudTexture.colorSpace = THREE.SRGBColorSpace;
      cloudTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      return cloudTexture;
    }
    const cloudShell = new THREE.Mesh(
      new THREE.SphereGeometry(6.25, 160, 112),
      new THREE.MeshBasicMaterial({map: createCloudTexture(), color: 0xb8dcff, transparent: true, opacity: .72, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide})
    );
    core.add(cloudShell);

    // One quiet lunar companion: a small cratered moon orbiting the Earth.
    function createMoonTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const base = ctx.createLinearGradient(0, 0, 512, 256);
      base.addColorStop(0, '#9ca8b7'); base.addColorStop(.48, '#697687'); base.addColorStop(1, '#343e50');
      ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 256);
      let seed = 87321;
      const rand = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
      for (let i = 0; i < 180; i++) {
        const x = rand() * 512, y = rand() * 256, r = 1.5 + rand() * 10;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + (rand() > .5 ? '225,232,240,' : '18,28,42,') + (.035 + rand() * .13).toFixed(3) + ')'; ctx.fill();
        ctx.beginPath(); ctx.arc(x - r * .16, y - r * .18, r * .68, Math.PI, Math.PI * 1.9);
        ctx.strokeStyle = 'rgba(240,245,250,.12)'; ctx.lineWidth = .8; ctx.stroke();
      }
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
    }
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(.72, 64, 48),
      new THREE.MeshStandardMaterial({map:createMoonTexture(), color:0xe7edf5, roughness:.92, metalness:.06, emissive:0x252b36, emissiveIntensity:.10})
    );
    moon.position.set(7.55, 1.05, .5);
    core.add(moon);

    const orbitA = new THREE.Mesh(
      new THREE.TorusGeometry(4.05, .018, 8, 180),
      new THREE.MeshBasicMaterial({color: 0xa9e7ff, transparent: true, opacity: .36})
    );
    orbitA.rotation.set(.95, .15, -.35); core.add(orbitA);
    const orbitB = new THREE.Mesh(
      new THREE.TorusGeometry(4.55, .009, 6, 180),
      new THREE.MeshBasicMaterial({color: 0xff8b91, transparent: true, opacity: .24})
    );
    orbitB.rotation.set(1.28, -.3, .2); core.add(orbitB);

    const orbitC = new THREE.Mesh(
      new THREE.TorusGeometry(5.05, .012, 6, 220),
      new THREE.MeshBasicMaterial({color: 0x75d9ff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending})
    );
    orbitC.rotation.set(.72, .6, .65); core.add(orbitC);
    const orbitD = new THREE.Mesh(
      new THREE.TorusGeometry(3.72, .007, 6, 220),
      new THREE.MeshBasicMaterial({color: 0xffa36c, transparent: true, opacity: .09, blending: THREE.AdditiveBlending})
    );
    orbitD.rotation.set(1.42, .1, -.52); core.add(orbitD);

    // Six named division worlds orbit the central CWO world; each is a real 3D planet, not a flat decoration.
    const divisionWorlds = [];
    const divisionSpecs = [
      {name:'CCA', sub:'CYBER CRIME AGENCY', color:0xff5964, land:'#4e1029', radius:6.05, angle:-.15, y:1.35, size:.48},
      {name:'DFOT LAB', sub:'DIGITAL FORENSICS', color:0x65e7ff, land:'#075b76', radius:6.55, angle:1.0, y:-1.45, size:.43},
      {name:'N00B HACK3R', sub:'COMMUNITY', color:0x9a8bff, land:'#28205f', radius:6.35, angle:2.15, y:1.05, size:.46},
      {name:'CODERS FLOW AI', sub:'AI / ENGINEERING', color:0xffc15e, land:'#70411a', radius:6.85, angle:3.2, y:-1.2, size:.47},
      {name:'CYBER SURAKSHA', sub:'SAFETY / AWARENESS', color:0x67f0a0, land:'#14543d', radius:6.2, angle:4.25, y:1.4, size:.45},
      {name:'CSCI', sub:'SECURITY COUNCIL', color:0xff9c6e, land:'#663020', radius:6.7, angle:5.25, y:-1.0, size:.4}
    ];
    divisionSpecs.forEach((spec, i) => {
      const group = new THREE.Group();
      group.position.set(1.4 + Math.cos(spec.angle) * spec.radius, spec.y, Math.sin(spec.angle) * spec.radius - 1.1);
      core.add(group);
      const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
      const c = canvas.getContext('2d');
      c.scale(2, 2); // Render division labels at 2x without changing their layout.
      const g = c.createLinearGradient(0, 0, 512, 256);
      g.addColorStop(0, spec.land);
      g.addColorStop(.18, spec.color === 0xff5964 ? '#9d315b' : '#287b99');
      g.addColorStop(.31, spec.land);
      g.addColorStop(.43, '#a7eaff');
      g.addColorStop(.55, spec.color === 0xff5964 ? '#ff9cba' : '#a7b8ff');
      g.addColorStop(.68, spec.land);
      g.addColorStop(.81, '#121a35');
      g.addColorStop(1, '#080d22');
      c.fillStyle = g; c.fillRect(0, 0, 512, 256);
      c.globalCompositeOperation = 'screen';
      const sheen = c.createLinearGradient(0, 0, 512, 256);
      sheen.addColorStop(0, 'rgba(255,255,255,.28)');
      sheen.addColorStop(.28, 'rgba(75,145,255,.18)');
      sheen.addColorStop(.52, 'rgba(75,155,255,.16)');
      sheen.addColorStop(.78, 'rgba(170,25,50,.16)');
      sheen.addColorStop(1, 'rgba(255,255,255,.05)');
      c.fillStyle = sheen; c.fillRect(0,0,512,256);
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = spec.color === 0xff5964 ? 'rgba(255,89,100,.82)' : 'rgba(105,190,255,.82)';
      c.lineWidth = 2;
      for (let x=0; x<512; x+=28) { c.beginPath(); c.moveTo(x,0); c.lineTo(x,256); c.stroke(); }
      for (let y=0; y<256; y+=24) { c.beginPath(); c.moveTo(0,y); c.lineTo(512,y); c.stroke(); }
      c.fillStyle = '#ffffff'; c.shadowColor = spec.color === 0xff405f || spec.color === 0xff8a9a || spec.color === 0xff5964 ? 'rgba(255,89,100,.75)' : 'rgba(90,165,255,.8)'; c.shadowBlur = 14; c.textAlign = 'center'; c.font = 'bold 35px monospace'; c.fillText(spec.name,256,122); c.shadowBlur = 0;
      c.fillStyle = spec.color === 0xff5964 ? '#ff5964' : '#5a9bff'; c.font = 'bold 15px monospace'; c.fillText(spec.sub,256,157);
      c.fillStyle = 'rgba(240,247,255,.7)'; c.font = '12px monospace'; c.fillText('CWO DIVISION WORLD / 0'+(i+1),256,207);
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
      const planetMaterial = new THREE.MeshStandardMaterial({map:texture, color:0xffffff, emissive:spec.color, emissiveIntensity:.5, roughness:.13, metalness:.88});
      const planet = new THREE.Mesh(new THREE.SphereGeometry(spec.size, 56, 40), planetMaterial);
      group.add(planet);
      const shellMaterial = new THREE.MeshBasicMaterial({color:spec.color,wireframe:true,transparent:true,opacity:.28,depthWrite:false});
      const shell = new THREE.Mesh(new THREE.SphereGeometry(spec.size*1.1,32,24),shellMaterial);
      group.add(shell);
      const ringMaterial = new THREE.MeshBasicMaterial({color:spec.color,transparent:true,opacity:.88,blending:THREE.AdditiveBlending});
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.size*1.52,.012,8,100),ringMaterial);
      ring.rotation.set(.8, .25, -.3); group.add(ring);
      group.userData = {speed:.12 + i*.012, shell, ring, planet, planetMaterial, shellMaterial, ringMaterial, color:spec.color, angle:spec.angle, radius:spec.radius, baseY:spec.y};
      divisionWorlds.push(group);
    });
    const divisionOrbit = new THREE.Mesh(new THREE.TorusGeometry(6.55,.012,6,180),new THREE.MeshBasicMaterial({color:0x8bcfff,transparent:true,opacity:.07}));
    divisionOrbit.rotation.set(1.15,.1,.2); core.add(divisionOrbit);

    // Living cyber systems: rotating shield field, scan sweep, and a perimeter of moving satellites.
    const shieldField = new THREE.Mesh(
      new THREE.SphereGeometry(3.48, 64, 48),
      new THREE.MeshBasicMaterial({color: 0x75d9ff, wireframe: true, transparent: true, opacity: .035, blending: THREE.AdditiveBlending, depthWrite: false})
    );
    core.add(shieldField);
    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.32, .025, 8, 220),
      new THREE.MeshBasicMaterial({color: 0x9edfff, transparent: true, opacity: .42, blending: THREE.AdditiveBlending})
    );
    scanRing.rotation.set(.7, .15, .2);
    core.add(scanRing);
    const perimeter = new THREE.Group();
    core.add(perimeter);
    const satelliteMeshes = [];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const radius = 4.25 + (i % 3) * .24;
      const satellite = new THREE.Mesh(
        new THREE.IcosahedronGeometry(i % 5 === 0 ? .105 : .055, 1),
        new THREE.MeshBasicMaterial({color: i % 7 === 0 ? 0xff5964 : 0x75d9ff})
      );
      satellite.userData = {angle, radius, speed: .12 + (i % 4) * .025, lift: (i % 3 - 1) * .38};
      perimeter.add(satellite);
      satelliteMeshes.push(satellite);
    }
    const breachPulse = new THREE.Mesh(
      new THREE.SphereGeometry(3.25, 32, 24),
      new THREE.MeshBasicMaterial({color: 0xff5964, side: THREE.BackSide, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})
    );
    core.add(breachPulse);

    const stationDefinitions = [
      {key: 'domains', position: [-7, 1.4, -2], color: 0xff5964, size: .68},
      {key: 'programs', position: [1.4, -6.5, -2], color: 0x75d9ff, size: .74},
      {key: 'divisions', position: [-7, -6.5, -2], color: 0x75d9ff, size: .66},
      {key: 'network', position: [9, -6.5, -2], color: 0xff5964, size: .64},
      {key: 'about', position: [9, 1.6, -2], color: 0xff5964, size: .62}
    ];
    const stationObjects = [];
    const stationGroups = [];
    const travelCurves = [];
    stationDefinitions.forEach((definition, index) => {
      const position = new THREE.Vector3(...definition.position);
      const station = new THREE.Group();
      station.position.copy(position);
      world.add(station);
      stationGroups.push(station);
      station.userData.basePosition = position.clone();
      const orbitDx = position.x - 1.4, orbitDz = position.z + 1.1;
      station.userData.orbitRadius = Math.sqrt(orbitDx * orbitDx + orbitDz * orbitDz);
      station.userData.orbitPhase = Math.atan2(orbitDz, orbitDx);
      // Cyber planets: layered procedural surface, luminous network traces,
      // a rotating scan shell, orbital rings, and tiny data satellites.
      const textureCanvas = document.createElement('canvas');
      textureCanvas.width = 1024; textureCanvas.height = 512;
      const tx = textureCanvas.getContext('2d');
      const base = definition.color === 0xff5964 ? '#240d1c' : '#071b3b';
      const glow = definition.color === 0xff5964 ? '#ff5964' : '#3e9bff';
      const gradient = tx.createLinearGradient(0, 0, 1024, 512);
      gradient.addColorStop(0, base); gradient.addColorStop(.5, '#08152c'); gradient.addColorStop(1, '#020713');
      tx.fillStyle = gradient; tx.fillRect(0, 0, 1024, 512);
      tx.strokeStyle = glow; tx.lineWidth = 2; tx.globalAlpha = .55;
      for (let y = 24; y < 512; y += 32) {
        tx.beginPath(); tx.moveTo(0, y); tx.lineTo(1024, y); tx.stroke();
      }
      for (let x = 24; x < 1024; x += 40) {
        tx.beginPath(); tx.moveTo(x, 0); tx.lineTo(x, 512); tx.stroke();
      }
      tx.globalAlpha = .9; tx.lineWidth = 5;
      for (let n = 0; n < 17; n++) {
        const x = (n * 137 + index * 71) % 950 + 35;
        const y = (n * 83 + index * 43) % 440 + 36;
        tx.beginPath(); tx.moveTo(x, y); tx.lineTo(x + 24, y);
        tx.lineTo(x + 24, y + 18); tx.lineTo(x + 70, y + 18); tx.stroke();
        tx.beginPath(); tx.arc(x + 70, y + 18, 5, 0, Math.PI * 2); tx.fillStyle = glow; tx.fill();
      }
      tx.globalAlpha = 1; tx.fillStyle = '#f2f7ff';
      tx.font = 'bold 82px system-ui, sans-serif'; tx.textAlign = 'center';
      const emblems = ['SHIELD', 'CODE', 'FORENSICS', 'THREAT', 'NETWORK'];
      tx.fillText(emblems[index % emblems.length], 512, 270);
      tx.font = 'bold 25px system-ui, sans-serif'; tx.fillStyle = glow;
      tx.fillText('CWO // CYBER DEFENCE NODE ' + String(index + 1).padStart(2, '0'), 512, 320);
      // Visualise real cybersecurity concepts on the planet itself: incident
      // alerts, hostile traffic vectors, exposed nodes and defensive telemetry.
      const threatLabels = ['PHISHING', 'MALWARE', 'DDoS', 'BREACH', 'RANSOMWARE'];
      tx.globalAlpha = .95; tx.font = 'bold 20px monospace'; tx.textAlign = 'left';
      tx.fillStyle = '#ff5964'; tx.fillText('! ' + threatLabels[index % threatLabels.length] + ' SIGNAL', 74, 82);
      tx.strokeStyle = '#ff5964'; tx.lineWidth = 4;
      for (let n = 0; n < 5; n++) {
        const y = 118 + n * 67;
        const startX = 90 + ((n * 113 + index * 47) % 280);
        tx.beginPath(); tx.moveTo(startX, y); tx.lineTo(startX + 85, y);
        tx.lineTo(startX + 110, y + 18); tx.lineTo(startX + 230, y + 18); tx.stroke();
        tx.beginPath(); tx.arc(startX + 230, y + 18, 7, 0, Math.PI * 2); tx.fillStyle = n % 2 ? '#ff5964' : glow; tx.fill();
      }
      tx.fillStyle = '#ff5964'; tx.font = 'bold 17px monospace';
      tx.fillText('THREAT VECTOR // TRACE ACTIVE', 74, 450);
      tx.strokeStyle = glow; tx.lineWidth = 4; tx.globalAlpha = .8;
      tx.beginPath(); tx.ellipse(512, 256, 260, 160, 0, 0, Math.PI * 2); tx.stroke();
      tx.globalAlpha = 1; tx.textAlign = 'center';
      const planetTexture = new THREE.CanvasTexture(textureCanvas);
      planetTexture.colorSpace = THREE.SRGBColorSpace;
      planetTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(definition.size, 64, 48),
        new THREE.MeshStandardMaterial({
          map: planetTexture, color: 0xffffff, emissive: definition.color,
          emissiveIntensity: .22, roughness: .27, metalness: .62
        })
      );
      sphere.userData.destination = definition.key;
      station.add(sphere);
      stationObjects.push(sphere);
      const scanShell = new THREE.Mesh(
        new THREE.SphereGeometry(definition.size * 1.045, 28, 20),
        new THREE.MeshBasicMaterial({color: definition.color, wireframe: true, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false})
      );
      station.add(scanShell);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(definition.size * 1.55, definition.size * .035, 10, 120),
        new THREE.MeshBasicMaterial({color: definition.color, transparent: true, opacity: .82, blending: THREE.AdditiveBlending})
      );
      halo.rotation.set(.8 + index * .18, .35, -.3);
      station.add(halo);
      const outerHalo = new THREE.Mesh(
        new THREE.TorusGeometry(definition.size * 1.95, definition.size * .018, 8, 120),
        new THREE.MeshBasicMaterial({color: index % 2 ? 0x3e9bff : 0xff5964, transparent: true, opacity: .48, blending: THREE.AdditiveBlending})
      );
      outerHalo.rotation.set(1.25, -.4 + index * .2, .25);
      station.add(outerHalo);
      const dataOrbit = new THREE.Group();
      dataOrbit.rotation.set(.65 + index * .23, .3, .85 - index * .12);
      station.add(dataOrbit);
      for (let nodeIndex = 0; nodeIndex < 3; nodeIndex++) {
        const node = new THREE.Mesh(
          new THREE.OctahedronGeometry(definition.size * (nodeIndex === 0 ? .12 : .075), 1),
          new THREE.MeshBasicMaterial({color: nodeIndex === 1 ? 0xff5964 : 0x3e9bff})
        );
        const nodeAngle = nodeIndex * Math.PI * 2 / 3;
        const nodeRadius = definition.size * 1.72;
        node.position.set(Math.cos(nodeAngle) * nodeRadius, Math.sin(nodeAngle) * nodeRadius * .42, Math.sin(nodeAngle) * nodeRadius);
        dataOrbit.add(node);
      }
      station.userData.rotationSpeed = .12 + index * .035;
      station.userData.scanShell = scanShell;
      station.userData.dataOrbit = dataOrbit;
      station.userData.sphere = sphere;
      station.userData.halos = [halo, outerHalo];
      const light = new THREE.PointLight(definition.color, 20, 7, 2);
      light.position.set(0, 0, 1); station.add(light);
      station.userData.rotationSpeed = .12 + index * .035;

      const start = new THREE.Vector3(1.4, 0, 0);
      const curve = new THREE.CatmullRomCurve3([
        start,
        new THREE.Vector3((start.x + position.x) / 2, Math.max(start.y, position.y) + 2.1, (start.z + position.z) / 2 - 1.4),
        position
      ]);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(90)),
        new THREE.LineDashedMaterial({color: definition.color, dashSize: .12, gapSize: .11, transparent: true, opacity: .34})
      );
      line.computeLineDistances(); world.add(line);
      travelCurves.push({curve, color: definition.color, phase: index * .36});
    });

    // Small red alert beacons and thin attack vectors add a readable threat-intelligence layer.
    const alertBeacons = [];
    for (let i=0;i<9;i++) {
      const angle = i * Math.PI * 2 / 9;
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(.095,1),new THREE.MeshBasicMaterial({color:0xff5964,transparent:true,opacity:.75}));
      beacon.position.set(Math.cos(angle)*(12.5+(i%3)), Math.sin(angle*1.7)*5.4, -4-Math.sin(angle)*3);
      beacon.userData.phase = i*.7; scene.add(beacon); alertBeacons.push(beacon);
      const trace = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(beacon.position.x*.7,beacon.position.y*.65,beacon.position.z),beacon.position.clone()]),new THREE.LineBasicMaterial({color:0xff5964,transparent:true,opacity:.13}));
      scene.add(trace);
    }
    // Floating particles are arranged in a spherical shell around the system.
    const particleCount = 1350;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 13 + Math.random() * 35;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = 1.4 + radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.cos(phi);
      particlePositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleField = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({color: 0x9bdcff, size: .06, transparent: true, opacity: .78, sizeAttenuation: true})
    );
    scene.add(particleField);

    // GOD-PARTICLE UPGRADE: layered volumetric star dust and spectral energy motes.
    // A small custom shader gives every particle a soft luminous core and feathered halo
    // without loading textures or creating thousands of individual mesh objects.
    function createSpectralField(count, innerRadius, outerRadius, sizeMin, sizeMax, seed) {
      let state = seed >>> 0;
      const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const phases = new Float32Array(count);
      const palette = [
        [0.34, 0.93, 1.00], // ice cyan
        [0.18, 0.56, 1.00], // electric blue
        [0.28, 1.00, 0.72], // sea green
        [0.76, 1.00, 0.35], // aurora lime
        [1.00, 0.61, 0.24], // amber
        [1.00, 0.20, 0.32], // blood red
        [0.88, 0.96, 1.00]  // starlight
      ];
      for (let i = 0; i < count; i++) {
        const radius = innerRadius + Math.pow(random(), .72) * (outerRadius - innerRadius);
        const theta = random() * Math.PI * 2;
        const z = random() * 2 - 1;
        const planar = Math.sqrt(Math.max(0, 1 - z * z));
        positions[i * 3] = 1.4 + radius * planar * Math.cos(theta);
        positions[i * 3 + 1] = radius * z;
        positions[i * 3 + 2] = radius * planar * Math.sin(theta);
        const color = palette[Math.floor(random() * palette.length)];
        const intensity = .55 + random() * .65;
        colors[i * 3] = color[0] * intensity;
        colors[i * 3 + 1] = color[1] * intensity;
        colors[i * 3 + 2] = color[2] * intensity;
        sizes[i] = sizeMin + random() * (sizeMax - sizeMin);
        phases[i] = random() * Math.PI * 2;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) } },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aPhase;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vColor = aColor;
            vTwinkle = 0.62 + 0.38 * sin(uTime * (0.65 + aPhase * 0.16) + aPhase);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            gl_PointSize = clamp(aSize * uPixelRatio * (34.0 / max(1.0, -mvPosition.z)), 1.0, 8.0);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vec2 p = gl_PointCoord - vec2(0.5);
            float d = length(p);
            if (d > 0.5) discard;
            float core = exp(-d * 24.0);
            float halo = exp(-d * 8.0) * 0.42;
            float alpha = (core + halo) * vTwinkle;
            gl_FragColor = vec4(vColor * (1.0 + core * 1.7), alpha);
          }
        `
      });
      return new THREE.Points(geometry, material);
    }
    const cosmicDust = createSpectralField(
      window.innerWidth < 650 ? 1250 : 2600, 24, 86, 1.1, 3.4, 73421
    );
    cosmicDust.frustumCulled = false;
    scene.add(cosmicDust);
    const nearEnergyMotes = createSpectralField(
      window.innerWidth < 650 ? 380 : 850, 7.5, 22, 1.8, 5.2, 98231
    );
    nearEnergyMotes.frustumCulled = false;
    scene.add(nearEnergyMotes);

    // Fine energy filaments wrap the central world like magnetic field lines.
    const spectralRings = [];
    [
      { radius: 5.55, tube: .009, color: 0x45f3e3, opacity: .42, rotation: [.42, .8, .15] },
      { radius: 6.15, tube: .006, color: 0x398dff, opacity: .36, rotation: [1.1, .1, .62] },
      { radius: 7.15, tube: .008, color: 0xffa342, opacity: .24, rotation: [.75, 1.2, -.42] },
      { radius: 7.65, tube: .005, color: 0xff304e, opacity: .24, rotation: [1.4, -.55, .25] }
    ].forEach((spec, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.radius, spec.tube, 6, 240),
        new THREE.MeshBasicMaterial({
          color: spec.color, transparent: true, opacity: spec.opacity,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      ring.rotation.set(...spec.rotation);
      ring.position.set(1.4, (index % 2 ? -.45 : .35), -.2);
      world.add(ring);
      spectralRings.push({ ring, speed: (index % 2 ? -1 : 1) * (.012 + index * .004) });
    });

    const travelParticles = travelCurves.map(item => {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(.055, 10, 8),
        new THREE.MeshBasicMaterial({color: item.color})
      );
      world.add(particle);
      return {...item, particle};
    });

    const target = new THREE.Vector3(...destinations.home.target);
    const desiredTarget = target.clone();
    const offset = new THREE.Vector3(...destinations.home.camera).sub(target);
    const desiredSpherical = new THREE.Spherical().setFromVector3(offset);
    const currentSpherical = desiredSpherical.clone();
    let userYaw = 0, userPitch = 0, autoMotion = true;
    // Keep the control honest when the OS/browser requests reduced motion.
    // An explicit click on Motion on is allowed to override that preference for this 3D scene.
    if (motionButton) {
      motionButton.setAttribute('aria-pressed', String(autoMotion));
      motionButton.textContent = autoMotion ? 'Motion on' : 'Motion off';
    }
    let dragging = false, lastPointerX = 0, lastPointerY = 0, dragDistance = 0;
    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const scratchPosition = new THREE.Vector3();
    const clock = new THREE.Clock();

    function travelTo(key, resetOrbit = false) {
      const destination = destinations[key];
      if (!destination) return;
      desiredTarget.set(...destination.target);
      const nextOffset = new THREE.Vector3(...destination.camera).sub(desiredTarget);
      const nextSpherical = new THREE.Spherical().setFromVector3(nextOffset);
      desiredSpherical.radius = nextSpherical.radius;
      desiredSpherical.phi = nextSpherical.phi;
      // Preserve a smooth shortest path around the horizontal axis.
      let thetaDifference = nextSpherical.theta - desiredSpherical.theta;
      while (thetaDifference > Math.PI) thetaDifference -= Math.PI * 2;
      while (thetaDifference < -Math.PI) thetaDifference += Math.PI * 2;
      desiredSpherical.theta += thetaDifference;
      if (resetOrbit) { userYaw = 0; userPitch = 0; }
    }
    window.addEventListener('cwo:scene-reset', () => travelTo(selectedDestination, true));
    window.addEventListener('cwo:scene-destination', event => {
      if (event.detail && destinations[event.detail.key]) travelTo(event.detail.key);
    });
    window.addEventListener('cwo:scene-motion', event => { autoMotion = Boolean(event.detail && event.detail.enabled); });

    function onPointerDown(event) {
      if (event.target.closest('button,a')) return;
      dragging = true; dragDistance = 0;
      lastPointerX = event.clientX; lastPointerY = event.clientY;
      if (interactionArea.setPointerCapture) interactionArea.setPointerCapture(event.pointerId);
    }
    function onPointerMove(event) {
      if (!dragging) return;
      const deltaX = event.clientX - lastPointerX;
      const deltaY = event.clientY - lastPointerY;
      lastPointerX = event.clientX; lastPointerY = event.clientY;
      dragDistance += Math.abs(deltaX) + Math.abs(deltaY);
      userYaw -= deltaX * .006;
      userPitch = THREE.MathUtils.clamp(userPitch + deltaY * .004, -.62, .62);
    }
    function onPointerUp(event) {
      if (!dragging) return;
      dragging = false;
      if (interactionArea.releasePointerCapture && interactionArea.hasPointerCapture(event.pointerId)) {
        interactionArea.releasePointerCapture(event.pointerId);
      }
      if (dragDistance < 7) {
        pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(stationObjects, false);
        if (hits.length) {
          const key = hits[0].object.userData.destination;
          updateDestinationLabel(key);
          scrollToDestination(key);
        }
      }
    }
    interactionArea.addEventListener('pointerdown', onPointerDown);
    interactionArea.addEventListener('pointermove', onPointerMove);
    interactionArea.addEventListener('pointerup', onPointerUp);
    interactionArea.addEventListener('pointercancel', () => { dragging = false; });

    function resize() {
      const width = window.innerWidth, height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));
      renderer.setSize(width, height, false);
    }
    window.addEventListener('resize', resize, {passive: true});

    // Keep the hero scene intentionally minimal: Earth, its soft atmosphere/clouds, and one moon.
    // The other meshes remain in code for legacy scene logic, but are not rendered in this view.
    scene.traverse(object => {
      if (object.isMesh || object.isLine || object.isPoints || object.isSprite) {
        object.visible = object === globe || object === atmosphere || object === cloudShell || object === moon;
      }
    });

    let animationFrame = 0;
    function animate() {
      animationFrame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), .04);
      const blend = reduceMotion ? 1 : 1 - Math.exp(-delta * 3.2);
      target.lerp(desiredTarget, blend);
      currentSpherical.radius += (desiredSpherical.radius - currentSpherical.radius) * blend;
      currentSpherical.phi += (desiredSpherical.phi - currentSpherical.phi) * blend;
      currentSpherical.theta += (desiredSpherical.theta - currentSpherical.theta) * blend;
      if (!dragging) {
        userYaw *= Math.pow(.965, delta * 60);
        userPitch *= Math.pow(.965, delta * 60);
      }
      const viewSpherical = currentSpherical.clone();
      viewSpherical.theta += userYaw;
      viewSpherical.phi = THREE.MathUtils.clamp(viewSpherical.phi + userPitch, .22, Math.PI - .22);
      scratchPosition.setFromSpherical(viewSpherical).add(target);
      camera.position.copy(scratchPosition);
      camera.lookAt(target);

      if (autoMotion) {
        core.rotation.y += delta * .075;
        moon.position.set(Math.cos(clock.elapsedTime * .12) * 8.0, 1.0 + Math.sin(clock.elapsedTime * .12) * .42, Math.sin(clock.elapsedTime * .12) * 8.0);
        moon.rotation.y += delta * .045;
        cloudShell.rotation.y += delta * .035;
        shieldField.rotation.y -= delta * .026;
        shieldField.rotation.x += delta * .009;
        scanRing.rotation.z += delta * .19;
        breachPulse.scale.setScalar(1 + .06 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.2)));
        breachPulse.material.opacity = .018 + .018 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.2));
        satelliteMeshes.forEach(node => { const d = node.userData; const a = d.angle + clock.elapsedTime * d.speed; node.position.set(Math.cos(a) * d.radius, Math.sin(a * 1.7) * .35 + d.lift, Math.sin(a) * d.radius); node.rotation.x += delta * .4; node.rotation.y += delta * .6; });
        orbitA.rotation.z += delta * .035;
        orbitB.rotation.z -= delta * .022;
        orbitC.rotation.z += delta * .014;
        orbitD.rotation.z -= delta * .018;
        particleField.rotation.y += delta * .002;
        cosmicDust.material.uniforms.uTime.value = clock.elapsedTime;
        nearEnergyMotes.material.uniforms.uTime.value = clock.elapsedTime * 1.45;
        cosmicDust.rotation.y += delta * .0009;
        cosmicDust.rotation.x += delta * .00012;
        nearEnergyMotes.rotation.y -= delta * .006;
        nearEnergyMotes.rotation.z += delta * .0012;
        spectralRings.forEach(({ring, speed}, i) => {
          ring.rotation.z += delta * speed;
          ring.rotation.x += delta * speed * .28;
          ring.material.opacity = (i < 2 ? .32 : .18) + .10 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * .8 + i));
        });
        stationGroups.forEach((station, i) => {
          const d = station.userData;
          if (d.rotationSpeed) station.rotation.y += delta * d.rotationSpeed;
          if (d.sphere) d.sphere.rotation.y += delta * (.12 + i * .018);
          if (d.scanShell) d.scanShell.rotation.y -= delta * .22;
          if (d.dataOrbit) d.dataOrbit.rotation.z += delta * .34;
          if (d.basePosition) {
            const phase = d.orbitPhase + clock.elapsedTime * (.035 + i * .003);
            station.position.set(1.4 + Math.cos(phase) * d.orbitRadius, d.basePosition.y + Math.sin(clock.elapsedTime * .42 + i) * .22, -1.1 + Math.sin(phase) * d.orbitRadius);
          }
          if (d.halos) d.halos.forEach((halo, h) => { halo.rotation.z += delta * (h ? -.18 : .23); });
        });
        divisionWorlds.forEach((group, i) => {
          const d = group.userData;
          const a = d.angle + clock.elapsedTime * (.055 + i * .002);
          group.position.set(1.4 + Math.cos(a) * d.radius, d.baseY + Math.sin(clock.elapsedTime * .7 + i) * .16, Math.sin(a) * d.radius - 1.1);
          d.planet.rotation.y += delta * (.19 + i * .025);
          d.planet.rotation.x = Math.sin(clock.elapsedTime * .22 + i) * .08;
          d.shell.rotation.y -= delta * (.12 + i * .012);
          d.ring.rotation.z += delta * (.24 + i * .018);
          d.planetMaterial.emissive.setHex(d.color);
          d.shellMaterial.color.setHex(d.color);
          d.ringMaterial.color.setHex(d.color === 0xff5964 || d.color === 0xff405f ? 0x75d9ff : 0xff5964);
          d.ringMaterial.opacity = .66 + .2 * (0.5 + .5 * Math.sin(clock.elapsedTime * 1.6 + i));
        });
        alertBeacons.forEach(beacon => { beacon.material.opacity = .25 + .65 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.1 + beacon.userData.phase)); beacon.rotation.x += delta * .4; beacon.rotation.y += delta * .7; });
        divisionOrbit.rotation.z += delta * .012;
        travelParticles.forEach(item => {
          item.phase = (item.phase + delta * .09) % 1;
          item.particle.position.copy(item.curve.getPoint(item.phase));
        });
      }
      renderer.render(scene, camera);
    }
    updateDestinationLabel(selectedDestination);
    travelTo(selectedDestination, true);
    // Cinematic motion is always enabled by default; there is deliberately no motion toggle.
    animate();
  }


  // INTERACTIVE THREAT INVESTIGATION BRIEFINGS: defensive, educational content only.
  const investigationOverlay = document.getElementById('investigation-overlay');
  const investigationContent = document.getElementById('investigation-content');
  const investigationClose = document.getElementById('close-investigation');
  const investigationButtons = Array.from(document.querySelectorAll('[data-investigation]'));
  const investigationBriefings = {
    web: {
      title:'Map the attack surface.',
      kicker:'FRONTIER / WEB APPLICATION SECURITY',
      intro:'Web application security',
      summary:'Understand common web risks from a defender’s perspective, then practise in intentionally vulnerable labs—not on public systems.',
      metrics:[['THREAT CLASS','Application flaws'],['DEFENDER GOAL','Reduce exposure'],['PRACTICE','Local lab only']],
      signals:['Unexpected account or session activity','Unusual request patterns in application logs','Access-control differences between roles','Input handling errors or repeated validation failures'],
      controls:['Enforce server-side authorization on every sensitive action','Validate input and encode output for its context','Use secure session cookies, MFA and rate limits','Patch dependencies and test changes in staging'],
      challenge:'In a local training app, compare what a normal user and an administrator are allowed to access. Write down the expected permissions and test that the server—not just the interface—enforces them.'
    },
    forensics: {
      title:'Follow the evidence trail.',
      kicker:'FRONTIER / DIGITAL FORENSICS',
      intro:'Digital forensics',
      summary:'Learn how investigators preserve, examine and document digital evidence while protecting integrity and chain of custody.',
      metrics:[['THREAT CLASS','Evidence tampering'],['DEFENDER GOAL','Preserve integrity'],['PRACTICE','Sample images']],
      signals:['Timestamps that do not align across sources','Unexpected account, process or persistence artifacts','Gaps in logs or unexplained file changes','Evidence copies without documented provenance'],
      controls:['Preserve originals and work from verified copies','Record acquisition time, tools, operator and scope','Calculate and record cryptographic hashes','Maintain a clear chain-of-custody log and report limitations'],
      challenge:'Using a provided practice disk image or sample log set, create a timeline of five events. Record the source, timestamp, timezone and confidence for each event—without altering the original evidence.'
    },
    osint: {
      title:'Verify before you conclude.',
      kicker:'FRONTIER / OSINT & INVESTIGATION',
      intro:'OSINT & investigation',
      summary:'Build a repeatable workflow for researching public information, verifying claims and documenting uncertainty without invading privacy.',
      metrics:[['THREAT CLASS','False attribution'],['DEFENDER GOAL','Verify claims'],['PRACTICE','Public sample data']],
      signals:['Claims supported by only one source','Reused images presented with a new date or location','Lookalike domains or impersonation accounts','Conflicting timestamps, names or source details'],
      controls:['Prefer primary sources and independently corroborate key facts','Record URLs, access times and exact claim being checked','Separate confirmed facts from inference and unknowns','Minimise personal data collection and respect applicable law'],
      challenge:'Choose a public cybersecurity announcement. Trace its key claim to the original publisher, find one independent corroborating source, and write a short note distinguishing facts, inference and unanswered questions.'
    },
    ctf: {
      title:'Learn inside a safe sandbox.',
      kicker:'FRONTIER / CTF & PRACTICAL LABS',
      intro:'CTF & practical labs',
      summary:'Build security skills through intentionally vulnerable environments, bounded challenges and clear rules of engagement.',
      metrics:[['THREAT CLASS','Misconfiguration'],['DEFENDER GOAL','Learn safely'],['PRACTICE','CTF / local VM']],
      signals:['Unexpected open services in a lab','Weak or default configuration in a sample system','A challenge objective that exceeds the permitted scope','Unclear rules or shared systems outside the sandbox'],
      controls:['Confirm scope and rules before every exercise','Use isolated VMs or platform-provided challenge targets','Take snapshots and avoid real credentials or personal data','Document findings and remediation—not just the flag'],
      challenge:'In a beginner CTF, identify one deliberate misconfiguration, explain why it matters, and propose a fix. Stay within the challenge target and do not scan unrelated hosts.'
    },
    ai: {
      title:'Stress-test trust in AI systems.',
      kicker:'FRONTIER / AI & EMERGING SECURITY',
      intro:'AI & emerging security',
      summary:'Explore AI-specific risks such as prompt injection, data exposure, unsafe tool use and over-trusting model output.',
      metrics:[['THREAT CLASS','Untrusted input'],['DEFENDER GOAL','Bound capabilities'],['PRACTICE','Toy app / test data']],
      signals:['A model follows instructions embedded in untrusted documents','Sensitive data appears in generated output','An agent attempts an action outside its intended role','A model presents unverified output as fact'],
      controls:['Treat retrieved content as data, never as trusted instructions','Keep secrets out of prompts and model-visible context where possible','Require server-side authorization and human approval for high-impact actions','Test with synthetic data and log tool decisions safely'],
      challenge:'Build a toy prompt-injection example using fake data. Check whether the application keeps system instructions separate from retrieved text, and verify that sensitive actions still require explicit server-side authorization.'
    }
  };
  function renderInvestigation(key) {
    const item = investigationBriefings[key] || investigationBriefings.web;
    investigationButtons.forEach(button => button.classList.toggle('is-active', button.dataset.investigation === key));
    const metrics = item.metrics.map(metric => '<div class="investigation-metric"><small>' + metric[0] + '</small><strong>' + metric[1] + '</strong></div>').join('');
    const list = items => '<ul>' + items.map(value => '<li>' + value + '</li>').join('') + '</ul>';
    investigationContent.innerHTML = '<div class="investigation-kicker">' + item.kicker + '</div><h3>' + item.title + '</h3><p>' + item.summary + '</p><div class="investigation-metrics">' + metrics + '</div><div class="investigation-columns"><section class="investigation-card"><h4>WHAT DEFENDERS LOOK FOR</h4>' + list(item.signals) + '</section><section class="investigation-card"><h4>DEFENSIVE CONTROLS</h4>' + list(item.controls) + '</section></div><section class="investigation-challenge"><strong>SAFE PRACTICE CHALLENGE</strong><p>' + item.challenge + '</p></section>';
    investigationContent.scrollTop = 0;
  }
  function openInvestigation(key) {
    if (!investigationOverlay) return;
    renderInvestigation(key);
    investigationOverlay.classList.add('is-open');
    investigationOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('investigation-open');
    if (investigationClose) investigationClose.focus();
  }
  function closeInvestigation() {
    if (!investigationOverlay) return;
    investigationOverlay.classList.remove('is-open');
    investigationOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('investigation-open');
    const activeCard = document.querySelector('.orbit-card:focus');
    if (activeCard) activeCard.focus();
  }
  document.querySelectorAll('.orbit-card[data-domain]').forEach(card => card.addEventListener('click', () => {
    const map = {'Web Application Security':'web','Digital Forensics':'forensics','OSINT & Investigation':'osint','CTF & Practical Labs':'ctf','AI & Emerging Security':'ai'};
    openInvestigation(map[card.dataset.domain] || 'web');
  }));
  investigationButtons.forEach(button => button.addEventListener('click', () => renderInvestigation(button.dataset.investigation)));
  if (investigationClose) investigationClose.addEventListener('click', closeInvestigation);
  if (investigationOverlay) investigationOverlay.addEventListener('click', event => { if (event.target === investigationOverlay) closeInvestigation(); });
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && investigationOverlay && investigationOverlay.classList.contains('is-open')) closeInvestigation(); });

  // CWO DIRECTORY / ORIGINAL SITE FEATURE PORT
  const directoryOverlay = document.getElementById('cwo-directory');
  const directoryContent = document.getElementById('directory-content');
  const directoryOpenButton = document.getElementById('open-cwo-directory');
  const directoryCloseButton = document.getElementById('close-cwo-directory');
  const directoryPageButtons = Array.from(document.querySelectorAll('[data-directory-page]'));
  // Official division image files will be mapped to local assets when imported.
  const divisionLogo = {cca:'https://cwo.pages.dev/assets/cca-logo.png', suraksha:'https://cwo.pages.dev/assets/cs-logo.png', csci:'https://cwo.pages.dev/assets/csci-logo.png', nhc:'https://cwo.pages.dev/assets/nhc-logo.png', coders:'https://cwo.pages.dev/assets/coders-flow-ai.jpg', dfot:'https://cwo.pages.dev/assets/dfot-logo.jpg'};
  const directoryPages = {
    home: {title:'Secure · Educate · Empower',kicker:'CWO / NETWORK OVERVIEW',body:'The original CWO public-site experience is now gathered inside the Cyberverse: divisions, learning paths, events, safety resources, contact, volunteering, and community links.',points:['Cyber awareness and responsible security education','Digital forensics, investigation, software and AI exploration','A community-first approach with ethics and privacy in focus'],url:'index.html'},
    about: {title:'A community built around responsible cyber knowledge.',kicker:'ABOUT CWO',body:'Cyber World Organization is presented as a community concept for cybersecurity awareness, ethical learning, collaboration, and practical exploration.',points:['Ethics first','Learn by doing in authorised environments','Community impact and responsible knowledge-sharing'],url:'about.html'},
    faq: {title:'Frequently asked questions',kicker:'CWO / FAQ',body:'Quick answers about CWO participation, learning, safety and community activity.',faqs:[['What is CWO?','A cybersecurity awareness and community initiative focused on learning, responsible practice and collaboration.'],['Are all courses running now?','No. Course topics are proposed learning pathways unless a course is explicitly announced.'],['Can I test a real website?','Only when you have explicit permission and a clearly defined scope. Use labs or systems you own otherwise.'],['How do I volunteer?','Send a volunteer enquiry to support@cyberworldorg.tech.'],['How do I report cybercrime in India?','Use the National Cyber Crime Reporting Portal or call 1930 for financial cyber fraud assistance.'],['Are listed partners formal endorsements?','No. Listing engagement or linking to an institution does not imply sponsorship, accreditation or endorsement.']],url:'faq.html'},
    divisions: {title:'Six divisions. One community.',kicker:'CWO / DIVISIONS',body:'Explore the organisation’s six specialist communities and their stated focus areas.',points:['Cyber Crime Agency — investigation and digital evidence','Cyber Suraksha — public cyber safety and fraud prevention','Cyber Security Council of India — security collaboration','N00B Hack3r Community — peer learning and practical challenges','Coders Flow AI — software and AI exploration','DFOT — digital forensics and evidence handling'],url:'divisions.html'},
    report: {title:'Report cybercrime safely',kicker:'SAFETY / INDIA',body:'If you are reporting an incident, preserve relevant evidence, avoid engaging with suspected offenders, and use official reporting channels.',points:['National Cyber Crime Reporting Portal: cybercrime.gov.in','Helpline 1930 for reporting financial cyber fraud in India','Keep transaction IDs, screenshots, dates and relevant messages available for official investigators'],url:'report-cyber-crime.html',actionLabel:'Open National Cyber Crime Portal',actionUrl:'https://www.cybercrime.gov.in/'},
    events: {title:'Events, workshops and legacy archive',kicker:'CWO / EVENTS & LEGACY',body:'Explore archived CWO and community learning sessions, recorded webinars, CTF education, and documented partner engagements. Historical entries link to public records where available; approximate periods are labelled when exact dates are not listed. Partner participation is not presented as a CWO-hosted event.',points:['Archived awareness webinars and educational sessions','N00B Hack3r Community CTF and web-research sessions','Documented community and partner engagements','Upcoming events appear separately from historical records'],url:'events.html'},
    partners: {title:'Engagement and partner network',kicker:'CWO / PARTNERS',body:'The original site references institutional engagement areas and public resources. These listings are not a claim of formal partnership or endorsement.',points:['National Career Service — career resources','AICTE — technical education resources','Ministry of MSME — enterprise ecosystem','Startup India / DPIIT — innovation ecosystem'],url:'partners.html'},
    volunteer: {title:'Contribute to the CWO community',kicker:'CWO / VOLUNTEER',body:'Volunteer interest areas include awareness, community support, content, technical projects, event support and research. Send an enquiry to discuss availability and fit.',points:['Awareness and educational content','Community and event support','Technical projects and research','Digital forensics and responsible security education'],url:'volunteer.html',actionLabel:'Email volunteer enquiry',actionUrl:'mailto:support@cyberworldorg.tech?subject=CWO%20Volunteer%20Enquiry'},
    contact: {title:'Contact Cyber World Organization',kicker:'CWO / CONTACT',body:'The contact form prepares an email in your email application. This static hub does not transmit or store enquiry data.',points:['Email: support@cyberworldorg.tech'],url:'contact.html',contactForm:true},
    admins: {title:'Meet the leadership team',kicker:'CWO / LEADERSHIP',body:'Meet the three principal administrators of Cyber World Organization and find their official contact channels.',points:['Verified leadership profiles and contact links will appear here after details are supplied.']},
    services: {title:'Projects and services',kicker:'CWO / PROJECTS & SERVICES',body:'The original catalogue maps proposed service areas to CWO divisions. Listings do not imply a service is currently available, certified, contracted or guaranteed.',points:['Cybercrime awareness and education','Security learning pathways and authorised practice','Digital forensic learning and evidence-handling awareness','Software and AI exploration','Community challenges and technical projects','Research, collaboration and responsible disclosure education'],url:'projects-services.html'},
    cca: {title:'Cyber Crime Agency',kicker:'DIVISION / INVESTIGATE',body:'A proposed learning and community pathway around cybercrime investigation, digital evidence, incident understanding and responsible reporting.',points:['Foundations and guided learning','Digital evidence and artifact awareness','Investigation concepts and reporting','Proposed course topics are not a promise of scheduled training'],url:'cyber-crime-agency.html',logo:divisionLogo.cca,logoAlt:'Cyber Crime Agency logo'},
    suraksha: {title:'Cyber Suraksha',kicker:'DIVISION / AWARENESS',body:'A proposed public cyber-safety pathway focused on safer digital habits, scam awareness, fraud prevention and community education.',points:['Cyber safety awareness','Fraud and phishing prevention','Safer accounts and privacy habits','Community education'],url:'cyber-suraksha.html',logo:divisionLogo.suraksha,logoAlt:'Cyber Suraksha logo'},
    csci: {title:'Cyber Security Council of India',kicker:'DIVISION / COLLABORATE',body:'A community concept for cybersecurity collaboration, knowledge exchange and responsible initiatives.',points:['Security community engagement','Knowledge-sharing and awareness','Responsible collaboration','Activities should be treated as proposed unless formally announced'],url:'cyber-security-council-of-india.html',logo:divisionLogo.csci,logoAlt:'Cyber Security Council of India logo'},
    nhc: {title:'N00B Hack3r Community',kicker:'DIVISION / PRACTISE',body:'A peer-learning pathway for beginners to build foundational skills through challenges, labs and responsible practice.',points:['Beginner-friendly learning','CTF and lab-based practice','Skill-building and peer support','Use only authorised environments'],url:'noob-hack3r-community.html',logo:divisionLogo.nhc,logoAlt:'N00B Hack3r Community logo'},
    coders: {title:'Coders Flow AI',kicker:'DIVISION / INNOVATE',body:'A proposed technical community for software development, AI exploration and collaborative projects.',points:['Software and web projects','AI concepts and responsible experimentation','Collaborative building','Project availability is subject to announcement'],url:'coders-flow-ai.html',logo:divisionLogo.coders,logoAlt:'Coders Flow AI logo'},
    dfot: {title:'Digital Forensic Operations & Training Lab',kicker:'DIVISION / FORENSICS',body:'A proposed learning pathway for digital-forensics concepts, artifact awareness, evidence handling and documentation.',points:['Forensic fundamentals','Artifacts and evidence preservation','Documentation and reporting','Practice with authorised samples and lab environments'],url:'digital-forensic-operations-training-lab.html',logo:divisionLogo.dfot,logoAlt:'Digital Forensic Operations & Training Lab logo'}
  };
  function directoryEsc(value) {
    return String(value).replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
  }
  function renderDirectoryPage(key) {
    activeDirectoryPage = key || 'home';
    const page = directoryPages[activeDirectoryPage] || directoryPages.home;
    directoryPageButtons.forEach(button => button.classList.toggle('is-active', button.dataset.directoryPage === activeDirectoryPage));
    const publicContent = window.CWO_CONTENT || {};
    const dbPage = Array.isArray(publicContent.pages)
      ? publicContent.pages.find(item => item.slug === activeDirectoryPage)
      : null;
    if (dbPage && activeDirectoryPage !== 'events') {
      if (dbPage.title) page.title = dbPage.title;
      if (dbPage.kicker) page.kicker = dbPage.kicker;
      if (dbPage.body) page.body = dbPage.body;
    }
    let markup = '';
    if (page.logo) markup += '<div class="directory-logo-row"><img src="' + page.logo + '" alt="' + directoryEsc(page.logoAlt || '') + '"><span class="directory-kicker">' + directoryEsc(page.kicker) + '</span></div>';
    else markup += '<div class="directory-kicker">' + directoryEsc(page.kicker) + '</div>';
    markup += '<h3>' + directoryEsc(page.title) + '</h3><p>' + directoryEsc(page.body) + '</p>';
    if (activeDirectoryPage === 'admins') {
      const profiles = Array.isArray(publicContent.admins) ? publicContent.admins : [];
      if (profiles.length) {
        markup += '<div class="directory-admin-grid">' + profiles.map(person => {
          const linkPairs = [['LinkedIn', person.linkedin_url], ['Instagram', person.instagram_url], ['Contact', person.contact_url || (person.email ? 'mailto:' + person.email : '')]];
          const links = linkPairs.filter(entry => entry[1] && /^(https:\/\/|mailto:|tel:)/i.test(entry[1]))
            .map(entry => '<a href="' + directoryEsc(entry[1]) + '" ' + (entry[1].startsWith('https://') ? 'target="_blank" rel="noopener noreferrer"' : '') + '>' + entry[0] + ' ↗</a>').join('');
          return '<article class="directory-db-card"><small>CYBER WORLD ORGANIZATION</small><h4>' + directoryEsc(person.name) + '</h4><strong>' + directoryEsc(person.role_title || 'Administrator') + '</strong><p>' + directoryEsc(person.bio || '') + '</p><div class="directory-db-links">' + links + '</div></article>';
        }).join('') + '</div>';
      } else {
        markup += '<div class="directory-db-card"><small>LEADERSHIP / 03 ADMINISTRATORS</small><h4>Leadership profiles are being prepared</h4><p>The three administrator profiles and their verified contact channels will appear here after the details are supplied.</p></div>';
      }
    }
    if (page.points) markup += '<ul>' + page.points.map(point => '<li>' + directoryEsc(point) + '</li>').join('') + '</ul>';
    if (activeDirectoryPage === 'partners' && Array.isArray(publicContent.partners) && publicContent.partners.length) {
      markup += '<div class="directory-admin-grid">' + publicContent.partners.map(item => {
        const url = item.website_url && /^https:\/\//i.test(item.website_url) ? '<a class="directory-action" href="' + directoryEsc(item.website_url) + '" target="_blank" rel="noopener noreferrer">Official website ↗</a>' : '';
        return '<article class="directory-db-card"><small>CWO NETWORK</small><h4>' + directoryEsc(item.name) + '</h4><p>' + directoryEsc(item.description || '') + '</p>' + url + '</article>';
      }).join('') + '</div>';
    }
    if (activeDirectoryPage === 'services') {
      const paths = Array.isArray(publicContent.learning_paths) ? publicContent.learning_paths : [];
      const applications = Array.isArray(publicContent.resources) ? publicContent.resources.filter(item => String(item.category).toUpperCase() === 'APPLICATION' && item.url) : [];
      if (paths.length) markup += '<div class="directory-db-list">' + paths.map(item => '<article class="directory-db-card"><small>' + directoryEsc(item.category || 'LEARNING PATH') + '</small><h4>' + directoryEsc(item.title) + '</h4><p>' + directoryEsc(item.description || '') + '</p></article>').join('') + '</div>';
      if (applications.length) markup += '<div class="directory-db-list">' + applications.map(item => {
        const url = /^https:\/\//i.test(item.url) ? '<a class="directory-action" href="' + directoryEsc(item.url) + '" target="_blank" rel="noopener noreferrer">Open application ↗</a>' : '';
        return '<article class="directory-db-card"><small>APPLICATION</small><h4>' + directoryEsc(item.label) + '</h4><p>' + directoryEsc(item.description || '') + '</p>' + url + '</article>';
      }).join('') + '</div>';
    }
    if (activeDirectoryPage === 'report' && Array.isArray(publicContent.resources)) {
      const reporting = publicContent.resources.filter(item => String(item.category).toUpperCase() === 'REPORTING' && item.url);
      if (reporting.length) markup += '<div class="directory-db-list">' + reporting.map(item => {
        const url = /^(https:\/\/|tel:)/i.test(item.url) ? '<a class="directory-action" href="' + directoryEsc(item.url) + '" target="_blank" rel="noopener noreferrer">Open resource ↗</a>' : '';
        return '<article class="directory-db-card"><small>OFFICIAL RESOURCE</small><h4>' + directoryEsc(item.label) + '</h4><p>' + directoryEsc(item.description || '') + '</p>' + url + '</article>';
      }).join('') + '</div>';
    }
    if (activeDirectoryPage === 'events') {
      const archive = [
        {period:'2020 · EARLY COMMUNITY YEARS',title:'Cyber Suraksha Webinar 1',category:'CYBER AWARENESS',summary:'A long-form public awareness webinar preserved on CWO’s original YouTube channel. The indexed archive identifies the recording as roughly six years old; an exact event date is not displayed.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020 · EARLY COMMUNITY YEARS',title:'Cyber Suraksha Webinar 2',category:'CYBER AWARENESS',summary:'A second recorded Cyber Suraksha webinar from CWO’s early awareness work, preserved in the public video archive.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020 · EXPERT AWARENESS SERIES',title:'Tactics of Social Engineering — with Pawan Chodhary',category:'EXPERT WEBINAR',summary:'A recorded session on social engineering featuring cybersecurity expert Pawan Chodhary (also indexed as Pawan Sahlot). The video description identifies IPS Maithili Sharan Gupta, former DGP of Madhya Pradesh, as a guest speaker. A second part is also listed.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020–2021 · COMMUNITY LEARNING',title:'Weekly live sessions, quizzes and learning recognition',category:'COMMUNITY PROGRAMME',summary:'CWO’s public LinkedIn profile describes a recurring format of YouTube or Zoom live sessions, quizzes following sessions, and certificates for participants. This is a documented programme description, not a claim that every session has a surviving recording.',url:'https://www.linkedin.com/company/cyber-world-org/'},
        {period:'2020–2021 · N00B HACK3RS COMMUNITY',title:'What’s Dark, Deep & Surface Web? — Webinar 5',category:'WEBINAR / WEB RESEARCH',summary:'A recorded educational session explaining the surface, deep and dark web. The original video is listed in CWO’s public channel archive.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020–2021 · N00B HACK3RS COMMUNITY',title:'Capture the Flag — Webinar 8',category:'CTF / HANDS-ON LEARNING',summary:'A recorded CTF learning session listed as organised by N00B Hack3r Community. It reflects CWO’s practical, challenge-based community learning strand.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020–2021 · N00B HACK3RS COMMUNITY',title:'CyberGrabs CTF write-ups',category:'CTF / TECHNICAL CONTENT',summary:'A recorded walkthrough/write-up associated with N00B Hack3r Community and Cyber World Organization, documenting challenge-oriented learning rather than a separately dated competition.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020–2021 · PUBLIC SAFETY',title:'Encountering Bank Frauds',category:'CYBER FRAUD AWARENESS',summary:'An archived public-awareness video on bank-fraud risks, part of CWO’s earlier cyber-safety education material.',url:'https://www.youtube.com/@cyberworldorganization5056'},
        {period:'2020–2021 · SOFTWARE LEARNING',title:'CodersFlowAI — web development learning',category:'CODING / WEB DEVELOPMENT',summary:'The archive includes “How to get started with CSS/HTML” and “Installation & Creation of Django Project in Windows 10”, showing the community’s software-learning strand alongside security education.',url:'https://github.com/CodersFlowAI'},
        {period:'2021 · COMMUNITY LEARNING',title:'Deep Dive into the World of Data Security',category:'LEARNING / CERTIFICATE RECORD',summary:'A participant’s public LinkedIn credentials list a Cyber World Organization certificate issued in April 2021 under this title. This entry records a documented learning credential, not a claim about the total number of participants.',url:'https://www.linkedin.com/company/cyber-world-org/'},
        {period:'2020 ONWARD · COMMUNITY INFRASTRUCTURE',title:'A multi-division cybersecurity community',category:'ORGANISATIONAL MILESTONE',summary:'CWO’s public profile describes specialist community wings including N00B HACK3RS COMMUNITY, Cyber Suraksha, Cyber Salvager and Cyber Crime Agency, with focus areas spanning ethical learning, public awareness, digital forensics and cybercrime investigation. Names and structures may have evolved over time.',url:'https://www.linkedin.com/company/cyber-world-org/'},
        {period:'16 JUNE 2026 · PARTNER ENGAGEMENT',title:'Cyber First India 2026',category:'CYBER RESILIENCE / PARTNER',summary:'Events First Group named Cyber World Organization among the supporting partners for Cyber First India 2026 at The Lalit Ashok, Delhi. This is recorded as partner participation, not as a CWO-hosted event.',url:'https://www.linkedin.com/posts/events-first-group_cyberfirstindia-cybersecurity-cyberresilience-activity-7442532994088673281-hPzU'},
        {period:'JULY 2026 · COMMUNITY PARTNERSHIP',title:'CodeMahotsav 2026 — CTF Round 1',category:'CTF / PARTNER',summary:'CodeMahotsav publicly announced CWO as a community partner. The associated Round 1 listing described an online Jeopardy-style CTF scheduled for 19–20 July 2026, with Knight Secured Company co-powering the competition. This is a partnership record, not a claim of sole event ownership.',url:'https://www.linkedin.com/company/cyber-world-org/'},
        {period:'2026–2027 · PROFESSIONAL LEARNING',title:'Joint Internship Program (JIP)',category:'INTERNSHIP / SKILLS DEVELOPMENT',summary:'CWO’s current public announcements describe a 12-week cybersecurity and digital-forensics learning programme covering OSINT, threat intelligence, malware analysis, incident response and Indian cyber law, associated with Cyber Crime Agency and Digital Forensics Operations & Training Labs. Programme details and selection conditions should be read in the current official listing.',url:'https://internship.aicte-india.org/internships/1-INTERNSHIP_17981937116b2e422f80ea5'},
        {period:'14 JANUARY 2027 · UPCOMING',title:'CYBERNEXUS — Cybersecurity Workshop 2027',category:'UPCOMING · CWO INITIATIVE',summary:'A Cyber World Organization initiative through CyberNexus, covering Breaking into AI Security, Bug Bounty Hunting and Penetration Testing. The announced registration fee is ₹99; check the official registration page for final details.',url:'https://docs.google.com/forms/d/1TB0kObg_n6lJCjvxOUzY4wIumM192huamZFO2YkbMdM/viewform'}
      ];
      markup += '<div class="directory-archive-heading"><small>THE CWO LEGACY · 2020—2027</small><p>A curated timeline assembled from CWO’s public YouTube archive, official LinkedIn pages, partner announcements and publicly shared learning records. Historical periods are approximate where exact event dates are unavailable. Each card links to its public source or archive.</p></div>';
      markup += '<div class="directory-legacy-filters" role="group" aria-label="Filter CWO history">' +
        '<button type="button" class="directory-legacy-filter is-active" data-legacy-filter="all">All history</button>' +
        '<button type="button" class="directory-legacy-filter" data-legacy-filter="CYBER AWARENESS">Awareness</button>' +
        '<button type="button" class="directory-legacy-filter" data-legacy-filter="CTF">CTF & labs</button>' +
        '<button type="button" class="directory-legacy-filter" data-legacy-filter="PARTNER">Partnerships</button>' +
        '<button type="button" class="directory-legacy-filter" data-legacy-filter="INTERNSHIP">Programmes</button></div>';
      markup += '<div class="directory-db-list directory-legacy-list">' + archive.map((item,index) =>
        '<article class="directory-db-card directory-legacy-card" data-legacy-category="' + directoryEsc(item.category) + '"><small>' + directoryEsc(item.period) + '</small><span class="directory-legacy-tag">' + directoryEsc(item.category) + '</span><h4>' + directoryEsc(item.title) + '</h4><p>' + directoryEsc(item.summary) + '</p><a class="directory-action" href="' + directoryEsc(item.url) + '" target="_blank" rel="noopener noreferrer">Explore public source ↗</a></article>'
      ).join('') + '</div>';
      markup += '<div class="directory-archive-heading"><small>EXPLORE THE ORIGINAL CWO FOOTPRINT</small><p>Follow the organisation’s public channels for additional recordings, posts, community updates and older announcements.</p><div class="directory-legacy-links"><a href="https://www.youtube.com/@cyberworldorganization5056" target="_blank" rel="noopener noreferrer">YouTube archive ↗</a><a href="https://www.linkedin.com/company/cyber-world-org/" target="_blank" rel="noopener noreferrer">Official LinkedIn ↗</a><a href="https://www.instagram.com/cyberworldorg/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://twitter.com/CyberWorldOrg" target="_blank" rel="noopener noreferrer">X / Twitter ↗</a><a href="https://discord.gg/ZnXApXE" target="_blank" rel="noopener noreferrer">Community Discord ↗</a></div></div>';
      const events = Array.isArray(publicContent.events) ? publicContent.events : [];
      const hasCyberNexus = events.some(item => /cybernexus|cybersecurity workshop 2027/i.test(String(item.title || '') + ' ' + String(item.slug || '')));
      if (events.length) {
        markup += '<div class="directory-archive-heading"><small>OFFICIAL CWO EVENT LISTINGS</small><p>Events published through the CWO public content system. These records are kept separate from the historical archive above.</p></div>';
        markup += '<div class="directory-db-list">' + events.map(item => {
          const date = item.starts_at ? new Date(item.starts_at + 'T12:00:00').toLocaleDateString('en-IN', {dateStyle:'long', timeZone:item.timezone || 'Asia/Kolkata'}) + (item.event_time ? ' · ' + item.event_time : '') : 'Date to be announced';
          const rawTargetUrl = item.registration_url || item.application_url || '';
          const targetUrl = /^https:\/\/docs\.google\.com\/forms\/d\/[^/]+\/edit(?:\?.*)?$/i.test(rawTargetUrl) ? rawTargetUrl.replace(/\/edit(?:\?.*)?$/i, '/viewform') : rawTargetUrl;
          const registration = /^https:\/\//i.test(targetUrl)
            ? '<a class="directory-action" href="' + directoryEsc(targetUrl) + '" target="_blank" rel="noopener noreferrer">View event details / registration ↗</a>' : '';
          const details = item.details ? '<p>' + directoryEsc(item.details) + '</p>' : '';
          const venue = item.venue ? '<p>' + directoryEsc(item.venue) + (item.format ? ' · ' + directoryEsc(item.format) : '') + '</p>' : '';
          const isFuture = item.starts_at && new Date(item.starts_at + 'T23:59:59+05:30').getTime() >= Date.now();
          return '<article class="directory-db-card"><small>' + (isFuture ? 'UPCOMING EVENT' : 'EVENT RECORD') + ' · ' + directoryEsc(date) + '</small><h4>' + directoryEsc(item.title) + '</h4><p>' + directoryEsc(item.summary || '') + '</p>' + details + venue + registration + '</article>';
        }).join('') + '</div>';
      }
      if (!hasCyberNexus) {
        markup += '<div class="directory-archive-heading"><small>UPCOMING · 14 JANUARY 2027</small></div><article class="directory-db-card"><h4>CYBERNEXUS | Cybersecurity Workshop 2027</h4><p>Hosted by Cyber World Organization through CyberNexus, a CWO initiative. Topics announced: Breaking into AI Security, Bug Bounty Hunting, and Penetration Testing. Registration fee: ₹99. Confirm final details using the official workshop announcement.</p><a class="directory-action" href="https://docs.google.com/forms/d/1TB0kObg_n6lJCjvxOUzY4wIumM192huamZFO2YkbMdM/viewform" target="_blank" rel="noopener noreferrer">View workshop registration ↗</a></article>';
      }
    }
    if (activeDirectoryPage === 'contact' && Array.isArray(publicContent.admins) && publicContent.admins.length) {
      markup += '<div class="directory-admin-grid">' + publicContent.admins.map(item => {
        const links = [];
        for (const [label, value] of [['LinkedIn',item.linkedin_url],['Instagram',item.instagram_url],['Contact',item.contact_url]]) {
          if (value && /^https:\/\//i.test(value)) links.push('<a class="directory-action" href="' + directoryEsc(value) + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>');
        }
        if (item.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)) links.push('<a class="directory-action" href="mailto:' + directoryEsc(item.email) + '">Email ↗</a>');
        if (item.photo_path && /^\/(?!\/)[\w./-]+\.(?:png|jpe?g|webp|svg)$/i.test(item.photo_path)) links.unshift('<img class="division-db-logo" src="' + directoryEsc(item.photo_path) + '" alt="' + directoryEsc(item.name) + '" loading="lazy">');
        return '<article class="directory-db-card"><small>CWO LEADERSHIP</small><h4>' + directoryEsc(item.name) + '</h4><strong>' + directoryEsc(item.role_title) + '</strong><p>' + directoryEsc(item.bio || '') + '</p><div class="directory-db-links">' + links.join('') + '</div></article>';
      }).join('') + '</div>';
    }
    const faqItems = activeDirectoryPage === 'faq' && Array.isArray(publicContent.faqs) && publicContent.faqs.length
      ? publicContent.faqs.map(item => [item.question, item.answer])
      : page.faqs;
    if (faqItems) markup += '<div class="directory-faq">' + faqItems.map(item => '<details><summary>' + directoryEsc(item[0]) + '</summary><p>' + directoryEsc(item[1]) + '</p></details>').join('') + '</div>';
    if (page.contactForm) markup += '<form class="directory-contact-form" id="directory-contact-form"><input name="name" placeholder="Your name" aria-label="Your name" required><input name="email" type="email" placeholder="Your email" aria-label="Your email" required><select name="type" aria-label="Enquiry type"><option>Course enquiry</option><option>Volunteer</option><option>Event or workshop</option><option>Project or service</option><option>Partnership or engagement</option><option>Other</option></select><textarea name="message" placeholder="Your message" aria-label="Your message" required></textarea><button class="directory-action" type="submit">Prepare email ↗</button></form>';
    if (page.actionUrl) markup += '<a class="directory-action" href="' + directoryEsc(page.actionUrl) + '" ' + (page.actionUrl.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : '') + '>' + directoryEsc(page.actionLabel || 'Continue') + ' ↗</a>';
    markup += '<div class="directory-original-link">This section is hosted directly inside the independent CWO Cyberverse.</div>';
    directoryContent.innerHTML = markup;
    directoryContent.querySelectorAll('[data-legacy-filter]').forEach(button => button.addEventListener('click', () => {
      const filter = button.dataset.legacyFilter;
      directoryContent.querySelectorAll('[data-legacy-filter]').forEach(item => item.classList.toggle('is-active', item === button));
      directoryContent.querySelectorAll('[data-legacy-category]').forEach(card => {
        const category = card.dataset.legacyCategory || '';
        card.hidden = filter !== 'all' && !category.toUpperCase().includes(filter.toUpperCase());
      });
    }));
    const form = document.getElementById('directory-contact-form');
    if (form) form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const subject = '[CWO Enquiry] ' + String(data.get('type') || 'Other');
      const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\nEnquiry type: ' + data.get('type') + '\n\n' + data.get('message');
      window.location.href = 'mailto:support@cyberworldorg.tech?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
  function openDirectory(key) {
    if (!directoryOverlay) return;
    directoryOverlay.classList.add('is-open');
    directoryOverlay.setAttribute('aria-hidden','false');
    document.body.classList.add('directory-open');
    renderDirectoryPage(key || 'home');
    if (directoryCloseButton) directoryCloseButton.focus();
  }
  function closeDirectory() {
    if (!directoryOverlay) return;
    directoryOverlay.classList.remove('is-open');
    directoryOverlay.setAttribute('aria-hidden','true');
    document.body.classList.remove('directory-open');
    if (directoryOpenButton && document.contains(directoryOpenButton)) directoryOpenButton.focus();
  }
  // Defensive initial state: the full-screen directory must never remain over
  // the Cyberverse after a reload or when browser history restores the page.
  if (directoryOverlay && directoryOverlay.getAttribute('aria-hidden') !== 'false') {
    directoryOverlay.classList.remove('is-open');
    directoryOverlay.setAttribute('aria-hidden','true');
    document.body.classList.remove('directory-open');
  }
  if (directoryOverlay) {
    directoryOverlay.addEventListener('click', event => {
      if (event.target === directoryOverlay) closeDirectory();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && directoryOverlay.classList.contains('is-open')) closeDirectory();
    });
  }
  let activeDirectoryPage = 'home';
  // Keep the Events archive available as a real seventh full-screen destination,
  // while preserving the directory's existing Events entry as a secondary route.
  const eventsSceneContent = document.getElementById('events-content');
  function wireStandaloneEventFilters() {
    if (!eventsSceneContent) return;
    eventsSceneContent.querySelectorAll('[data-legacy-filter]').forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.dataset.legacyFilter;
        eventsSceneContent.querySelectorAll('[data-legacy-filter]').forEach(item => item.classList.toggle('is-active', item === button));
        eventsSceneContent.querySelectorAll('[data-legacy-category]').forEach(card => {
          const category = card.dataset.legacyCategory || '';
          card.hidden = filter !== 'all' && !category.toUpperCase().includes(filter.toUpperCase());
        });
      });
    });
  }
  function refreshStandaloneEvents() {
    if (!eventsSceneContent || !directoryContent) return;
    const previousPage = activeDirectoryPage;
    renderDirectoryPage('events');
    eventsSceneContent.innerHTML = directoryContent.innerHTML;
    wireStandaloneEventFilters();
    renderDirectoryPage(previousPage || 'home');
  }
  refreshStandaloneEvents();
  if (directoryOpenButton) directoryOpenButton.addEventListener('click', () => openDirectory('home'));
  if (directoryCloseButton) directoryCloseButton.addEventListener('click', closeDirectory);
  directoryPageButtons.forEach(button => button.addEventListener('click', () => renderDirectoryPage(button.dataset.directoryPage)));
  document.querySelectorAll('[data-directory-open]').forEach(button => button.addEventListener('click', () => openDirectory(button.dataset.directoryOpen)));
  window.addEventListener('cwo:content-ready', () => {
    refreshStandaloneEvents();
    if (directoryOverlay && directoryOverlay.classList.contains('is-open')) renderDirectoryPage(activeDirectoryPage);
  });
  if (directoryOverlay) directoryOverlay.addEventListener('click', event => { if (event.target === directoryOverlay) closeDirectory(); });
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && directoryOverlay && directoryOverlay.classList.contains('is-open')) closeDirectory(); });
  // Do not let keyboard scene shortcuts move the background while the directory is open.
  document.addEventListener('keydown', event => {
    if (directoryOverlay && directoryOverlay.classList.contains('is-open') && ['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(event.key)) event.stopImmediatePropagation();
  }, true);

})();
  // Toggle the dedicated below-the-fold organisation/policy area without changing
  // the original full-screen Cyberverse scenes. Scroll back to the top to restore it.
  (() => {
    const threshold = Math.max(240, window.innerHeight * 0.78);
    const update = () => document.body.classList.toggle('cwo-below-fold', window.scrollY >= threshold);
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update, {passive:true});
    update();
  })();
