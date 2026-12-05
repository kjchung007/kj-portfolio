const desktop = document.querySelector('#desktop');
import { musicMarkup, connectMusic } from './music.js';
import { utilityMarkup, connectUtility, connectStickyNotes } from './utilities.js?v=utility-redesign';
const tasks = document.querySelector('#tasks');
const start = document.querySelector('#start');
const startMenu = document.querySelector('#start-menu');
const mobile = matchMedia('(max-width: 700px)');
const launchers = document.querySelector('.launchers');
const github = 'https://github.com/kjchung007';
const resume = 'assets/Chung-Kai-Jian-Resume.pdf';

const apps = [
  ['about', 'About Me', 'penguin'], ['projects', 'Projects', 'folder'],
  ['resume', 'Resume.pdf', 'file'], ['contact', 'Contact', 'mail'],
  ['music', 'Music', 'cassette.png'], ['notepad', 'Notepad', 'kj-notepad.png'],
  ['reminders', 'To Do', 'kj-todo.png'], ['bin', 'Recycle Bin', 'kj-bin.png']
];
const projects = [
  { id:'look', name:'Look', icon:'look-logo.png', status:'In development',
    url:'https://github.com/kjchung007/Look', linkLabel:'View on GitHub',
    intro:'Shared meals. Simpler splits.',
    problem:'Keeping track of shared meals at university inspired me to build an app that scans receipts and records who owes whom.',
    contribution:'I researched similar apps, designed the screens, connected an image recognition API to extract receipt fields, and used Supabase to store records.',
    stack:'React Native · Supabase · AI image recognition' },
  { id:'pak-kopi', name:'Pak Kopi', icon:'pak-kopi-logo.png', status:'Hosted proposal',
    url:'https://pak-kopi-order.vercel.app/',
    intro:'Coffee ordering, from customer to counter.',
    problem:'Customers browse menus and order through a PWA. Staff handle orders, and admins manage menus, promotions, branches and accounts.',
    contribution:'I researched the business, planned the customer, staff and admin workflows, directed implementation, and tested how the three systems work together.',
    stack:'PWA · Supabase · HitPay · Vercel' },
  { id:'soy', name:'SOY Crochet', icon:'soy-logo.png', status:'Business website',
    url:'https://www.soycrochet.shop/',
    intro:'A little home for handmade crochet.',
    problem:'I wanted a place where people could see my mum’s crochet bags and charms and find out how to order them.',
    contribution:'I planned the site around her products, added videos of how she makes them, and built a clear route to ordering on WhatsApp.',
    stack:'TypeScript · Responsive web design' },
  { id:'hear-me-out', name:'Hear Me Out', icon:'hear-me-out-icon.png', status:'Working prototype',
    url:'https://hear-me-out-inky.vercel.app/',
    intro:'A little less alone.',
    problem:'Explore a globe, share a short mood that disappears after an hour, or tune in to radio from another part of the world. Posts are placed at city level.',
    contribution:'I built the globe-first experience around short mood posts, reactions, saved places and a Live layer for radio and public camera streams.',
    stack:'Next.js · TypeScript · MapLibre · Supabase' },
  { id:'croc-on-tree', name:'Croc on Tree', icon:'croc-on-tree-logo.png', status:'Live website', url:'https://crocontree.com',
    intro:'Find work closer to home.',
    problem:'Local vacancies can be scattered across social posts and group chats. Croc on Tree gives job seekers a place to browse Sabah vacancies by district and find application details.',
    contribution:'I built the mobile job browsing experience and the admin workflow for sourcing and publishing listings.',
    stack:'Next.js · TypeScript · Supabase · Vercel' },
  { id:'lofee', name:'Lofee', icon:'lofee-logo.png', status:'Music studio', url:'https://www.lofee.my/',
    intro:'Make a little room for lo-fi.',
    problem:'Lofee is a studio for creating and editing instrumental lo-fi. A prompt, style and target duration are enough to start a track and open it in the editor.',
    contribution:'I built the creation flow, track history and editor, including trim, fades and WAV export. I also built a browser demo that lets visitors try the workflow without using paid generation credits.',
    stack:'Next.js · React · TypeScript · Kie' }
];
const projectDetails = {
  look: [['Scan and review', 'An image recognition model extracts the fields from a receipt so they can be reviewed before saving.'],
    ['Split and revisit', 'A calendar gives users a way back to past expenses. The split records keep track of who owes them and who they owe.']],
  'pak-kopi': [['Customer ordering', 'The ordering PWA gives customers a menu and checkout, with a HitPay integration for payments.'],
    ['Staff and admin', 'Staff see incoming orders. Admins manage the menu, promotions, campaigns, branches and accounts, and can review daily activity. The proposal is hosted on Vercel for review.']],
  soy: [['Show the work', 'The site introduces my mum and her craft through a scrolling story about the bags and charms she makes, with videos showing how she makes them.'],
    ['From browsing to ordering', 'Visitors can move from a product to a WhatsApp conversation to ask about an order. The site adapts to smaller screens and includes a reduced-motion presentation.']],
  'hear-me-out': [['Explore places', 'Fly between cities on the globe to see local time and weather or save a place to revisit. The Live view brings together radio and public camera streams.'],
    ['Share a moment', 'Short mood posts expire after an hour. People can react with emoji, and posts show an approximate city rather than a precise location.']],
  'croc-on-tree': [['For job seekers', 'Browse local vacancies across Sabah, narrow the results by district, and open the listing for application information.'],
    ['For the team running the board', 'The sourcing workspace helps an admin turn information from a vacancy into a structured listing and preview it before publishing.']],
  lofee: [['Create and revise', 'The studio can generate alternate takes and provides AI tools to extend a track, rework an audio reference, or try replacing a section. Section replacement is experimental.'],
    ['Finish and export', 'The track editor brings playback, trimming and fades together. Users can revisit saved work in their private history and export a WAV file.']]
};

