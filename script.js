const $ = id => document.getElementById(id);
const video = $('v');
const canvas = $('c');
const context = canvas.getContext('2d');
const stage = $('stage');
const result = $('result');
const cameraCanvas = $('cameraCanvas');
const cameraContext = cameraCanvas.getContext('2d');
const cameraInputCanvas = document.createElement('canvas');
cameraInputCanvas.width = 600;
cameraInputCanvas.height = 450;
const cameraInputContext = cameraInputCanvas.getContext('2d');
const subjectCanvas = document.createElement('canvas');
const subjectContext = subjectCanvas.getContext('2d');
const smoothMaskCanvas = document.createElement('canvas');
const smoothMaskContext = smoothMaskCanvas.getContext('2d');
const maskCheckCanvas = document.createElement('canvas');
maskCheckCanvas.width = 24;
maskCheckCanvas.height = 18;
const maskCheckContext = maskCheckCanvas.getContext('2d', { willReadFrequently: true });
let shots = [];
let segmentation = null;
let segmentationInitialization = null;
let segmentationTask = null;
let cameraProcessing = false;
let hasDetectedSubject = false;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const filters = {
  natural: { name: 'Natural', css: 'none' },
  glow: { name: 'Sun glow', css: 'brightness(1.07) saturate(1.16) sepia(.12)' },
  dreamy: { name: 'Dreamy', css: 'brightness(1.08) saturate(.84) contrast(.94)' },
  film: { name: 'Film roll', css: 'sepia(.35) contrast(1.08) saturate(.82)' },
  mono: { name: 'B&W', css: 'grayscale(1) contrast(1.08)' },
  ice: { name: 'Ice pop', css: 'hue-rotate(10deg) saturate(.92) contrast(1.02)' }
};

const cameraBackgrounds = {
  original: { name: 'Latar asli' },
  velvet: { name: 'Red velvet' },
  retro: { name: 'Retro picnic' },
  pink: { name: 'Pink studio' },
  browncurtain: { name: 'Cocoa velvet' },
  canvas: { name: 'Canvas studio' },
  comic: { name: 'Comic' },
  cameracheck: { name: 'Camera club' }
};

