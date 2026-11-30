(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cover = document.querySelector('.scroll-preview .desk-cover');
  let frame = 0;

  function updateCover() {
    frame = 0;
    if (reducedMotion.matches) {
      cover.style.removeProperty('--cover-progress');
      return;
    }
    const distance = Math.max(175, cover.offsetHeight * .75);
    const progress = Math.max(0, Math.min(1, window.scrollY / distance));
    cover.style.setProperty('--cover-progress', progress);
  }

  if (cover) {
    function scheduleCover() {
      if (!frame) frame = requestAnimationFrame(updateCover);
    }
    window.addEventListener('scroll', scheduleCover, {passive: true});
    window.addEventListener('resize', scheduleCover);
    window.addEventListener('pageshow', scheduleCover);
    reducedMotion.addEventListener('change', scheduleCover);
    updateCover();
  }

  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const awaiting = [...document.querySelectorAll('[data-reveal]')].filter(block => {
    const bounds = block.getBoundingClientRect();
    return !bounds.height || bounds.top >= window.innerHeight;
  });

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('awaiting-scroll');
      observer.unobserve(target);
    }
  }, {rootMargin: '0px 0px -8px 0px'});

  for (const block of awaiting) {
    block.classList.add('awaiting-scroll');
    observer.observe(block);
  }

  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    for (const block of awaiting) block.classList.remove('awaiting-scroll');
  });
})();
