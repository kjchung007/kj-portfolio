const tracks = [
  { title: 'Harbour Lights', file: 'harbour-lights', cover: 'sunrise', style: 'Warm keys · Soft lo-fi', artist: 'KJ OS' },
  { title: 'After the Rain', file: 'after-the-rain', cover: 'day', style: 'Soft plucks · Downtempo', artist: 'KJ OS' },
  { title: 'Coffee Piano', file: 'coffee-piano', cover: 'sunrise', style: 'Soft piano', artist: 'Lofee' },
  { title: 'Rainy Rest', file: 'rainy-rest', cover: 'day', style: 'Rainy lo-fi', artist: 'Lofee' },
  { title: 'Ghost Town', file: 'ghost-town', cover: 'night', style: 'Late-night lo-fi', artist: 'Lofee' }
];

const cover = track => 'assets/music-' + track.cover + '.jpg';
export const musicMarkup = `<div class="music-library">
  <div class="music-hero">
    <img class="music-cover" src="${cover(tracks[0])}" alt="">
    <div><h2>Listening room</h2><p>Soft instrumentals for exploring KJ OS.</p>
    <button class="music-primary" data-play>▶ <span>Play</span></button></div>
  </div>
  <h3>Tracks</h3>
  <ol class="music-tracks">${tracks.map((track,index) => `<li><button data-track="${index}" aria-pressed="false">
    <img src="${cover(track)}" alt=""><span><strong>${track.title}</strong><small>${track.style}</small></span><span class="track-glyph" aria-hidden="true">▶</span>
  </button></li>`).join('')}</ol>
  <p class="music-error" aria-live="polite"></p>
</div>
<div class="music-bar">
  <div class="music-track"><img src="${cover(tracks[0])}" alt=""><span><strong data-current>Choose a track</strong><small data-artist></small></span></div>
  <div class="music-transport">
    <button data-previous aria-label="Previous track">⏮</button><button data-play aria-label="Play">▶</button><button data-next aria-label="Next track">⏭</button>
  </div>
  <div class="music-progress"><time data-elapsed>0:00</time><input type="range" min="0" max="0" step=".1" value="0" aria-label="Playback position" disabled><time data-duration>0:00</time></div>
  <label class="music-volume"><span aria-hidden="true">♪</span><input type="range" min="0" max="1" step=".01" value=".35" aria-label="Volume"></label>
</div>
<audio preload="none"></audio>`;

export function connectMusic(window) {
  const find = selector => window.querySelector(selector);
  const audio = find('audio');
  const seek = find('.music-progress input');
  const buttons = [...window.querySelectorAll('[data-track]')];
  const playButtons = [...window.querySelectorAll('[data-play]')];
  const error = find('.music-error');
  let current = -1;
  audio.volume = .35;

  function showPlayback() {
    const playing = !audio.paused && !audio.ended;
    playButtons[0].innerHTML = playing ? 'Ⅱ <span>Pause</span>' : '▶ <span>Play</span>';
    playButtons[1].textContent = playing ? 'Ⅱ' : '▶';
    playButtons[1].setAttribute('aria-label',playing ? 'Pause' : 'Play');
    buttons.forEach((button,index) => {
      button.setAttribute('aria-pressed',String(index === current));
      button.querySelector('.track-glyph').textContent = playing && index === current ? 'Ⅱ' : '▶';
    });
  }

  function play() {
    error.textContent = '';
    void audio.play().catch(failure => {
      if (failure.name !== 'AbortError') error.textContent = 'Could not play this track. Try selecting it again.';
    });
  }

  function select(index) {
    if (index !== current) {
      current = index;
      const track = tracks[index];
      audio.src = 'assets/audio/' + track.file + '.mp3';
      find('[data-current]').textContent = track.title;
      find('[data-artist]').textContent = track.artist;
      find('.music-track img').src = cover(track);
      showProgress();
    }
    play();
    showPlayback();
  }

  function toggle() {
    if (current < 0) select(0);
    else if (audio.paused) play();
    else audio.pause();
  }

  function formatTime(seconds) {
    const whole = Math.floor(seconds || 0);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2,'0');
  }

  function showProgress() {
    const length = Number.isFinite(audio.duration) ? audio.duration : 0;
    seek.disabled = !length;
    seek.max = length;
    seek.value = audio.currentTime;
    find('[data-elapsed]').textContent = formatTime(audio.currentTime);
    find('[data-duration]').textContent = formatTime(length);
  }

  buttons.forEach((button,index) => {
    button.onclick = () => index === current ? toggle() : select(index);
  });
  playButtons.forEach(button => { button.onclick = toggle; });
  find('[data-previous]').onclick = () => {
    if (current < 0) select(0);
    else if (audio.currentTime > 3) audio.currentTime = 0;
    else select((current + tracks.length - 1) % tracks.length);
  };
  find('[data-next]').onclick = () => select((current + 1) % tracks.length);
  seek.oninput = () => { audio.currentTime = Number(seek.value); };
  find('.music-volume input').oninput = event => { audio.volume = Number(event.target.value); };
  audio.addEventListener('ended',() => select((current + 1) % tracks.length));
  audio.addEventListener('play',showPlayback);
  audio.addEventListener('pause',showPlayback);
  audio.addEventListener('loadedmetadata',showProgress);
  audio.addEventListener('timeupdate',showProgress);
}