const frames = {
  love: { name: 'Love hearts', background: '#fff2f5', trim: '#e887a2', ink: '#81394c', accent: '#d95d81', tagline: 'SWEET ON THIS MOMENT', motif: 'heart', layout: 'heart-strip' },
  comic: { name: 'Comic pop', background: '#fff2a6', trim: '#262329', ink: '#262329', accent: '#f04450', tagline: 'POW! THAT IS A LOOK', motif: 'star', layout: 'comic-strip' },
  manga: { name: 'Manga burst', background: '#ffdf42', trim: '#17151b', ink: '#17151b', accent: '#eb4b49', tagline: 'BAM! YOUR MOMENT, IN COLOR', motif: 'star', layout: 'manga-strip' },
  kawaii: { name: 'Kawaii diary', background: '#ffdce9', trim: '#df6a9d', ink: '#88415d', accent: '#ee75a6', tagline: 'LITTLE THINGS, BIG MEMORIES', motif: 'heart', layout: 'kawaii-strip' },
  scrapbook: { name: 'Blue scrapbook', background: '#172f4d', trim: '#72d5e8', ink: '#e5f6ff', accent: '#84ddea', tagline: 'COLLECT THE GOOD DAYS', motif: 'star', layout: 'scrapbook-strip' },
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

function targetRoundedRectPath(target, x, y, width, height, radius) {
  target.beginPath();
  target.moveTo(x + radius, y);
  target.lineTo(x + width - radius, y);
  target.quadraticCurveTo(x + width, y, x + width, y + radius);
  target.lineTo(x + width, y + height - radius);
  target.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  target.lineTo(x + radius, y + height);
  target.quadraticCurveTo(x, y + height, x, y + height - radius);
  target.lineTo(x, y + radius);
  target.quadraticCurveTo(x, y, x + radius, y);
  target.closePath();
}

function drawVintageCamera(target, x, y, scale) {
  target.save();
  target.translate(x, y);
  target.scale(scale, scale);
  target.fillStyle = 'rgba(42, 28, 28, .28)';
  target.beginPath();
  target.ellipse(0, 29, 54, 10, 0, 0, Math.PI * 2);
  target.fill();
  target.fillStyle = '#f4dfbd';
  target.strokeStyle = '#513b37';
  target.lineWidth = 4;
  targetRoundedRectPath(target, -48, -17, 96, 56, 10);
  target.fill();
  target.stroke();
  target.fillStyle = '#b74a45';
  targetRoundedRectPath(target, -35, -29, 29, 14, 4);
  target.fill();
  target.stroke();
  target.fillStyle = '#d9b676';
  target.fillRect(-19, -10, 17, 7);
  target.fillStyle = '#54717a';
  target.beginPath();
  target.arc(8, 10, 23, 0, Math.PI * 2);
  target.fill();
  target.strokeStyle = '#513b37';
  target.lineWidth = 6;
  target.stroke();
  target.fillStyle = '#172c38';
  target.beginPath();
  target.arc(8, 10, 13, 0, Math.PI * 2);
  target.fill();
  target.fillStyle = 'rgba(255,255,255,.7)';
  target.beginPath();
  target.arc(3, 4, 4, 0, Math.PI * 2);
  target.fill();
  target.fillStyle = '#c24743';
  target.beginPath();
  target.arc(35, -5, 4, 0, Math.PI * 2);
  target.fill();
  target.restore();
}

function drawCameraBackground(target, name, width, height) {
  if (name === 'original') {
    target.fillStyle = '#252722';
    target.fillRect(0, 0, width, height);
    return;
  }

  const gradient = target.createLinearGradient(0, 0, width * .2, height);
  if (name === 'velvet') {
    gradient.addColorStop(0, '#1e0717');
    gradient.addColorStop(.5, '#6f1024');
    gradient.addColorStop(1, '#240718');
    target.fillStyle = gradient;
    target.fillRect(0, 0, width, height);

    for (let fold = 0; fold < 13; fold++) {
      const x = fold * width / 12;
      const foldGradient = target.createLinearGradient(x - 24, 0, x + 28, 0);
      foldGradient.addColorStop(0, 'rgba(24,3,16,.42)');
      foldGradient.addColorStop(.36, 'rgba(243,74,89,.15)');
      foldGradient.addColorStop(.7, 'rgba(248,95,104,.4)');
      foldGradient.addColorStop(1, 'rgba(28,4,17,.5)');
      target.fillStyle = foldGradient;
      target.beginPath();
      target.moveTo(x - 35, 0);
      target.quadraticCurveTo(x - 10, height * .44, x - 37, height);
      target.lineTo(x + 8, height);
      target.quadraticCurveTo(x + 43, height * .42, x + 8, 0);
      target.closePath();
      target.fill();
    }

    target.fillStyle = '#e4b65e';
    target.fillRect(0, 8, width, 8);
    target.fillStyle = '#551328';
    target.fillRect(0, 17, width, 7);
    target.fillStyle = 'rgba(255, 219, 143, .88)';
    for (let bulb = 0; bulb < 9; bulb++) {
      const x = 40 + bulb * 65;
      target.beginPath();
      target.arc(x, 36 + (bulb % 2) * 5, 3.5, 0, Math.PI * 2);
      target.fill();
    }

    target.fillStyle = 'rgba(23, 5, 16, .38)';
    target.fillRect(0, height * .9, width, height * .1);
    return;
  }

  if (name === 'retro') {
    const tile = 50;
    for (let row = 0; row < height; row += tile) {
      for (let column = 0; column < width; column += tile) {
        target.fillStyle = ((row / tile + column / tile) % 2 === 0) ? '#fff3da' : '#c94349';
        target.fillRect(column, row, tile, tile);
      }
    }
    target.fillStyle = 'rgba(255, 245, 220, .4)';
    target.fillRect(0, 0, width, height);
    target.fillStyle = 'rgba(92, 47, 42, .48)';
    target.fillRect(0, height * .86, width, height * .14);
    target.fillStyle = '#f3ddba';
    target.fillRect(0, height * .84, width, 5);
    drawVintageCamera(target, width * .84, height * .78, .78);
    target.fillStyle = '#6e3735';
    target.textAlign = 'left';
    target.font = '700 13px Georgia, serif';
    target.fillText('say cheese!', 20, height - 17);
    return;
  }

  if (name === 'browncurtain') {
    gradient.addColorStop(0, '#24160f');
    gradient.addColorStop(.5, '#70442b');
    gradient.addColorStop(1, '#321d14');
    target.fillStyle = gradient;
    target.fillRect(0, 0, width, height);
    for (let fold = 0; fold < 13; fold++) {
      const x = fold * width / 12;
      const foldGradient = target.createLinearGradient(x - 28, 0, x + 30, 0);
      foldGradient.addColorStop(0, 'rgba(24, 13, 9, .54)');
      foldGradient.addColorStop(.38, 'rgba(232, 174, 116, .12)');
      foldGradient.addColorStop(.7, 'rgba(206, 143, 90, .28)');
      foldGradient.addColorStop(1, 'rgba(24, 13, 9, .48)');
      target.fillStyle = foldGradient;
      target.beginPath();
      target.moveTo(x - 35, 0);
      target.quadraticCurveTo(x - 10, height * .44, x - 37, height);
      target.lineTo(x + 8, height);
      target.quadraticCurveTo(x + 43, height * .42, x + 8, 0);
      target.closePath();
      target.fill();
    }
    target.fillStyle = '#d5b782';
    target.fillRect(0, 8, width, 8);
    target.fillStyle = '#4b2b1d';
    target.fillRect(0, 17, width, 7);
    target.fillStyle = 'rgba(255, 222, 165, .9)';
    for (let bulb = 0; bulb < 9; bulb++) {
      target.beginPath();
      target.arc(38 + bulb * 66, 37 + (bulb % 2) * 4, 3, 0, Math.PI * 2);
      target.fill();
    }
    target.fillStyle = 'rgba(26, 14, 10, .32)';
    target.fillRect(0, height * .91, width, height * .09);
    return;
  }

  if (name === 'canvas') {
    gradient.addColorStop(0, '#d8c5a6');
    gradient.addColorStop(.58, '#bfa784');
    gradient.addColorStop(1, '#82715c');
    target.fillStyle = gradient;
    target.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 4) {
      target.fillStyle = x % 8 === 0 ? 'rgba(67, 47, 30, .09)' : 'rgba(255, 245, 220, .09)';
      target.fillRect(x, 0, 1, height);
    }
    for (let y = 0; y < height; y += 4) {
      target.fillStyle = y % 8 === 0 ? 'rgba(67, 47, 30, .08)' : 'rgba(255, 245, 220, .08)';
      target.fillRect(0, y, width, 1);
    }
    target.save();
    target.globalAlpha = .72;
    target.fillStyle = '#e2c9a5';
    target.beginPath();
    target.ellipse(width * .48, height * .36, width * .24, height * .43, -.18, 0, Math.PI * 2);
    target.fill();
    target.fillStyle = '#8e6550';
    target.beginPath();
    target.ellipse(width * .18, height * .31, width * .09, height * .2, .42, 0, Math.PI * 2);
    target.fill();
    target.fillStyle = '#766c52';
    target.beginPath();
    target.ellipse(width * .82, height * .35, width * .1, height * .22, -.4, 0, Math.PI * 2);
    target.fill();
    target.restore();
    target.fillStyle = 'rgba(50, 37, 27, .25)';
    target.fillRect(0, height * .89, width, height * .11);
    return;
  }

  if (name === 'cameracheck') {
    const tile = 56;
    for (let row = 0; row < height; row += tile) {
      for (let column = 0; column < width; column += tile) {
        target.fillStyle = ((row / tile + column / tile) % 2 === 0) ? '#eadbc2' : '#8b5f43';
        target.fillRect(column, row, tile, tile);
      }
    }
    target.fillStyle = 'rgba(55, 35, 24, .12)';
    target.fillRect(0, 0, width, height);
    target.fillStyle = 'rgba(31, 22, 17, .42)';
    target.fillRect(0, height * .84, width, height * .16);
    target.fillStyle = '#d8ba87';
    target.fillRect(0, height * .82, width, 5);
    drawVintageCamera(target, width * .2, height * .25, .62);
    drawVintageCamera(target, width * .82, height * .75, .86);
    target.fillStyle = '#f4e7d0';
    target.textAlign = 'center';
    target.font = '700 14px Georgia, serif';
    target.fillText('CAMERA CLUB', width * .5, height * .13);
    target.fillStyle = '#543b2b';
    target.font = '700 12px Georgia, serif';
    target.fillText('say cheese!', width * .5, height * .93);
    for (const [x, y] of [[width * .53, height * .31], [width * .73, height * .2], [width * .12, height * .64]]) {
      drawStickerSparkle(target, x, y, 13, '#f8e7bd');
    }
    return;
  }

  if (name === 'comic') {
    gradient.addColorStop(0, '#fff3a6');
    gradient.addColorStop(1, '#ffc942');
    target.fillStyle = gradient;
    target.fillRect(0, 0, width, height);
    target.save();
    target.translate(width * .5, height * .44);
    for (let ray = 0; ray < 28; ray++) {
      target.rotate(Math.PI / 14);
      target.fillStyle = ray % 2 ? 'rgba(255,255,255,.52)' : 'rgba(239,75,73,.12)';
      target.beginPath();
      target.moveTo(-width * .055, -height * .06);
      target.lineTo(width * .09, -height * .06);
      target.lineTo(width * .55, -height * .62);
      target.lineTo(width * .28, -height * .53);
      target.closePath();
      target.fill();
    }
    target.restore();
    for (let row = 0; row < height; row += 18) {
      for (let column = 0; column < width; column += 18) {
        if ((row / 18 + column / 18) % 2 === 0) {
          target.fillStyle = 'rgba(38,35,41,.17)';
          target.beginPath();
          target.arc(column + 3, row + 3, 1.4, 0, Math.PI * 2);
          target.fill();
        }
      }
    }
    return;
  }

  gradient.addColorStop(0, '#ffe0ec');
  gradient.addColorStop(.58, '#f6b1d0');
  gradient.addColorStop(1, '#e58ab6');
  target.fillStyle = gradient;
  target.fillRect(0, 0, width, height);
  target.fillStyle = 'rgba(255,255,255,.28)';
  for (let row = 15; row < height; row += 42) {
    for (let column = 15; column < width; column += 42) {
      target.beginPath();
      target.arc(column, row, 2, 0, Math.PI * 2);
      target.fill();
    }
  }
  target.fillStyle = 'rgba(255,248,248,.45)';
  target.beginPath();
  target.ellipse(width * .5, height * .57, width * .32, height * .56, 0, 0, Math.PI * 2);
  target.fill();
  target.fillStyle = 'rgba(255,255,255,.32)';
  target.fillRect(0, height * .88, width, height * .12);
}

