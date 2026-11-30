const contactPill = document.querySelector('.contact-pill');
const wechatButton = contactPill?.querySelector('.pill-wechat');
const wechatDialog = document.getElementById('wechat-contact');
const contactDialog = document.getElementById('dock-contact-value');
let contactTrigger;

const siteFooter = contactPill?.closest('.site-footer');
if (siteFooter) {
  const slot = contactPill.parentElement;
  const footerPages = siteFooter.querySelector('.footer-pages');
  const root = document.scrollingElement;
  let frame;

  function syncDock() {
    frame = undefined;
    const maxScroll = root.scrollHeight - root.clientHeight;
    const atEnd = maxScroll > 0 && maxScroll - root.scrollTop <= 2;

    if (atEnd) {
      const bounds = slot.getBoundingClientRect();
      siteFooter.style.setProperty('--dock-left', bounds.left + 'px');
      siteFooter.style.setProperty('--dock-bottom', (root.clientHeight - bounds.bottom) + 'px');
    } else if (footerPages.contains(document.activeElement)) {
      contactPill.querySelector('.pill-home').focus({preventScroll: true});
    }

    siteFooter.dataset.dock = atEnd ? 'footer' : 'center';
    footerPages.inert = !atEnd;
  }

  function scheduleDock() {
    if (frame === undefined) frame = requestAnimationFrame(syncDock);
  }

  syncDock();
  requestAnimationFrame(() => siteFooter.setAttribute('data-dock-ready', ''));
  window.addEventListener('scroll', scheduleDock, {passive: true});
  window.addEventListener('resize', scheduleDock);
  window.addEventListener('pageshow', scheduleDock);
  const layout = new ResizeObserver(scheduleDock);
  layout.observe(document.body);
  layout.observe(siteFooter);
}

document.querySelector('.footer-top')?.addEventListener('click', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({top: 0, behavior: reduceMotion ? 'instant' : 'smooth'});
  document.querySelector('header a')?.focus({preventScroll: true});
});

if (wechatButton && wechatDialog) {
  wechatButton.addEventListener('click', () => {
    wechatDialog.showModal();
  });
  wechatDialog.addEventListener('close', () => {
    wechatButton.focus({ preventScroll: true });
  });
}

if (contactPill && contactDialog) {
  const title = contactDialog.querySelector('h2');
  const value = contactDialog.querySelector('.contact-value');
  const touchLayout = window.matchMedia('(hover: none)');
  for (const action of contactPill.querySelectorAll('.pill-phone, .pill-email')) {
    action.addEventListener('click', event => {
      if (!touchLayout.matches && event.pointerType !== 'touch') return;
      event.preventDefault();
      contactTrigger = action;
      title.textContent = action.getAttribute('aria-label');
      value.href = action.href;
      value.textContent = action.querySelector('.pill-caption').textContent;
      contactDialog.showModal();
    });
  }
  contactDialog.addEventListener('close', () => {
    contactTrigger?.focus({ preventScroll: true });
  });
}

for (const dialog of [wechatDialog, contactDialog].filter(Boolean)) {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
