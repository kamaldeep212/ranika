const fs = require('fs');
const path = require('path');

const pdfPath = process.env.RANIKA_PDF || 'd:/Download/_Ranika Portfolio New (1) (1).pdf';
const outDir = path.join(__dirname, '..', 'assets', 'brand');
fs.mkdirSync(outDir, { recursive: true });

if (!fs.existsSync(pdfPath)) {
  console.error('PDF not found:', pdfPath);
  process.exit(1);
}

const data = fs.readFileSync(pdfPath);
let offset = 0;
let count = 0;

while (offset < data.length) {
  const start = data.indexOf(Buffer.from([0xff, 0xd8, 0xff]), offset);
  if (start === -1) break;
  const end = data.indexOf(Buffer.from([0xff, 0xd9]), start + 2);
  if (end === -1) break;
  const jpg = data.slice(start, end + 2);
  if (jpg.length >= 15000) {
    fs.writeFileSync(path.join(outDir, `img-${String(++count).padStart(3, '0')}.jpg`), jpg);
  }
  offset = end + 2;
}
console.log('Extracted', count, 'images from brand PDF');
