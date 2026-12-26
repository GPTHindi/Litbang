import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const MAX_ENTRY_RAW_BYTES = 220 * 1000;
const MAX_ENTRY_GZIP_BYTES = 70 * 1000;

const fail = (message) => {
  console.error(`Bundle verification failed: ${message}`);
  process.exit(1);
};

if (!fs.existsSync(INDEX_HTML_PATH)) {
  fail('dist/index.html not found. Run `npm run build` first.');
}

const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
const entryScriptMatches = [...indexHtml.matchAll(/<script[^>]+type="module"[^>]+src="\/assets\/([^"]+\.js)"/g)];

if (entryScriptMatches.length === 0) {
  fail('No module entry script found in dist/index.html.');
}

const preloadMatches = [...indexHtml.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\/assets\/([^"]+\.js)"/g)];
const initialJsFiles = new Set([
  ...entryScriptMatches.map((m) => m[1]),
  ...preloadMatches.map((m) => m[1]),
]);

const forbiddenInInitial = ['html2canvas', 'jspdf', 'jsPDF'];
let totalInitialRaw = 0;
let totalInitialGzip = 0;

for (const fileName of initialJsFiles) {
  const lowerName = fileName.toLowerCase();
  if (lowerName.includes('html2canvas') || lowerName.includes('jspdf')) {
    fail(`Initial HTML references lazy PDF chunk: ${fileName}`);
  }

  const filePath = path.join(ASSETS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    fail(`Referenced entry asset not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath);
  const gzipped = zlib.gzipSync(content, { level: 9 });
  totalInitialRaw += content.byteLength;
  totalInitialGzip += gzipped.byteLength;

  const text = content.toString('utf8');
  for (const marker of forbiddenInInitial) {
    // Allow dynamic import path references (e.g. "./html2canvas-...js"),
    // but fail if the library implementation itself is inlined into the entry chunk.
    const inlinedLibraryRegex =
      marker === 'html2canvas'
        ? /Unable to find element in cloned iframe|html2canvas\.esm/
        : marker === 'jspdf'
          ? /jsPDF\.API|jsPDF-AutoTable|\/Type \/Catalog/
          : /jsPDF\.API/;
    if (inlinedLibraryRegex.test(text)) {
      fail(`Initial entry chunk ${fileName} appears to inline ${marker}.`);
    }
  }
}

const allAssetJsFiles = fs
  .readdirSync(ASSETS_DIR)
  .filter((name) => name.endsWith('.js'));

const asyncJsFiles = allAssetJsFiles.filter((name) => !initialJsFiles.has(name));
const hasHtml2CanvasChunk = asyncJsFiles.some((name) => {
  const lower = name.toLowerCase();
  if (lower.includes('html2canvas')) return true;
  const text = fs.readFileSync(path.join(ASSETS_DIR, name), 'utf8');
  return /Unable to find element in cloned iframe/.test(text);
});
const hasJsPdfChunk = asyncJsFiles.some((name) => {
  const lower = name.toLowerCase();
  if (lower.includes('jspdf')) return true;
  const text = fs.readFileSync(path.join(ASSETS_DIR, name), 'utf8');
  return /\/Type \/Catalog/.test(text);
});

if (!hasHtml2CanvasChunk) {
  fail('Expected a separate async chunk for html2canvas in dist/assets/.');
}

if (!hasJsPdfChunk) {
  fail('Expected a separate async chunk for jspdf in dist/assets/.');
}

const rawKb = (totalInitialRaw / 1000).toFixed(2);
const gzipKb = (totalInitialGzip / 1000).toFixed(2);

if (totalInitialRaw > MAX_ENTRY_RAW_BYTES) {
  fail(`Initial entry JS raw size (${rawKb} kB) exceeds ${MAX_ENTRY_RAW_BYTES / 1000} kB limit.`);
}

if (totalInitialGzip > MAX_ENTRY_GZIP_BYTES) {
  fail(`Initial entry JS gzip-9 size (${gzipKb} kB) exceeds ${MAX_ENTRY_GZIP_BYTES / 1000} kB limit.`);
}

console.log(
  `Bundle verification passed: entry JS is ${rawKb} kB raw (${gzipKb} kB gzip-9); ` +
    `${asyncJsFiles.length} async chunk(s) emitted separately (${asyncJsFiles.join(', ')}).`
);
