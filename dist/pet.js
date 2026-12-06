const desktopLines = [
  ['Hiring in Sabah?\nTry Croc on Tree.', 'croc-on-tree'],
  ['Make your own lo-fi in Lofee.', 'lofee'],
  ['See my mum’s crochet at SOY.', 'soy'],
  ['Pin a note to the wallpaper.']
];
const windowLines = {
  welcome:'Welcome to KJ OS!\nOpen Projects to look around.',
  about:'Meet Kai Jian.\nFrom Sandakan to Kuching.',
  projects:'Pick a project to explore.',
  resume:'Read or download my résumé.',
  contact:'Have a project in mind?\nMy email is here.',
  music:'Pick a track. I’ll keep you company.',
  notepad:'Jot something down.\nPin it as a sticky note.',
  reminders:'Type a to-do.\nPress Enter to add it.',
  bin:'Deleted a sticky by accident?\nYou can restore it here.',
  look:'Scan a receipt.\nSplit the bill with friends.',
  'pak-kopi':'Explore the brand.\nTry the ordering app.',
  soy:'See my mum’s handmade crochet.',
  'hear-me-out':'Pick a city.\nHear a local radio station.',
  'croc-on-tree':'Looking for work in Sabah?\nBrowse jobs by district.',
  lofee:'Try making a lo-fi track.'
};
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const WIDTH = 76;
const HEIGHT = 82;
const WALK_SPEED = 53;
const lastFor = text => Math.max(9500, text.length * 100);

