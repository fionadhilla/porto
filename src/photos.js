const stack = document.querySelector('.photo-stack');
const cards = [...stack.querySelectorAll('.photo-card')];
const count = document.querySelector('.photo-count');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const spread = [
  'translate(14%, -12%) rotate(14deg) scale(.96)',
  'translate(-24%, 4%) rotate(-17deg) scale(.92)',
  'translate(23%, 8%) rotate(20deg) scale(.92)',
];
let front = 0;
let shuffling = false;
let gesture;

function fanCards(open) {
  const animations = cards.filter(card => Number(card.dataset.depth) < 3).map(card => {
    const rest = getComputedStyle(card).transform;
    const fan = spread[Number(card.dataset.depth)];
    return card.animate(
      { transform: open ? [rest, fan] : [fan, rest] },
      { duration: open ? 180 : 260, easing: 'cubic-bezier(.22,.7,.3,1)' },
    ).finished;
  });
  return Promise.allSettled(animations);
}

async function showPhoto(index) {
  if (shuffling || index === front) return;
  shuffling = true;
  try {
    if (!reducedMotion.matches) await fanCards(true);
    front = index;
    cards.forEach((card, position) => {
      const depth = (position - front + cards.length) % cards.length;
      card.dataset.depth = depth;
      if (depth === 0) card.removeAttribute('aria-hidden');
      else card.setAttribute('aria-hidden', 'true');
    });
    count.textContent = `${front + 1} / ${cards.length}`;
    if (!reducedMotion.matches) await fanCards(false);
  } finally {
    shuffling = false;
  }
}

function stepPhoto(direction) {
  showPhoto((front + direction + cards.length) % cards.length);
}

stack.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
});

stack.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stack.setPointerCapture(event.pointerId);
});
stack.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = undefined;
  if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;
  const direction = dx < 0 ? 1 : -1;
  stepPhoto(direction);
});
stack.addEventListener('lostpointercapture', () => { gesture = undefined; });
