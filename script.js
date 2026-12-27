const $ = id => document.getElementById(id);
const video = $('v');
const canvas = $('c');
const context = canvas.getContext('2d');
const stage = $('stage');
const result = $('result');
let shots = [];

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

$('filter').addEventListener('change', event => {
  video.style.filter = event.target.value;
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
    $('msg').textContent = 'Kamera siap. Pilih pose terbaikmu!';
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

  const filter = $('filter').value;
  if (filter !== 'none') {
    const image = shotContext.getImageData(0, 0, 600, 450);
    const pixels = image.data;
    for (let index = 0; index < pixels.length; index += 4) {
      const luminance = .3 * pixels[index] + .59 * pixels[index + 1] + .11 * pixels[index + 2];
      const color = filter.startsWith('sepia')
        ? [luminance + 40, luminance + 15, luminance - 20]
        : [luminance, luminance, luminance];
      pixels[index] = color[0];
      pixels[index + 1] = color[1];
      pixels[index + 2] = color[2];
    }
    shotContext.putImageData(image, 0, 0);
  }

  return shot;
}

function draw() {
  if (!shots.length) return;

  const frameColor = $('frame').value;
  canvas.width = 660;
  canvas.height = 30 + shots.length * 480 + 70;
  context.fillStyle = frameColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  shots.forEach((shot, index) => context.drawImage(shot, 30, 30 + index * 480));

  context.fillStyle = frameColor === '#111111' ? '#fff' : '#111';
  context.font = 'bold 30px system-ui, sans-serif';
  context.textAlign = 'center';
  context.fillText(
    new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }),
    330,
    canvas.height - 32
  );

  $('dl').href = canvas.toDataURL('image/png');
  result.hidden = false;
}

$('frame').addEventListener('change', draw);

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