export function connectPet(desktop, getWindows, projects) {
  const pet = desktop.querySelector('.desktop-pet');
  const handle = pet.querySelector('.pet-grab');
  const bubble = pet.querySelector('.speech');
  const speechCopy = bubble.querySelector('.speech-copy');
  const projectButton = bubble.querySelector('.speech-project');
  const projectLogo = projectButton.querySelector('img');
  const chat = bubble.querySelector('.pet-chat');
  const closeButton = chat.querySelector('.pet-chat-close');
  const form = chat.querySelector('.pet-question');
  const input = form.elements.question;
  const send = form.querySelector('[type="submit"]');
  const answer = chat.querySelector('.pet-answer');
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

  function say(message, now, projectId) {
    speechCopy.hidden = false;
    speechCopy.textContent = message;
    const project = projects.get(projectId);
    projectButton.hidden = !project;
    if (project) {
      projectLogo.src = 'assets/' + project.icon;
      projectButton.dataset.open = project.id;
      projectButton.setAttribute('aria-label', 'Open ' + project.name);
      projectButton.title = 'Open ' + project.name;
    } else delete projectButton.dataset.open;
    bubble.hidden = false;
    announcement.textContent = message;
    speechEnd = now + lastFor(message);
  }

  function hideSpeech() {
    bubble.hidden = true;
    speechEnd = 0;
  }

  function closeChat(restoreFocus = false) {
    if (chat.hidden) return;
    chat.hidden = true;
    bubble.classList.remove('speech-chat');
    handle.setAttribute('aria-expanded', 'false');
    hideSpeech();
    const now = performance.now();
    nextChat = now + 21000;
    setPose('sit', now, 2200);
    if (restoreFocus) handle.focus({preventScroll:true});
  }

  function openChat(now, keyboard) {
    speechCopy.hidden = true;
    projectButton.hidden = true;
    speechEnd = 0;
    handle.setAttribute('aria-expanded', 'true');
    bubble.classList.add('speech-chat');
    chat.hidden = false;
    bubble.hidden = false;
    const edge = perch && roof(perch.state);
    if (!small.matches) {
      if (!edge || edge.top < bubble.offsetHeight + HEIGHT + 16) {
        perch = null;
        fall = null;
        scale = 1;
        feet = desktop.clientHeight;
      }
      if (x === undefined) x = desktop.clientWidth * .82;
      positionPet(perch ? edge : null);
    }
    setPose('sit', now, 0);
    if (!small.matches || keyboard) input.focus({preventScroll:true});
  }

  closeButton.onclick = () => closeChat(true);
  pet.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || chat.hidden) return;
    event.stopPropagation();
    closeChat(true);
  });
  document.addEventListener('pointerdown', event => {
    if (!pet.contains(event.target)) closeChat();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || send.disabled) return;
    send.disabled = true;
    answer.textContent = 'Thinking…';
    try {
      const response = await fetch('/api/ask', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question}),
        signal:AbortSignal.timeout(18000)
      });
      const result = await response.json();
      if (response.ok && typeof result.answer === 'string') {
        answer.textContent = result.answer;
        if (input.value.trim() === question) input.value = '';
      } else {
        answer.textContent = result.error || 'I couldn’t get an answer. Try again in a moment.';
      }
    } catch {
      answer.textContent = 'I couldn’t reach the chat. Try again, or open Contact.';
    } finally {
      send.disabled = false;
    }
  });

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
    let by = top - bh - 12;
    let tail = 'bottom';
    if (!chat.hidden) {
      by = clamp(by, 5, height - bh - 5);
      const windows = getWindows().filter(state => state.status === 'open' && !state.el.hidden)
        .map(({el}) => ({left:el.offsetLeft, right:el.offsetLeft + el.offsetWidth,
          top:el.offsetTop, bottom:el.offsetTop + el.offsetHeight}));
      const xs = [bx, ...windows.flatMap(win => [win.left - bw - 8, win.right + 8])];
      const ys = [by, ...windows.flatMap(win => [win.top - bh - 8, win.bottom + 8])];
      let best = Infinity;
      let placement;
      for (const left of xs) {
        for (const upper of ys) {
          if (left < 6 || left + bw > width - 6 || upper < 5 || upper + bh > height - 5) continue;
          if (windows.some(win => left < win.right && left + bw > win.left && upper < win.bottom && upper + bh > win.top)) continue;
          if (left < x + half + 4 && left + bw > x - half - 4 && upper + bh > top - 6) continue;
          const distance = Math.hypot(left - bx, upper - by);
          if (distance >= best) continue;
          best = distance;
          placement = {left, upper};
        }
      }
      if (placement) {
        bx = placement.left;
        by = placement.upper;
        if (by + bh > top - 6) tail = bx >= x ? 'left' : 'right';
      }
    }
    if (by < 4) {
      by = clamp(top, 5, height - bh - 5);
      if (edge && edge.top >= bh + 8) {
        const beside = x + half + bw + 12 <= width ? x + half + 8 : x - half - bw - 8;
        bx = clamp(beside, 6, width - bw - 6);
        by = edge.top - bh - 4;
        tail = bx >= x ? 'left' : 'right';
      } else if (edge && edge.left >= bw + 14) {
        bx = edge.left - bw - 12;
        tail = 'right';
      } else if (edge && width - edge.left - edge.width >= bw + 14) {
        bx = edge.left + edge.width + 12;
        tail = 'left';
      } else {
        bx = clamp(x + half + 12, 6, width - bw - 6);
        by = 4;
        tail = bx >= x ? 'left' : 'right';
      }
    }
    bubble.dataset.tail = tail;
    const tip = tail === 'bottom' ? clamp(x - bx, 13, bw - 13) : clamp(top + HEIGHT * scale * .45 - by, 12, bh - 12);
    bubble.style.setProperty('--speech-tip', tip + 'px');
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
    const message = windowLines[perch.state.id] ?? 'A nice spot to sit for a bit.';
    perch.stage = 'sit';
    setPose('sit', now, lastFor(message) + 1100);
    say(message, now, perch.state.id);
  }

  function talkOnDesktop(now) {
    nextChat = now + 31000;
    const [message, projectId] = desktopLines[nextLine++ % desktopLines.length];
    setPose('sit', now, lastFor(message));
    say(message, now, projectId);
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
      talkOnDesktop(now);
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
    if (!chat.hidden) {
      const edge = perch && roof(perch.state);
      if (edge) {
        x = edge.left + perch.offset;
        feet = edge.top + 1;
      } else {
        perch = null;
        scale = 1;
        feet = desktop.clientHeight;
      }
      positionPet(edge);
      return;
    }
    if (speechEnd && (bubble.matches(':hover') || bubble.contains(document.activeElement))) {
      speechEnd = Math.max(speechEnd, now + 1300);
      until = Math.max(until, speechEnd);
    }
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

  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag || small.matches) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x,event.clientY - drag.y) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      perch = null;
      closeChat();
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
  for (const type of ['pointerup','pointercancel','lostpointercapture']) handle.addEventListener(type, release);
  handle.onclick = event => {
    const now = performance.now();
    if (event.detail && now < ignoreClickUntil) return;
    wake();
    if (chat.hidden) openChat(now, event.detail === 0);
    else closeChat(true);
  };
  for (const type of ['pointerdown','pointermove','keydown']) document.addEventListener(type, wake, {passive:true});
  reduced.addEventListener('change', () => {
    if (chat.hidden && reduced.matches && pose === 'walk') {
      const now = performance.now();
      if (perch) sitOnWindow(now);
      else setPose('idle', now, 2300);
    }
  });
  requestAnimationFrame(update);
}
