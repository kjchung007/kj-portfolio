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
  launchers.addEventListener('dragstart', event => {
    if (!mobile.matches && event.target.closest('.launcher')) event.preventDefault();
  });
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
