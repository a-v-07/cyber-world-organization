(() => {
  const canvas = document.getElementById('nexus-stars');
  const ctx = canvas && canvas.getContext('2d');
  if (canvas && ctx) {
    let width = 0, height = 0, ratio = 1, stars = [], streams = [], raf = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 1.7);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.floor(width * ratio); canvas.height = Math.floor(height * ratio);
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({length: Math.min(130, Math.floor(width * height / 9500))}, () => ({
        x: Math.random() * width, y: Math.random() * height, r: .25 + Math.random() * 1.2,
        a: .15 + Math.random() * .55, phase: Math.random() * 6.28, speed: .002 + Math.random() * .008
      }));
      streams = Array.from({length: Math.ceil(width / 46)}, (_, i) => ({
        x: i * 46 + Math.random() * 12, y: Math.random() * height,
        speed: .4 + Math.random() * 1.1, digits: Array.from({length: 7 + Math.floor(Math.random() * 8)}, () => String(Math.floor(Math.random() * 4)))
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      stars.forEach(s => {
        s.phase += s.speed;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(157,195,255,' + (s.a * (.65 + .35 * Math.sin(s.phase))) + ')'; ctx.fill();
      });
      if (!reduced) {
        ctx.font = '10px monospace';
        streams.forEach((stream, i) => {
          stream.y += stream.speed;
          if (stream.y > height + 150) { stream.y = -Math.random() * 200; stream.speed = .4 + Math.random() * 1.1; }
          stream.digits.forEach((digit, j) => {
            const y = stream.y - j * 13;
            if (y < 0 || y > height) return;
            ctx.globalAlpha = .02 + (1 - j / stream.digits.length) * .11;
            ctx.fillStyle = (i % 5 === 0) ? '#ff5968' : '#5298ff';
            ctx.fillText(digit, stream.x, y);
          });
        });
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(draw);
    }
    resize(); draw();
    window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); draw(); }, {passive:true});
  }
  const countdown = document.getElementById('nexus-countdown');
  if (countdown) {
    const eventDate = new Date('2027-01-14T00:00:00+05:30');
    const now = new Date();
    const days = Math.ceil((eventDate - now) / 86400000);
    countdown.textContent = days > 1 ? days + ' DAYS' : days === 1 ? '1 DAY' : days === 0 ? 'TODAY' : 'DATE PASSED';
  }
})();
