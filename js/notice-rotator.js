(() => {
  const board = document.getElementById('notice-board');
  if (!board || board.dataset.rotatorReady === 'true') return;
  const cards = Array.from(board.querySelectorAll('.notice-card'));
  if (cards.length < 2) return;
  board.dataset.rotatorReady = 'true';

  const shell = board.querySelector('.home-notice-shell');
  const meta = board.querySelector('.notice-meta');
  const count = meta?.querySelector('span:first-child');
  let active = 0;
  let timer = null;

  const status = document.createElement('div');
  status.className = 'notice-rotation-status';
  status.setAttribute('aria-live', 'polite');
  status.innerHTML = '<span class="notice-rotation-count"></span><span class="notice-rotation-dots"></span>';
  shell?.appendChild(status);
  const countLabel = status.querySelector('.notice-rotation-count');
  const dots = status.querySelector('.notice-rotation-dots');

  cards.forEach((card, index) => {
    card.hidden = true;
    card.setAttribute('aria-hidden', 'true');
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'notice-rotation-dot';
    dot.setAttribute('aria-label', 'Show notice ' + (index + 1));
    dot.addEventListener('click', () => { show(index); restart(); });
    dots.appendChild(dot);
  });
  const dotButtons = Array.from(dots.querySelectorAll('button'));

  function show(index) {
    active = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      const visible = i === active;
      card.hidden = !visible;
      card.setAttribute('aria-hidden', String(!visible));
    });
    dotButtons.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === active);
      dot.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
    countLabel.textContent = 'NOTICE ' + String(active + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    if (count) count.innerHTML = '<i></i> ' + String(cards.length).padStart(2, '0') + ' CURRENT NOTICES';
  }
  function restart() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => show(active + 1), 7000);
  }
  board.addEventListener('mouseenter', () => { if (timer) clearInterval(timer); });
  board.addEventListener('mouseleave', restart);
  board.addEventListener('focusin', () => { if (timer) clearInterval(timer); });
  board.addEventListener('focusout', restart);
  show(0);
  restart();
})();