function drawStickerHeart(target, x, y, size, color) {
  target.save();
  target.translate(x, y);
  target.scale(size / 20, size / 20);
  target.beginPath();
  target.moveTo(0, 9);
  target.bezierCurveTo(-20, -3, -10, -15, 0, -6);
  target.bezierCurveTo(10, -15, 20, -3, 0, 9);
  target.closePath();
  target.fillStyle = color;
  target.fill();
  target.restore();
}

function drawStickerSparkle(target, x, y, size, color) {
  target.save();
  target.translate(x, y);
  target.beginPath();
  target.moveTo(0, -size);
  target.quadraticCurveTo(size * .14, -size * .14, size, 0);
  target.quadraticCurveTo(size * .14, size * .14, 0, size);
  target.quadraticCurveTo(-size * .14, size * .14, -size, 0);
  target.quadraticCurveTo(-size * .14, -size * .14, 0, -size);
  target.closePath();
  target.fillStyle = color;
  target.fill();
  target.restore();
}

function drawPhotoSticker(target, name) {
  target.save();
  target.lineJoin = 'round';
  if (name === 'kitty') {
    for (const side of [-1, 1]) {
      target.beginPath();
      target.moveTo(300 + side * 20, 120);
      target.lineTo(300 + side * 78, 37);
      target.lineTo(300 + side * 88, 134);
      target.closePath();
      target.fillStyle = '#fff8f4';
      target.strokeStyle = '#a54572';
      target.lineWidth = 7;
      target.fill();
      target.stroke();
      target.beginPath();
      target.moveTo(300 + side * 38, 112);
      target.lineTo(300 + side * 73, 62);
      target.lineTo(300 + side * 77, 118);
      target.closePath();
      target.fillStyle = '#f3a0bd';
      target.fill();
    }
    drawBowOn(target, 300, 116, 30, '#e25b8f');
  } else if (name === 'glasses') {
    target.fillStyle = 'rgba(58, 42, 99, .84)';
    target.strokeStyle = '#fff5dc';
    target.lineWidth = 8;
    for (const x of [244, 356]) {
      targetRoundedRectPath(target, x - 43, 128, 86, 59, 19);
      target.fill();
      target.stroke();
    }
    target.strokeStyle = '#452d68';
    target.lineWidth = 6;
    for (const x of [244, 356]) {
      targetRoundedRectPath(target, x - 43, 128, 86, 59, 19);
      target.stroke();
    }
    target.strokeStyle = '#452d68';
    target.beginPath();
    target.moveTo(287, 151);
    target.quadraticCurveTo(300, 141, 313, 151);
    target.stroke();
    target.beginPath();
    target.moveTo(201, 145);
    target.lineTo(181, 137);
    target.moveTo(399, 145);
    target.lineTo(419, 137);
    target.stroke();
    drawStickerSparkle(target, 259, 148, 10, '#fff');
    drawStickerSparkle(target, 371, 148, 10, '#fff');
  } else if (name === 'crown') {
    target.beginPath();
    target.moveTo(226, 105);
    target.lineTo(211, 45);
    target.lineTo(260, 78);
    target.lineTo(300, 28);
    target.lineTo(341, 78);
    target.lineTo(389, 45);
    target.lineTo(374, 105);
    target.closePath();
    target.fillStyle = '#ffd45e';
    target.strokeStyle = '#fff8eb';
    target.lineWidth = 9;
    target.fill();
    target.stroke();
    target.strokeStyle = '#b67936';
    target.lineWidth = 5;
    target.stroke();
    target.fillStyle = '#ed739d';
    for (const x of [247, 300, 353]) {
      target.beginPath();
      target.arc(x, 87, 7, 0, Math.PI * 2);
      target.fill();
    }
    target.fillStyle = '#fff4cf';
    targetRoundedRectPath(target, 225, 98, 150, 18, 5);
    target.fill();
    target.strokeStyle = '#b67936';
    target.lineWidth = 4;
    target.stroke();
  } else if (name === 'hearts') {
    drawStickerHeart(target, 72, 83, 34, '#f16696');
    drawStickerHeart(target, 528, 77, 26, '#f5bb4f');
    drawStickerHeart(target, 85, 374, 25, '#f5bb4f');
    drawStickerHeart(target, 522, 365, 37, '#f16696');
    drawStickerHeart(target, 160, 56, 16, '#fff8e9');
    drawStickerHeart(target, 440, 401, 17, '#fff8e9');
  } else if (name === 'sparkles') {
    drawStickerSparkle(target, 77, 115, 22, '#ffe17a');
    drawStickerSparkle(target, 519, 101, 17, '#fff8e9');
    drawStickerSparkle(target, 88, 365, 14, '#ff88b4');
    drawStickerSparkle(target, 523, 351, 25, '#9ee8ea');
    drawStickerSparkle(target, 162, 60, 10, '#fff');
    drawStickerSparkle(target, 442, 402, 12, '#ffd67e');
  }
  target.restore();
}

