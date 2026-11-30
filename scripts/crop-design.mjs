import fs from 'node:fs';
import { PNG } from 'pngjs';
import sharp from 'sharp';

const file = process.argv[2];
const outPrefix = process.argv[3] ?? 'design/screen';

const png = PNG.sync.read(fs.readFileSync(file));
const { width: W, height: H, data } = png;

const bg = [data[0], data[1], data[2]];
console.log(`image ${W}x${H}, bg rgb(${bg.join(',')})`);

const isBg = (x, y) => {
  const i = (y * W + x) * 4;
  return (
    Math.abs(data[i] - bg[0]) < 12 &&
    Math.abs(data[i + 1] - bg[1]) < 12 &&
    Math.abs(data[i + 2] - bg[2]) < 12
  );
};

const colContent = new Array(W).fill(0);
const rowContent = new Array(H).fill(0);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (!isBg(x, y)) {
      colContent[x]++;
      rowContent[y]++;
    }
  }
}

const gaps = (arr, min) => {
  const runs = [];
  let start = -1;
  for (let i = 0; i < arr.length; i++) {
    const empty = arr[i] < min;
    if (empty && start === -1) start = i;
    if (!empty && start !== -1) {
      if (i - start > 5) runs.push([start, i - 1]);
      start = -1;
    }
  }
  if (start !== -1) runs.push([start, arr.length - 1]);
  return runs;
};

const colGaps = gaps(colContent, 1);
const rowGaps = gaps(rowContent, 1);
console.log('column empty runs:', JSON.stringify(colGaps));
console.log('row empty runs:', JSON.stringify(rowGaps));
