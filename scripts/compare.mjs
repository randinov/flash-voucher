import fs from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const pairs = [
  ['design/ref-b1.png', 'shots/small-impl-b1-home.png', 'shots/diff-b1.png'],
  ['design/ref-b2.png', 'shots/small-impl-b2-detail.png', 'shots/diff-b2.png'],
  ['design/ref-b3.png', 'shots/small-impl-b3-wallet.png', 'shots/diff-b3.png'],
  ['design/ref-b4.png', 'shots/small-impl-b4-qr.png', 'shots/diff-b4.png'],
];

for (const [refPath, implPath, diffPath] of pairs) {
  if (!fs.existsSync(implPath)) {
    console.log(`${refPath}: MISSING impl ${implPath}`);
    continue;
  }
  const a = PNG.sync.read(fs.readFileSync(refPath));
  const b = PNG.sync.read(fs.readFileSync(implPath));
  if (a.width !== b.width || a.height !== b.height) {
    console.log(`${refPath}: dimension mismatch ${a.width}x${a.height} vs ${b.width}x${b.height}`);
    continue;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, {
    threshold: 0.1,
    includeAA: false,
  });
  const pct = ((changed / (a.width * a.height)) * 100).toFixed(2);
  fs.writeFileSync(diffPath, PNG.sync.write(diff));
  console.log(`${refPath} vs ${implPath}: ${pct}% mismatch (${changed} px)`);
}
