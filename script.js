const $ = id => document.getElementById(id);
const video = $('v');
const canvas = $('c');
const context = canvas.getContext('2d');
const stage = $('stage');
const result = $('result');
let shots = [];

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const filters = {
  natural: { name: 'Natural', css: 'none' },
  glow: { name: 'Sun glow', css: 'brightness(1.07) saturate(1.16) sepia(.12)' },
  dreamy: { name: 'Dreamy', css: 'brightness(1.08) saturate(.84) contrast(.94)' },
  film: { name: 'Film roll', css: 'sepia(.35) contrast(1.08) saturate(.82)' },
  mono: { name: 'B&W', css: 'grayscale(1) contrast(1.08)' },
  ice: { name: 'Ice pop', css: 'hue-rotate(10deg) saturate(.92) contrast(1.02)' }
};

const frames = {
  cherry: { name: 'Cherry pop', background: '#ffe2e8', trim: '#f1788e', ink: '#81394c', accent: '#a33553', tagline: 'SWEET ON THIS MOMENT', motif: 'heart' },
  y2k: { name: 'Y2K angel', background: '#eee8ff', trim: '#9e7bf2', ink: '#493579', accent: '#74cfe2', tagline: 'MAIN CHARACTER ENERGY', motif: 'star' },
  matcha: { name: 'Matcha club', background: '#e5eedb', trim: '#8ca879', ink: '#40583d', accent: '#b8c98c', tagline: 'A LITTLE MOMENT OF JOY', motif: 'flower' },
  butter: { name: 'Butter day', background: '#fff0b7', trim: '#f3be4c', ink: '#72542e', accent: '#fa875d', tagline: 'SUNNY SIDE UP', motif: 'sparkle' },
  midnight: { name: 'After hours', background: '#302c4a', trim: '#c7a4ff', ink: '#fbecff', accent: '#f3c985', tagline: 'AFTER HOURS, ALWAYS', motif: 'star' },
  sky: { name: 'Cloud nine', background: '#dceefa', trim: '#76adcc', ink: '#426d8b', accent: '#e18369', tagline: 'YOUR HAPPY PLACE', motif: 'cloud' }
};

function selected(name) {
  return document.querySelector(`input[name="${name}"]:checked`).value;
}

function updateFilter() {
  const filter = filters[selected('filter')];
  video.style.filter = filter.css;
  $('filterSelection').textContent = filter.name;
  if (shots.length) draw();
}

function updateFrame() {
  const frame = frames[selected('frame')];
  $('frameSelection').textContent = frame.name;
  draw();
}

document.querySelectorAll('input[name="filter"]').forEach(option => {
  option.addEventListener('change', updateFilter);
});

document.querySelectorAll('input[name="frame"]').forEach(option => {
  option.addEventListener('change', updateFrame);
});

$('start').addEventListener('click', async () => {
  const startButton = $('start');
  startButton.disabled = true;
  $('msg').textContent = 'Menghubungkan kamera...';

  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 } },
      audio: false
    });
    await video.play();
    stage.classList.add('is-live');
    startButton.hidden = true;
    $('shoot').hidden = false;
    $('msg').textContent = 'Kamera siap. Pilih gaya favoritmu!';
  } catch (error) {
    startButton.disabled = false;
    $('msg').textContent = 'Kamera tidak bisa dibuka. Izinkan akses kamera dan buka halaman lewat HTTPS di Chrome atau Safari.';
  }
});

