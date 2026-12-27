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
  love: { name: 'Love hearts', background: '#fff2f5', trim: '#e887a2', ink: '#81394c', accent: '#d95d81', tagline: 'SWEET ON THIS MOMENT', motif: 'heart', layout: 'heart-strip' },
  comic: { name: 'Comic pop', background: '#fff2a6', trim: '#262329', ink: '#262329', accent: '#f04450', tagline: 'POW! THAT IS A LOOK', motif: 'star', layout: 'comic-strip' },
  halloween: { name: 'Halloween', background: '#2d2348', trim: '#ff9a45', ink: '#fff0ce', accent: '#f5a048', tagline: 'TRICK OR SNAP?', motif: 'pumpkin', layout: 'halloween-strip' },
  pinkbow: { name: 'Pink coquette', background: '#ffe4f0', trim: '#ec89ae', ink: '#8c4564', accent: '#c35582', tagline: 'A LITTLE PINK DAYDREAM', motif: 'bow' },
  pinkparty: { name: 'Pink sticker party', background: '#fff0f5', trim: '#ec91b4', ink: '#864963', accent: '#ed719c', tagline: 'CUTE OVERLOAD', motif: 'heart' },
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

function drawBat(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.scale(size / 36, size / 36);
  context.beginPath();
  context.moveTo(0, -3);
  context.lineTo(-5, -9);
  context.lineTo(-7, -4);
  context.bezierCurveTo(-14, -12, -19, -10, -18, 0);
  context.lineTo(-12, -3);
  context.lineTo(-13, 4);
  context.lineTo(-5, 1);
  context.lineTo(0, 8);
  context.lineTo(5, 1);
  context.lineTo(13, 4);
  context.lineTo(12, -3);
  context.lineTo(18, 0);
  context.bezierCurveTo(19, -10, 14, -12, 7, -4);
  context.lineTo(5, -9);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();
}

function drawBow(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(-2, 0);
  context.bezierCurveTo(-size, -size * .85, -size, size * .65, -2, 2);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(2, 0);
  context.bezierCurveTo(size, -size * .85, size, size * .65, 2, 2);
  context.closePath();
  context.fill();
  context.beginPath();
  context.arc(0, 1, size * .16, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPumpkin(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.fillStyle = '#73834e';
  context.fillRect(-2, -size * .48, 4, size * .2);
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(0, 0, size * .48, size * .36, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#402d50';
  context.beginPath();
  context.moveTo(-size * .24, -size * .02);
  context.lineTo(-size * .12, -size * .17);
  context.lineTo(-size * .07, 0);
  context.closePath();
  context.moveTo(size * .24, -size * .02);
  context.lineTo(size * .12, -size * .17);
  context.lineTo(size * .07, 0);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(-size * .17, size * .1);
  context.lineTo(-size * .08, size * .17);
  context.lineTo(0, size * .11);
  context.lineTo(size * .08, size * .17);
  context.lineTo(size * .17, size * .1);
  context.lineTo(size * .13, size * .24);
  context.lineTo(-size * .13, size * .24);
  context.closePath();
  context.fill();
  context.restore();
}

function drawMotif(frame, x, y, size) {
  if (frame.motif === 'heart') drawHeart(x, y, size, frame.accent);
  else if (frame.motif === 'flower') drawFlower(x, y, frame.accent);
  else if (frame.motif === 'cloud') drawCloud(x, y, frame.accent);
  else if (frame.motif === 'bat') drawBat(x, y, size * 1.7, frame.accent);
  else if (frame.motif === 'bow') drawBow(x, y, size * .9, frame.accent);
  else if (frame.motif === 'pumpkin') drawPumpkin(x, y, size, frame.accent);
  else drawStar(x, y, size * .55, frame.accent);
}

function heartPath(x, y, width, height) {
  context.beginPath();
  context.moveTo(x + width * .5, y + height * .94);
  context.bezierCurveTo(x + width * .33, y + height * .78, x + width * .02, y + height * .55, x + width * .07, y + height * .31);
  context.bezierCurveTo(x + width * .12, y + height * .08, x + width * .37, y + height * .08, x + width * .5, y + height * .34);
  context.bezierCurveTo(x + width * .63, y + height * .08, x + width * .88, y + height * .08, x + width * .93, y + height * .31);
  context.bezierCurveTo(x + width * .98, y + height * .55, x + width * .67, y + height * .78, x + width * .5, y + height * .94);
  context.closePath();
}

function drawHeartPhoto(shot, x, y, width, height, filter, trim) {
  heartPath(x - 8, y - 8, width + 16, height + 16);
  context.fillStyle = '#fffaf9';
  context.fill();

  context.save();
  heartPath(x, y, width, height);
  context.clip();
  context.filter = filter.css;
  context.drawImage(shot, x, y, width, height);
  context.restore();

  heartPath(x, y, width, height);
  context.strokeStyle = trim;
  context.lineWidth = 3;
  context.stroke();
}

function drawLoveStrip(filter) {
  const frame = frames.love;
  const stripeWidth = 26;
  const photoX = 115;
  const photoWidth = 430;
  const photoHeight = 385;
  const photoY = 140;
  const photoStep = 485;
  const height = 1705;

  canvas.width = 660;
  canvas.height = height;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let stripe = 0, x = 0; x < canvas.width; stripe++, x += stripeWidth) {
    context.fillStyle = stripe % 2 === 0 ? '#f7d4df' : '#fff2f5';
    context.fillRect(x, 0, stripeWidth, canvas.height);
  }

  context.fillStyle = 'rgba(255, 251, 251, .86)';
  context.fillRect(36, 28, canvas.width - 72, canvas.height - 56);
  context.strokeStyle = '#fff';
  context.lineWidth = 3;
  context.setLineDash([2, 8]);
  context.strokeRect(46, 38, canvas.width - 92, canvas.height - 76);
  context.setLineDash([]);

  drawHeart(102, 81, 24, '#eb819d');
  drawHeart(canvas.width - 102, 81, 24, '#eb819d');
  context.fillStyle = '#81394c';
  context.textAlign = 'center';
  context.font = '700 32px "Playfair Display", Georgia, serif';
  context.fillText('LOVE', canvas.width / 2, 85);
  context.fillStyle = '#a65b70';
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('A LITTLE PHOTO STORY', canvas.width / 2, 110);
  context.letterSpacing = '0px';

  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    drawHeartPhoto(shot, photoX, y, photoWidth, photoHeight, filter, '#df7792');
    drawMotif(frames.love, 74, y + photoHeight * .5, 18);
    drawMotif(frames.love, canvas.width - 74, y + photoHeight * .5, 18);
    context.fillStyle = '#8d4960';
    context.textAlign = 'center';
    context.font = '700 10px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['MY FAV PEOPLE', 'LOVE THIS MOMENT', 'BEST DAY EVER'][index], canvas.width / 2, y + photoHeight + 37);
    context.letterSpacing = '0px';
  });

  const date = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });
  const footerY = canvas.height - 76;
  drawHeart(112, footerY - 8, 18, '#eb819d');
  drawHeart(canvas.width - 112, footerY - 8, 18, '#eb819d');
  context.fillStyle = '#81394c';
  context.textAlign = 'center';
  context.font = '700 16px system-ui, sans-serif';
  context.fillText(date, canvas.width / 2, footerY);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '1.5px';
  context.fillText('MADE WITH LOVE  /  RUANG FOTO', canvas.width / 2, footerY + 21);
  context.letterSpacing = '0px';
}

