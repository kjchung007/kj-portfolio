import { showAnswerBullets, showPortfolioOverview, showReplyAction, splitAnswer } from './pet-replies.js?v=quick-actions';

const desktopLines = [
  ['I wonder what Kai Jian’s\nworking on today.'],
  ['Hiring in Sabah?\nTry Croc on Tree.', 'croc-on-tree'],
  ['A little swim sounds\nlovely right now.'],
  ['Make your own lo-fi in Lofee.', 'lofee'],
  ['I like looking up at the stars.\nThey make the desktop feel bigger.', null, 'night'],
  ['See my mum’s crochet at SOY.', 'soy'],
  ['I’m keeping this little corner\nwarm for you.'],
  ['My hat and I are taking\na little break.'],
  ['If you need a quiet minute,\nyou can sit with me.'],
  ['The water looks so still.\nI could watch it for ages.'],
  ['A quiet evening looks good\non Sandakan.', null, 'dusk']
];
const swimLines = [
  'Ooh, a little pool!',
  'Paddle, paddle… float.',
  'My hat’s still dry. Mostly.',
  'I’m making very small waves.',
  'Hello, little bubbles.'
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
const SWIM_SPEED = 65;
const lastFor = text => Math.max(9500, text.length * 100);

export function connectPet(desktop, getWindows, projects, minimizeWindow, getSelection, playSplash) {
  const pet = desktop.querySelector('.desktop-pet');
  const handle = pet.querySelector('.pet-grab');
  const bubble = pet.querySelector('.speech');
  const poolEffects = desktop.querySelector('.pool-effects');
  const speechCopy = bubble.querySelector('.speech-copy');
  const projectButton = bubble.querySelector('.speech-project');
  const projectLogo = projectButton.querySelector('img');
  const chat = bubble.querySelector('.pet-chat');
  const closeButton = chat.querySelector('.pet-chat-close');
  const chatHeading = chat.querySelector('.pet-chat-heading');
  const form = chat.querySelector('.pet-question');
  const input = form.elements.question;
  const send = form.querySelector('[type="submit"]');
  const answer = chat.querySelector('.pet-answer');
  const reply = chat.querySelector('.pet-reply');
  const details = chat.querySelector('.pet-details');
  const actions = chat.querySelector('.pet-reply-actions');
  const landingLine = chat.querySelector('.pet-landing-line');
  const thinkingDots = chat.querySelector('.pet-thinking-dots');
  const announcement = desktop.querySelector('.pet-announcement');
  const small = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let x, feet, perch, drag, fall, target, dropHighlight, entrance;
  let swimGoal;
  let nextSwimBubble = 0;
  let splashedSelection;
  let nextSwimLine = 0;
  let nextSwimTalk = 0;
  let mobileX, mobileGoal;
  let mobileLift = 0;
  let mobileFall;
  let replyState = 'ready';
  let previousTopic;
  let nextThinkingLine = 0;
  let thinkingTimer;
  let asleepUntil = 0;
  let sleepTimer;
  let chatAnchor, chatDrag;
  let scale = 1;
  let pose = 'idle';
  let until = performance.now() + 3500;
  let lastFrame = performance.now();
  let lastInput = lastFrame;
  let nextNap = lastFrame + 60000;
  let nextChat = lastFrame + 21000;
  let speechEnd = 0;
  let speechScene;
  let nextLine = 0;
  let ignoreClickUntil = 0;

  function setPose(next, now, duration = 0) {
    if (pose !== next) {
      pet.dataset.pose = next;
      if (pose === 'swim' || next === 'swim') {
        desktop.classList.toggle('pet-pool-active', next === 'swim');
        swimGoal = null;
        if (next !== 'swim') poolEffects.replaceChildren();
      }
      if (next === 'swim') pet.classList.add('pet-water-motion');
      else if (next !== 'fall' && next !== 'land') pet.classList.remove('pet-water-motion');
    }
    pose = next;
    until = now + duration;
  }

  function say(message, now, projectId, duration = lastFor(message)) {
    speechScene = undefined;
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
    pet.classList.add('pet-speaking');
    announcement.textContent = message;
    speechEnd = now + duration;
  }

  function hideSpeech() {
    bubble.hidden = true;
    speechEnd = 0;
    speechScene = undefined;
    pet.classList.remove('pet-speaking');
  }

  function closeChat(restoreFocus = false) {
    if (chat.hidden && !entrance) return;
    entrance = null;
    chat.hidden = true;
    bubble.classList.remove('speech-chat');
    pet.classList.remove('pet-chat-active');
    stopThinkingLines();
    handle.setAttribute('aria-expanded', 'false');
    hideSpeech();
    const now = performance.now();
    nextChat = now + 21000;
    if (pose !== 'fall' && !asleepUntil) setPose('sit', now, 2200);
    if (restoreFocus) handle.focus({preventScroll:true});
  }

  function revealChat(now, keyboard, arrivalMessage) {
    entrance = null;
    speechCopy.hidden = true;
    projectButton.hidden = true;
    speechEnd = 0;
    handle.setAttribute('aria-expanded', 'true');
    bubble.classList.add('speech-chat');
    chat.hidden = false;
    bubble.hidden = false;
    landingLine.hidden = !arrivalMessage;
    landingLine.textContent = arrivalMessage || '';
    bubble.dataset.reply = replyState;
    setPose(asleepUntil ? 'sleep' : replyState === 'thinking' ? 'think' : 'greet', now, 510);
    if (replyState === 'thinking') startThinkingLines();
    if (small.matches) positionBubble();
    else {
      fall = null;
      scale = 1;
      feet = desktop.clientHeight;
      positionPet(null);
    }
    if (arrivalMessage) announcement.textContent = arrivalMessage;
    if (!small.matches || keyboard) (asleepUntil ? closeButton : input).focus({preventScroll:true});
  }

  function openChat(now, keyboard) {
    if (x === undefined) x = desktop.clientWidth * .82;
    pet.classList.add('pet-chat-active');
    if (small.matches || (!perch && pose !== 'fall')) {
      revealChat(now, keyboard);
      return;
    }
    hideSpeech();
    entrance = {keyboard, message:'Whew! That window has a very ambitious diving board.', phase:'drop'};
    const state = perch?.state;
    const edge = state && roof(state);
    if (edge) {
      const runway = WIDTH / 2 + 10;
      const exits = [
        {direction:-1, room:edge.left, goal:edge.left - WIDTH * .29},
        {direction:1, room:desktop.clientWidth - edge.left - edge.width, goal:edge.left + edge.width + WIDTH * .29}
      ].filter(exit => exit.room >= runway).sort((a,b) => Math.abs(a.goal - x) - Math.abs(b.goal - x));
      if (!exits.length) {
        entrance.phase = 'clear';
        entrance.state = state;
        entrance.message = 'One window tucked away, one penguin safely on the ground.';
        minimizeWindow(state);
        setPose('brace', now);
      } else if (!reduced.matches) {
        const exit = exits[0];
        Object.assign(entrance, {phase:'dash', start:now, from:x, ...exit,
          duration:clamp(Math.abs(exit.goal - x) * 1.1, 150, 420)});
        pet.dataset.direction = exit.direction < 0 ? 'left' : 'right';
        setPose('dash', now);
      }
    }
    if (entrance.phase === 'drop' && pose !== 'fall') dropToFloor(now);
  }

  const thinkingLines = ['Studying KJ’s project notes…', 'Flipping through KJ’s files…', 'Putting the clues together…'];
  function startThinkingLines() {
    if (thinkingTimer || document.hidden) return;
    thinkingTimer = window.setInterval(() => {
      answer.textContent = thinkingLines[nextThinkingLine++ % thinkingLines.length];
    }, 3200);
  }

  function stopThinkingLines() {
    window.clearInterval(thinkingTimer);
    thinkingTimer = undefined;
  }

  function setReply(state, message) {
    replyState = state;
    bubble.dataset.reply = state;
    thinkingDots.hidden = state !== 'thinking';
    const {summary, bullets} = state === 'answer' ? splitAnswer(message) : {summary:message};
    reply.hidden = !summary && state !== 'thinking';
    answer.hidden = !summary;
    answer.textContent = summary;
    details.hidden = true;
    actions.hidden = true;
    if (bullets) showAnswerBullets(details, bullets);
    if (chat.hidden) return;
    setPose(state === 'thinking' ? 'think' : state, performance.now(), 570);
  }

  function sleepUntil(retryAt, message) {
    const retryTime = Date.parse(retryAt);
    if (!Number.isFinite(retryTime) || retryTime <= Date.now()) return false;
    asleepUntil = retryTime;
    entrance = perch = fall = drag = null;
    highlight(null);
    desktop.classList.remove('holding-penguin');
    if (!small.matches) {
      feet = desktop.clientHeight;
      scale = 1;
      positionPet(null);
    }
    setReply('sleep', message);
    setPose('sleep', performance.now());
    pet.classList.add('pet-quota-asleep');
    input.disabled = true;
    send.textContent = 'Asleep';
    if (chat.contains(document.activeElement)) closeButton.focus({preventScroll:true});
    window.clearTimeout(sleepTimer);
    sleepTimer = window.setTimeout(() => {
      asleepUntil = 0;
      input.disabled = false;
      send.disabled = false;
      send.textContent = 'Ask';
      pet.classList.remove('pet-quota-asleep');
      setReply('ready', '');
      setPose('greet', performance.now(), 510);
    }, retryTime - Date.now());
    return true;
  }

  closeButton.onclick = () => closeChat(true);
  chatHeading.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || chatDrag) return;
    const panel = bubble.getBoundingClientRect();
    chatDrag = {id:event.pointerId, dx:event.clientX - panel.left, dy:event.clientY - panel.top};
    chatHeading.setPointerCapture(event.pointerId);
    bubble.classList.add('petting-drag');
  });
  chatHeading.addEventListener('pointermove', event => {
    if (chatDrag?.id !== event.pointerId) return;
    const surface = desktop.getBoundingClientRect();
    chatAnchor = {left:event.clientX - surface.left - chatDrag.dx, top:event.clientY - surface.top - chatDrag.dy};
    positionBubble();
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    chatHeading.addEventListener(type, event => {
      if (chatDrag?.id !== event.pointerId) return;
      chatDrag = null;
      bubble.classList.remove('petting-drag');
    });
  }
  chat.addEventListener('click', event => {
    if (event.target.closest('[data-open]')) closeChat();
  });
  pet.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || (chat.hidden && !entrance)) return;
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
    landingLine.hidden = true;
    send.disabled = true;
    nextThinkingLine = 1;
    setReply('thinking', thinkingLines[0]);
    startThinkingLines();
    try {
      const response = await fetch('/api/ask', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question, previousTopic}),
        signal:AbortSignal.timeout(18000)
      });
      const result = await response.json();
      if (response.ok && typeof result.answer === 'string') {
        if (typeof result.topic === 'string') previousTopic = result.topic;
        setReply('answer', result.answer);
        if (result.overview === 'intro' || result.overview === 'projects') {
          showPortfolioOverview(details, actions, projects, result.overview, question);
        } else showReplyAction(actions, projects, result.action);
        if (input.value.trim() === question) input.value = '';
      } else if (response.status === 429 && result.code === 'daily_limit' && sleepUntil(result.retryAt, result.error)) {
        return;
      } else {
        setReply('error', result.error || 'Couldn’t get a reply. Try again.');
      }
    } catch {
      setReply('error', 'Couldn’t get a reply. Try again.');
    } finally {
      stopThinkingLines();
      send.disabled = Boolean(asleepUntil);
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
    pet.classList.toggle('pet-grounded', !edge && feet >= height - 1);
    positionBubble();
  }

  function positionBubble() {
    if (bubble.hidden) return;
    const surface = desktop.getBoundingClientRect();
    const sprite = handle.getBoundingClientRect();
    const left = sprite.left - surface.left;
    const top = sprite.top - surface.top;
    const width = desktop.clientWidth;
    const height = desktop.clientHeight;
    const center = left + sprite.width / 2;
    const mouth = top + sprite.height * .51;
    const gap = 12;
    const margin = 6;
    const leftRoom = left - gap - margin;
    const rightRoom = width - left - sprite.width - gap - margin;
    const side = rightRoom >= leftRoom ? 'left' : 'right';
    const sideRoom = Math.max(leftRoom, rightRoom);
    bubble.style.removeProperty('--speech-width');
    if (!chat.hidden && !chatAnchor && sideRoom >= 225) bubble.style.setProperty('--speech-width', sideRoom + 'px');
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    let bx = clamp(center - bw / 2, margin, width - bw - margin);
    let by = top - bh - gap;
    let tail = 'bottom';
    if (!chat.hidden && chatAnchor) {
      bx = clamp(chatAnchor.left, margin, width - bw - margin);
      by = clamp(chatAnchor.top, margin, height - bh - margin);
      if (bx >= center) tail = 'left';
      else if (bx + bw <= center) tail = 'right';
      else if (by >= mouth) tail = 'top';
      else if (by + bh > mouth) {
        by = clamp(top - bh - gap, margin, height - bh - margin);
      }
    } else if (sideRoom >= bw && (!chat.hidden || by < margin)) {
      bx = side === 'left' ? left + sprite.width + gap : left - bw - gap;
      by = clamp(mouth - bh * .58, margin, height - bh - margin);
      tail = side;
    } else if (by < margin && top + sprite.height + gap + bh <= height - margin) {
      by = top + sprite.height + gap;
      tail = 'top';
    } else {
      by = clamp(by, margin, height - bh - margin);
    }
    bubble.dataset.tail = tail;
    const tip = tail === 'left' || tail === 'right' ? clamp(mouth - by, 13, bh - 13) : clamp(center - bx, 13, bw - 13);
    bubble.style.setProperty('--speech-tip', tip + 'px');
    bubble.style.left = (bx - left) + 'px';
    bubble.style.top = (by - top) + 'px';
  }

  function land(now) {
    setPose('land', now, entrance ? 270 : 440);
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
    fall.duration = clamp(Math.sqrt(fall.distance / (entrance ? 1500 : 690)) * 1000, 240, entrance ? 620 : 1000);
    if (pose === 'swim') pet.style.setProperty('--pet-drop-duration', fall.duration + 'ms');
    setPose('fall', now);
  }

  function addPoolEffect(className, left, top) {
    const effect = document.createElement('i');
    effect.className = className;
    effect.style.left = Math.round(left) + 'px';
    effect.style.top = Math.round(top) + 'px';
    const remove = () => effect.remove();
    effect.addEventListener('animationend', remove, {once:true});
    effect.addEventListener('animationcancel', remove, {once:true});
    poolEffects.append(effect);
  }

  function swimInSelection(now, seconds) {
    const selection = getSelection();
    const bounds = selection?.bounds;
    const center = feet - HEIGHT * scale * .45;
    const inside = bounds && x > bounds.left && x < bounds.right &&
      center > bounds.top && center < bounds.bottom;
    if (!inside) {
      if (pose === 'swim') dropToFloor(now);
      return false;
    }

    const entering = pose !== 'swim';
    if (entering) {
      hideSpeech();
      perch = fall = null;
      setPose('swim', now);
      nextSwimBubble = now + 120;
      if (splashedSelection !== selection) {
        splashedSelection = selection;
        playSplash();
        if (!reduced.matches) {
          addPoolEffect('pool-splash', x, Math.min(feet - HEIGHT * scale * .3, bounds.bottom - 4));
        }
        nextSwimTalk = now;
      }
    }
    if (now >= nextSwimTalk) {
      say(swimLines[nextSwimLine++ % swimLines.length], now, null, 4800);
      nextSwimTalk = now + 8200;
    }
    const margin = Math.min(WIDTH * scale * .5 + 6, (bounds.right - bounds.left) / 2);
    const left = bounds.left + margin;
    const right = bounds.right - margin;
    const bottom = Math.min(desktop.clientHeight, bounds.bottom);
    const top = Math.min(bottom, bounds.top + HEIGHT * scale + 5);
    if (!swimGoal || swimGoal.x < left || swimGoal.x > right ||
        swimGoal.feet < top || swimGoal.feet > bottom ||
        Math.hypot(swimGoal.x - x, swimGoal.feet - feet) < 2) {
      const across = .12 + Math.random() * .22;
      const depth = .07 + Math.random() * .24;
      swimGoal = {
        x:x > (left + right) / 2 ? left + (right - left) * across : right - (right - left) * across,
        feet:entering || feet > (top + bottom) / 2 ? top + (bottom - top) * depth : bottom - (bottom - top) * depth
      };
    }
    const dx = swimGoal.x - x;
    const dy = swimGoal.feet - feet;
    const distance = Math.hypot(dx, dy);
    if (!reduced.matches && distance > 0) {
      const stroke = .9 + .16 * Math.sin(now * Math.PI / 480);
      const advance = Math.min(1, SWIM_SPEED * seconds * stroke / distance);
      x += dx * advance;
      feet += dy * advance;
      if (Math.abs(dx) > 2) pet.dataset.direction = dx < 0 ? 'left' : 'right';
      if (advance > 0 && now >= nextSwimBubble) {
        const trail = 25 * scale / distance;
        const offset = (Math.random() - .5) * 14 * scale;
        addPoolEffect('pool-bubble', x - dx * trail + dy * offset / distance,
          feet - HEIGHT * scale * .48 - dy * trail - dx * offset / distance);
        nextSwimBubble = now + 155 + Math.random() * 75;
      }
    }
    positionPet(null);
    return true;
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
    const lines = desktopLines.filter(([, , scene]) => !scene || scene === desktop.dataset.scene);
    const [message, projectId, scene] = lines[nextLine++ % lines.length];
    setPose('sit', now, lastFor(message));
    say(message, now, projectId);
    speechScene = scene;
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

  function paceMobile(now, delta) {
    const width = desktop.clientWidth;
    const leftEdge = 10;
    const rightEdge = Math.max(leftEdge,width-72);
    if (mobileX === undefined) {
      mobileX = Math.max(leftEdge,rightEdge-4);
      setPose('idle', now, 950);
    }
    if (pose === 'walk' && mobileGoal !== undefined) {
      const goal = clamp(mobileGoal,leftEdge,rightEdge);
      const distance = goal-mobileX;
      mobileX += Math.sign(distance)*Math.min(Math.abs(distance),delta);
      pet.style.setProperty('--mobile-pet-left', mobileX + 'px');
      if (mobileX === goal) {
        mobileGoal = undefined;
        setPose('idle',now,2000+Math.random()*1600);
      }
    } else if (now >= until && rightEdge-leftEdge > 40) {
      const direction = mobileX > (leftEdge+rightEdge)/2 ? -1 : 1;
      mobileGoal = clamp(mobileX+direction*(70+Math.random()*75),leftEdge,rightEdge);
      pet.dataset.direction = direction < 0 ? 'left' : 'right';
      setPose('walk',now);
    }
  }

  function setMobileLift(lift) {
    lift = Math.round(lift * 10) / 10;
    if (mobileLift === lift) return;
    mobileLift = lift;
    pet.style.setProperty('--mobile-pet-lift', lift + 'px');
    if (!bubble.hidden) positionBubble();
  }

  function followMobileSheet(now, sheet) {
    if (sheet && !sheet.classList.contains('sheet-leaving')) {
      if (mobileFall) {
        mobileFall = null;
        if (!asleepUntil && chat.hidden) setPose('sit',now);
      }
      const floor = pet.getBoundingClientRect().bottom + mobileLift;
      const ceiling = desktop.getBoundingClientRect().top + pet.offsetHeight + 4;
      setMobileLift(clamp(floor-sheet.getBoundingClientRect().top+3,0,Math.max(0,floor-ceiling)));
      return true;
    }
    if (reduced.matches) {
      mobileFall = null;
      setMobileLift(0);
      return false;
    }
    if (!mobileFall && mobileLift > 0) {
      mobileFall = {lift:mobileLift, start:now, duration:clamp(Math.sqrt(mobileLift/2100)*1000,160,400)};
      if (!asleepUntil && chat.hidden) setPose('fall',now);
    }
    if (!mobileFall) return false;
    const progress = clamp((now-mobileFall.start)/mobileFall.duration,0,1);
    setMobileLift(mobileFall.lift*(1-progress**2));
    if (progress === 1) {
      mobileFall = null;
      if (!asleepUntil && chat.hidden) setPose('land',now,420);
    }
    return true;
  }

  function update(now) {
    const seconds = Math.min(40, now - lastFrame) / 1000;
    const delta = seconds * WALK_SPEED;
    lastFrame = now;
    requestAnimationFrame(update);
    if (document.hidden) return;
    if (small.matches) {
      if (entrance) {
        perch = null;
        fall = null;
        revealChat(now, entrance.keyboard);
      }
      if (drag) return;
      const appOpen = document.body.classList.contains('mobile-app-open');
      if (document.body.classList.contains('mobile-projects-open')) {
        mobileFall = null;
        setMobileLift(0);
        return;
      }
      const sheet = appOpen && desktop.querySelector('.window.active:not(.welcome,#window-projects)');
      const following = followMobileSheet(now,sheet);
      if (asleepUntil) return;
      if (!chat.hidden) {
        if (pose !== 'think' && now >= until && pose !== 'sit') setPose('sit', now);
      } else if (appOpen) {
        if (pose === 'walk') setPose('idle',now,950);
      } else if (!following && !reduced.matches) paceMobile(now,delta);
      return;
    }
    if (asleepUntil) {
      const height = desktop.clientHeight;
      if (feet !== height) {
        feet = height;
        positionPet(null);
      }
      return;
    }
    if (x === undefined) x = desktop.clientWidth * .82;
    if (entrance) {
      if (entrance.phase === 'dash') {
        const progress = reduced.matches ? 1 : clamp((now - entrance.start) / entrance.duration, 0, 1);
        x = entrance.from + (entrance.goal - entrance.from) * progress;
        if (progress === 1) {
          entrance.phase = 'drop';
          dropToFloor(now, entrance.direction);
        }
      }
      if (entrance.phase === 'clear' && !entrance.state.minimising) {
        entrance.phase = 'drop';
        dropToFloor(now);
      }
      if (entrance.phase === 'drop') {
        if (pose === 'fall' && reduced.matches) {
          feet = desktop.clientHeight;
          scale = 1;
          land(now);
        } else if (pose === 'fall') roam(now, delta);
        if (pose === 'land' && (reduced.matches || now >= until)) {
          revealChat(now, entrance.keyboard, entrance.message);
          return;
        }
      }
      positionPet(perch && roof(perch.state));
      return;
    }
    if (!chat.hidden) {
      if (pose !== 'think' && now >= until && pose !== 'sit') setPose('sit', now);
      return;
    }
    if (!drag && swimInSelection(now, seconds)) return;
    if (speechEnd && (bubble.matches(':hover') || bubble.contains(document.activeElement))) {
      speechEnd = Math.max(speechEnd, now + 1300);
      until = Math.max(until, speechEnd);
    }
    if (speechEnd && (now >= speechEnd || (speechScene && speechScene !== desktop.dataset.scene))) hideSpeech();
    let edge = perch && roof(perch.state);
    if (!drag && perch && !edge) dropToFloor(now);
    if (!drag && perch) followWindow(edge, now, delta);
    else if (!drag) roam(now, delta);
    if (!perch) edge = null;
    positionPet(edge);
  }

  function wake() {
    lastInput = performance.now();
    if (pose === 'sleep' && !asleepUntil) setPose('idle', lastInput, 2900);
  }

  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag || asleepUntil) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    if (small.matches) {
      const bounds = pet.getBoundingClientRect();
      drag.mobile = {left:bounds.left, lift:mobileLift};
    }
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
      if (drag.mobile) mobileFall = null;
    }
    const surface = desktop.getBoundingClientRect();
    if (drag.mobile) {
      const floor = pet.getBoundingClientRect().bottom + mobileLift;
      const ceiling = surface.top + pet.offsetHeight + 4;
      const sheet = desktop.querySelector('.window.active:not(.welcome,#window-projects,.sheet-leaving)');
      const minLift = sheet ? Math.max(0, floor - sheet.getBoundingClientRect().top + 3) : 0;
      mobileX = clamp(drag.mobile.left + event.clientX - drag.x, 10, Math.max(10, surface.width - 72));
      pet.style.setProperty('--mobile-pet-left', mobileX + 'px');
      setMobileLift(clamp(drag.mobile.lift + drag.y - event.clientY, minLift, Math.max(minLift, floor - ceiling)));
      return;
    }
    scale = 1;
    x = event.clientX - surface.left - WIDTH * .22;
    feet = event.clientY - surface.top + HEIGHT * .63;
    highlight(roofAt(event.clientY - surface.top)?.state);
    positionPet(null);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const {moved, mobile} = drag;
    drag = null;
    desktop.classList.remove('holding-penguin');
    highlight(null);
    if (!moved) return;
    const now = performance.now();
    ignoreClickUntil = now + 300;
    if (mobile) {
      mobileGoal = undefined;
      setPose('idle', now, 950);
      return;
    }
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
    if (chat.hidden && !entrance) openChat(now, event.detail === 0);
    else closeChat(true);
  };
  for (const type of ['pointerdown','pointermove','keydown']) document.addEventListener(type, wake, {passive:true});
  small.addEventListener('change', () => {
    if (drag && handle.hasPointerCapture(drag.id)) handle.releasePointerCapture(drag.id);
    mobileGoal = undefined;
    mobileFall = null;
    setMobileLift(0);
    if (!chat.hidden || entrance || asleepUntil) return;
    if (small.matches) {
      perch = fall = null;
      hideSpeech();
    }
    setPose('idle',performance.now(),950);
  });
  reduced.addEventListener('change', () => {
    if (chat.hidden && reduced.matches && pose === 'walk') {
      const now = performance.now();
      if (perch) sitOnWindow(now);
      else setPose('idle', now, 2300);
    }
  });
  const repositionChat = () => {
    if (chat.hidden) return;
    if (small.matches) positionBubble();
    else {
      feet = desktop.clientHeight;
      positionPet(null);
    }
  };
  const chatLayout = new ResizeObserver(repositionChat);
  chatLayout.observe(desktop);
  chatLayout.observe(bubble);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopThinkingLines();
    else if (!chat.hidden && replyState === 'thinking') startThinkingLines();
  });
  requestAnimationFrame(update);
}
