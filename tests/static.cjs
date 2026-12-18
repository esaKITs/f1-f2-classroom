const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const site = process.argv[2] || '.';
const read = (file) => fs.readFileSync(path.join(site, file), 'utf8');
const html = read('index.html');
assert(html.includes('esaKITs — Enhanced Smart AI Kits'));
assert(html.includes('Copyright 2026 Tetsuya Esaki / esaKITs'));
assert(html.includes('<meta name="referrer" content="no-referrer"'));
assert(read('firebase-config.js').includes('esakits-f1-f2-classroom'));
const title = html.match(/<title>([^<]+)<\/title>/)[1];
assert(read('README.md').includes(title));
const version = title.split(' ').at(-1);
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
assert.equal(new Set(ids).size, ids.length);
assert(read('i18n.js').includes('f1f2LangToggle'));
ids.push('f1f2LangToggle');
for (const [, url] of html.matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="([^"]+)"/g)) {
  if (url.startsWith('https://')) continue;
  const [name, query] = url.split('?');
  assert.equal(query, 'v=' + version.substring(1));
  const content = read(name);
  assert(content.length > 0);
  if (name.endsWith('.js'))
    for (const [, id] of content.matchAll(/\$\(['"]([a-zA-Z0-9]+)['"]\)/g)) {
      assert(ids.includes(id), name + ' missing #' + id);
    }
}
const rules = JSON.parse(read('firebase-database.rules.json')).rules;
assert(!rules['.read'] && !rules['.write']);
assert(rules.sessions.$sid['.write'].includes('recoveryKey'));
console.log(title, 'static site OK');
