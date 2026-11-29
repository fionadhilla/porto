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

async function showPhoto(index, drag) {
  if (shuffling || (!drag && index === front)) return;
  shuffling = true;
  let release;
  let promotion;
  try {
    if (!reducedMotion.matches) {
      if (drag) {
        const end = index === front ? 'none' : dragTransform(drag.dx + Math.sign(drag.dx) * stack.clientWidth, drag.dy);
        release = drag.card.animate(
          { transform: [drag.card.style.transform || 'none', end], opacity: [1, index === front ? 1 : 0] },
          { duration: 220, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'forwards' },
        );
        if (index !== front) {
          const nextCard = cards[index];
          promotion = nextCard.animate(
            { transform: [getComputedStyle(nextCard).transform, 'none'] },
            { duration: 300, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' },
          );
        }
        await Promise.allSettled(promotion ? [release.finished, promotion.finished] : [release.finished]);
      } else {
        await fanCards(true);
      }
    }
    if (index === front) return;
    front = index;
    cards.forEach((card, position) => {
      const depth = (position - front + cards.length) % cards.length;
      card.dataset.depth = depth;
      if (depth === 0) card.removeAttribute('aria-hidden');
      else card.setAttribute('aria-hidden', 'true');
    });
    count.textContent = `${front + 1} / ${cards.length}`;
    if (!drag && !reducedMotion.matches) await fanCards(false);
  } finally {
    release?.cancel();
    promotion?.cancel();
    drag?.card.style.removeProperty('transform');
    shuffling = false;
  }
}

function stepPhoto(direction) {
  showPhoto((front + direction + cards.length) % cards.length);
}

stack.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  if (!gesture) stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
});

function dragTransform(dx, dy) {
  const rotation = Math.max(-18, Math.min(18, dx * 0.09));
  return `translate(${dx}px, ${dy}px) rotate(${rotation}deg)`;
}

stack.addEventListener('pointerdown', event => {
  if (shuffling || gesture || !event.isPrimary || event.button !== 0) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, card: cards[front], dx: 0, dy: 0 };
  stack.setPointerCapture(event.pointerId);
});
stack.addEventListener('pointermove', event => {
  if (gesture?.id !== event.pointerId) return;
  gesture.dx = event.clientX - gesture.x;
  gesture.dy = event.clientY - gesture.y;
  if (!reducedMotion.matches) gesture.card.style.transform = dragTransform(gesture.dx, gesture.dy);
});

function finishDrag(event) {
  if (gesture?.id !== event.pointerId) return;
  const drag = gesture;
  gesture = undefined;
  const { dx, dy } = drag;
  const advance = event.type === 'pointerup' && Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy);
  if (!advance && !drag.card.style.transform) return;
  const next = advance ? (front + 1) % cards.length : front;
  showPhoto(next, drag);
}

stack.addEventListener('pointerup', finishDrag);
stack.addEventListener('lostpointercapture', finishDrag);
stack.addEventListener('pointercancel', finishDrag);
