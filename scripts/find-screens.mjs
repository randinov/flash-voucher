import fs from 'node:fs';
import { PNG } from 'pngjs';

const file = process.argv[2];
const y0 = +process.argv[3];
const y1 = +process.argv[4];

const png = PNG.sync.read(fs.readFileSync(file));
const { width: W, data } = png;
const bg = [data[0], data[1], data[2]];

const fill = new Array(W).fill(0);
for (let x = 0; x < W; x++) {
  let n = 0;
  for (let y = y0; y < y1; y++) {
    const i = (y * W + x) * 4;
    if (
      Math.abs(data[i] - bg[0]) > 12 ||
      Math.abs(data[i + 1] - bg[1]) > 12 ||
      Math.abs(data[i + 2] - bg[2]) > 12
    ) n++;
  }
  fill[x] = n / (y1 - y0);
}

const runs = [];
let cur = null;
for (let x = 0; x < W; x++) {
  const on = fill[x] > 0.4;
  if (on && !cur) cur = { start: x, end: x };
  if (on && cur) cur.end = x;
  if (!on && cur) {
    if (cur.end - cur.start > 8) runs.push({ ...cur, w: cur.end - cur.start + 1 });
    cur = null;
  }
}
if (cur) runs.push({ ...cur, w: cur.end - cur.start + 1 });
console.log('screen column runs (fill>40%):', JSON.stringify(runs));
