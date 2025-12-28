const TOTAL_PHOTOS = 17; // 🔴 change if needed

// Typed text
const TYPED_LINES = [
  "From childhood memories…",
  "To dreams, struggles & growth…",
  "This journey is just getting started ❤️"
];

let line = 0, pos = 0;
const typedEl = document.getElementById("typed");

function typeLoop() {
  if (line < TYPED_LINES.length) {
    const txt = TYPED_LINES[line];
    if (pos <= txt.length) {
      typedEl.textContent = txt.slice(0, pos++);
      setTimeout(typeLoop, 50);
    } else {
      setTimeout(() => { pos = 0; line++; typeLoop(); }, 1000);
    }
  }
}
typeLoop();

// Photos
const PHOTOS = Array.from({ length: TOTAL_PHOTOS }, (_, i) => `i (${i + 1}).jpeg`);

// Slideshow
const slideBox = document.getElementById("slideshow");
PHOTOS.forEach((src, i) => {
  const img = new Image();
  img.src = src;
  if (i === 0) img.classList.add("active");
  slideBox.appendChild(img);
});

let cur = 0;
setInterval(() => {
  const imgs = slideBox.querySelectorAll("img");
  imgs[cur].classList.remove("active");
  cur = (cur + 1) % imgs.length;
  imgs[cur].classList.add("active");
}, 3500);

// Gallery
const grid = document.getElementById("grid");
PHOTOS.forEach((src) => {
  const img = new Image();
  img.src = src;
  img.onclick = () => {
    document.getElementById("lightImg").src = src;
    document.getElementById("lightbox").classList.add("open");
  };
  grid.appendChild(img);
});
document.getElementById("lightbox").onclick = () =>
  document.getElementById("lightbox").classList.remove("open");

// Wishes
const wishes = [
  "Always proud of you ❤️",
  "Keep shining ✨",
  "Your journey inspires",
  "More memories ahead 🎉"
];
const track = document.getElementById("tickerTrack");
[...wishes, ...wishes].forEach(w => {
  const d = document.createElement("div");
  d.className = "wish";
  d.textContent = w;
  track.appendChild(d);
});

// Music
const bgm = document.getElementById("bgm");
let musicOn = false;
document.getElementById("musicBtn").onclick = async () => {
  if (!musicOn) { await bgm.play(); musicOn = true; }
  else { bgm.pause(); musicOn = false; }
};

// Surprise
document.getElementById("surpriseBtn").onclick = () =>
  document.getElementById("modal").classList.add("open");
document.getElementById("modal").onclick = () =>
  document.getElementById("modal").classList.remove("open");

// 🎂 Candle Blow + Confetti + Music
const micBtn = document.getElementById("micBtn");
const relightBtn = document.getElementById("relightBtn");
const flames = ["f1","f2","f3","f4","f5"].map(id => document.getElementById(id));

let stream, ctx, analyser, data, raf;
let blown = false;

async function startMic() {
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  analyser = ctx.createAnalyser();
  const src = ctx.createMediaStreamSource(stream);
  src.connect(analyser);

  analyser.fftSize = 2048;
  data = new Uint8Array(analyser.fftSize);

  micBtn.textContent = "Blow Now 💨";
  listen();
}

function getVolume() {
  analyser.getByteTimeDomainData(data);
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    let v = (data[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / data.length);
}

function listen() {
  let start = null;
  function loop() {
    const vol = getVolume();
    if (vol > 0.08 && !blown) {
      if (!start) start = Date.now();
      else if (Date.now() - start > 300) {
        flames.forEach(f => f.classList.add("off"));
        blown = true;
        relightBtn.style.display = "inline-block";

        confetti({
          particleCount: 180,
          spread: 100,
          origin: { y: 0.6 }
        });

        bgm.play(); // 🎵 auto music
      }
    } else start = null;

    raf = requestAnimationFrame(loop);
  }
  loop();
}

micBtn.onclick = () => {
  if (!ctx) startMic();
};

relightBtn.onclick = () => {
  flames.forEach(f => f.classList.remove("off"));
  blown = false;
  relightBtn.style.display = "none";
};
