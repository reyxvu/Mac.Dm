const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const visualizerToggle = document.getElementById('visualizerToggle');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');
const darkModeBtn = document.getElementById('darkMode');
const trackTitle = document.getElementById('trackTitle');
const lyricsText = document.getElementById('lyricsText');
const coverEl = document.querySelector('.cover');
const snoopies = Array.from(document.querySelectorAll('.snoopy'));
const visualizerCanvas = document.getElementById('visualizer');
const visualizerContext = visualizerCanvas.getContext('2d');

let audioContext;
let analyser;
let sourceNode;
let animationId;

const playlist = [
  {
    title: 'My Kind of Woman',
    src: 'woman.mp3',
    lyrics:
      "You're my, my, my\nMy kind of woman\nMy, oh, my\nWhat a girl\nYou're my, my, my\nMy kind of woman\nAnd I'm down on my hands and knees\nBegging you please, baby\nShow me your world",
  },
  {
    title: 'Clouds in Motion',
    src: 'audio2.mp3',
    lyrics:
      "Drift along the neon sky\nWaves of sound as we fly high\nFeel the rush, we never hide\nGlowing trails on the night tide",
  },
  {
    title: 'Night Drive',
    src: 'audio3.mp3',
    lyrics:
      "Engine hum beneath my feet\nUrban beats in midnight heat\nChasing stars down empty streets\nHeartbeats sync with neon beats",
  },
];

let currentTrackIndex = 0;
let isShuffled = false;
let isRepeating = false;
let shuffleOrder = [];

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function loadTrack(index) {
  const track = playlist[index];
  trackTitle.textContent = track.title;
  audio.src = track.src;
  audio.load();
  updateLyrics(track.lyrics);
}

function updateLyrics(lyrics = '') {
  if (!lyricsText) return;
  lyricsText.textContent = lyrics;
}

function updateProgress() {
  if (!audio.duration) return;

  const percent = (audio.currentTime / audio.duration) * 100;
  progress.value = percent;
  currentTimeEl.textContent = formatTime(audio.currentTime);
}

function seek(event) {
  if (!audio.duration) return;
  const percent = Number(event.target.value);
  audio.currentTime = (percent / 100) * audio.duration;
}

function updateDuration() {
  if (!audio.duration) return;
  durationEl.textContent = formatTime(audio.duration);
}

function togglePlay() {
  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
  }
}

function updatePlayButton() {
  playBtn.textContent = audio.paused ? '▶️' : '⏸️';
}

function nextTrack() {
  if (isShuffled) {
    currentTrackIndex = getNextShuffleIndex();
  } else {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
  }
  loadTrack(currentTrackIndex);
  audio.play();
}

function prevTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  if (isShuffled) {
    currentTrackIndex = getPreviousShuffleIndex();
  } else {
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
  }
  loadTrack(currentTrackIndex);
  audio.play();
}

function toggleShuffle() {
  isShuffled = !isShuffled;
  shuffleBtn.classList.toggle('active', isShuffled);
  if (isShuffled) {
    shuffleOrder = playlist.map((_, idx) => idx);
    for (let i = shuffleOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffleOrder[i], shuffleOrder[j]] = [shuffleOrder[j], shuffleOrder[i]];
    }
  }
}

function getNextShuffleIndex() {
  const currentPos = shuffleOrder.indexOf(currentTrackIndex);
  const nextPos = (currentPos + 1) % shuffleOrder.length;
  return shuffleOrder[nextPos];
}

function getPreviousShuffleIndex() {
  const currentPos = shuffleOrder.indexOf(currentTrackIndex);
  const prevPos = (currentPos - 1 + shuffleOrder.length) % shuffleOrder.length;
  return shuffleOrder[prevPos];
}

function toggleRepeat() {
  isRepeating = !isRepeating;
  repeatBtn.classList.toggle('active', isRepeating);
  audio.loop = isRepeating;
}

function toggleDarkMode() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  darkModeBtn.textContent = isLight ? '☀️' : '🌙';
}

function updateVolume(event) {
  audio.volume = Number(event.target.value);
}

