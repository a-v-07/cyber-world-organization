(() => {
  const canvas = document.getElementById('nexus-stars');
  const ctx = canvas && canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && ctx) {
    let width = 0, height = 0, ratio = 1, stars = [], streams = [], raf = 0;
    const randomDigit = () => String(Math.floor(Math.random() * 4));

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({length: Math.min(145, Math.floor(width * height / 8500))}, () => ({
        x: Math.random() * width, y: Math.random() * height, r: .25 + Math.random() * 1.15,
        a: .14 + Math.random() * .54, phase: Math.random() * 6.28, speed: .002 + Math.random() * .008
      }));
      streams = Array.from({length: Math.ceil(width / 48)}, (_, i) => ({
        x: i * 48 + Math.random() * 12, y: Math.random() * height, speed: .35 + Math.random() * .9,
        digits: Array.from({length: 7 + Math.floor(Math.random() * 8)}, randomDigit)
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      stars.forEach(star => {
        star.phase += star.speed;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(157,195,255,' + (star.a * (.65 + .35 * Math.sin(star.phase))) + ')';
        ctx.fill();
      });
      if (!reduced) {
        ctx.font = '10px monospace';
        streams.forEach((stream, i) => {
          stream.y += stream.speed;
          if (stream.y > height + 150) {
            stream.y = -Math.random() * 220;
            stream.speed = .35 + Math.random() * .9;
          }
          stream.digits.forEach((digit, j) => {
            const y = stream.y - j * 13;
            if (y < 0 || y > height) return;
            ctx.globalAlpha = .018 + (1 - j / stream.digits.length) * .09;
            ctx.fillStyle = i % 5 === 0 ? '#ff5c6c' : '#579cff';
            ctx.fillText(digit, stream.x, y);
          });
        });
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(draw);
    }

    resize();
    if (reduced) {
      draw();
      cancelAnimationFrame(raf);
    } else {
      draw();
      window.addEventListener('resize', () => {
        cancelAnimationFrame(raf);
        resize();
        draw();
      }, {passive:true});
    }
  }

  const menuButton = document.querySelector('.nx-menu-toggle');
  const nav = document.getElementById('nx-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }));
  }

  const revealItems = document.querySelectorAll('.nx-reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.12});
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }
})();