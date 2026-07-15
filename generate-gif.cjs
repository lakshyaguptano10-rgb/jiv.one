const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const GIFEncoder = require('gif-encoder-2');

(async () => {
  const width = 720;
  const height = 720;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const encoder = new GIFEncoder(width, height);
  const output = fs.createWriteStream(path.join(__dirname, 'public', 'jivone-peacock-feather.gif'));

  encoder.setDelay(70);
  encoder.setRepeat(0);
  encoder.pipe(output);
  encoder.writeHeader();

  const svgPath = path.join(__dirname, 'jivone_logo.svg');
  const image = await loadImage(svgPath);

  for (let i = 0; i < 24; i++) {
    ctx.clearRect(0, 0, width, height);

    const grad = ctx.createRadialGradient(width / 2, height / 2, 40, width / 2, height / 2, 380);
    grad.addColorStop(0, '#311050');
    grad.addColorStop(0.45, '#160728');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let layer = 0; layer < 6; layer++) {
      const alpha = 0.12 + layer * 0.04;
      const offsetX = Math.sin((i + layer) * 0.55) * 16;
      const offsetY = Math.cos((i + layer) * 0.4) * 12;
      const scale = 0.42 + layer * 0.06 + Math.sin(i * 0.3 + layer) * 0.03;
      const rotation = Math.sin(i * 0.3 + layer) * 0.13 + layer * 0.02;
      ctx.save();
      ctx.translate(width / 2 + offsetX, height / 2 + 30 + offsetY);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.scale(scale, scale);
      ctx.drawImage(image, -image.width / 2, -image.height / 2, image.width, image.height);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(width / 2, height / 2 - 270);
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffd6ff';
    ctx.font = 'bold 56px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('JIV.ONE', -120, 0);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let sparkle = 0; sparkle < 10; sparkle++) {
      const x = 140 + sparkle * 45 + Math.sin(i * 0.6 + sparkle) * 8;
      const y = 120 + Math.cos(i * 0.35 + sparkle) * 35;
      const radius = 1.4 + ((sparkle + i) % 3) * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = sparkle % 2 ? '#ffd6ff' : '#8b5cf6';
      ctx.fill();
    }
    ctx.restore();

    encoder.addFrame(ctx);
  }

  encoder.finish();
  console.log('Created public/jivone-peacock-feather.gif');
})();
