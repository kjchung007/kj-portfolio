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
  const sound = document.querySelector('#sound');
  const clockSlot = document.querySelector('.mobile-time');
  const statusSlot = document.querySelector('.mobile-indicators');
  const online = statusSlot.querySelector('.mobile-network');
  const tray = document.querySelector('.system-tray');
  const trayClock = tray.querySelector('.tray-clock');
  const shortcut = (id, text, art) =>
    `<button type="button" class="mobile-app" data-open="${id}"><span class="mobile-tile" aria-hidden="true">${icon(art)}</span><span>${text}</span></button>`;

  mainApps.innerHTML = `<button type="button" class="mobile-app" data-open="projects">
      <span class="mobile-tile folder-preview" aria-hidden="true">${projects.slice(0,6).map(p=>icon(p.icon)).join('')}</span>
      <span>Projects</span></button>`
    + shortcut('resume','Résumé','file')
    + shortcut('reminders','To Do','kj-todo.png')
    + `<a class="mobile-app" href="${github}" target="_blank" rel="noopener"><span class="mobile-tile" aria-hidden="true"><img class="pixel-icon github-mark" src="assets/github-mark.svg" alt=""></span><span>GitHub</span></a>`;
  tools.innerHTML = shortcut('bin','Recycle Bin','kj-bin.png');
  dock.innerHTML = [
    ['about','About','penguin'], ['notepad','Notes','kj-notepad.png'],
    ['music','Music','cassette.png'], ['contact','Contact','mail']
  ].map(args=>shortcut(...args)).join('');
  sound.insertAdjacentHTML('beforeend','<span class="mobile-sound-label">Sound</span>');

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
    if (mobile.matches) goTo(visible, false);
  });

  function syncStatus() {
    online.classList.toggle('offline', !navigator.onLine);
    online.setAttribute('aria-label', navigator.onLine ? 'Online' : 'Offline');
  }
  window.addEventListener('online',syncStatus);
  window.addEventListener('offline',syncStatus);
  syncStatus();

  function fitScreen() {
    if (mobile.matches) {
      clockSlot.append(clock);
      statusSlot.append(battery);
      tools.append(sound);
      sound.classList.add('mobile-app');
    } else {
      trayClock.prepend(clock);
      tray.insertBefore(sound,trayClock);
      tray.insertBefore(battery,trayClock);
      sound.classList.remove('mobile-app');
    }
  }
  mobile.addEventListener('change',fitScreen);
  fitScreen();
}
