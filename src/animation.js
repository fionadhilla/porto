import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { animate, hover, inView } from 'motion';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export function setupAnimations(splashFinished) {
  const lenis = new Lenis({ autoRaf: true });
  lenis.on('scroll', ScrollTrigger.update);
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      lenis.scrollTo(target, {
        onComplete: () => {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        },
      });
    });
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    let active = true;
    let introAnimation;
    splashFinished.then(() => {
      const hero = document.querySelector('.intro');
      if (!active || hero.getBoundingClientRect().bottom <= 0) return;
      introAnimation = gsap.from('.intro-content > :not([hidden])', {
        opacity: 0.35,
        y: 16,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
      });
    });

    gsap.to('#garden-preview', {
      scale: 1.09,
      ease: 'none',
      scrollTrigger: { trigger: '.intro', start: 'top top', end: 'bottom top', scrub: true },
    });

    gsap.to('.reading-progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true },
    });

    for (const section of document.querySelectorAll('.portfolio-section')) {
      gsap.from(section.querySelector('h2'), {
        opacity: 0.5,
        y: 18,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 90%', once: true },
      });
    }

    const cards = document.querySelectorAll('.portfolio-section .portfolio-card');
    const animations = new Map();
    const hoverAnimations = new Map();
    const stopObserving = inView(cards, card => {
      const animation = animate(card, { opacity: [0.55, 1], y: [20, 0] }, { duration: 0.5 });
      animations.set(card, animation);
    });
    const stopHover = hover(cards, card => {
      hoverAnimations.set(card, animate(card, { translate: '0px -4px' }, { duration: 0.2 }));
      return () => {
        hoverAnimations.set(card, animate(card, { translate: '0px 0px' }, { duration: 0.2 }));
      };
    });

    return () => {
      active = false;
      introAnimation?.revert();
      stopObserving();
      stopHover();
      for (const animation of animations.values()) animation.cancel();
      for (const animation of hoverAnimations.values()) animation.cancel();
      cards.forEach(card => card.style.removeProperty('translate'));
    };
  });

  return lenis;
}
