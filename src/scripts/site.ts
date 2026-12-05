const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector<HTMLElement>('[data-header]');
let previous = window.scrollY;
function updateHeader() {
  const y = Math.max(0, window.scrollY);
  if (y < 96 || y < previous - 6) header?.removeAttribute('data-away');
  else if (y > previous + 6) header?.setAttribute('data-away', '');
  if (Math.abs(y - previous) > 6 || y < 96) previous = y;
  header?.toggleAttribute('data-scrolled', y > 16);
}
let pendingFrame = 0;
window.addEventListener('scroll', () => {
  if (pendingFrame) return;
  pendingFrame = window.requestAnimationFrame(() => { pendingFrame = 0; updateHeader(); });
}, { passive: true });
updateHeader();

const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
const trigger = document.querySelector<HTMLButtonElement>('[data-open-menu]');
if (typeof menu?.showModal === 'function' && trigger) {
  document.documentElement.classList.add('menu-ready');
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    menu.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', event => {
    if (event.target === menu || (event.target instanceof Element && event.target.closest('a'))) menu.close();
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
    if (event.matches && menu.open) menu.close();
  });
}

for (const group of document.querySelectorAll<HTMLElement>('[data-tabs]')) {
  const list = group.querySelector<HTMLElement>('[data-tab-list]');
  const tabs = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-tab]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls') ?? ''));
  if (!list || tabs.length < 2 || panels.some(panel => !panel)) continue;
  group.dataset.enhanced = '';
  list.setAttribute('role', 'tablist');
  const activate = (index: number, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      const panel = panels[i];
      if (panel) panel.hidden = i !== index;
    });
    if (focus) tabs[index]?.focus();
  };
  const compact = window.matchMedia('(max-width: 760px)');
  const orient = () => list.setAttribute('aria-orientation', compact.matches ? 'horizontal' : 'vertical');
  orient();
  compact.addEventListener('change', orient);
  tabs.forEach((tab, index) => {
    tab.hidden = false;
    tab.setAttribute('role', 'tab');
    const panel = panels[index];
    panel?.setAttribute('role', 'tabpanel');
    panel?.setAttribute('aria-labelledby', tab.id);
    if (panel) panel.tabIndex = 0;
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === (compact.matches ? 'ArrowRight' : 'ArrowDown')) next++;
      else if (event.key === (compact.matches ? 'ArrowLeft' : 'ArrowUp')) next--;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate((next + tabs.length) % tabs.length, true);
    });
  });
  activate(0);
}

if (!motion.matches && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
  const animate = (element: Element, delay = 0) => {
    if (motion.matches) return;
    element.animate([
      { opacity: 0.25, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 550, delay, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
  };
  if (!window.location.hash) document.querySelectorAll('.hero-stage').forEach((el, i) => animate(el, i * 72));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target?.contains(entry.target) && !entry.target.contains(document.activeElement)) animate(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
  motion.addEventListener('change', event => {
    if (event.matches) document.getAnimations().forEach(animation => animation.cancel());
  });
}