const icon = name => name.endsWith('.png')
  ? `<img class="pixel-icon project-logo${name.startsWith('kj-') ? ' utility-icon' : ''}" src="assets/${name}" alt="">`
  : `<span class="pixel-icon" data-icon="${name}" aria-hidden="true"></span>`;
function appLinks(className) {
  return apps.map(([id, label, art]) =>
    `<button class="${className}" data-open="${id}">${icon(art)}<span>${label}</span></button>`).join('');
}
launchers.innerHTML = appLinks('launcher') +
  `<a class="launcher" href="${github}" target="_blank" rel="noopener"><img class="pixel-icon github-mark" src="assets/github-mark.svg" alt=""><span>GitHub</span></a>`;
startMenu.innerHTML = appLinks('start-item');
connectStickyNotes(desktop);
function setStart(open) {
  startMenu.hidden = !open;
  start.setAttribute('aria-expanded', String(open));
}
start.onclick = () => {
  setStart(startMenu.hidden);
  if (!startMenu.hidden) startMenu.querySelector('button').focus();
};

const appContent = {
  about: `<article class="about-profile"><h2>Hi, I’m Kai Jian.</h2><p>I grew up in Sandakan and moved to Kuching to study Computer Science at Universiti Malaysia Sarawak, where I specialised in Network Computing. I’m looking for developer roles where I can keep building products that solve everyday problems.</p>
    <section><h3>What got me building</h3><p>At university, splitting a meal often meant keeping track of receipts and asking who still owed what. That became Look, an app for scanning receipts and recording shared expenses. Helping my mum show her handmade products online became SOY Crochet.</p></section>
    <section><h3>From a sketch to a working product</h3><p>I start with the people using the product. For Pak Kopi, that meant thinking through how a customer orders, how staff see the order and how an admin updates the menu or promotions. I research familiar interfaces, sketch the flow, and test it as I build.</p></section>
    <section><h3>How I use AI</h3><p>I regularly use Codex, Claude Code and Lovable. I give the tools examples and context, check their work, and test the frontend and backend together. I like finding ways to make an interface easier to understand and its behaviour more reliable.</p></section>
    <section><h3>Tools I work with</h3><p>Java and MySQL across multiple projects, plus JavaScript, HTML, CSS, React and React Native in my web and mobile work.</p></section></article>`,
  projects: `<div class="file-explorer">
    <div class="explorer-toolbar"><div class="address"><span>Address</span><strong>${icon('folder')} Desktop / Projects</strong></div><button class="classic" data-view-toggle aria-pressed="false">List</button></div>
    <div class="explorer-files" aria-label="Project files">${projects.map(p =>
      `<button class="explorer-file" data-open="${p.id}">${icon(p.icon)}<strong>${p.name}</strong></button>`).join('')}</div>
    <div class="explorer-status">${projects.length} items</div></div>`,
  resume: `<div class="pdf-toolbar"><a class="classic" href="${resume}" download>Download PDF</a></div>
    <div class="pdf-preview"><img src="assets/resume-page-1.png" alt="Chung Kai Jian’s résumé, page 1"></div>`,
  contact: `<h2>Get in touch</h2><p>Have a developer opportunity or a project in mind? I’d love to hear from you.</p><p><a href="mailto:kjchung007@gmail.com">kjchung007@gmail.com</a></p>
    <div class="actions"><button class="classic" data-copy>Copy email</button></div><p class="copy-status" role="status"></p>`,
  music: musicMarkup,
  ...utilityMarkup
};
for (const project of projects) {
  appContent[project.id] = `<p class="mono">${project.status}</p><h2>${project.intro}</h2><p>${project.problem}</p>
    ${project.id === 'lofee' ? `<form class="utility-form lofee-demo">
      <h3>Try Lofee</h3><p>Choose a style and play a sample inside KJ OS.</p>
      <label>Style<select name="track">
        <option value="coffee-piano">Soft piano</option><option value="rainy-rest">Rainy lo-fi</option><option value="ghost-town">Late-night lo-fi</option>
      </select></label>
      <button class="classic primary" type="submit">Play sample</button>
      <audio controls preload="none" aria-label="Lofee sample player" hidden></audio>
      <p class="utility-status" role="status"></p>
    </form>` : ''}
    <div class="actions"><a class="classic" href="${project.url}">${project.linkLabel ?? (project.id === 'lofee' ? 'Open full studio' : 'Visit website')} ↗</a></div>
    ${project.id === 'look' ? '<video controls playsinline preload="metadata" aria-label="Look app demonstration" src="assets/look-demo.mp4#t=0.1"></video>' : ''}
    <h3>What I built</h3><p>${project.contribution}</p>
    ${projectDetails[project.id].map(([heading,copy]) => `<section class="project-section"><h3>${heading}</h3><p>${copy}</p></section>`).join('')}
    <h3>Technology</h3><p class="mono">${project.stack}</p>`;
}
const definitions = new Map([...apps, ...projects.map(p => [p.id,p.name,p.icon]), ['welcome','Welcome to KJ OS','penguin']]
  .map(([id, label, art]) => [id,{label,art}]));
