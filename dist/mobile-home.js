import {connectMobileDragging} from './desktop-drag.js?v=desktop-grid';

export function connectMobileHome({mobile, projects, icon, github, desktop, reducedMotion, saveStickyRow}) {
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

  const {placeSticky} = connectHomeGrid(home, mobile, reducedMotion, saveStickyRow);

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
    placeSticky,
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

function connectHomeGrid(home, mobile, reducedMotion, saveStickyRow) {
  const columns = 4;
  const rows = 5;
  const cells = Array.from({length:columns * rows}, (_, index) => ({
    column:index % columns + 1, row:Math.floor(index / columns) + 1
  }));
  const stickySlot = home.querySelector('.mobile-sticky-slot');
  const setCell = (item, {row, column}) => {
    item.style.setProperty('--home-row', row);
    item.style.setProperty('--home-column', column);
  };
  const getCell = item => ({
    row:Number(item.style.getPropertyValue('--home-row')),
    column:Number(item.style.getPropertyValue('--home-column'))
  });

  for (const grid of home.querySelectorAll('.mobile-grid')) {
    grid.style.setProperty('--home-columns', columns);
    grid.style.setProperty('--home-rows', rows);
    const initialOffset = grid.contains(stickySlot) ? columns : 0;
    grid.querySelectorAll('.mobile-app').forEach((app,index) => setCell(app,cells[initialOffset+index]));
  }

  function availableCells(grid, item) {
    const isSticky = item === stickySlot;
    const occupied = [...grid.querySelectorAll('.mobile-app')]
      .filter(app => app !== item).map(getCell);
    const stickyRow = grid.contains(stickySlot) && !stickySlot.hidden ? getCell(stickySlot).row : 0;
    return cells.filter(({row,column}) => isSticky
      ? column === 1 && !occupied.some(cell => cell.row === row)
      : row !== stickyRow && !occupied.some(cell => cell.row === row && cell.column === column));
  }

  function placeSticky(row) {
    const available = availableCells(stickySlot.closest('.mobile-grid'), stickySlot);
    const target = available.sort((a,b) => Math.abs(a.row - row) - Math.abs(b.row - row))[0];
    if (target) setCell(stickySlot, target);
  }

  connectMobileDragging({
    root:home, mobile, selector:'.mobile-app,.mobile-sticky',
    boundsFor:item => item.closest('.mobile-grid').getBoundingClientRect(),
    onDrop(item, released) {
      const grid = item.closest('.mobile-grid');
      const slot = item.closest('.mobile-sticky-slot') ?? item;
      const isSticky = slot === stickySlot;
      const before = item.getBoundingClientRect();
      const bounds = grid.getBoundingClientRect();
      const style = getComputedStyle(grid);
      const xStep = (bounds.width + parseFloat(style.columnGap)) / columns;
      const yStep = (bounds.height + parseFloat(style.rowGap)) / rows;
      const distance = ({row,column}) => Math.hypot(
        isSticky ? 0 : bounds.left + (column-1)*xStep - before.left,
        bounds.top + (row-1)*yStep - before.top
      );
      const target = released && availableCells(grid, slot).sort((a,b) => distance(a) - distance(b))[0];
      item.style.removeProperty('--mobile-drag-x');
      item.style.removeProperty('--mobile-drag-y');
      if (target) setCell(slot, target);
      if (target && isSticky) saveStickyRow(target.row);
      if (!reducedMotion.matches) {
        const after = item.getBoundingClientRect();
        item.animate([{translate:`${before.left-after.left}px ${before.top-after.top}px`}, {translate:'0px 0px'}],
          {duration:180,easing:'cubic-bezier(.2,.85,.35,1)'});
      }
    }
  });
  return {placeSticky};
}