function grab() {
  const shot = document.createElement('canvas');
  shot.width = 600;
  shot.height = 450;
  const shotContext = shot.getContext('2d');
  const scale = Math.max(600 / video.videoWidth, 450 / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;

  shotContext.translate(600, 0);
  shotContext.scale(-1, 1);
  shotContext.drawImage(video, (600 - width) / 2, (450 - height) / 2, width, height);
  return shot;
}

function drawHeart(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.scale(size / 20, size / 20);
  context.beginPath();
  context.moveTo(0, 8);
  context.bezierCurveTo(-19, -4, -9, -13, 0, -5);
  context.bezierCurveTo(9, -13, 19, -4, 0, 8);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();
}

function drawStar(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const radius = point % 2 === 0 ? size : size * .42;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();
}

function drawFlower(x, y, color) {
  context.save();
  context.fillStyle = color;
  for (let petal = 0; petal < 5; petal++) {
    const angle = petal * Math.PI * 2 / 5;
    context.beginPath();
    context.arc(x + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 3.5, 0, Math.PI * 2);
    context.fill();
  }
  context.beginPath();
  context.arc(x, y, 2.5, 0, Math.PI * 2);
  context.fillStyle = '#fff4cc';
  context.fill();
  context.restore();
}

function drawCloud(x, y, color) {
  context.save();
  context.beginPath();
  context.arc(x - 5, y, 5, 0, Math.PI * 2);
  context.arc(x, y - 3, 7, 0, Math.PI * 2);
  context.arc(x + 6, y, 5, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
  context.restore();
}

function drawMotif(frame, x, y, size) {
  if (frame.motif === 'heart') drawHeart(x, y, size, frame.accent);
  else if (frame.motif === 'flower') drawFlower(x, y, frame.accent);
  else if (frame.motif === 'cloud') drawCloud(x, y, frame.accent);
  else drawStar(x, y, size * .55, frame.accent);
}

function draw() {
  if (!shots.length) return;

  const frame = frames[selected('frame')];
  const filter = filters[selected('filter')];
  const photoX = 38;
  const photoY = 103;
  const photoWidth = 584;
  const photoHeight = 438;
  const photoStep = 464;

  canvas.width = 660;
  canvas.height = photoY + shots.length * photoStep + 91;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = frame.trim;
  context.lineWidth = 3;
  context.strokeRect(13.5, 13.5, canvas.width - 27, canvas.height - 27);
  context.lineWidth = 1;
  context.strokeRect(19.5, 19.5, canvas.width - 39, canvas.height - 39);

  context.fillStyle = frame.ink;
  context.textAlign = 'left';
  context.font = '700 13px system-ui, sans-serif';
  context.fillText('RUANG FOTO  /  MINI STUDIO', 32, 50);
  context.textAlign = 'right';
  context.font = '600 11px system-ui, sans-serif';
  context.fillText(frame.name.toUpperCase(), canvas.width - 32, 50);
  context.strokeStyle = frame.trim;
  context.beginPath();
  context.moveTo(32, 62);
  context.lineTo(canvas.width - 32, 62);
  context.stroke();

  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    drawMotif(frame, 24, y + photoHeight / 2, 14);
    drawMotif(frame, canvas.width - 24, y + photoHeight / 2, 14);
    context.fillStyle = frame.trim;
    context.fillRect(photoX - 4, y - 4, photoWidth + 8, photoHeight + 8);
    context.save();
    context.filter = filter.css;
    context.drawImage(shot, photoX, y, photoWidth, photoHeight);
    context.restore();
    context.strokeStyle = frame.ink;
    context.lineWidth = 1;
    context.strokeRect(photoX, y, photoWidth, photoHeight);
  });

  const date = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });
  const footerY = canvas.height - 49;
  drawMotif(frame, 84, footerY - 7, 15);
  drawMotif(frame, canvas.width - 84, footerY - 7, 15);
  context.fillStyle = frame.ink;
  context.textAlign = 'center';
  context.font = '700 17px system-ui, sans-serif';
  context.fillText(date, canvas.width / 2, footerY);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '1.5px';
  context.fillText(frame.tagline, canvas.width / 2, footerY + 22);
  context.letterSpacing = '0px';

  $('dl').href = canvas.toDataURL('image/png');
  result.hidden = false;
}

$('shoot').addEventListener('click', async () => {
  const shootButton = $('shoot');
  const buttonLabel = shootButton.querySelector('span');
  shootButton.disabled = true;
  shots = [];
  result.hidden = true;
  $('msg').textContent = 'Bersiap untuk pose pertama...';

  for (let shot = 0; shot < 3; shot++) {
    for (let count = 3; count > 0; count--) {
      $('count').textContent = count;
      await wait(900);
    }
    $('count').textContent = '';
    shots.push(grab());
    $('msg').textContent = `Pose ${shot + 1} dari 3 tersimpan.`;
    await wait(600);
  }

  draw();
  $('msg').textContent = 'Photo strip-mu sudah siap!';
  buttonLabel.textContent = 'Foto ulang';
  shootButton.disabled = false;
});
