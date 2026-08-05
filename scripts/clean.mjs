import { rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const targets = ['dist', 'coverage', 'playwright-report', 'test-results', '.vite'];

for (const target of targets) {
  const full = path.join(root, target);
  if (existsSync(full)) {
    rmSync(full, { recursive: true, force: true });
    console.log(`Removed ${target}/`);
  }
}

console.log('Clean complete.');
