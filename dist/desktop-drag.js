export function connectDesktopIconDragging(desktop, launchers, mobile) {
  const placed = new Map();
  let drag;
  let cancelledClick;
  let cancelTimer;

  function place(icon, left, top) {
    const bounds = desktop.getBoundingClientRect();
    icon.style.left = Math.max(bounds.left, Math.min(left, bounds.right - icon.offsetWidth)) + 'px';
    icon.style.top = Math.max(bounds.top, Math.min(top, bounds.bottom - icon.offsetHeight)) + 'px';
  }

  launchers.addEventListener('pointerdown', event => {
    const icon = event.target.closest('.launcher');
    if (mobile.matches || event.button !== 0 || !icon || drag) return;
    const rect = icon.getBoundingClientRect();
    drag = {icon, id:event.pointerId, x:event.clientX, y:event.clientY, rect, moved:false};
  });
  for (const type of ['dragstart','contextmenu']) {
    document.addEventListener(type, event => {
      if (event.target.closest('.launcher,.mobile-app,.explorer-file,.start-item,#tasks button')) event.preventDefault();
    });
  }
  window.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const {icon, x, y, rect} = drag;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 6) return;
      drag.moved = true;
      if (!placed.has(icon)) {
        const slot = document.createElement('span');
        slot.setAttribute('aria-hidden', 'true');
        slot.style.height = rect.height + 'px';
        icon.before(slot);
        placed.set(icon, slot);
        icon.style.width = rect.width + 'px';
        icon.classList.add('launcher-placed');
      }
      icon.classList.add('launcher-dragging');
      icon.setPointerCapture(event.pointerId);
    }
    place(icon, rect.left + event.clientX - x, rect.top + event.clientY - y);
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    if (drag.moved) {
      drag.icon.classList.remove('launcher-dragging');
      cancelledClick = drag.icon;
      window.clearTimeout(cancelTimer);
      cancelTimer = window.setTimeout(() => { cancelledClick = null; }, 400);
    }
    drag = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(type, finish);
  launchers.addEventListener('click', event => {
    if (!event.detail || !cancelledClick?.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    cancelledClick = null;
  }, true);
  function fitPlacedIcons() {
    if (mobile.matches) {
      drag = null;
      for (const [icon, slot] of placed) {
        icon.classList.remove('launcher-placed', 'launcher-dragging');
        for (const property of ['left','top','width']) icon.style.removeProperty(property);
        slot.remove();
      }
      placed.clear();
      return;
    }
    for (const icon of placed.keys()) {
      const {left, top} = icon.getBoundingClientRect();
      place(icon, left, top);
    }
  }
  window.addEventListener('resize', fitPlacedIcons);
}

function placeMobileItem(item, bounds, left, top) {
  const rect = item.getBoundingClientRect();
  const x = parseFloat(item.style.getPropertyValue('--mobile-drag-x')) || 0;
  const y = parseFloat(item.style.getPropertyValue('--mobile-drag-y')) || 0;
  left = Math.max(bounds.left, Math.min(left, bounds.right - rect.width));
  top = Math.max(bounds.top, Math.min(top, bounds.bottom - rect.height));
  item.style.setProperty('--mobile-drag-x', left - rect.left + x + 'px');
  item.style.setProperty('--mobile-drag-y', top - rect.top + y + 'px');
}

export function connectMobileDragging({root, mobile, selector, boundsFor, onDrop}) {
  let drag;
  let cancelledClick;
  let cancelTimer;

  root.addEventListener('pointerdown', event => {
    const item = event.target.closest(selector);
    if (!mobile.matches || !item || event.button !== 0 || drag || event.target.closest('[data-trash-sticky]')) return;
    item.getAnimations().forEach(animation => animation.cancel());
    drag = {item, id:event.pointerId, x:event.clientX, y:event.clientY, rect:item.getBoundingClientRect(), moved:false};
  });
  window.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const {item, x, y, rect} = drag;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 6) return;
      drag.moved = true;
      item.classList.add('mobile-item-dragging');
      item.setPointerCapture(event.pointerId);
    }
    placeMobileItem(item, boundsFor(item), rect.left + event.clientX - x, rect.top + event.clientY - y);
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const {item, moved} = drag;
    if (event.type === 'lostpointercapture' && moved && event.target !== item) return;
    drag = null;
    if (!moved) return;
    item.classList.remove('mobile-item-dragging');
    cancelledClick = item;
    clearTimeout(cancelTimer);
    cancelTimer = setTimeout(() => { cancelledClick = null; }, 400);
    onDrop(item, event.type === 'pointerup');
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(type, finish);
  root.addEventListener('click', event => {
    if (!event.detail || !cancelledClick?.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    cancelledClick = null;
  }, true);
}
