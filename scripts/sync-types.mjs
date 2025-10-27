// scripts/sync-types.mjs
import fs from 'fs';
import path from 'path';
import chokidar from 'chokidar';

const src = path.resolve('dist/types');
const cjsDest = path.resolve('dist/cjs/types');
const esmDest = path.resolve('dist/esm/types');

// --- simple debounce helper ---
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// --- copy function ---
function copyTypes() {
  if (!fs.existsSync(src)) {
    console.warn('⚠️  dist/types not found yet, waiting...');
    return;
  }

  fs.mkdirSync(cjsDest, { recursive: true });
  fs.mkdirSync(esmDest, { recursive: true });
  fs.cpSync(src, cjsDest, { recursive: true });
  fs.cpSync(src, esmDest, { recursive: true });

  const timestamp = new Date().toLocaleTimeString();
  console.log(`✅ [${timestamp}] Synced types to cjs and esm`);
}

// --- debounced version ---
const debouncedCopy = debounce(copyTypes, 500);

// --- initial sync ---
copyTypes();

// --- watch dist/types folder for changes ---
const watcher = chokidar.watch('dist/types', {
  ignoreInitial: false,
  persistent: true,
});

watcher
  .on('add', debouncedCopy)
  .on('change', debouncedCopy)
  .on('unlink', debouncedCopy)
  .on('addDir', debouncedCopy)
  .on('ready', () => {
    console.log('👀 Watching for type changes in dist/types...');
  });
