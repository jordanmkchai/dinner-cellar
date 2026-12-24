import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const manifest = JSON.parse(await readFile(path.join(root, 'TEMPLATE-MANIFEST.json'), 'utf8'));
const errors = [];
for (const [name, expected] of Object.entries(manifest.files)) {
  const target = path.resolve(root, name);
  if (!target.startsWith(root + path.sep) && target !== root) { errors.push(name + ': unsafe path'); continue; }
  try {
    if (!(await stat(target)).isFile()) throw new Error('not a file');
    const hash = createHash('sha256').update(await readFile(target)).digest('hex');
    if (hash !== expected) errors.push(name + ': hash mismatch');
  } catch { errors.push(name + ': missing or unreadable'); }
}
console.log(JSON.stringify({ version: manifest.version, checked: Object.keys(manifest.files).length, errors }, null, 2));
if (errors.length) process.exitCode = 1;
