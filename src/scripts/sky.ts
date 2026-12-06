// The moving sky (the home page hero or an inner-page banner) moves only with
// motion allowed, only while it is on screen, and stops for good when the
// visitor presses pause. On the home page, scrolling makes the plane climb
// away: the hero's scroll position is written to --p (0 to 1).
const sky = document.querySelector<HTMLElement>('[data-sky]');
const pause = sky?.querySelector<HTMLButtonElement>('[data-sky-pause]');
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
if (sky && pause) {
  const label = pause.querySelector('.visually-hidden');
  const setPaused = (on: boolean) => {
    sky.classList.toggle('is-paused', on);
    pause.setAttribute('aria-pressed', String(on));
    if (label) label.textContent = on ? 'Play the moving background' : 'Pause the moving background';
  };
  pause.addEventListener('click', () => setPaused(!sky.classList.contains('is-paused')));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => sky.classList.toggle('is-away', !e.isIntersecting)).observe(sky);
  }

  if (sky.hasAttribute('data-sky-climb')) {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = Math.min(1, Math.max(0, window.scrollY / sky.offsetHeight));
        sky.style.setProperty('--p', p.toFixed(4));
      });
    };
    const arm = () => {
      if (still.matches) { window.removeEventListener('scroll', onScroll); sky.style.removeProperty('--p'); return; }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    };
    still.addEventListener('change', arm);
    arm();
  }
}