function setupListeners() {
  playBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', prevTrack);
  nextBtn.addEventListener('click', nextTrack);
  visualizerToggle.addEventListener('click', toggleVisualizer);
  progress.addEventListener('input', seek);
  volumeSlider.addEventListener('input', updateVolume);
  shuffleBtn.addEventListener('click', toggleShuffle);
  repeatBtn.addEventListener('click', toggleRepeat);
  darkModeBtn.addEventListener('click', toggleDarkMode);

  // DON'T CLICK button
  const dontClickBtn = document.getElementById('dontClickBtn');
  if (dontClickBtn) {
    dontClickBtn.addEventListener('mouseenter', () => {
      // Spawn extra petals around button on hover
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          const petal = document.createElement('span');
          petal.className = 'petal';
          petal.style.setProperty('--i', Math.random() * 10);
          petal.style.setProperty('--x', 50 + (Math.random() - 0.5) * 20);
          petal.style.setProperty('--drift', (Math.random() - 0.5) * 30);
          petal.style.setProperty('--size', (8 + Math.random() * 16) + 'px');
          document.querySelector('.petals').appendChild(petal);
          setTimeout(() => petal.remove(), 6000);
        }, i * 100);
      }
    });

    dontClickBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // Screen shake effect
      document.body.style.animation = 'btnShake 0.4s ease-in-out';
      setTimeout(() => {
        document.body.style.animation = '';
      }, 400);
      
      // Audio stutter
      if (!audio.paused) {
        const currentTime = audio.currentTime;
        audio.pause();
        setTimeout(() => {
          audio.currentTime = currentTime - 0.2;
          audio.play();
        }, 100);
      }
      
      // Visual flash
      const flash = document.createElement('div');
      flash.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:radial-gradient(circle,rgba(255,76,145,0.6) 0%,transparent 70%);z-index:1000;pointer-events:none;animation:flash 0.3s ease-out forwards';
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 300);
    });
  }

  snoopies.forEach((snoopy) => {
    snoopy.addEventListener('click', () => {
      togglePlay();
      snoopy.classList.add('snoopy--tap');
      setTimeout(() => snoopy.classList.remove('snoopy--tap'), 450);
    });
  });

  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateDuration);
  audio.addEventListener('play', () => {
    updatePlayButton();
    coverEl?.classList.add('playing');
  });
  audio.addEventListener('pause', () => {
    updatePlayButton();
    coverEl?.classList.remove('playing');
  });
  audio.addEventListener('ended', () => {
    coverEl?.classList.remove('playing');
    if (!isRepeating) nextTrack();
  });
}

function initAudioContext() {
  if (audioContext) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.85;

  sourceNode = audioContext.createMediaElementSource(audio);
  sourceNode.connect(analyser);
  analyser.connect(audioContext.destination);
}

function resizeVisualizer() {
  if (!visualizerCanvas) return;
  const { width, height } = visualizerCanvas.getBoundingClientRect();
  visualizerCanvas.width = Math.floor(width * window.devicePixelRatio);
  visualizerCanvas.height = Math.floor(height * window.devicePixelRatio);
  visualizerContext.setTransform(1, 0, 0, 1, 0, 0);
  visualizerContext.scale(window.devicePixelRatio, window.devicePixelRatio);
}

function drawVisualizer() {
  if (!analyser) return;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(dataArray);

  const { width, height } = visualizerCanvas.getBoundingClientRect();
  visualizerContext.clearRect(0, 0, width, height);

  const barWidth = width / bufferLength;

  let sum = 0;
  for (let i = 0; i < bufferLength; i++) {
    const value = dataArray[i] / 255;
    sum += value;
    const barHeight = value * height;
    const hue = (i / bufferLength) * 260;
    visualizerContext.fillStyle = `hsl(${hue}, 90%, ${50 + value * 20}%)`;
    visualizerContext.fillRect(i * barWidth, height - barHeight, barWidth, barHeight);
  }

  const amplitude = sum / bufferLength;
  const pulse = 1 + amplitude * 0.14;
  coverEl?.style.setProperty('--pulse', pulse.toString());

  animationId = requestAnimationFrame(drawVisualizer);
}

function toggleVisualizer() {
  if (!visualizerCanvas || !visualizerContext) return;

  const isActive = visualizerCanvas.classList.toggle('visualizer--active');
  visualizerToggle.classList.toggle('active', isActive);

  if (isActive) {
    initAudioContext();
    resizeVisualizer();
    window.addEventListener('resize', resizeVisualizer);
    drawVisualizer();
  } else {
    cancelAnimationFrame(animationId);
    window.removeEventListener('resize', resizeVisualizer);
    visualizerContext.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
  }
}

function updateCoverSize() {
  if (!coverImg || !coverImg.naturalWidth || !coverImg.naturalHeight) return;

  const maxWidth = 520;
  const scale = Math.min(1, maxWidth / coverImg.naturalWidth);
  const targetWidth = Math.round(coverImg.naturalWidth * scale);

  coverImg.style.width = `${targetWidth}px`;
  coverImg.style.height = 'auto';

  const coverArt = coverImg.closest('.cover__art');
  if (coverArt) {
    coverArt.style.width = `${targetWidth}px`;
  }
}

function createPetals() {
  const petalsContainer = document.querySelector('.petals');
  if (!petalsContainer) return;

  for (let i = 0; i < 20; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.setProperty('--i', i);
    petal.style.setProperty('--x', Math.random() * 100);
    petal.style.setProperty('--drift', (Math.random() - 0.5) * 52);
    petal.style.setProperty('--size', (12 + Math.random() * 24) + 'px');
    petalsContainer.appendChild(petal);
  }
}

function init() {
  createPetals();
  loadTrack(currentTrackIndex);
  audio.volume = Number(volumeSlider.value);
  setupListeners();
  if (coverImg) {
    coverImg.addEventListener('load', updateCoverSize);
    if (coverImg.complete) updateCoverSize();
  }
}

init();
