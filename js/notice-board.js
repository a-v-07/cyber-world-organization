(() => {
  'use strict';
  const board = document.getElementById('notice-board');
  const openButton = document.getElementById('open-notice-board');
  const closeButton = document.getElementById('close-notice-board');
  if (!board || !openButton || !closeButton) return;
  const dialog = board.querySelector('[role="dialog"]');
  let previousFocus = null;

  function openBoard() {
    previousFocus = document.activeElement;
    board.classList.add('is-open');
    board.setAttribute('aria-hidden', 'false');
    document.body.classList.add('notice-board-open');
    closeButton.focus({ preventScroll: true });
  }
  function closeBoard() {
    board.classList.remove('is-open');
    board.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('notice-board-open');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
  }

  openButton.addEventListener('click', openBoard);
  closeButton.addEventListener('click', closeBoard);
  board.addEventListener('click', event => {
    if (event.target === board) closeBoard();
  });
  document.addEventListener('keydown', event => {
    if (!board.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeBoard();
      return;
    }
    if (event.key !== 'Tab' || !dialog) return;
    const focusable = Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(el => el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
