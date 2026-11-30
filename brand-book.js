const book = document.querySelector('.brand-book');
const stage = book.querySelector('.book-stage');
const pages = Array.from(stage.querySelectorAll('.file-card'));
const toolbar = book.querySelector('.book-toolbar');
const binding = book.querySelector('.book-binding');
const pagination = toolbar.querySelector('.book-pagination');
const previous = toolbar.querySelector('[data-turn="-1"]');
const next = toolbar.querySelector('[data-turn="1"]');
const progress = pagination.querySelector('output');
const viewButtons = Array.from(toolbar.querySelectorAll('[data-book-view]'));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let turn = null;

function renderBook() {
  const bound = book.dataset.layout === 'bound';
  pages.forEach((page, index) => { page.hidden = bound && index !== current; });
  pagination.hidden = !bound;
  binding.hidden = !bound;
  previous.disabled = current === 0;
  next.disabled = current === pages.length - 1;
  progress.value = `${current + 1} / ${pages.length}`;
  progress.setAttribute('aria-label', `第 ${current + 1} 页，共 ${pages.length} 页`);
  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.bookView === book.dataset.layout));
  }
}

function finishTurn() {
  if (!turn) return;
  const { layer, animation, origin } = turn;
  turn = null;
  animation.cancel();
  layer.remove();
  stage.style.minHeight = '';
  renderBook();
  if (origin === document.activeElement && origin.disabled) {
    (origin === next ? previous : next).focus({preventScroll: true});
  }
}

function turnPage(step, origin) {
  const target = current + step;
  if (turn || target < 0 || target >= pages.length) return;
  const from = pages[current];
  const to = pages[target];
  current = target;
  if (reduceMotion.matches) {
    renderBook();
    if (origin.disabled) (origin === next ? previous : next).focus({preventScroll: true});
    return;
  }

  to.hidden = false;
  stage.style.minHeight = `${stage.offsetHeight}px`;
  const layer = document.createElement('div');
  layer.className = 'page-turn';
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  const sheet = (step > 0 ? from : to).cloneNode(true);
  const back = document.createElement('div');
  back.className = 'page-turn-back';
  layer.append(sheet, back);
  stage.append(layer);
  (step > 0 ? from : to).hidden = true;

  const keyframes = [
    { transform: 'rotateY(0deg)', opacity: 1 },
    { transform: 'rotateY(-87deg)', opacity: 1, offset: .56 },
    { transform: 'rotateY(-137deg)', opacity: 0 },
  ];
  const animation = layer.animate(keyframes, {
    duration: 550,
    easing: 'cubic-bezier(.48,.04,.29,1)',
    direction: step > 0 ? 'normal' : 'reverse',
    fill: 'both',
  });
  turn = { layer, animation, origin };
  animation.addEventListener('finish', finishTurn, { once: true });
}

for (const button of viewButtons) {
  button.addEventListener('click', () => {
    finishTurn();
    book.dataset.layout = button.dataset.bookView;
    renderBook();
  });
}
previous.addEventListener('click', () => turnPage(-1, previous));
next.addEventListener('click', () => turnPage(1, next));

book.dataset.layout = 'bound';
renderBook();
toolbar.hidden = false;
