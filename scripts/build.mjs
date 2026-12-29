import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = resolve(root, 'src');

const PARTS = [
  ['/*__READING_STYLE__*/', 'styles/reading.css'],
  ['/*__APP_STYLE__*/', 'styles/app.css'],
  ['/*__CORE_SCRIPT__*/', 'core.js'],
  ['/*__APP_SCRIPT__*/', 'app.js'],
];

const normalize = (text) => text.replace(/\r\n/g, '\n');

export function assemble() {
  let output = normalize(readFileSync(resolve(srcDir, 'template.html'), 'utf8'));
  for (const [marker, relPath] of PARTS) {
    if (!output.includes(marker)) {
      throw new Error(`Missing marker ${marker} in src/template.html`);
    }
    const content = normalize(readFileSync(resolve(srcDir, relPath), 'utf8'));
    output = output.replace(marker, () => content);
  }
  return output;
}

const args = process.argv.slice(2);
let check = false;
let outPath = resolve(root, 'index.html');

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--check') {
    check = true;
  } else if (arg === '--out') {
    if (!args[i + 1]) {
      console.error('Missing path after --out');
      process.exit(2);
    }
    outPath = resolve(args[++i]);
  } else {
    console.error(`Unknown argument: ${arg}`);
    process.exit(2);
  }
}

const assembled = assemble();

if (check) {
  const current = normalize(readFileSync(outPath, 'utf8'));
  if (current !== assembled) {
    console.error('index.html is out of sync with src/. Run: node scripts/build.mjs');
    process.exit(1);
  }
  console.log('index.html matches src/');
} else {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, assembled, 'utf8');
  console.log(`Built ${outPath}`);
}
