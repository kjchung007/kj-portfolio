const skies = {
  dawn: 'desktop-sandakan-dawn.png',
  day: 'desktop-sandakan.png',
  dusk: 'desktop-sandakan-dusk.png',
  night: 'desktop-sandakan-night.png'
};
const cloudRects = [[1148,190,239,87], [1067,601,125,41]];
const palms = [[1103,745,65,49], [1321,681,66,48], [1490,641,79,58]];
const stars = [[102,85], [234,149], [357,49], [649,101], [762,52], [1104,65],
  [1397,117], [1479,53], [1517,279], [1352,357], [909,193], [543,277]];
const gleam = {dawn:'#f6b6a1', day:'#d1fbe2', dusk:'#ffc18c', night:'#b9d7f4'};

function makeCloud(image, [x,y,w,h], threshold) {
  const patch = document.createElement('canvas');
  patch.width = w;
  patch.height = h;
  const ctx = patch.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(image, x,y,w,h, 0,0,w,h);
  const sky = ctx.getImageData(0,0,w,h);
  const cloud = ctx.createImageData(w,h);
  for (let j=0; j<h; j++) {
    const start = (j*w)*4;
    // The first pixel on each row is clear sky. Its colour follows the dusk gradient.
    const color = [sky.data[start],sky.data[start+1],sky.data[start+2]];
    for (let i=0; i<w; i++) {
      const k = start+i*4;
      const brightness = Math.abs(sky.data[k]-color[0]) + Math.abs(sky.data[k+1]-color[1]) + Math.abs(sky.data[k+2]-color[2]);
      if (brightness <= threshold || i < 3 || i > w-4 || j < 2 || j > h-3) continue;
      for (let channel=0; channel<3; channel++) {
        cloud.data[k+channel] = sky.data[k+channel];
        sky.data[k+channel] = color[channel];
      }
      cloud.data[k+3] = Math.min(255, (brightness-threshold)*18);
    }
  }
  ctx.putImageData(sky,0,0);
  const sprite = document.createElement('canvas');
  sprite.width = w;
  sprite.height = h;
  sprite.getContext('2d').putImageData(cloud,0,0);
  return {x,y,patch,sprite};
}

export function connectWallpaper(desktop) {
  const canvas = desktop.querySelector('.live-wallpaper');
  const ctx = canvas.getContext('2d', {alpha:false});
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let last = -100;
  let scene;
  let asset;
  let pending;

  function render(now) {
    const {image,clouds} = asset;
    const {width,height} = canvas;
    const t = now / 1000;
    ctx.drawImage(image,0,0);

    // A horizontal ripple uses pixels from the same water so the shore stays fixed.
    for (let y=838; y<height; y+=4) {
      const h = Math.min(4,height-y);
      const w = y < 865 ? 1090 : width;
      const shift = Math.round(Math.sin(y*.075 + t*1.45) * (y < 865 ? 1.4 : 3.6));
      ctx.drawImage(image, Math.max(0,-shift),y,w-Math.abs(shift),h,
        Math.max(0,shift),y,w-Math.abs(shift),h);
    }
    ctx.fillStyle = gleam[scene];
    for (let i=0;i<23;i++) {
      const y = 863+(i*37)%124;
      const x = 28+(i*173)%1512;
      ctx.globalAlpha = Math.max(0,Math.sin(t*1.8+i*1.6)) * .26;
      ctx.fillRect(x+Math.round(5*Math.sin(t+i)), y, 4+i%10, 2);
    }
    ctx.globalAlpha = 1;

    clouds.forEach(({x,y,patch,sprite},i) => {
      ctx.drawImage(patch,x,y);
      ctx.drawImage(sprite,x+Math.round(Math.sin(t*.21+i*1.3)*(22-i*10)),y);
    });

    for (const [x,y,w,h] of palms) {
      ctx.globalAlpha = .72;
      for (let i=0;i<h;i+=3) {
        const wind = Math.round((1-i/h)*3*Math.sin(t*1.8+x*.016));
        ctx.drawImage(image,x,y+i,w,Math.min(3,h-i),x+wind,y+i,w,Math.min(3,h-i));
      }
    }
    ctx.globalAlpha = 1;

    if (scene === 'night') {
      for (const [index,[x,y]] of stars.entries()) {
        const light = Math.max(0,Math.sin(t*(1.25+index%3*.22)+index*2.1));
        ctx.globalAlpha = .5;
        ctx.fillStyle = '#07132e';
        ctx.fillRect(x-2,y-2,5,5);
        ctx.globalAlpha = .12+light*.72;
        ctx.fillStyle = '#ffedbb';
        ctx.fillRect(x,y,2,2);
        if (light>.92) {
          ctx.fillRect(x-2,y,6,1);
          ctx.fillRect(x,y-2,1,6);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    frame = 0;
    if (!asset || reduced.matches || document.hidden) return;
    if (now-last >= 58) {
      last = now;
      render(now);
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (reduced.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.hidden = true;
      return;
    }
    const next = desktop.dataset.scene ?? 'day';
    if (scene === next && asset) {
      canvas.hidden = false;
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    if (pending === next) return;
    pending = next;
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = true;
    const image = new Image();
    image.onload = () => {
      if (pending !== next || (desktop.dataset.scene ?? 'day') !== next) return;
      pending = null;
      scene = next;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      ctx.imageSmoothingEnabled = false;
      asset = {image, clouds:cloudRects.map(rect => makeCloud(image,rect,scene === 'night' ? 12 : 20))};
      render(performance.now());
      sync();
    };
    image.onerror = () => { if (pending === next) pending = null; };
    image.src = 'assets/' + skies[next];
  }

  new MutationObserver(sync).observe(desktop,{attributes:true,attributeFilter:['data-scene']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  desktop.addEventListener('scroll', () => {
    canvas.style.transform = `translateY(${desktop.scrollTop}px)`;
  }, {passive:true});
  sync();
}
