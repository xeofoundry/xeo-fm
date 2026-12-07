// Copies a build of the xeoIFC WebAssembly library (the wasm-bindgen output of xeoIFC's viewer-wasm crate) into app/pkg.
// Usage: node scripts/update-library.mjs <folder of the library build, e.g. xeoIFC-dev/web/src/pkg>
import { copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILES = ['viewer_wasm.js', 'viewer_wasm_bg.wasm', 'viewer_wasm.d.ts', 'viewer_wasm_bg.wasm.d.ts', 'package.json'];
const from = process.argv[2];
if (!from) {
  console.error('usage: node scripts/update-library.mjs <folder of the library build>');
  process.exit(1);
}
const to = resolve(fileURLToPath(new URL('../app/pkg/', import.meta.url)));
for (const name of FILES) {
  if (!existsSync(join(from, name))) {
    console.error(`missing: ${join(from, name)}`);
    process.exit(1);
  }
}
for (const name of FILES) copyFileSync(join(from, name), join(to, name));
console.log(`copied ${FILES.length} files to ${to}`);
