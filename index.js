const TOTAL_PHOTOS = 17; // 🔴 change if needed

/* Typed text */
const TYPED_LINES = [
  "From childhood memories…",
  "To dreams, struggles & growth…",
  "This journey is just getting started ❤️"
];

let line = 0, pos = 0;
const typedEl = document.getElementById("typed");

function typeLoop() {
  if (line < TYPED_LINES.length) {
    const t = TYPED_LINES[line];
    if (pos <= t.length) {
      typedEl.textContent = t.slice(0, pos++);
      setTimeout(typeLoop, 50);
    } else {
      setTimeout(() => { pos = 0; line++; typeLoop(); }, 1000);
    }
  }
}
typeLoop();

/* Photos */
const PHOTOS = Array.from({ length: TOTAL_PHOTOS }, (_, i) => `i (${i + 1}).jpeg`);

/* Slideshow */
const slide = document.getElementById("slideshow");
PHOTOS.forEach((src, i) => {
  const img = new Image();
  img.src = src;
  if (i === 0) img.classList.add("active");
  slide.appendChild(img);
});

let cur = 0;
setInterval(() => {
  const imgs = slide.querySelectorAll("img");
  imgs[cur].classList.remove("active");
  cur = (cur + 1) % imgs.length;
  imgs[cur].classList.add("active");
}, 3500);

/* Gallery */
const grid = document.getElementById("grid");
PHOTOS.forEach(src => {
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

/* Music */
const bgm = document.getElementById("bgm");
document.getElementById("musicBtn").onclick = async () => {
  if (bgm.paused) await bgm.play();
  else bgm.pause();
};

/* Surprise */
document.getElementById("surpriseBtn").onclick = () =>
  document.getElementById("modal").classList.add("open");

/* 🎂 Blow Candles */
const micBtn = document.getElementById("micBtn");
const relightBtn = document.getElementById("relightBtn");
const flames = ["f1","f2","f3","f4","f5"].map(id => document.getElementById(id));

let ctx, analyser, data, stream, blown = false;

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

function volume() {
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
    if (volume() > 0.08 && !blown) {
      if (!start) start = Date.now();
      else if (Date.now() - start > 300) {
        flames.forEach(f => f.classList.add("off"));
        blown = true;
        relightBtn.style.display = "inline-block";
        confetti({ particleCount: 180, spread: 100, origin: { y: .6 } });
        bgm.play();
      }
    } else start = null;
    requestAnimationFrame(loop);
  }
  loop();
}

micBtn.onclick = () => { if (!ctx) startMic(); };
relightBtn.onclick = () => {
  flames.forEach(f => f.classList.remove("off"));
  blown = false;
  relightBtn.style.display = "none";
};