const windows = new Map();
let layer = 1;
let active = null;
let soundOn = true;
const controls = [
  ['minimize','Minimise','−'], ['maximize','Maximise','□'], ['close','Close','×']
];

function register(id, el) {
  const definition = definitions.get(id);
  const title = el.querySelector('.title-bar > span');
  title.insertAdjacentHTML('afterbegin', icon(definition.art));
  el.querySelector('.window-controls').innerHTML = controls.map(([action,label,symbol]) =>
    `<button data-control="${action}" aria-label="${label} ${definition.label}">${symbol}</button>`).join('');
  el.tabIndex = -1;
  const state = { id, el, order:0, status:'closed', opener:null };
  windows.set(id,state);
  setupDrag(state);
  return state;
}
function createWindow(id) {
  const el = document.createElement('section');
  const label = definitions.get(id).label;
  el.className = 'window';
  el.id = 'window-' + id;
  el.dataset.window = id;
  el.setAttribute('aria-labelledby', 'title-' + id);
  el.innerHTML = `<header class="title-bar"><span id="title-${id}">${label}</span><div class="window-controls"></div></header><div class="window-body">${appContent[id]}</div>`;
  el.querySelector('.window-body').tabIndex = 0;
  for (const link of el.querySelectorAll('a[href]:not([download])')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  desktop.append(el);
  if (id === 'music') connectMusic(el);
  if (id in utilityMarkup) connectUtility(id, el);
  if (id === 'lofee') connectLofeeDemo(el);
  el.style.left = Math.min(Math.max(116, desktop.clientWidth * .17 + windows.size % 4 * 26), Math.max(0,desktop.clientWidth - el.offsetWidth - 8)) + 'px';
  el.style.top = Math.min(48 + windows.size % 4 * 30, Math.max(0,desktop.clientHeight - el.offsetHeight - 8)) + 'px';
  return register(id, el);
}
function connectLofeeDemo(el) {
  const form = el.querySelector('.lofee-demo');
  const audio = form.querySelector('audio');
  const status = form.querySelector('[role=status]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const file = 'assets/audio/' + form.elements.track.value + '.mp3';
    if (audio.getAttribute('src') !== file) audio.src = file;
    audio.hidden = false;
    status.textContent = '';
    try { await audio.play(); }
    catch { status.textContent = 'Use the player to start the sample.'; }
  });
}
function showActive(state) {
  if (active && active !== state) active.el.querySelector('video')?.pause();
  active = state;
  const mobileProjectOpen = mobile.matches && Boolean(state && state.id !== 'welcome');
  launchers.inert = mobileProjectOpen;
  for (const entry of windows.values()) {
    const visible = entry.status === 'open' && (!mobile.matches || entry.id === 'welcome' || entry === state);
    entry.el.hidden = !visible;
    entry.el.inert = mobileProjectOpen && entry.id === 'welcome';
    entry.el.classList.toggle('active', entry === state);
  }
  tasks.replaceChildren();
  for (const entry of windows.values()) {
    if (entry.status === 'closed') continue;
    const task = document.createElement('button');
    task.dataset.task = entry.id;
    task.dataset.state = entry.status;
    const { label, art } = definitions.get(entry.id);
    task.innerHTML = icon(art);
    task.setAttribute('aria-label', label);
    task.title = entry.status === 'minimized' ? `Restore ${label}` : label;
    task.setAttribute('aria-pressed',String(entry === state));
    tasks.append(task);
  }
}
function focusWindow(state, moveFocus = false) {
  state.order = ++layer;
  state.el.style.zIndex = state.order;
  showActive(state);
  if (moveFocus) {
    const editor = !mobile.matches && state.id === 'notepad' ? state.el.querySelector('#note-text') : null;
    (editor || state.el).focus({preventScroll:true});
  }
}
function openWindow(id, opener, updateLink = true) {
  if (!definitions.has(id)) return;
  const state = windows.get(id) || createWindow(id);
  if (opener instanceof HTMLElement && !state.el.contains(opener)) state.opener = opener;
  state.status = 'open';
  focusWindow(state,Boolean(opener));
  if (updateLink) syncLink();
}
function syncLink() {
  const hash = !active || active.id === 'welcome' ? '' : '#' + active.id;
  if (location.hash !== hash) history.replaceState(null,'',location.pathname + location.search + hash);
}
function closeWindow(state, status) {
  state.status = status;
  state.el.querySelector('video')?.pause();
  if (status === 'closed' && state.id === 'lofee') state.el.querySelector('audio').pause();
  const next = [...windows.values()].filter(entry => entry.status === 'open').sort((a,b) => b.order-a.order)[0];
  if (next) focusWindow(next);
  else showActive(null);
  if (state.opener?.isConnected && state.opener.getClientRects().length && !state.opener.closest('[inert]')) state.opener.focus();
  else if (next) next.el.focus();
  else start.focus();
  syncLink();
}
function maximize(state) {
  const large = state.el.classList.toggle('maximized');
  const control = state.el.querySelector('[data-control="maximize"]');
  control.setAttribute('aria-label', (large ? 'Restore ' : 'Maximise ') + definitions.get(state.id).label);
  control.textContent = large ? '❐' : '□';
}
function setupDrag(state) {
  const bar = state.el.querySelector('.title-bar');
  let drag;
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || mobile.matches || state.el.classList.contains('maximized')) return;
    drag = { x:event.clientX-state.el.offsetLeft, y:event.clientY-state.el.offsetTop };
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener('pointermove', event => {
    if (!drag) return;
    state.el.style.left = Math.max(0,Math.min(desktop.clientWidth-state.el.offsetWidth,event.clientX-drag.x)) + 'px';
    state.el.style.top = Math.max(0,Math.min(desktop.clientHeight-state.el.offsetHeight,event.clientY-drag.y)) + 'px';
  });
  bar.addEventListener('lostpointercapture', () => { drag = null; });
  bar.addEventListener('dblclick', event => {
    if (!mobile.matches && !event.target.closest('button')) maximize(state);
  });
}
const AudioContextType = window.AudioContext || window.webkitAudioContext;
const audioContext = AudioContextType ? new AudioContextType({latencyHint:'interactive'}) : null;
const effects = new Map();
for (const action of ['click', 'minimize', 'maximize', 'close']) {
  const url = `assets/audio/${action}.wav`;
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.volume = .45;
  const effect = { audio, buffer:null };
  effects.set(action, effect);
  if (audioContext) {
    fetch(url).then(response => response.arrayBuffer())
      .then(bytes => audioContext.decodeAudioData(bytes))
      .then(buffer => { effect.buffer = buffer; })
      .catch(() => {});
  }
}
function playTap(action = 'click') {
  if (!soundOn) return;
  const {audio, buffer} = effects.get(action);
  if (audioContext && audioContext.state !== 'running') void audioContext.resume().catch(() => {});
  if (buffer && audioContext?.state !== 'closed') {
    const source = audioContext.createBufferSource();
    const volume = audioContext.createGain();
    source.buffer = buffer;
    volume.gain.value = .45;
    source.connect(volume).connect(audioContext.destination);
    source.onended = () => { source.disconnect(); volume.disconnect(); };
    source.start();
  } else {
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  }
}
function playPress(target) {
  if (target.closest('#sound')) return;
  const control = target.closest('[data-control]');
  const task = target.closest('[data-task]');
  if (control) playTap(control.dataset.control);
  else if (task && windows.get(task.dataset.task) === active) playTap('minimize');
  else if (target === desktop || target.closest('button, a, summary, input[type=checkbox]')) playTap();
}

