// Combines the public website (repo root index.html, served at /) with the built portal app (served at /login and /portal).
import fs from 'node:fs';
const d = 'client/dist';
fs.renameSync(d + '/index.html', d + '/portal.html'); fs.copyFileSync('index.html', d + '/index.html');
console.log('Assembled: / = website, /login and /portal = business portal');