function drawClassicStrip(frame, filter) {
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
}

function drawBurst(x, y, outer, inner, points, color) {
  context.beginPath();
  for (let point = 0; point < points * 2; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / points;
    const radius = point % 2 === 0 ? outer : inner;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.strokeStyle = '#262329';
  context.lineWidth = 4;
  context.lineJoin = 'round';
  context.stroke();
  context.lineJoin = 'miter';
}

function drawComicStrip(filter) {
  const frame = frames.comic;
  const x = 77;
  const width = 506;
  const photoHeight = 365;
  const photoStep = 472;
  const photoY = 145;

  canvas.width = 660;
  canvas.height = 1705;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < canvas.height; row += 22) {
    for (let column = 0; column < canvas.width; column += 22) {
      if ((row / 22 + column / 22) % 2 === 0) {
        context.beginPath();
        context.arc(column + 4, row + 4, 1.6, 0, Math.PI * 2);
        context.fillStyle = 'rgba(38, 35, 41, .2)';
        context.fill();
      }
    }
  }

  context.strokeStyle = '#262329';
  context.lineWidth = 8;
  context.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);
  context.fillStyle = '#fff9ec';
  context.beginPath();
  context.moveTo(129, 36);
  context.lineTo(531, 36);
  context.lineTo(558, 80);
  context.lineTo(531, 124);
  context.lineTo(129, 124);
  context.lineTo(102, 80);
  context.closePath();
  context.fill();
  context.strokeStyle = '#262329';
  context.lineWidth = 4;
  context.stroke();
  context.fillStyle = '#ed4556';
  context.textAlign = 'center';
  context.font = '900 30px system-ui, sans-serif';
  context.fillText('COMIC POP!', canvas.width / 2, 77);
  context.fillStyle = '#262329';
  context.font = '800 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('YOUR MOMENT IN THE SPOTLIGHT', canvas.width / 2, 108);
  context.letterSpacing = '0px';

  const stickers = ['POW!', 'ZAP!', 'WOW!'];
  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    context.save();
    context.translate(x + width / 2, y + photoHeight / 2);
    context.rotate(index % 2 === 0 ? -.012 : .012);
    context.fillStyle = '#ed4556';
    context.fillRect(-width / 2 - 8, -photoHeight / 2 - 8, width + 16, photoHeight + 16);
    context.fillStyle = '#262329';
    context.fillRect(-width / 2 - 3, -photoHeight / 2 - 3, width + 6, photoHeight + 6);
    context.save();
    context.filter = filter.css;
    context.drawImage(shot, -width / 2, -photoHeight / 2, width, photoHeight);
    context.restore();
    context.strokeStyle = '#fff9ec';
    context.lineWidth = 3;
    context.strokeRect(-width / 2, -photoHeight / 2, width, photoHeight);
    context.restore();

    drawBurst(63, y + 18, 41, 28, 11, index % 2 === 0 ? '#ffdd54' : '#7ee7ec');
    context.save();
    context.translate(63, y + 18);
    context.rotate(-.14);
    context.fillStyle = '#262329';
    context.textAlign = 'center';
    context.font = '900 12px system-ui, sans-serif';
    context.fillText(stickers[index], 0, 4);
    context.restore();

    context.fillStyle = '#262329';
    context.textAlign = 'center';
    context.font = '900 12px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['THE GOOD STUFF', 'LOOKING ICONIC', 'ROLL CREDITS'][index], canvas.width / 2, y + photoHeight + 31);
    context.letterSpacing = '0px';
  });

  context.fillStyle = '#262329';
  context.textAlign = 'center';
  context.font = '700 13px system-ui, sans-serif';
  context.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), canvas.width / 2, canvas.height - 48);
}

