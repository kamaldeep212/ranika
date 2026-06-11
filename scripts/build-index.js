const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// Re-extract from brand PDF when available (optional; semantic assets are committed)
try { require('child_process').execSync('node scripts/extract-pdf-images.js', { cwd: root, stdio: 'inherit' }); } catch (_) {}

const brandDir = path.join(root, 'assets', 'brand');
const certDir = path.join(root, 'assets', 'certs');
fs.mkdirSync(brandDir, { recursive: true });
fs.mkdirSync(certDir, { recursive: true });

// Semantic copies from extracted PDF JPEGs
const brandFiles = {
  'hero-banner.jpg': 'img-009.jpg',
  'heritage-artisans.jpg': 'img-018.jpg',
  'heritage-beading.jpg': 'img-009.jpg',
  'heritage-factory.jpg': 'img-010.jpg',
  'heritage-quality.jpg': 'img-014.jpg',
  'heritage-global.jpg': 'img-011.jpg',
  'craft-beading.jpg': 'img-009.jpg',
  'craft-macrame.jpg': 'img-003.jpg',
  'craft-jacquard.jpg': 'img-001.jpg',
  'craft-crochet.jpg': 'img-004.jpg',
  'craft-jute.jpg': 'img-008.jpg',
  'craft-design.jpg': 'img-013.jpg',
  'cat-bags.jpg': 'img-002.jpg',
  'cat-scarves.jpg': 'img-005.jpg',
  'cat-hair.jpg': 'img-007.jpg',
  'cat-belts.jpg': 'img-004.jpg',
  'cat-gifting.jpg': 'img-006.jpg',
  'cat-home.jpg': 'img-008.jpg',
  'teams-production.jpg': 'img-011.jpg',
  'process-design.jpg': 'img-013.jpg',
  'process-sampling.jpg': 'img-015.jpg',
  'process-development.jpg': 'img-009.jpg',
  'process-production.jpg': 'img-011.jpg',
  'process-qc.jpg': 'img-017.jpg',
  'process-delivery.jpg': 'img-016.jpg',
  'closing-textiles.jpg': 'img-001.jpg',
};

for (const [name, src] of Object.entries(brandFiles)) {
  const from = path.join(brandDir, src);
  const to = path.join(brandDir, name);
  if (fs.existsSync(from)) fs.copyFileSync(from, to);
}

// Extract cert logos from bundled manifest
const bundled = fs.readFileSync(path.join(root, 'index.bundled.html'), 'utf8');
const manifestMatch = bundled.match(/<script type="__bundler\/manifest">\s*([\s\S]*?)\s*<\/script>/);
const manifest = JSON.parse(manifestMatch[1]);

const certMap = {
  '33ae2688-f695-4c2b-b6e0-3589cd8f7d95': 'sedex.png',
  'f626ce22-c027-43aa-ab24-fa885f40afcf': 'higg.png',
  '49dae43e-863c-48b3-946e-60f1b952dd66': 'gots.png',
  '8abf3737-a3f3-4347-8285-fcf9699e569e': 'bsci.png',
  '2ddaa578-9d50-48fe-b37c-39feb48cf044': 'ctpat.png',
  '01cabcd0-9de1-4980-a4cd-af38586ae6f0': 'slcp.png',
  '0a3357c4-a641-438b-92fc-38100867fcb3': 'grs.png',
  '63e34183-6189-412c-8331-cddef1c2a64b': 'ul.png',
  '5407cab5-4793-4f98-81e9-79964f29eb91': 'gsv.png',
  '2b789820-90ea-492f-a288-45ea035d6380': 'fsc.png',
  'ed83c938-44ec-476f-8b34-608d0e7915a1': 'ocs.png',
};

async function writeAsset(uuid, outPath) {
  const entry = manifest[uuid];
  if (!entry) return false;
  let bytes = Buffer.from(entry.data, 'base64');
  if (entry.compressed && typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    const reader = ds.readable.getReader();
    writer.write(bytes);
    writer.close();
    const chunks = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.length;
    }
    bytes = Buffer.alloc(total);
    let off = 0;
    for (const c of chunks) { bytes.set(c, off); off += c.length; }
  }
  fs.writeFileSync(outPath, bytes);
  return true;
}

