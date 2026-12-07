export function connectDesktopIconDragging(desktop, launchers, mobile, reducedMotion) {
  const icons = [...launchers.querySelectorAll('.launcher')];
  const iconPositions = new Map();
  const margin = 12;
  const gap = 4;
  const columnWidth = 112;
  let notes = [];
  let drag;
  let cancelledClick;
  let cancelTimer;

  function grid() {
    const bounds = desktop.getBoundingClientRect();
    const rowHeight = Math.max(...icons.map(icon => icon.offsetHeight)) + gap;
    return {bounds, rowHeight};
  }

  function place(item, left, top) {
    item.style.left = left + 'px';
    item.style.top = top + 'px';
  }

  function snap(item, preferred, peers, {bounds, rowHeight}) {
    const width = item.offsetWidth;
    const height = item.offsetHeight;
    const occupied = peers.filter(peer => peer !== item && !peer.classList.contains('desktop-grid-overflow'))
      .map(peer => ({left:peer.offsetLeft, top:peer.offsetTop, right:peer.offsetLeft + peer.offsetWidth, bottom:peer.offsetTop + peer.offsetHeight}));
    let closest;
    let minDistance = Infinity;
    for (let left = margin; left + width <= bounds.width - margin; left += columnWidth) {
      for (let top = margin; top + height <= bounds.height - margin; top += rowHeight) {
        const distance = Math.hypot(left - preferred.x, top - preferred.y);
        if (distance >= minDistance || occupied.some(rect => left < rect.right + gap && left + width + gap > rect.left &&
          top < rect.bottom + gap && top + height + gap > rect.top)) continue;
        closest = {x:left, y:top};
        minDistance = distance;
      }
    }
    if (closest) place(item, closest.x, closest.y);
    return closest;
  }

  function pixels(item, position, bounds) {
    return {
      x:position.x / 100 * Math.max(0, bounds.width - item.offsetWidth),
      y:position.y / 100 * Math.max(0, bounds.height - item.offsetHeight)
    };
  }

  function layoutNotes(metrics) {
    const peers = [...icons];
    for (const {card, position} of notes) {
      const preferred = position ? pixels(card, position, metrics.bounds) : {x:metrics.bounds.width, y:margin};
      card.classList.toggle('desktop-grid-overflow', !snap(card, preferred, peers, metrics));
      peers.push(card);
    }
  }

  function layout() {
    if (mobile.matches) return;
    const metrics = grid();
    const {bounds, rowHeight} = metrics;
    const rows = Math.max(1, Math.floor((bounds.height - 2*margin + gap) / rowHeight));
    const peers = [];
    icons.forEach((icon, index) => {
      const position = iconPositions.get(icon);
      const preferred = position ? pixels(icon, position, bounds) : {
        x:margin + Math.floor(index / rows) * columnWidth,
        y:margin + (index % rows) * rowHeight
      };
      icon.classList.toggle('desktop-grid-overflow', !snap(icon, preferred, peers, metrics));
      peers.push(icon);
    });
    layoutNotes(metrics);
  }

  function snapDrop(item, dropped) {
    const metrics = grid();
    const {bounds} = metrics;
    const position = snap(item, {x:dropped.left - bounds.left, y:dropped.top - bounds.top},
      [...icons, ...notes.map(({card}) => card)], metrics);
    if (!position) return null;
    if (!reducedMotion.matches) {
      const after = item.getBoundingClientRect();
      item.animate([{translate:`${dropped.left - after.left}px ${dropped.top - after.top}px`}, {translate:'0px 0px'}],
        {duration:180,easing:'cubic-bezier(.2,.85,.35,1)'});
    }
    return {
      x:100 * position.x / Math.max(1, bounds.width - item.offsetWidth),
      y:100 * position.y / Math.max(1, bounds.height - item.offsetHeight)
    };
  }

  launchers.addEventListener('pointerdown', event => {
    const icon = event.target.closest('.launcher');
    if (mobile.matches || event.button !== 0 || !icon || drag) return;
    icon.getAnimations().forEach(animation => animation.cancel());
    drag = {icon, id:event.pointerId, x:event.clientX, y:event.clientY, left:icon.offsetLeft, top:icon.offsetTop, moved:false};
  });
  for (const type of ['dragstart','contextmenu']) {
    document.addEventListener(type, event => {
      if (event.target.closest('.launcher,.mobile-app,.explorer-file,.start-item,#tasks button')) event.preventDefault();
    });
  }
  window.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const {icon, x, y} = drag;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 6) return;
      drag.moved = true;
      icon.classList.add('launcher-dragging');
      icon.setPointerCapture(event.pointerId);
    }
    const left = Math.max(0, Math.min(desktop.clientWidth - icon.offsetWidth, drag.left + event.clientX - x));
    const top = Math.max(0, Math.min(desktop.clientHeight - icon.offsetHeight, drag.top + event.clientY - y));
    place(icon, left, top);
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const {icon, moved, left, top} = drag;
    if (event.type === 'lostpointercapture' && moved && event.target !== icon) return;
    drag = null;
    if (moved) {
      icon.classList.remove('launcher-dragging');
      const dropped = icon.getBoundingClientRect();
      place(icon, left, top);
      const position = event.type === 'pointerup' && !mobile.matches && snapDrop(icon, dropped);
      if (position) iconPositions.set(icon, position);
      cancelledClick = icon;
      window.clearTimeout(cancelTimer);
      cancelTimer = window.setTimeout(() => { cancelledClick = null; }, 400);
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(type, finish);
  launchers.addEventListener('click', event => {
    if (!event.detail || !cancelledClick?.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    cancelledClick = null;
  }, true);
  window.addEventListener('resize', () => { if (!drag?.moved) layout(); });
  layout();
  return {
    snapDrop,
    setNotes(entries) {
      notes = entries;
      if (!mobile.matches) layoutNotes(grid());
    }
  };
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
