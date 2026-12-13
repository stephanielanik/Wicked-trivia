import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';

const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => entry.parentPath.replace(/^dist/, '.') + '/' + entry.name)
  .sort();
const hash = createHash('sha256');
for (const file of files) hash.update(file).update(await readFile('dist/' + file));
hash.update(await readFile(new URL(import.meta.url)));
const version = hash.digest('hex').slice(0, 16);
await writeFile('dist/sw.js', `
const prefix = 'wicked-study-shell-';
const version = prefix + '${version}';
const shell = './index.html?v=${version}';
const files = ${JSON.stringify(files.filter(file => file !== './index.html'))};
self.addEventListener('install', event => {
  // Pages can serve an older index.html from its HTTP cache during an update.
  const requests = [...files, shell].map(file => new Request(new URL(file, self.registration.scope), { cache: 'reload' }));
  event.waitUntil(caches.open(version).then(cache => cache.addAll(requests)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
  )));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || url.pathname.endsWith('/sw.js')) return;
  event.respondWith(caches.open(version).then(async cache => {
    if (event.request.mode === 'navigate') return (await cache.match(shell)) || fetch(event.request);
    return (await cache.match(event.request, { ignoreVary: true })) || fetch(event.request);
  }));
});
`);
