import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = p => fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {version}=JSON.parse(read('version.json'));
assert.match(version,/^\d+\.\d+\.\d+$/);
const release=JSON.parse(read('release.json'));
assert.equal(release.version,version);assert.equal(release.channel,'staging');assert.ok(release.notes.length);
for(const [file,pattern] of [['sw.js',/const VERSION = "([\d.]+)"/],['js/environment.js',/APP_VERSION = '([\d.]+)'/],['js/journey.js',/appVersion: '([\d.]+)'/],['index.html',/Offline Bible · ([\d.]+)/],['index.html',/nl-about-version">([\d.]+)/],['js/updates.js',/nl-release-notes-version">([\d.]+)/]]) assert.equal(read(file).match(pattern)?.[1],version,file);
console.log('Release identifiers consistent:',version);