function drawBowOn(target, x, y, size, color) {
  target.save();
  target.translate(x, y);
  target.fillStyle = color;
  target.beginPath();
  target.moveTo(-2, 0);
  target.bezierCurveTo(-size, -size * .85, -size, size * .65, -2, 2);
  target.closePath();
  target.moveTo(2, 0);
  target.bezierCurveTo(size, -size * .85, size, size * .65, 2, 2);
  target.closePath();
  target.fill();
  target.beginPath();
  target.arc(0, 1, size * .16, 0, Math.PI * 2);
  target.fill();
  target.restore();
}

function selectedStickers() {
  return [...document.querySelectorAll('input[name="sticker"]:checked')].map(option => option.value);
}

function createStickeredShot(shot, stickers) {
  if (!stickers.length) return shot;
  const decorated = document.createElement('canvas');
  decorated.width = shot.width;
  decorated.height = shot.height;
  const stickerContext = decorated.getContext('2d');
  stickerContext.drawImage(shot, 0, 0);
  stickers.forEach(sticker => drawPhotoSticker(stickerContext, sticker));
  return decorated;
}

function drawCover(target, image, width, height) {
  const sourceWidth = image.videoWidth || image.naturalWidth || image.width;
  const sourceHeight = image.videoHeight || image.naturalHeight || image.height;
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const imageWidth = sourceWidth * scale;
  const imageHeight = sourceHeight * scale;
  target.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
}

function renderVirtualBackground(results) {
  if (!cameraProcessing || selected('cameraBackground') === 'original') return;

  maskCheckContext.clearRect(0, 0, maskCheckCanvas.width, maskCheckCanvas.height);
  maskCheckContext.drawImage(results.segmentationMask, 0, 0, maskCheckCanvas.width, maskCheckCanvas.height);
  const mask = maskCheckContext.getImageData(0, 0, maskCheckCanvas.width, maskCheckCanvas.height).data;
  let foregroundPixels = 0;
  for (let i = 0; i < mask.length; i += 4) {
    if (mask[i] > 128) foregroundPixels++;
  }

  const detected = foregroundPixels >= 9;
  if (!detected) {
    stage.classList.remove('has-virtual-background');
    if (hasDetectedSubject) {
      $('msg').textContent = 'Orang belum terdeteksi. Hadap kamera, pastikan wajah dan badan terlihat, serta tambah pencahayaan; kamera asli tetap ditampilkan.';
    }
    hasDetectedSubject = false;
    return;
  }

  const wasDetected = hasDetectedSubject;
  hasDetectedSubject = true;
  const width = cameraCanvas.width = 600;
  const height = cameraCanvas.height = 450;
  subjectCanvas.width = width;
  subjectCanvas.height = height;
  smoothMaskCanvas.width = width;
  smoothMaskCanvas.height = height;
  drawCameraBackground(cameraContext, selected('cameraBackground'), width, height);

  subjectContext.clearRect(0, 0, width, height);
  subjectContext.drawImage(results.image, 0, 0, width, height);
  subjectContext.globalCompositeOperation = 'source-over';
  smoothMaskContext.clearRect(0, 0, width, height);
  smoothMaskContext.filter = 'blur(1.4px)';
  smoothMaskContext.drawImage(results.segmentationMask, 0, 0, width, height);
  smoothMaskContext.filter = 'none';
  subjectContext.globalCompositeOperation = 'destination-in';
  subjectContext.drawImage(smoothMaskCanvas, 0, 0, width, height);
  subjectContext.globalCompositeOperation = 'source-over';

  cameraContext.save();
  cameraContext.translate(width, 0);
  cameraContext.scale(-1, 1);
  cameraContext.drawImage(subjectCanvas, 0, 0, width, height);
  cameraContext.restore();
  stage.classList.add('has-virtual-background');
  if (!wasDetected && $('msg').textContent.includes('Orang belum terdeteksi')) {
    $('msg').textContent = `Subjek terdeteksi. Latar ${cameraBackgrounds[selected('cameraBackground')].name} sudah aktif.`;
  }
}