const selectionBox = desktop.querySelector('.desktop-selection');
const desktopIcons = [...launchers.querySelectorAll('.launcher')];
let selection;
function clearSelection() {
  for (const entry of desktopIcons) entry.classList.remove('is-selected');
}
desktop.addEventListener('pointerdown', event => {
  if (event.target !== desktop || event.button !== 0 || event.pointerType !== 'mouse') return;
  clearSelection();
  const bounds = desktop.getBoundingClientRect();
  selection = {id:event.pointerId, x:event.clientX - bounds.left, y:event.clientY - bounds.top};
  desktop.setPointerCapture(event.pointerId);
});
desktop.addEventListener('pointermove', event => {
  if (selection?.id !== event.pointerId) return;
  const bounds = desktop.getBoundingClientRect();
  const x = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
  const y = Math.max(0, Math.min(bounds.height, event.clientY - bounds.top));
  if (selectionBox.hidden && Math.hypot(x - selection.x, y - selection.y) < 4) return;
  const left = Math.min(x, selection.x);
  const top = Math.min(y, selection.y);
  const right = Math.max(x, selection.x);
  const bottom = Math.max(y, selection.y);
  Object.assign(selectionBox.style, {
    left:left + 'px', top:top + 'px', width:(right - left) + 'px', height:(bottom - top) + 'px'
  });
  selectionBox.hidden = false;
  for (const entry of desktopIcons) {
    const box = entry.getBoundingClientRect();
    entry.classList.toggle('is-selected', box.right > bounds.left + left &&
      box.left < bounds.left + right && box.bottom > bounds.top + top && box.top < bounds.top + bottom);
  }
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  desktop.addEventListener(type, event => {
    if (selection?.id !== event.pointerId) return;
    selection = null;
    selectionBox.hidden = true;
    if (type === 'pointercancel') clearSelection();
  });
}
document.querySelector('#sound').onclick = event => {
  soundOn = !soundOn;
  event.currentTarget.setAttribute('aria-pressed',String(soundOn));
  event.currentTarget.title = soundOn ? 'Turn sound off' : 'Turn sound on';
  event.currentTarget.querySelector('[data-icon]').dataset.icon = soundOn ? 'speaker' : 'muted';
  playTap();
};
document.addEventListener('pointerdown', event => {
  if (event.button === 0) playPress(event.target);
  const el = event.target.closest('[data-window]');
  if (el && windows.get(el.dataset.window) !== active) {
    focusWindow(windows.get(el.dataset.window));
    syncLink();
  }
  if (!event.target.closest('#start, #start-menu')) setStart(false);
});
document.addEventListener('click', async event => {
  if (event.detail === 0 && event.target !== desktop) playPress(event.target);
  const launch = event.target.closest('[data-open]');
  const control = event.target.closest('[data-control]');
  const task = event.target.closest('[data-task]');
  if (launch) { setStart(false); openWindow(launch.dataset.open,launch); }
  if (task) {
    const state = windows.get(task.dataset.task);
    const minimize = state === active;
    if (minimize) closeWindow(state,'minimized');
    else openWindow(state.id,task);
    tasks.querySelector(`[data-task="${state.id}"]`)?.focus();
  }
  if (control) {
    const state = windows.get(control.closest('[data-window]').dataset.window);
    if (control.dataset.control === 'maximize') maximize(state);
    else closeWindow(state,control.dataset.control === 'close' ? 'closed' : 'minimized');
  }
  const viewToggle = event.target.closest('[data-view-toggle]');
  if (viewToggle) {
    const list = viewToggle.closest('.file-explorer').classList.toggle('list-view');
    viewToggle.setAttribute('aria-pressed',String(list));
    viewToggle.textContent = list ? 'Icons' : 'List';
  }
  if (event.target.closest('[data-copy]')) {
    const status = document.querySelector('.copy-status');
    try { await navigator.clipboard.writeText('kjchung007@gmail.com'); status.textContent = 'Email copied.'; }
    catch { status.textContent = 'Select the email address above to copy it.'; }
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!startMenu.hidden) { setStart(false); start.focus(); }
  else if (active && active.id !== 'welcome') closeWindow(active,'closed');
});
mobile.addEventListener('change',() => showActive(active));
window.addEventListener('resize', () => {
  if (mobile.matches) return;
  for (const {el,status} of windows.values()) {
    if (status !== 'open' || el.classList.contains('maximized')) continue;
    if (el.offsetLeft + el.offsetWidth > desktop.clientWidth) el.style.left = Math.max(0,desktop.clientWidth-el.offsetWidth-6)+'px';
    if (el.offsetTop + el.offsetHeight > desktop.clientHeight) el.style.top = Math.max(0,desktop.clientHeight-el.offsetHeight-6)+'px';
  }
});
const clock = document.querySelector('#clock');
const calendarDate = document.querySelector('#date');
const timeFormat = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false});
const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric'});
function updateTime() {
  const now = new Date();
  const localTime = timeFormat.format(now);
  const localDate = dateFormat.format(now);
  clock.textContent = clock.dateTime = localTime;
  calendarDate.textContent = localDate;
  calendarDate.dateTime = localDate.split('/').reverse().join('-');
  const hour = now.getHours();
  if (hour < 5 || hour >= 20) desktop.dataset.scene = 'night';
  else if (hour < 8) desktop.dataset.scene = 'dawn';
  else if (hour < 17) desktop.dataset.scene = 'day';
  else desktop.dataset.scene = 'dusk';
}
updateTime();
setInterval(updateTime,15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateTime(); });
window.addEventListener('focus', updateTime);

