const desktopLines = [
  'Hiring in Sabah? Take a look at Croc on Tree.',
  'Try Lofee for a little lo-fi, or open Music to hear a few tracks.',
  'Write something in Notepad, then pin it to the wallpaper.'
];
const windowLines = {
  welcome:'Welcome to KJ OS! Open Projects to see what Kai Jian has built.',
  about:'This is where you can read about Kai Jian, from Sandakan to Kuching and beyond.',
  projects:'Each file here opens a project. Pick one and I can tell you more about it.',
  resume:'You can read Kai Jian’s résumé here or download the PDF.',
  contact:'Have a project in mind? This window has Kai Jian’s email.',
  music:'Pick a track and I’ll keep you company while it plays.',
  notepad:'Write a note here. Pin it as a sticky if you want to keep it on the wallpaper.',
  reminders:'Click below the list, type a to-do, and press Enter. The circles mark things done.',
  bin:'Dropped a sticky by accident? Restore it from here.',
  look:'Look can turn a receipt into a shared bill and help you track who owes what.',
  'pak-kopi':'Pak Kopi connects customer orders with the staff and admin dashboards.',
  soy:'Kai Jian built this site for his mum’s handmade crochet bags and charms.',
  'hear-me-out':'Explore the globe, pick a city, and tune in to its local radio.',
  'croc-on-tree':'Croc on Tree helps you find jobs across Sabah. You can browse by district.',
  lofee:'Try a lo-fi sample here, or open the full Lofee studio to make a track.'
};
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const WIDTH = 76;
const HEIGHT = 82;
const WALK_SPEED = 82;
const lastFor = text => Math.max(9500, text.length * 100);