async function ensureSegmentation() {
  if (segmentation) return;
  if (!segmentationInitialization) {
    segmentationInitialization = (async () => {
      if (!window.SelfieSegmentation) {
        const library = document.createElement('script');
        library.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/selfie_segmentation.js';
        library.async = true;
        const loaded = new Promise((resolve, reject) => {
          library.onload = resolve;
          library.onerror = () => reject(new Error('Pustaka latar virtual tidak berhasil dimuat. Pastikan perangkat terhubung ke internet.'));
        });
        document.head.append(library);
        await loaded;
      }

      if (!window.SelfieSegmentation) throw new Error('Pustaka latar virtual tidak tersedia setelah dimuat.');
      const baseUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/';
      const instance = new window.SelfieSegmentation({ locateFile: file => `${baseUrl}${file}` });
      instance.setOptions({ modelSelection: 1 });
      instance.onResults(renderVirtualBackground);
      await instance.initialize();
      segmentation = instance;
    })();
  }

  try {
    await segmentationInitialization;
  } catch (error) {
    segmentationInitialization = null;
    throw error;
  }
}

async function processCameraFrame() {
  if (!cameraProcessing || !segmentation || video.readyState < 2) return false;

  try {
    cameraInputContext.clearRect(0, 0, cameraInputCanvas.width, cameraInputCanvas.height);
    drawCover(cameraInputContext, video, cameraInputCanvas.width, cameraInputCanvas.height);
    segmentationTask = segmentation.send({ image: cameraInputCanvas });
    await segmentationTask;
  } catch (error) {
    if (cameraProcessing) {
      disableVirtualBackground(error, 'Pemrosesan latar virtual terhenti. Kamera kembali memakai latar asli.');
    }
    return false;
  } finally {
    segmentationTask = null;
  }
  if (cameraProcessing) requestAnimationFrame(processCameraFrame);
  return true;
}

function disableVirtualBackground(error, message) {
  console.error('Latar virtual gagal diproses:', error);
  cameraProcessing = false;
  stage.classList.remove('has-virtual-background');
  const original = document.querySelector('input[name="cameraBackground"][value="original"]');
  original.checked = true;
  $('backgroundSelection').textContent = cameraBackgrounds.original.name;
  $('msg').textContent = message;
}

async function updateCameraBackground() {
  const name = selected('cameraBackground');
  $('backgroundSelection').textContent = cameraBackgrounds[name].name;
  if (!video.srcObject) return;

  if (name === 'original') {
    cameraProcessing = false;
    hasDetectedSubject = false;
    stage.classList.remove('has-virtual-background');
    $('msg').textContent = 'Kamera siap. Latar asli sedang digunakan.';
    return;
  }

  $('msg').textContent = `Menyiapkan latar ${cameraBackgrounds[name].name}...`;
  try {
    await ensureSegmentation();
    if (selected('cameraBackground') !== name) return;
    cameraProcessing = true;
    const frameReady = segmentationTask
      ? await segmentationTask
      : await processCameraFrame();
    if (frameReady && cameraProcessing && selected('cameraBackground') === name) {
      $('msg').textContent = hasDetectedSubject
        ? `Kamera siap dengan latar ${cameraBackgrounds[name].name}.`
        : 'Orang belum terdeteksi. Pastikan wajah dan badan terlihat serta pencahayaan cukup; kamera asli tetap ditampilkan.';
    }
  } catch (error) {
    if (selected('cameraBackground') === name) {
      disableVirtualBackground(error, 'Latar virtual tidak tersedia. Kamera kembali ke latar asli; periksa koneksi internet lalu coba lagi.');
    }
  }
}

function updateFilter() {
  const filter = filters[selected('filter')];
  video.style.filter = filter.css;
  cameraCanvas.style.filter = filter.css;
  $('filterSelection').textContent = filter.name;
  if (shots.length) draw();
}

function updateFrame() {
  const frame = frames[selected('frame')];
  $('frameSelection').textContent = frame.name;
  draw();
}

function updateStickers() {
  const count = selectedStickers().length;
  $('stickerSelection').textContent = count ? `${count} stiker dipilih` : 'Tanpa stiker';
  if (shots.length) draw();
}

function cameraErrorMessage(error) {
  const cameraErrors = {
    NotAllowedError: 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser, lalu coba lagi.',
    NotFoundError: 'Kamera tidak ditemukan. Sambungkan atau aktifkan kamera, lalu coba lagi.',
    NotReadableError: 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut, lalu coba lagi.',
    OverconstrainedError: 'Kamera tidak mendukung pengaturan ini. Pilih kamera lain, lalu coba lagi.',
    AbortError: 'Kamera gagal dimulai. Coba lagi atau muat ulang halaman.'
  };
  return cameraErrors[error?.name] || error?.message || 'Kamera tidak bisa dibuka. Periksa izin kamera browser dan coba lagi.';
}

async function refreshCameraDevices() {
  const select = $('cameraDevice');
  const activeDeviceId = video.srcObject?.getVideoTracks()[0]?.getSettings().deviceId;
  try {
    const devices = (await navigator.mediaDevices.enumerateDevices()).filter(device => device.kind === 'videoinput');
    select.replaceChildren();
    if (!devices.length) {
      select.add(new Option('Kamera tidak ditemukan', ''));
      select.disabled = true;
      $('cameraSourceStatus').textContent = 'Tidak ditemukan';
      return [];
    }

    for (const [index, device] of devices.entries()) {
      select.add(new Option(device.label || `Kamera ${index + 1}`, device.deviceId));
    }
    if (devices.some(device => device.deviceId === activeDeviceId)) select.value = activeDeviceId;
    select.disabled = !video.srcObject || devices.length < 2;
    $('cameraSourceStatus').textContent = video.srcObject ? 'Kamera aktif' : `${devices.length} tersedia`;
    return devices;
  } catch (error) {
    console.error('Daftar perangkat kamera tidak dapat dibaca:', error);
    select.replaceChildren(new Option('Daftar kamera tidak tersedia', ''));
    select.disabled = true;
    $('cameraSourceStatus').textContent = 'Tidak tersedia';
    $('msg').textContent = 'Kamera aktif, tetapi daftar perangkat tidak dapat dibaca browser.';
    return [];
  }
}