const batteryIcon = document.querySelector('#battery');
navigator.getBattery?.().then(battery => {
  function updateBattery() {
    const level = Math.round(battery.level * 100);
    const label = `Battery ${level}%${battery.charging ? ', charging' : ''}`;
    batteryIcon.style.setProperty('--charge', level + '%');
    batteryIcon.dataset.charging = String(battery.charging);
    batteryIcon.title = label;
    batteryIcon.setAttribute('aria-label', label);
  }
  updateBattery();
  battery.addEventListener('levelchange', updateBattery);
  battery.addEventListener('chargingchange', updateBattery);
}).catch(() => {});

const pet = document.querySelector('.desktop-pet');
const speech = pet.querySelector('.speech');
const lines = [
  'Hiring someone in Sabah? Check out Croc on Tree.',
  'Looking for a job in Sabah? Try the Croc on Tree job board.',
  'Want to make your own lo-fi music? Give Lofee a try.',
  'Need something to listen to? Open Music.'
];
let nextLine = 0;
let lastActivity = performance.now();
let drag = null;
let suppressClick = false;
let releaseTimer, speechTimer;
function say(message) {
  speech.textContent = message;
  speech.hidden = false;
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => { speech.hidden = true; },4200);
}
function wake() {
  lastActivity = performance.now();
  if (pet.dataset.pose === 'sleep') pet.dataset.pose = 'idle';
}
function movePet(x,y) {
  const left = Math.max(0,Math.min(x,desktop.clientWidth-pet.offsetWidth));
  const top = Math.max(0,Math.min(y,desktop.clientHeight-pet.offsetHeight));
  pet.style.left = left+'px';
  pet.style.top = top+'px';
  pet.style.right = 'auto';
  pet.style.bottom = 'auto';
  pet.classList.toggle('speech-below',top < 65);
  pet.classList.toggle('speech-right',left < 120);
}
pet.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  clearTimeout(releaseTimer);
  drag = { id:event.pointerId, startX:event.clientX, startY:event.clientY, moved:false };
  speech.hidden = true;
  pet.setPointerCapture(event.pointerId);
  pet.dataset.pose = 'drag';
});
pet.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  if (Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY) > 4 && !drag.moved) {
    drag.moved = true;
    desktop.classList.add('holding-penguin');
  }
  if (!drag.moved) return;
  const box = desktop.getBoundingClientRect();
  // The closed hand leads from the upper back. The feet hang below it.
  movePet(event.clientX-box.left-pet.offsetWidth*.72,event.clientY-box.top-pet.offsetHeight*.37);
});
function dropPet(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const moved = drag.moved;
  drag = null;
  desktop.classList.remove('holding-penguin');
  wake();
  suppressClick = moved;
  if (moved) setTimeout(() => { suppressClick = false; },0);
  pet.dataset.pose = moved ? 'land' : 'idle';
  releaseTimer = setTimeout(() => { pet.dataset.pose = 'idle'; },440);
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) pet.addEventListener(type,dropPet);
pet.onclick = () => {
  if (suppressClick) return;
  wake();
  say('Hi there!');
};
for (const type of ['pointerdown','pointermove','keydown','touchstart']) document.addEventListener(type,wake,{passive:true});
setInterval(() => {
  if (!document.hidden && !drag && performance.now()-lastActivity >= 60000) {
    pet.dataset.pose = 'sleep';
    speech.hidden = true;
  }
},1000);
setInterval(() => {
  if (!document.hidden && !mobile.matches && !drag && pet.dataset.pose === 'idle' && !active?.el.classList.contains('maximized')) {
    say(lines[nextLine++ % lines.length]);
  }
},26000);
window.addEventListener('resize', () => {
  if (pet.style.left && !mobile.matches) movePet(pet.offsetLeft,pet.offsetTop);
});
register('welcome',document.querySelector('#window-welcome'));
openWindow('welcome',null,false);
function openLinkedWindow() {
  const id = location.hash.slice(1);
  if (!id) openWindow('welcome',null,false);
  else if (definitions.has(id)) openWindow(id,null,false);
}
window.addEventListener('hashchange',openLinkedWindow);
openLinkedWindow();
