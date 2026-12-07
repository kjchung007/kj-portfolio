import {connectMobileDragging, placeMobileItem} from './desktop-drag.js?v=mobile-drags';

export function connectMobileHome({mobile, projects, icon, github, desktop, reducedMotion}) {
  const home = desktop.querySelector('.mobile-home');
  const pager = home.querySelector('.mobile-pages');
  const pages = [...pager.querySelectorAll('.mobile-page')];
  const indicators = [...home.querySelectorAll('.mobile-page-control button')];
  const mainApps = home.querySelector('.mobile-apps');
  const tools = home.querySelector('.mobile-tools');
  const dock = document.querySelector('.mobile-dock');
  const clock = document.querySelector('#clock');
  const battery = document.querySelector('#battery');
  const clockSlot = document.querySelector('.mobile-time');
  const statusSlot = document.querySelector('.mobile-indicators');
  const online = statusSlot.querySelector('.mobile-network');
  const tray = document.querySelector('.system-tray');
  const trayClock = tray.querySelector('.tray-clock');
  const shortcut = (id, text, art) =>
    `<button type="button" class="mobile-app" data-open="${id}"><span class="mobile-tile" aria-hidden="true">${icon(art)}</span><span>${text}</span></button>`;

  mainApps.innerHTML = `<button type="button" class="mobile-app" data-open="projects">
      <span class="mobile-tile folder-preview" aria-hidden="true">${projects.slice(0,6).map(p=>icon(p.icon, true)).join('')}</span>
      <span>Projects</span></button>`
    + shortcut('resume','Résumé','file')
    + shortcut('reminders','To Do','kj-todo.png')
    + `<a class="mobile-app" href="${github}" target="_blank" rel="noopener"><span class="mobile-tile" aria-hidden="true"><img class="pixel-icon github-mark" src="assets/github-mark.svg" alt=""></span><span>GitHub</span></a>`;
  tools.innerHTML = shortcut('bin','Recycle Bin','kj-bin.png');
  dock.innerHTML = [
    ['about','About','penguin'], ['notepad','Notes','kj-notepad.png'],
    ['music','Music','cassette.png'], ['contact','Contact','mail']
  ].map(args=>shortcut(...args)).join('');

  const shortcuts = [...home.querySelectorAll('.mobile-app')];
  const shortcutBounds = item => item.closest('.mobile-page').getBoundingClientRect();
  connectMobileDragging({root:home, mobile, selector:'.mobile-app', boundsFor:shortcutBounds});

  let visible = 0;
  let frame;
  function showPage(index) {
    visible = index;
    pages.forEach((page,i) => {
      const current = i === index;
      page.inert = !current;
      page.setAttribute('aria-hidden', String(!current));
      if (current) indicators[i].setAttribute('aria-current','page');
      else indicators[i].removeAttribute('aria-current');
    });
  }
  function goTo(index, smooth = true) {
    pager.scrollTo({left:pager.clientWidth * index,
      behavior:smooth && !reducedMotion.matches ? 'smooth' : 'instant'});
    showPage(index);
  }
  pager.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (pager.clientWidth) showPage(Math.round(pager.scrollLeft / pager.clientWidth));
    });
  }, {passive:true});
  indicators.forEach((button,i) => button.addEventListener('click', () => goTo(i)));
  window.addEventListener('resize', () => {
    if (!mobile.matches) return;
    goTo(visible, false);
    for (const shortcut of shortcuts) {
      if (!shortcut.style.getPropertyValue('--mobile-drag-x')) continue;
      const {left, top} = shortcut.getBoundingClientRect();
      placeMobileItem(shortcut, shortcutBounds(shortcut), left, top);
    }
  });

  function syncStatus() {
    online.classList.toggle('offline', !navigator.onLine);
    online.setAttribute('aria-label', navigator.onLine ? 'Online' : 'Offline');
  }
  window.addEventListener('online',syncStatus);
  window.addEventListener('offline',syncStatus);
  syncStatus();
  showPage(0);

  function fitScreen() {
    if (mobile.matches) {
      clockSlot.append(clock);
      statusSlot.append(battery);
    } else {
      trayClock.prepend(clock);
      tray.insertBefore(battery,trayClock);
    }
  }
  mobile.addEventListener('change',fitScreen);
  fitScreen();

  const folder = desktop.querySelector('.mobile-apps [data-open=projects]');
  return {
    connectFolder(window) {
      const track = window.querySelector('.mobile-folder-track');
      const dots = [...window.querySelectorAll('.mobile-folder-dots button')];
      const folderPages = [...track.children];
      function selectPage(index) {
        folderPages.forEach((page, i) => { page.inert = i !== index; });
        dots.forEach((dot, i) => {
          if (i === index) dot.setAttribute('aria-current','page');
          else dot.removeAttribute('aria-current');
        });
      }
      selectPage(0);
      track.addEventListener('scroll', () => {
        if (track.clientWidth) selectPage(Math.round(track.scrollLeft / track.clientWidth));
      }, {passive:true});
      dots.forEach((dot, index) => dot.addEventListener('click', () => {
        track.scrollTo({left:index * track.clientWidth, behavior:reducedMotion.matches ? 'instant' : 'smooth'});
      }));
    },
    expandFolder(window) {
      const panel = window.querySelector('.mobile-folder-panel');
      window.querySelector('.mobile-folder-track').scrollTo({left:0,behavior:'instant'});
      const preview = folder.querySelector('.folder-preview').getBoundingClientRect();
      const target = panel.getBoundingClientRect();
      if (!preview.width || !target.width || reducedMotion.matches) return;
      const x = preview.left + preview.width / 2 - target.left - target.width / 2;
      const y = preview.top + preview.height / 2 - target.top - target.height / 2;
      panel.getAnimations().forEach(animation => animation.cancel());
      panel.animate([
        {transform:`translate(${x}px,${y}px) scale(${preview.width / target.width},${preview.height / target.height})`,opacity:.5},
        {transform:'none',opacity:1}
      ], {duration:310,easing:'cubic-bezier(.22,1,.36,1)'});
    }
  };
}