async function switchCamera(deviceId) {
  const select = $('cameraDevice');
  const previousStream = video.srcObject;
  const previousDeviceId = previousStream?.getVideoTracks()[0]?.getSettings().deviceId;
  if (!previousStream || !deviceId || deviceId === previousDeviceId) return false;

  select.disabled = true;
  $('msg').textContent = 'Mengganti kamera...';
  cameraProcessing = false;
  stage.classList.remove('has-virtual-background');
  const pendingTask = segmentationTask;
  let previousStopped = false;
  let nextStream;
  try {
    if (pendingTask) await pendingTask;
    previousStream.getTracks().forEach(track => track.stop());
    previousStopped = true;
    video.srcObject = null;
    stage.classList.remove('is-live', 'has-virtual-background');
    nextStream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: deviceId }, width: { ideal: 1280 } },
      audio: false
    });
    video.srcObject = nextStream;
    await video.play();
    stage.classList.add('is-live');
    await refreshCameraDevices();
    await updateCameraBackground();
    return true;
  } catch (error) {
    nextStream?.getTracks().forEach(track => track.stop());
    video.srcObject = previousStopped ? null : previousStream;
    if (previousStopped && previousDeviceId) {
      try {
        const restoredStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: previousDeviceId }, width: { ideal: 1280 } },
          audio: false
        });
        video.srcObject = restoredStream;
        await video.play();
        stage.classList.add('is-live');
      } catch (restoreError) {
        console.error('Kamera sebelumnya tidak dapat dipulihkan:', restoreError);
      }
    }
    await refreshCameraDevices();
    select.value = previousDeviceId || '';
    if (video.srcObject && selected('cameraBackground') !== 'original') await updateCameraBackground();
    $('msg').textContent = video.srcObject
      ? `Tidak dapat mengganti kamera. Kamera sebelumnya tetap dipilih. ${cameraErrorMessage(error)}`
      : `Kamera tidak dapat dibuka. ${cameraErrorMessage(error)}`;
    if (!video.srcObject) {
      stage.classList.remove('is-live', 'has-virtual-background');
      $('start').hidden = false;
      $('start').disabled = false;
      $('shoot').hidden = true;
    }
    console.error('Perangkat kamera tidak dapat diganti:', error);
    return false;
  }
}

$('cameraDevice').addEventListener('change', event => {
  switchCamera(event.currentTarget.value);
});

document.querySelectorAll('input[name="filter"]').forEach(option => {
  option.addEventListener('change', updateFilter);
});

document.querySelectorAll('input[name="frame"]').forEach(option => {
  option.addEventListener('change', updateFrame);
});

document.querySelectorAll('input[name="sticker"]').forEach(option => {
  option.addEventListener('change', updateStickers);
});

document.querySelectorAll('input[name="cameraBackground"]').forEach(option => {
  option.addEventListener('change', updateCameraBackground);
});

$('start').addEventListener('click', async () => {
  const startButton = $('start');
  startButton.disabled = true;
  $('msg').textContent = 'Menghubungkan kamera...';

  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Akses kamera memerlukan HTTPS. Buka situs GitHub Pages dengan alamat https://.');
    }

    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 } },
      audio: false
    });
    await video.play();
    stage.classList.add('is-live');
    startButton.hidden = true;
    $('shoot').hidden = false;
    await refreshCameraDevices();
  } catch (error) {
    video.srcObject?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    stage.classList.remove('is-live', 'has-virtual-background');
    $('shoot').hidden = true;
    startButton.disabled = false;
    $('msg').textContent = cameraErrorMessage(error);
    console.error('Kamera tidak dapat dibuka:', error);
    return;
  }

  if (selected('cameraBackground') === 'original') {
    $('msg').textContent = 'Kamera siap. Pilih latar dan filter favoritmu!';
  } else {
    await updateCameraBackground();
  }
  $('shoot').hidden = false;
});