function drawHalloweenStrip(filter) {
  const frame = frames.halloween;
  const x = 82;
  const width = 496;
  const photoHeight = 350;
  const photoY = 151;
  const photoStep = 435;

  canvas.width = 660;
  canvas.height = 1555;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = frame.trim;
  context.lineWidth = 8;
  context.strokeRect(17, 17, canvas.width - 34, canvas.height - 34);
  context.lineWidth = 2;
  context.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

  drawPumpkin(70, 69, 34, '#fa9c45');
  drawPumpkin(canvas.width - 70, 69, 34, '#fa9c45');
  context.fillStyle = '#fff0ce';
  context.textAlign = 'center';
  context.font = '900 26px system-ui, sans-serif';
  context.fillText('TRICK OR SNAP?', canvas.width / 2, 72);
  context.fillStyle = '#ffc475';
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('A LITTLE SPOOKY PHOTO STORY', canvas.width / 2, 98);
  context.letterSpacing = '0px';

  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    context.fillStyle = '#150f25';
    context.fillRect(x - 7, y - 7, width + 14, photoHeight + 14);
    context.save();
    context.filter = filter.css;
    context.drawImage(shot, x, y, width, photoHeight);
    context.restore();
    context.strokeStyle = frame.trim;
    context.lineWidth = 4;
    context.strokeRect(x, y, width, photoHeight);

    drawBat(53, y + photoHeight / 2, 28, '#bd9af7');
    drawBat(canvas.width - 53, y + photoHeight / 2, 28, '#bd9af7');
    drawMotif(frame, 89, y + photoHeight + 32, 13);
    drawMotif(frame, canvas.width - 89, y + photoHeight + 32, 13);
    context.fillStyle = '#fff0ce';
    context.textAlign = 'center';
    context.font = '800 10px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['BOO, THAT IS CUTE', 'NIGHT OF THE CUTIES', 'HOCUS POCUS, POSE'][index], canvas.width / 2, y + photoHeight + 36);
    context.letterSpacing = '0px';
  });

  drawMotif(frame, 81, canvas.height - 74, 16);
  drawMotif(frame, canvas.width - 81, canvas.height - 74, 16);
  context.fillStyle = '#fff0ce';
  context.textAlign = 'center';
  context.font = '700 14px system-ui, sans-serif';
  context.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), canvas.width / 2, canvas.height - 70);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('MADE OF MAGIC & MEMORIES', canvas.width / 2, canvas.height - 48);
  context.letterSpacing = '0px';
}

function draw() {
  if (!shots.length) return;

  const frame = frames[selected('frame')];
  const filter = filters[selected('filter')];
  if (frame.layout === 'heart-strip') drawLoveStrip(filter);
  else if (frame.layout === 'comic-strip') drawComicStrip(filter);
  else if (frame.layout === 'halloween-strip') drawHalloweenStrip(filter);
  else drawClassicStrip(frame, filter);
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
