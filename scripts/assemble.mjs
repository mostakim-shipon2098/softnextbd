// Combines the public website (static pages in the repo root, served at /) with the built portal app (served at /login and /portal).
import fs from 'node:fs';
const d = 'client/dist', site = ['index.html', 'services.html', 'products.html', 'clients.html', 'about.html', 'contact.html', 'site.css', 'site.js', 'shots.js', 'robots.txt', 'sitemap.xml', 'content.default.json'];
fs.renameSync(d + '/index.html', d + '/portal.html');
for (const f of site) fs.copyFileSync(f, d + '/' + f);
console.log('Assembled: website pages at /, portal at /login and /portal');