export function connectPet(desktop, getWindows) {
  const pet = desktop.querySelector('.desktop-pet');
  const bubble = pet.querySelector('.speech');
  const announcement = desktop.querySelector('.pet-announcement');
  const small = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let x, feet, perch, drag, fall, target, dropHighlight;
  let scale = 1;
  let pose = 'idle';
  let until = performance.now() + 3500;
  let lastFrame = performance.now();
  let lastInput = lastFrame;
  let nextNap = lastFrame + 60000;
  let nextChat = lastFrame + 21000;
  let speechEnd = 0;
  let nextLine = 0;
  let ignoreClickUntil = 0;

  function setPose(next, now, duration = 0) {
    if (pose !== next) pet.dataset.pose = next;
    pose = next;
    until = now + duration;
  }

  function say(message, now) {
    bubble.textContent = message;
    bubble.hidden = false;
    announcement.textContent = message;
    speechEnd = now + lastFor(message);
  }

  function hideSpeech() {
    bubble.hidden = true;
    speechEnd = 0;
  }

  function roof(state) {
    if (state.status !== 'open' || state.el.hidden || state.el.classList.contains('maximized')) return null;
    const top = state.el.offsetTop;
    const width = state.el.offsetWidth;
    return top >= 28 && width >= WIDTH ? {left:state.el.offsetLeft, top, width} : null;
  }

  function roofAt(pointerY) {
    let best = null;
    for (const state of getWindows()) {
      const edge = roof(state);
      if (!edge || (best && best.state.order > state.order)) continue;
      if (x < edge.left - 7 || x > edge.left + edge.width + 7) continue;
      if ((pointerY >= edge.top - 60 && pointerY <= edge.top + 14) ||
          (feet >= edge.top - 30 && feet <= edge.top + 37)) best = {state, edge};
    }
    return best;
  }

  function highlight(state) {
    if (state === dropHighlight) return;
    dropHighlight?.el.classList.remove('pet-perch-target');
    state?.el.classList.add('pet-perch-target');
    dropHighlight = state;
  }

  function positionPet(edge) {
    const width = desktop.clientWidth;
    const height = desktop.clientHeight;
    const half = WIDTH * scale / 2;
    x = clamp(x, half, Math.max(half, width - half));
    feet = clamp(feet, HEIGHT * scale, height);
    pet.style.setProperty('--pet-size', String(scale));
    pet.style.left = (x - half) + 'px';
    pet.style.top = (feet - HEIGHT * scale) + 'px';
    if (bubble.hidden) return;

    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const top = feet - HEIGHT * scale;
    let bx = clamp(x - bw / 2, 6, width - bw - 6);
    let by = top - bh - 5;
    if (by < 4) {
      by = clamp(top, 5, height - bh - 5);
      if (edge && edge.top >= bh + 8) {
        const beside = x + half + bw + 12 <= width ? x + half + 8 : x - half - bw - 8;
        bx = clamp(beside, 6, width - bw - 6);
        by = edge.top - bh - 4;
      } else if (edge && edge.left >= bw + 12) bx = edge.left - bw - 6;
      else if (edge && width - edge.left - edge.width >= bw + 12) bx = edge.left + edge.width + 6;
      else by = 4;
    }
    bubble.style.left = (bx - x + half) + 'px';
    bubble.style.top = (by - top) + 'px';
  }

  function land(now) {
    setPose('land', now, 440);
  }

  function dropToFloor(now, direction = 0) {
    const height = desktop.clientHeight;
    perch = null;
    hideSpeech();
    if (reduced.matches || height - feet < 6) {
      feet = height;
      scale = 1;
      land(now);
      return;
    }
    fall = {start:now, x, feet, scale, distance:height - feet, direction};
    fall.duration = clamp(Math.sqrt(fall.distance / 690) * 1000, 240, 1000);
    setPose('fall', now);
  }

  function walk(goal, now) {
    target = goal;
    const direction = target - (perch ? perch.offset : x);
    pet.dataset.direction = direction < 0 ? 'left' : 'right';
    setPose('walk', now);
  }

  function reached(current, delta) {
    const distance = target - current;
    return Math.abs(distance) <= delta ? target : current + Math.sign(distance) * delta;
  }

  function sitOnWindow(now) {
    const message = windowLines[perch.state.id] ?? 'This looks like a good place to sit for a while.';
    perch.stage = 'sit';
    setPose('sit', now, lastFor(message) + 1100);
    say(message, now);
  }

  function followWindow(edge, now, delta) {
    scale = Math.min(1, edge.top / HEIGHT);
    const margin = WIDTH * scale / 2 + 2;
    const end = edge.width - margin;
    perch.offset = clamp(perch.offset, margin, end);
    target = clamp(target ?? perch.offset, margin, end);
    feet = edge.top + 1;
    x = edge.left + perch.offset;
    if (pose === 'land' && now >= until) {
      if (reduced.matches) sitOnWindow(now);
      else {
        perch.stage = 'explore';
        walk(perch.offset < edge.width / 2 ? edge.width * .67 : edge.width * .33, now);
      }
    } else if (pose === 'walk') {
      perch.offset = reached(perch.offset, delta);
      x = edge.left + perch.offset;
      if (perch.offset === target) {
        if (perch.stage === 'leaving') dropToFloor(now, perch.offset < edge.width / 2 ? -1 : 1);
        else sitOnWindow(now);
      }
    } else if (pose === 'sit' && now >= until && !reduced.matches) {
      perch.stage = 'leaving';
      walk(perch.offset < edge.width / 2 ? margin : end, now);
    }
  }

  function roam(now, delta) {
    const width = desktop.clientWidth;
    const height = desktop.clientHeight;
    if (pose === 'fall') {
      const progress = clamp((now - fall.start) / fall.duration, 0, 1);
      x = fall.x + fall.direction * (WIDTH / 2 + 28) * progress;
      feet = fall.feet + (height - fall.feet) * progress ** 2 - (fall.direction ? Math.sin(progress * Math.PI) * 13 : 0);
      scale = fall.scale + (1 - fall.scale) * progress;
      if (progress === 1) land(now);
      return;
    }
    scale = 1;
    feet = height;
    if (pose === 'walk') {
      target = clamp(target, WIDTH / 2, width - WIDTH / 2);
      x = reached(x, delta);
      if (x === target) setPose('idle', now, 2300 + Math.random() * 2800);
      return;
    }
    if (now < until) return;
    if (pose === 'sleep' || pose === 'land') {
      setPose('idle', now, 2100);
    } else if (now >= nextNap && now - lastInput >= 60000) {
      nextNap = now + 48000;
      hideSpeech();
      setPose('sleep', now, 12000);
    } else if (now >= nextChat) {
      nextChat = now + 31000;
      const message = desktopLines[nextLine++ % desktopLines.length];
      say(message, now);
      setPose('sit', now, lastFor(message));
    } else if (!reduced.matches) {
      const direction = x < width * .26 ? 1 : x > width * .74 ? -1 : Math.random() < .5 ? 1 : -1;
      walk(clamp(x + direction * (115 + Math.random() * 270), WIDTH / 2, width - WIDTH / 2), now);
    }
  }

  function update(now) {
    const delta = Math.min(40, now - lastFrame) / 1000 * WALK_SPEED;
    lastFrame = now;
    requestAnimationFrame(update);
    if (small.matches || document.hidden) return;
    if (x === undefined) x = desktop.clientWidth * .82;
    if (speechEnd && now >= speechEnd) hideSpeech();
    let edge = perch && roof(perch.state);
    if (!drag && perch && !edge) dropToFloor(now);
    if (!drag && perch) followWindow(edge, now, delta);
    else if (!drag) roam(now, delta);
    if (!perch) edge = null;
    positionPet(edge);
  }

  function wake() {
    lastInput = performance.now();
    if (pose === 'sleep') setPose('idle', lastInput, 2900);
  }

  pet.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    pet.setPointerCapture(event.pointerId);
  });
  pet.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x,event.clientY - drag.y) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      perch = null;
      hideSpeech();
      setPose('drag', performance.now());
      desktop.classList.add('holding-penguin');
    }
    const surface = desktop.getBoundingClientRect();
    scale = 1;
    x = event.clientX - surface.left - WIDTH * .22;
    feet = event.clientY - surface.top + HEIGHT * .63;
    highlight(roofAt(event.clientY - surface.top)?.state);
    positionPet(null);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    desktop.classList.remove('holding-penguin');
    highlight(null);
    if (!moved) return;
    const now = performance.now();
    ignoreClickUntil = now + 300;
    const candidate = event.type === 'pointerup' && roofAt(event.clientY - desktop.getBoundingClientRect().top);
    if (!candidate) {
      dropToFloor(now);
      return;
    }
    perch = {state:candidate.state, offset:x - candidate.edge.left, stage:'arrive'};
    target = undefined;
    land(now);
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) pet.addEventListener(type, release);
  pet.onclick = event => {
    const now = performance.now();
    if (event.detail && now < ignoreClickUntil) return;
    wake();
    if (perch) sitOnWindow(now);
    else if (pose !== 'fall') {
      const greeting = 'Hi there! Pick me up and drop me on the top edge of a window.';
      setPose('idle', now, lastFor(greeting));
      say(greeting, now);
    }
  };
  for (const type of ['pointerdown','pointermove','keydown']) document.addEventListener(type, wake, {passive:true});
  reduced.addEventListener('change', () => {
    if (reduced.matches && pose === 'walk') {
      const now = performance.now();
      if (perch) sitOnWindow(now);
      else setPose('idle', now, 2300);
    }
  });
  requestAnimationFrame(update);
}