(async () => {
  for (const [uuid, file] of Object.entries(certMap)) {
    await writeAsset(uuid, path.join(certDir, file));
  }
  // logo cream from manifest
  await writeAsset('8831e81c-dcf2-4283-bb33-3b6a39f348d4', path.join(root, 'assets', 'logo-cream.png'));

  const bundledPath = path.join(root, 'index.bundled.html');
  if (!fs.existsSync(bundledPath)) {
    console.error('Missing index.bundled.html backup');
    process.exit(1);
  }
  const bundledHtml = fs.readFileSync(bundledPath, 'utf8');
  const templateMatch = bundledHtml.match(/<script type="__bundler\/template">\s*([\s\S]*?)\s*<\/script>/);
  let html = JSON.parse(templateMatch[1]);

  const imgByAlt = {
    'Ranika Design': 'assets/logo-cream.png',
    'Ranika artisan hand beading and embellishment': 'assets/brand/hero-banner.jpg',
    'Hand embellishment and beading': 'assets/brand/craft-beading.jpg',
    'Macramé and hand knotting': 'assets/brand/craft-macrame.jpg',
    'Jacquards and handloom fabrics': 'assets/brand/craft-jacquard.jpg',
    'Crochet and knitting': 'assets/brand/craft-crochet.jpg',
    'Jute raffia and natural basketry': 'assets/brand/craft-jute.jpg',
    'Design and product development at Ranika': 'assets/brand/craft-design.jpg',
    'Bags': 'assets/brand/cat-bags.jpg',
    'Scarves': 'assets/brand/cat-scarves.jpg',
    'Hair accessories': 'assets/brand/cat-hair.jpg',
    'Belts': 'assets/brand/cat-belts.jpg',
    'Gifting': 'assets/brand/cat-gifting.jpg',
    'Home accessories': 'assets/brand/cat-home.jpg',
    'Ranika artisans and production team at work': 'assets/brand/teams-production.jpg',
    'Sedex': 'assets/certs/sedex.png',
    'Higg Index': 'assets/certs/higg.png',
    'GOTS — Global Organic Textile Standard': 'assets/certs/gots.png',
    'BSCI — Business Social Compliance Initiative': 'assets/certs/bsci.png',
    'CTPAT': 'assets/certs/ctpat.png',
    'Social &amp; Labor Convergence': 'assets/certs/slcp.png',
    'Global Recycled Standard': 'assets/certs/grs.png',
    'UL': 'assets/certs/ul.png',
    'Global Security Verification': 'assets/certs/gsv.png',
    'FSC': 'assets/certs/fsc.png',
    'Organic Content Standard': 'assets/certs/ocs.png',
  };

  for (const [alt, src] of Object.entries(imgByAlt)) {
    const re = new RegExp(`(<img[^>]*alt="${alt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*src=")[^"]+(")`, 'g');
    html = html.replace(re, `$1${src}$2`);
    const re2 = new RegExp(`(<img[^>]*src=")[^"]+("[^>]*alt="${alt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}")`, 'g');
    html = html.replace(re2, `$1${src}$2`);
  }

  // Heritage layers in order
  const heritage = [
    'assets/brand/heritage-artisans.jpg',
    'assets/brand/heritage-beading.jpg',
    'assets/brand/heritage-factory.jpg',
    'assets/brand/heritage-quality.jpg',
    'assets/brand/heritage-global.jpg',
  ];
  let hi = 0;
  html = html.replace(/<div class="layer" data-layer="\d+"><img src="[^"]+" alt=""><\/div>/g, () => {
    const src = heritage[hi++] || heritage[heritage.length - 1];
    return `<div class="layer" data-layer="${hi - 1}"><img src="${src}" alt=""></div>`;
  });

  // Process step photos by h3 title
  const proc = {
    Design: 'assets/brand/process-design.jpg',
    Sampling: 'assets/brand/process-sampling.jpg',
    Development: 'assets/brand/process-development.jpg',
    Production: 'assets/brand/process-production.jpg',
    'Quality Control': 'assets/brand/process-qc.jpg',
    Delivery: 'assets/brand/process-delivery.jpg',
  };
  for (const [title, src] of Object.entries(proc)) {
    html = html.replace(
      new RegExp(`(<h3>${title}</h3>[\\s\\S]*?<div class="ph"><img src=")[^"]+(")`, 'g'),
      `$1${src}$2`
    );
  }

  // Closing background
  html = html.replace(
    /(<div class="c-bg"><img src=")[^"]+(" alt="")/,
    `$1assets/brand/closing-textiles.jpg$2`
  );

  // Replace script bundles with local files
  html = html.replace(/<script src="86a41ab6-fc5c-4259-90f4-16ee542ad5e4"><\/script>/,
    '<script src="js/ranika.js"></script>');
  html = html.replace(/<script src="8138d445-49d4-4046-9096-ad3a99da7eb7"[^>]*><\/script>/,
    '<script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>');
  html = html.replace(/<script src="29f01536-7d0e-4472-920b-9ea34db90051"[^>]*><\/script>/,
    '<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>');
  html = html.replace(/<script src="aca4159a-a7e5-4660-a461-404e5b93838c"[^>]*><\/script>/,
    '<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>');
  html = html.replace(/<script type="text\/babel" src="7eb430da-f8cc-4474-8d63-b9b8b80c76e0"><\/script>/,
    '<script type="text/babel" src="tweaks-panel.jsx"></script>');
  html = html.replace(/<script type="text\/babel" src="6359f678-1f56-41b1-9b4b-a27572873fc9"><\/script>/,
    '<script type="text/babel" src="js/tweaks-mount.jsx"></script>');

  // Google fonts (replace inline @font-face uuid refs — keep inline CSS for now)
  const fontLink = '<link href="https://fonts.googleapis.com/css2?family=Inknut+Antiqua:wght@300;400;600&display=swap" rel="stylesheet">\n<link href="https://fonts.cdnfonts.com/css/metropolis-2" rel="stylesheet">';

  if (!html.includes('fonts.googleapis.com/css2')) {
    html = html.replace('</head>', `  ${fontLink}\n</head>`);
  }

  fs.writeFileSync(path.join(root, 'index.html'), html);
  console.log('Built index.html with brand images');
})().catch((e) => { console.error(e); process.exit(1); });