function grab() {
  const shot = document.createElement('canvas');
  shot.width = 600;
  shot.height = 450;
  const shotContext = shot.getContext('2d');
  if (selected('cameraBackground') !== 'original' && cameraProcessing && hasDetectedSubject) {
    shotContext.drawImage(cameraCanvas, 0, 0, shot.width, shot.height);
  } else {
    shotContext.translate(shot.width, 0);
    shotContext.scale(-1, 1);
    shotContext.filter = filters[selected('filter')].css;
    drawCover(shotContext, video, shot.width, shot.height);
  }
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

function roundedRectPath(x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawRoundedPhoto(shot, x, y, width, height, radius, filter) {
  context.save();
  roundedRectPath(x, y, width, height, radius);
  context.clip();
  context.filter = filter.css;
  context.drawImage(shot, x, y, width, height);
  context.restore();
  context.save();
  roundedRectPath(x, y, width, height, radius);
  context.strokeStyle = '#fff';
  context.lineWidth = 3;
  context.stroke();
  context.restore();
}

function drawCameraSticker(x, y, scale, color) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = '#f8fdff';
  context.strokeStyle = color;
  context.lineWidth = 3;
  roundedRectPath(-25, -16, 50, 34, 7);
  context.fill();
  context.stroke();
  context.fillStyle = color;
  context.fillRect(-11, -21, 17, 6);
  context.beginPath();
  context.arc(2, 1, 10, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#d5f5fa';
  context.beginPath();
  context.arc(2, 1, 5, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(18, -8, 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawBearSticker(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.fillStyle = '#fff8f1';
  context.strokeStyle = color;
  context.lineWidth = 3;
  for (const earX of [-size * .32, size * .32]) {
    context.beginPath();
    context.arc(earX, -size * .28, size * .19, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.beginPath();
  context.ellipse(0, 0, size * .43, size * .39, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = color;
  for (const eyeX of [-size * .15, size * .15]) {
    context.beginPath();
    context.arc(eyeX, -size * .04, size * .035, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = '#f39ab6';
  for (const cheekX of [-size * .24, size * .24]) {
    context.beginPath();
    context.ellipse(cheekX, size * .12, size * .09, size * .05, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, size * .1, size * .08, 0, Math.PI);
  context.stroke();
  context.restore();
}

function drawMangaStrip(filter) {
  const frame = frames.manga;
  const x = 77;
  const width = 506;
  const photoHeight = 365;
  const photoY = 154;
  const photoStep = 472;

  canvas.width = 660;
  canvas.height = 1705;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let ray = 0; ray < 28; ray++) {
    const angle = (ray / 28) * Math.PI * 2;
    context.strokeStyle = ray % 2 ? 'rgba(255,255,255,.5)' : 'rgba(239,75,73,.12)';
    context.lineWidth = ray % 2 ? 13 : 7;
    context.beginPath();
    context.moveTo(canvas.width / 2 + Math.cos(angle) * 90, 86 + Math.sin(angle) * 50);
    context.lineTo(canvas.width / 2 + Math.cos(angle) * 440, 86 + Math.sin(angle) * 165);
    context.stroke();
  }
  for (let row = 0; row < canvas.height; row += 18) {
    for (let column = 0; column < canvas.width; column += 18) {
      if ((row / 18 + column / 18) % 2 === 0) {
        context.fillStyle = 'rgba(35, 30, 25, .15)';
        context.beginPath();
        context.arc(column + 3, row + 3, 1.4, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  context.strokeStyle = frame.ink;
  context.lineWidth = 8;
  context.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);
  drawBurst(330, 80, 240, 199, 14, '#fff8df');
  context.fillStyle = frame.ink;
  context.lineWidth = 4;
  context.stroke();
  context.fillStyle = '#ed454e';
  context.textAlign = 'center';
  context.font = '900 34px system-ui, sans-serif';
  context.fillText('MANGA BURST!', 330, 76);
  context.fillStyle = frame.ink;
  context.font = '800 10px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('A WHOLE LOT OF MAIN CHARACTER ENERGY', 330, 104);
  context.letterSpacing = '0px';

  const words = ['BAM!', 'WOW!', 'SNAP!'];
  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    context.fillStyle = '#fffaf0';
    context.fillRect(x - 9, y - 9, width + 18, photoHeight + 18);
    context.fillStyle = index % 2 ? '#36c4d6' : '#ee4b4c';
    context.fillRect(x - 5, y - 5, width + 10, photoHeight + 10);
    context.fillStyle = frame.ink;
    context.fillRect(x, y, width, photoHeight);
    context.save();
    context.filter = filter.css;
    context.drawImage(shot, x + 5, y + 5, width - 10, photoHeight - 10);
    context.restore();
    context.strokeStyle = '#fffaf0';
    context.lineWidth = 3;
    context.strokeRect(x + 5, y + 5, width - 10, photoHeight - 10);

    drawBurst(57, y + 27, 41, 28, 12, index === 1 ? '#38c7d9' : '#f04b4f');
    context.fillStyle = '#fff';
    context.textAlign = 'center';
    context.font = '900 12px system-ui, sans-serif';
    context.fillText(words[index], 57, y + 31);
    drawStar(602, y + 46, 19, '#ef4c4e');
    context.fillStyle = frame.ink;
    context.fillRect(129, y + photoHeight + 12, 402, 30);
    context.fillStyle = '#fff9df';
    context.font = '900 11px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['THE GOOD STUFF', 'LOOKING ICONIC', 'ROLL CREDITS'][index], 330, y + photoHeight + 32);
    context.letterSpacing = '0px';
  });

  drawBurst(79, canvas.height - 79, 35, 25, 10, '#ef4c4e');
  drawBurst(canvas.width - 79, canvas.height - 79, 35, 25, 10, '#36c4d6');
  context.fillStyle = frame.ink;
  context.textAlign = 'center';
  context.font = '800 13px system-ui, sans-serif';
  context.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), 330, canvas.height - 74);
}

function drawKawaiiStrip(filter) {
  const frame = frames.kawaii;
  const photoX = 99;
  const photoWidth = 462;
  const photoHeight = 340;
  const photoY = 159;
  const photoStep = 474;

  canvas.width = 660;
  canvas.height = 1705;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < canvas.height; row += 34) {
    for (let column = 0; column < canvas.width; column += 34) {
      if ((row / 34 + column / 34) % 2 === 0) {
        context.fillStyle = 'rgba(255,255,255,.47)';
        context.fillRect(column, row, 17, 17);
      }
    }
  }
  context.fillStyle = '#fff8f5';
  context.fillRect(29, 25, canvas.width - 58, canvas.height - 50);
  context.strokeStyle = '#e17ba2';
  context.lineWidth = 5;
  context.setLineDash([2, 8]);
  context.strokeRect(39, 35, canvas.width - 78, canvas.height - 70);
  context.setLineDash([]);
  drawBow(88, 78, 25, '#e96e9f');
  drawBow(canvas.width - 88, 78, 25, '#e96e9f');
  context.fillStyle = '#9d476b';
  context.textAlign = 'center';
  context.font = '900 30px "Playfair Display", Georgia, serif';
  context.fillText('KAWAII DIARY', 330, 81);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('LITTLE THINGS, BIG MEMORIES', 330, 105);
  context.letterSpacing = '0px';

  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    context.save();
    context.shadowColor = 'rgba(125, 59, 86, .2)';
    context.shadowBlur = 13;
    context.shadowOffsetY = 5;
    context.fillStyle = '#fff';
    context.fillRect(photoX - 11, y - 11, photoWidth + 22, photoHeight + 70);
    context.restore();
    context.strokeStyle = '#e77da4';
    context.lineWidth = 3;
    context.strokeRect(photoX - 11, y - 11, photoWidth + 22, photoHeight + 70);
    drawRoundedPhoto(shot, photoX, y, photoWidth, photoHeight, 9, filter);
    drawBearSticker(77, y + 30, 47, '#bd6687');
    drawHeart(583, y + 45, 22, '#ee78a5');
    drawStar(75, y + photoHeight - 12, 20, '#ffc94d');
    drawBow(canvas.width - 75, y + photoHeight - 11, 18, '#d86e9a');
    context.fillStyle = '#914766';
    context.textAlign = 'center';
    context.font = '800 11px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['MY HAPPY PLACE', 'BESTIES FOREVER', 'A DAY TO KEEP'][index], 330, y + photoHeight + 38);
    context.letterSpacing = '0px';
    drawHeart(136, y + photoHeight + 34, 9, '#e883a8');
    drawHeart(524, y + photoHeight + 34, 9, '#e883a8');
  });

  drawBearSticker(91, canvas.height - 80, 48, '#bd6687');
  drawHeart(canvas.width - 91, canvas.height - 80, 23, '#ee78a5');
  context.fillStyle = '#914766';
  context.textAlign = 'center';
  context.font = '700 14px system-ui, sans-serif';
  context.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), 330, canvas.height - 76);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '1.5px';
  context.fillText('MADE WITH A LITTLE EXTRA LOVE', 330, canvas.height - 55);
  context.letterSpacing = '0px';
}

function drawScrapbookStrip(filter) {
  const frame = frames.scrapbook;
  const photoX = 105;
  const photoWidth = 450;
  const photoHeight = 338;
  const photoY = 170;
  const photoStep = 468;

  canvas.width = 660;
  canvas.height = 1705;
  context.fillStyle = frame.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 24; row < canvas.height; row += 31) {
    for (let column = 20; column < canvas.width; column += 31) {
      context.fillStyle = 'rgba(131, 203, 226, .22)';
      context.beginPath();
      context.arc(column, row, 1.3, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.strokeStyle = '#b2ecf5';
  context.lineWidth = 3;
  context.setLineDash([2, 9]);
  context.strokeRect(27, 27, canvas.width - 54, canvas.height - 54);
  context.setLineDash([]);
  context.fillStyle = '#eafaff';
  context.textAlign = 'center';
  context.font = '900 29px system-ui, sans-serif';
  context.fillText('BLUE HOUR', 330, 69);
  context.fillStyle = '#9fe6f2';
  context.font = '800 9px system-ui, sans-serif';
  context.letterSpacing = '2px';
  context.fillText('A SCRAPBOOK OF YOUR BEST ANGLES', 330, 94);
  context.letterSpacing = '0px';
  drawCameraSticker(91, 76, .9, '#2189a9');
  drawStar(canvas.width - 88, 72, 21, '#ffd675');

  shots.forEach((shot, index) => {
    const y = photoY + index * photoStep;
    context.save();
    context.translate(330, y + photoHeight / 2);
    context.rotate(index % 2 === 0 ? -.012 : .012);
    context.fillStyle = '#eaf8f9';
    context.fillRect(-photoWidth / 2 - 16, -photoHeight / 2 - 14, photoWidth + 32, photoHeight + 58);
    context.strokeStyle = '#67b7d0';
    context.lineWidth = 5;
    context.strokeRect(-photoWidth / 2 - 16, -photoHeight / 2 - 14, photoWidth + 32, photoHeight + 58);
    context.save();
    context.filter = filter.css;
    context.drawImage(shot, -photoWidth / 2, -photoHeight / 2, photoWidth, photoHeight);
    context.restore();
    context.strokeStyle = '#fff';
    context.lineWidth = 4;
    context.strokeRect(-photoWidth / 2, -photoHeight / 2, photoWidth, photoHeight);
    context.restore();

    context.save();
    context.translate(144, y - 5);
    context.rotate(-.12);
    context.fillStyle = 'rgba(155, 226, 236, .75)';
    context.fillRect(-36, -10, 72, 19);
    context.restore();
    drawStar(79, y + 66, 17, '#f4cb70');
    drawCameraSticker(575, y + photoHeight - 4, .58, '#2189a9');
    context.fillStyle = '#204660';
    context.textAlign = 'center';
    context.font = '800 10px system-ui, sans-serif';
    context.letterSpacing = '2px';
    context.fillText(['THE GOOD DAYS', 'ON FILM FOREVER', 'KEEP THIS ONE'][index], 330, y + photoHeight + 35);
    context.letterSpacing = '0px';
    drawMotif(frame, 89, y + photoHeight + 31, 12);
    drawMotif(frame, canvas.width - 89, y + photoHeight + 31, 12);
  });

  drawCameraSticker(105, canvas.height - 81, .8, '#2189a9');
  context.fillStyle = '#eafaff';
  context.textAlign = 'center';
  context.font = '700 14px system-ui, sans-serif';
  context.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), 330, canvas.height - 77);
  context.font = '700 9px system-ui, sans-serif';
  context.letterSpacing = '1.5px';
  context.fillText('COLLECT THE GOOD DAYS', 330, canvas.height - 54);
  context.letterSpacing = '0px';
  drawStar(canvas.width - 105, canvas.height - 81, 17, '#ffd675');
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
  const stickers = selectedStickers();
  const originalShots = shots;
  shots = originalShots.map(shot => createStickeredShot(shot, stickers));
  try {
    if (frame.layout === 'heart-strip') drawLoveStrip(filter);
    else if (frame.layout === 'comic-strip') drawComicStrip(filter);
    else if (frame.layout === 'manga-strip') drawMangaStrip(filter);
    else if (frame.layout === 'kawaii-strip') drawKawaiiStrip(filter);
    else if (frame.layout === 'scrapbook-strip') drawScrapbookStrip(filter);
    else if (frame.layout === 'halloween-strip') drawHalloweenStrip(filter);
    else drawClassicStrip(frame, filter);
    $('dl').href = canvas.toDataURL('image/png');
    result.hidden = false;
  } finally {
    shots = originalShots;
  }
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
