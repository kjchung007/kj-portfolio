const desktop = document.querySelector('#desktop');
import { musicMarkup, connectMusic } from './music.js?v=track-covers';
import { utilityMarkup, connectUtility, connectStickyNotes, saveMobileStickyRow } from './utilities.js?v=desktop-grid';
import { connectPet } from './pet.js?v=swim-trail';
import { connectDesktopIconDragging } from './desktop-drag.js?v=desktop-grid';
import { connectMobileHome } from './mobile-home.js?v=desktop-grid';
import { connectWallpaper } from './wallpaper.js?v=living-desktop';
import { projectStory } from './project-story.js?v=illustrated-projects';
const tasks = document.querySelector('#tasks');
const start = document.querySelector('#start');
const startMenu = document.querySelector('#start-menu');
const mobile = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const launchers = document.querySelector('.launchers');
const mobileHome = document.querySelector('.mobile-home');
const mobileDock = document.querySelector('.mobile-dock');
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
    url:'https://github.com/kjchung007/Look',
    intro:'Shared meals. Simpler splits.',
    problem:'Keeping track of shared meals at university inspired me to build an app that scans receipts and records who owes whom.',
    contribution:'I researched similar apps, designed the screens, connected an image recognition API to extract receipt fields, and used Supabase to store records.',
    stack:'React Native · Supabase · AI image recognition' },
  { id:'pak-kopi', name:'Pak Kopi', icon:'pak-kopi-logo.png', status:'Hosted proposal',
    url:'https://pakkopi.vercel.app/', ordering:'https://pak-kopi-order.vercel.app/',
    intro:'Coffee ordering, from customer to counter.',
    problem:'Customers browse menus and order through a PWA. Staff handle orders, and admins manage menus, promotions, branches and accounts.',
    contribution:'I researched the business, planned the customer, staff and admin workflows, directed implementation, and tested how the three systems work together.',
    stack:'PWA · Supabase · HitPay · Vercel' },
  { id:'soy', name:'SOY Crochet', icon:'soy-logo.png', status:'Business website', live:true,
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
  { id:'croc-on-tree', name:'Croc on Tree', icon:'croc-on-tree-logo.png', status:'Live website', url:'https://crocontree.com', live:true,
    embed:'https://crocontree.com/portfolio-preview',
    intro:'Find work closer to home.',
    problem:'Local vacancies can be scattered across social posts and group chats. Croc on Tree gives job seekers a place to browse Sabah vacancies by district and find application details.',
    contribution:'I built the mobile job browsing experience and the admin workflow for sourcing and publishing listings.',
    stack:'Next.js · TypeScript · Supabase · Vercel' },
  { id:'lofee', name:'Lofee', icon:'lofee-logo.png', status:'Music studio', url:'https://www.lofee.my/', live:true,
    embed:'https://www.lofee.my/portfolio-demo',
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

const icon = (name, mobileProject = false) => name.endsWith('.png')
  ? `<img class="pixel-icon project-logo${name.startsWith('kj-') ? ' utility-icon' : ''}${name === 'croc-on-tree-logo.png' ? ' croc-project-logo' : ''}" src="assets/${mobileProject && name === 'look-logo.png' ? 'look-logo-clear.png' : name}" alt="">`
  : `<span class="pixel-icon" data-icon="${name}" aria-hidden="true"></span>`;
function appLinks(className) {
  return apps.map(([id, label, art]) =>
    `<button class="${className}" data-open="${id}">${icon(art)}<span>${label}</span></button>`).join('');
}
launchers.innerHTML = appLinks('launcher') +
  `<a class="launcher" href="${github}" target="_blank" rel="noopener"><img class="pixel-icon github-mark" src="assets/github-mark.svg" alt=""><span>GitHub</span></a>`;
startMenu.innerHTML = appLinks('start-item');
const desktopGrid = connectDesktopIconDragging(desktop, launchers, mobile, reducedMotion);
const {connectFolder, expandFolder, placeSticky} = connectMobileHome({
  mobile, projects, icon, github, desktop, reducedMotion, saveStickyRow:saveMobileStickyRow
});
connectStickyNotes(desktop, mobile, placeSticky, desktopGrid);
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
      `<button class="explorer-file" data-open="${p.id}"><span class="file-art">${icon(p.icon)}${p.live ? '<span class="live-badge">Live</span>' : ''}</span><strong>${p.name}</strong></button>`).join('')}</div>
    <div class="explorer-status">${projects.length} items</div></div>
    <div class="mobile-folder">
      <button type="button" class="mobile-folder-backdrop" data-control="close" aria-label="Close Projects folder" tabindex="-1"></button>
      <div class="mobile-folder-panel">
        <header><h2>Projects</h2><button type="button" data-control="close" aria-label="Close Projects folder">×</button></header>
        <div class="mobile-folder-track">${[projects.slice(0,4),projects.slice(4)].map((page, index) =>
          `<div class="mobile-folder-page" aria-label="Projects page ${index+1}">${page.map(p =>
            `<button type="button" class="mobile-app mobile-project-icon" data-open="${p.id}">
              <span class="mobile-tile" aria-hidden="true">${icon(p.icon, true)}</span><span>${p.name}</span></button>`).join('')}</div>`).join('')}</div>
        <div class="mobile-folder-dots" aria-label="Projects pages">${[1,2].map(n =>
          `<button type="button" aria-label="Projects page ${n}"></button>`).join('')}</div>
      </div>
    </div>`,
  resume: `<div class="pdf-toolbar"><a class="classic" href="${resume}" download>Download PDF</a></div>
    <div class="pdf-preview"><img src="assets/resume-page-1.png" alt="Chung Kai Jian’s résumé, page 1"></div>`,
  contact: `<h2>Get in touch</h2><p>Have a developer opportunity or a project in mind? I’d love to hear from you.</p><p><a href="mailto:kjchung007@gmail.com">kjchung007@gmail.com</a></p>
    <div class="actions"><button class="classic" data-copy>Copy email</button></div><p class="copy-status" role="status"></p>`,
  music: musicMarkup,
  ...utilityMarkup
};
const projectById = new Map(projects.map(project => [project.id, project]));
for (const project of projects) {
  const {id, name, url} = project;
  const demo = id === 'look';
  const address = project.embed ?? url;
  const tabs = [['site', demo ? 'Demo' : project.ordering ? 'Branding' : 'Website', url]];
  if (project.ordering) tabs.push(['ordering', 'Ordering', project.ordering]);
  tabs.push(['about', 'About', url]);
  const sandbox = 'allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-scripts allow-downloads';
  const frame = (link, title) => `<div class="project-address" title="${link}">${new URL(link).hostname}</div>
       <iframe data-site="${link}" title="${title}" sandbox="${sandbox}" allow="fullscreen"></iframe>`;
  appContent[id] = `<div class="project-tabs" role="tablist" aria-label="${name}">
    ${tabs.map(([key,label,external], index) => `<button id="${id}-${key}-tab" role="tab"
      aria-controls="${id}-${key}" data-external="${external}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${label}</button>`).join('')}
    </div>
    <div id="${id}-site" class="project-site" role="tabpanel" aria-labelledby="${id}-site-tab">
    ${demo ? '<div class="project-demo"><video controls playsinline preload="metadata" aria-label="Look app demonstration" src="assets/look-demo.mp4#t=0.1"></video></div>' : frame(address, name + ' website')}
    </div>
    ${project.ordering ? `<div id="${id}-ordering" class="project-site" role="tabpanel" aria-labelledby="${id}-ordering-tab" hidden>
      ${frame(project.ordering, name + ' ordering')}</div>` : ''}
    <article id="${id}-about" class="project-about" role="tabpanel" aria-labelledby="${id}-about-tab" tabindex="0" hidden>
    ${projectStory(project, projectDetails[id])}</article>`;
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
  if (id === 'notepad') {
    title.innerHTML = icon(definition.art) + '<span class="desktop-note-title">Notepad</span><span class="mobile-note-title">Notes</span>';
  }
  const project = projectById.get(id);
  const launch = project ? `<a class="window-external" href="${project.url}" target="_blank" rel="noopener" aria-label="Open ${project.name} in a new browser tab" title="Open in a new browser tab">↗</a>` : '';
  el.querySelector('.window-controls').innerHTML = launch + controls.map(([action,label,symbol]) =>
    `<button data-control="${action}" aria-label="${label} ${definition.label}">${symbol}</button>`).join('');
  el.tabIndex = -1;
  const state = { id, el, order:0, status:'closed', opener:null };
  windows.set(id,state);
  setupDrag(state);
  if (project) setupResize(state);
  return state;
}
function createWindow(id) {
  const el = document.createElement('section');
  const label = definitions.get(id).label;
  const project = projectById.get(id);
  el.className = project ? 'window project-window' : 'window';
  el.id = 'window-' + id;
  el.dataset.window = id;
  el.setAttribute('aria-labelledby', 'title-' + id);
  el.innerHTML = `<header class="title-bar"><span id="title-${id}">${label}</span><div class="window-controls"></div></header><div class="window-body">${appContent[id]}</div>`;
  if (project) el.insertAdjacentHTML('beforeend', '<button type="button" class="window-resize" aria-label="Resize window using arrow keys" title="Drag to resize"></button>');
  else el.querySelector('.window-body').tabIndex = 0;
  for (const link of el.querySelectorAll('a[href]:not([download])')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  desktop.append(el);
  if (id === 'music') connectMusic(el);
  if (id === 'projects') connectFolder(el);
  if (id in utilityMarkup) connectUtility(id, el);
  if (project) connectProjectTabs(el);
  el.style.left = Math.min(Math.max(116, desktop.clientWidth * .17 + windows.size % 4 * 26), Math.max(0,desktop.clientWidth - el.offsetWidth - 8)) + 'px';
  el.style.top = Math.min(48 + windows.size % 4 * 30, Math.max(0,desktop.clientHeight - el.offsetHeight - 8)) + 'px';
  return register(id, el);
}
function connectProjectTabs(el) {
  const tabs = [...el.querySelectorAll('[role=tab]')];
  function select(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      const panel = el.querySelector('#' + tab.getAttribute('aria-controls'));
      panel.hidden = !active;
      if (active) loadProjectFrame(panel);
      else panel.querySelector('video')?.pause();
    }
    el.querySelector('.window-external').href = selected.dataset.external;
  }
  for (const tab of tabs) tab.addEventListener('click', () => select(tab));
  el.querySelector('.project-tabs').addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    const next = {ArrowLeft:(index - 1 + tabs.length) % tabs.length,
      ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
    if (next === undefined || index === -1) return;
    event.preventDefault();
    select(tabs[next]);
    tabs[next].focus();
  });
}
function loadProjectFrame(container) {
  const frame = container.querySelector('.project-site:not([hidden]) iframe[data-site]') ??
    (container.classList.contains('project-site') && container.querySelector('iframe[data-site]'));
  if (frame && !frame.hasAttribute('src')) frame.src = frame.dataset.site;
}
function showActive(state) {
  const previous = active;
  if (active && active !== state) active.el.querySelector('video')?.pause();
  active = state;
  const mobileProjectOpen = mobile.matches && Boolean(state && state.id !== 'welcome');
  launchers.inert = mobileProjectOpen;
  mobileHome.inert = mobileProjectOpen;
  mobileDock.inert = mobileProjectOpen;
  document.body.classList.toggle('mobile-app-open', mobileProjectOpen);
  document.body.classList.toggle('mobile-projects-open', mobileProjectOpen && state.id === 'projects');
  document.body.classList.toggle('mobile-project-detail-open', mobileProjectOpen && projectById.has(state.id));
  for (const entry of windows.values()) {
    const visible = entry.minimising || (entry.status === 'open' && (!mobile.matches || entry.id === 'welcome' || entry === state));
    entry.el.hidden = !visible;
    entry.el.inert = Boolean(entry.minimising || (mobileProjectOpen && entry.id === 'welcome'));
    entry.el.classList.toggle('active', entry === state);
  }
  if (state && state !== previous && isMobileSheet(state) && !state.sheetMotion && !reducedMotion.matches) {
    moveSheet(state,'0 100%','0 0',320,'cubic-bezier(.22,1,.36,1)');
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
  if (state.el.classList.contains('sheet-leaving')) {
    const from = sheetPosition(state);
    stopSheetMotion(state);
    if (state === active && !reducedMotion.matches) moveSheet(state,from,'0 0',220,'cubic-bezier(.22,1,.36,1)');
  }
  const from = state.status === 'minimized' ? taskBounds(state) : null;
  if (state.minimising) stopMotion(state);
  loadProjectFrame(state.el);
  if (opener instanceof HTMLElement && !state.el.contains(opener)) state.opener = opener;
  state.status = 'open';
  focusWindow(state,Boolean(opener));
  if (mobile.matches && id === 'projects' && opener?.closest('.mobile-apps')) expandFolder(state.el);
  if (from) animateMotion(state, from, state.el.getBoundingClientRect(), 'restore');
  if (updateLink) syncLink();
}
function syncLink() {
  const hash = !active || active.id === 'welcome' ? '' : '#' + active.id;
  if (location.hash !== hash) history.replaceState(null,'',location.pathname + location.search + hash);
}
function closeWindow(state, status, restoreFocus = true) {
  if (state.el.classList.contains('sheet-leaving')) return;
  if (state === active && isMobileSheet(state) && !reducedMotion.matches) {
    slideSheetOut(state, () => finishClose(state,status,restoreFocus && state === active));
    return;
  }
  finishClose(state,status,restoreFocus);
}
function finishClose(state, status, restoreFocus) {
  const from = state.el.getBoundingClientRect();
  const to = status === 'minimized' && taskBounds(state);
  stopMotion(state);
  state.minimising = Boolean(to && canAnimate(from, to));
  state.status = status;
  if (state.id === 'notepad') state.el.classList.remove('mobile-note-editing');
  state.el.querySelector('video')?.pause();
  if (status === 'closed') {
    for (const frame of state.el.querySelectorAll('iframe[data-site]')) frame.removeAttribute('src');
  }
  const next = [...windows.values()].filter(entry => entry.status === 'open').sort((a,b) => b.order-a.order)[0];
  if (next) focusWindow(next);
  else showActive(null);
  if (restoreFocus) {
    if (state.opener?.isConnected && state.opener.getClientRects().length && !state.opener.closest('[inert]')) state.opener.focus();
    else if (next && (!mobile.matches || next.id !== 'welcome')) next.el.focus();
    else if (mobile.matches) document.querySelector('.mobile-home-button').focus({preventScroll:true});
    else start.focus();
  }
  if (state.minimising) animateMotion(state, from, to, 'minimize');
  syncLink();
}
function isMobileSheet(state) {
  return mobile.matches && state.id !== 'welcome' && state.id !== 'projects';
}
function sheetPosition(state) {
  const value = getComputedStyle(state.el).translate;
  return value === 'none' ? '0 0' : value;
}
function stopSheetMotion(state) {
  state.sheetMotion?.cancel();
  state.sheetMotion = null;
  state.el.classList.remove('sheet-leaving');
  state.el.style.removeProperty('translate');
}
function moveSheet(state, from, to, duration, easing, finish) {
  stopSheetMotion(state);
  const motion = state.el.animate([{translate:from},{translate:to}],{duration,easing,fill:'both'});
  state.sheetMotion = motion;
  motion.finished.then(() => {
    if (state.sheetMotion !== motion) return;
    stopSheetMotion(state);
    finish?.();
  }, () => {});
}
function slideSheetOut(state, finish) {
  moveSheet(state,sheetPosition(state),'0 102%',240,'cubic-bezier(.36,0,.55,1)',finish);
  state.el.classList.add('sheet-leaving');
}
function returnMobileHome() {
  if (!active || !isMobileSheet(active) || reducedMotion.matches) {
    openWindow('welcome',null);
    return;
  }
  const outgoing = active;
  if (!outgoing.el.classList.contains('sheet-leaving')) slideSheetOut(outgoing, () => {
    if (active === outgoing) openWindow('welcome',null);
  });
}
function maximize(state) {
  const from = state.el.getBoundingClientRect();
  stopMotion(state);
  const large = state.el.classList.toggle('maximized');
  const control = state.el.querySelector('[data-control="maximize"]');
  control.setAttribute('aria-label', (large ? 'Restore ' : 'Maximise ') + definitions.get(state.id).label);
  control.textContent = large ? '❐' : '□';
  animateMotion(state, from, state.el.getBoundingClientRect(), 'resize');
}
function taskBounds(state) {
  return tasks.querySelector(`[data-task="${state.id}"]`)?.getBoundingClientRect();
}
function canAnimate(from, to) {
  return !reducedMotion.matches && from.width > 0 && from.height > 0 && to.width > 0 && to.height > 0;
}
function stopMotion(state) {
  state.motion?.cancel();
  state.motion = null;
  state.minimising = false;
  state.el.classList.remove('window-transition');
}
function animateMotion(state, from, to, mode) {
  if (!canAnimate(from, to)) return;
  const shrinking = mode === 'minimize';
  const baseline = shrinking ? from : to;
  const endpoint = shrinking ? to : from;
  const transform = `translate(${endpoint.left - baseline.left}px,${endpoint.top - baseline.top}px) scale(${endpoint.width / baseline.width},${endpoint.height / baseline.height})`;
  const fitted = {transform, opacity:mode === 'resize' ? 1 : .22};
  const normal = {transform:'none', opacity:1};
  state.el.classList.add('window-transition');
  const animation = state.el.animate(shrinking ? [normal,fitted] : [fitted,normal], {
    duration:shrinking ? 270 : 310, easing:'cubic-bezier(.22,.72,.28,1)'
  });
  state.motion = animation;
  animation.finished.then(() => {
    if (state.motion !== animation) return;
    stopMotion(state);
    if (shrinking && state.status === 'minimized') {
      state.el.hidden = true;
      state.el.inert = false;
      tasks.querySelector(`[data-task="${state.id}"]`)?.animate(
        [{transform:'scale(.89)'},{transform:'scale(1.07)'},{transform:'none'}],
        {duration:190,easing:'ease-out'}
      );
    }
  }, () => {});
}
function setupDrag(state) {
  const bar = state.el.querySelector('.title-bar');
  let drag;
  let sheetDrag;
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button, a')) return;
    if (mobile.matches) {
      if (!isMobileSheet(state) || state.el.classList.contains('sheet-leaving')) return;
      const y = sheetPosition(state).split(' ')[1] || '0';
      const offset = y.endsWith('%') ? parseFloat(y)*state.el.offsetHeight/100 : parseFloat(y);
      stopSheetMotion(state);
      sheetDrag = {id:event.pointerId, y:event.clientY, distance:0, offset, lastY:event.clientY, lastTime:event.timeStamp, speed:0};
      if (offset && !reducedMotion.matches) state.el.style.translate = '0 ' + offset + 'px';
      bar.setPointerCapture(event.pointerId);
      return;
    }
    if (state.el.classList.contains('maximized')) return;
    drag = { x:event.clientX-state.el.offsetLeft, y:event.clientY-state.el.offsetTop };
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener('pointermove', event => {
    if (sheetDrag?.id === event.pointerId) {
      sheetDrag.distance = Math.max(0,event.clientY-sheetDrag.y);
      if (event.timeStamp > sheetDrag.lastTime) {
        sheetDrag.speed = (event.clientY-sheetDrag.lastY)/(event.timeStamp-sheetDrag.lastTime);
        sheetDrag.lastY = event.clientY;
        sheetDrag.lastTime = event.timeStamp;
      }
      if (!reducedMotion.matches) state.el.style.translate = '0 ' + Math.max(0,sheetDrag.offset+event.clientY-sheetDrag.y) + 'px';
      return;
    }
    if (!drag) return;
    state.el.classList.add('window-moving');
    state.el.style.left = Math.max(0,Math.min(desktop.clientWidth-state.el.offsetWidth,event.clientX-drag.x)) + 'px';
    state.el.style.top = Math.max(0,Math.min(desktop.clientHeight-state.el.offsetHeight,event.clientY-drag.y)) + 'px';
  });
  function releaseSheet(event) {
    if (sheetDrag?.id !== event.pointerId) return;
    const {distance,speed,lastTime} = sheetDrag;
    sheetDrag = null;
    const flick = distance > 30 && speed > .6 && event.timeStamp-lastTime < 90;
    if (event.type === 'pointerup' && mobile.matches && (distance >= 75 || flick)) {
      closeWindow(state,'closed');
    } else if (mobile.matches && !reducedMotion.matches && state.el.style.translate) {
      moveSheet(state,sheetPosition(state),'0 0',220,'cubic-bezier(.22,1,.36,1)');
    } else state.el.style.removeProperty('translate');
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) bar.addEventListener(event,releaseSheet);
  bar.addEventListener('lostpointercapture', () => {
    drag = null;
    state.el.classList.remove('window-moving');
  });
  bar.addEventListener('dblclick', event => {
    if (!mobile.matches && !event.target.closest('button, a')) maximize(state);
  });
}

function setupResize(state) {
  const handle = state.el.querySelector('.window-resize');
  let drag;
  function resize(width, height) {
    const maxWidth = Math.max(1, desktop.clientWidth - state.el.offsetLeft);
    const maxHeight = Math.max(1, desktop.clientHeight - state.el.offsetTop);
    state.el.style.setProperty('--project-width', Math.min(maxWidth, Math.max(360, width)) + 'px');
    state.el.style.setProperty('--project-height', Math.min(maxHeight, Math.max(290, height)) + 'px');
  }
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    drag = {x:event.clientX,y:event.clientY,w:state.el.offsetWidth,h:state.el.offsetHeight};
    handle.setPointerCapture(event.pointerId);
    state.el.classList.add('window-resizing');
  });
  handle.addEventListener('pointermove', event => {
    if (drag) resize(drag.w + event.clientX - drag.x, drag.h + event.clientY - drag.y);
  });
  handle.addEventListener('lostpointercapture', () => {
    drag = null;
    state.el.classList.remove('window-resizing');
  });
  handle.addEventListener('keydown', event => {
    const delta = {ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[event.key];
    if (!delta) return;
    event.preventDefault();
    resize(state.el.offsetWidth + delta[0], state.el.offsetHeight + delta[1]);
  });
}
const gesture = document.querySelector('.gesture-cursor');
function resetGesture() {
  gesture.hidden = true;
  delete desktop.dataset.gesture;
}
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const mode = (desktop.classList.contains('holding-penguin') || desktop.classList.contains('holding-sticky')) ? 'carry' :
    event.target.closest('.window-resizing') ? 'resize' :
    event.target.closest('.window-moving') ? 'move' : '';
  if (!mode) {
    if (!gesture.hidden) resetGesture();
    return;
  }
  desktop.dataset.gesture = mode;
  gesture.style.left = event.clientX + 'px';
  gesture.style.top = event.clientY + 'px';
  gesture.hidden = false;
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  document.addEventListener(event, resetGesture);
}
const AudioContextType = window.AudioContext || window.webkitAudioContext;
const audioContext = AudioContextType ? new AudioContextType({latencyHint:'interactive'}) : null;
const letterEffects = ['key-letter-1', 'key-letter-2', 'key-letter-3', 'key-letter-4'];
const specialKeys = new Map([
  [' ', 'key-space'], ['Spacebar', 'key-space'], ['Enter', 'key-enter'],
  ['Backspace', 'key-backspace'], ['Delete', 'key-delete'], ['Tab', 'key-tab'],
  ['Shift', 'key-modifier'], ['Control', 'key-modifier'], ['Alt', 'key-modifier'],
  ['AltGraph', 'key-modifier'], ['Meta', 'key-modifier'], ['CapsLock', 'key-modifier'],
  ['ArrowLeft', 'key-tab'], ['ArrowRight', 'key-tab'], ['ArrowUp', 'key-tab'], ['ArrowDown', 'key-tab'],
  ['Home', 'key-tab'], ['End', 'key-tab']
]);
const keyboardEffects = new Set([...letterEffects, ...specialKeys.values(), 'key-release']);
const effects = new Map();
for (const action of ['click', 'minimize', 'maximize', 'close', 'splash', ...keyboardEffects]) {
  const url = `assets/audio/${action}.wav`;
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.volume = keyboardEffects.has(action) ? .62 : action === 'splash' ? .30 : .45;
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
    volume.gain.value = audio.volume;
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

const textField = 'textarea, input:is([type=text],[type=search],[type=email],[type=url],[type=tel],[type=password],:not([type]))';
const recentTextKeys = new WeakMap();
let lastLetter = -1;
let lastEnter;

function isTypingTarget(target) {
  return target instanceof HTMLElement && !target.readOnly && !target.disabled &&
    (target.matches(textField) || target.isContentEditable);
}

function typingEffect(event) {
  if (event.isComposing) return null;
  const special = specialKeys.get(event.key);
  if (special) return special;
  const shortcut = (event.ctrlKey || event.metaKey) && !event.getModifierState('AltGraph');
  return !shortcut && [...event.key].length === 1 ? 'letter' : null;
}

function playTypingEffect(effect) {
  if (!soundOn) return;
  if (effect === 'letter') {
    lastLetter = (lastLetter + 1 + Math.floor(Math.random() * (letterEffects.length - 1))) % letterEffects.length;
    effect = letterEffects[lastLetter];
  }
  playTap(effect);
}

// Web Audio starts on the physical strike. beforeinput covers touch keyboards
// that insert text without sending a usable keydown.
desktop.addEventListener('keydown', event => {
  if (!isTypingTarget(event.target)) return;
  const effect = typingEffect(event);
  if (!effect) return;
  if (effect !== 'key-modifier' && effect !== 'key-tab') recentTextKeys.set(event.target, event.timeStamp);
  if (effect === 'key-enter') lastEnter = {form:event.target.form, time:event.timeStamp};
  if (!event.repeat) playTypingEffect(effect);
}, true);
desktop.addEventListener('keyup', event => {
  if (isTypingTarget(event.target) && typingEffect(event)) playTypingEffect('key-release');
}, true);
desktop.addEventListener('beforeinput', event => {
  if (!isTypingTarget(event.target) || event.isComposing ||
      event.timeStamp - (recentTextKeys.get(event.target) ?? -Infinity) < 80) return;
  if (event.inputType === 'insertText' && event.data) playTypingEffect(event.data === ' ' ? 'key-space' : 'letter');
  else if (event.inputType === 'deleteContentBackward') playTypingEffect('key-backspace');
  else if (event.inputType === 'deleteContentForward') playTypingEffect('key-delete');
  else if (event.inputType === 'insertLineBreak' || event.inputType === 'insertParagraph') playTypingEffect('key-enter');
});

const selectionBox = desktop.querySelector('.desktop-selection');
const desktopIcons = [...launchers.querySelectorAll('.launcher')];
let selection;
function clearSelection() {
  for (const entry of desktopIcons) entry.classList.remove('is-selected');
}
desktop.addEventListener('pointerdown', event => {
  if (mobile.matches || event.target !== desktop || event.button !== 0 || event.pointerType !== 'mouse') return;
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
  selection.bounds = {left, top, right, bottom};
  Object.assign(selectionBox.style, {
    left:left + 'px', top:top + 'px', width:(right - left) + 'px', height:(bottom - top) + 'px'
  });
  selectionBox.style.setProperty('--pool-x', -left + 'px');
  selectionBox.style.setProperty('--pool-y', -top + 'px');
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
  const submitFromEditor = lastEnter?.form && lastEnter.form === event.target.closest('button')?.form &&
    event.timeStamp - lastEnter.time < 120;
  if (event.detail === 0 && event.target !== desktop && !submitFromEditor) playPress(event.target);
  const launch = event.target.closest('[data-open]');
  const home = event.target.closest('[data-mobile-home]');
  const control = event.target.closest('[data-control]');
  const task = event.target.closest('[data-task]');
  if (home && mobile.matches) returnMobileHome();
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
mobile.addEventListener('change',() => {
  if (!mobile.matches) for (const state of windows.values()) state.sheetMotion?.finish();
  showActive(active);
});
reducedMotion.addEventListener('change',() => {
  if (reducedMotion.matches) for (const state of windows.values()) state.sheetMotion?.finish();
});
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

connectWallpaper(desktop);
connectPet(desktop, () => [...windows.values()], projectById, state => closeWindow(state, 'minimized', false), () => selection, () => playTap('splash'));
register('welcome',document.querySelector('#window-welcome'));
openWindow('welcome',null,false);
function openLinkedWindow() {
  const id = location.hash.slice(1);
  if (!id) openWindow('welcome',null,false);
  else if (definitions.has(id)) openWindow(id,null,false);
}
window.addEventListener('hashchange',openLinkedWindow);
openLinkedWindow();
