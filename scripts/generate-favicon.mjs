import { readFile, writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from 'canvas';

const sourcePath = new URL('../src/assets/jivone_logo.svg', import.meta.url);
const outputPath = new URL('../public/favicon.ico', import.meta.url);
const sizes = [16, 32, 48, 64, 128, 256];

const source = (await readFile(sourcePath, 'utf8'))
  .replace('width="100%" height="100%"', 'width="1489" height="1639"');
const logo = await loadImage(Buffer.from(source));
const images = await Promise.all(sizes.map(async (size) => {
  const canvas = createCanvas(size, size);
  const context = canvas.getContext('2d');
  const scale = Math.min(size / logo.width, size / logo.height);
  const width = logo.width * scale;
  const height = logo.height * scale;

  context.drawImage(logo, (size - width) / 2, (size - height) / 2, width, height);
  return canvas.toBuffer('image/png');
}));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);

let offset = header.length + images.length * 16;
const entries = images.map((image, index) => {
  const entry = Buffer.alloc(16);
  const size = sizes[index];
  entry.writeUInt8(size === 256 ? 0 : size, 0);
  entry.writeUInt8(size === 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(image.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += image.length;
  return entry;
});

await writeFile(outputPath, Buffer.concat([header, ...entries, ...images]));
