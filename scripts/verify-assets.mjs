import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../fixtures/aleph-t04/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('asset-manifest.json',root),'utf8'));
let failures=0;
for(const file of manifest.files){try{const data=readFileSync(new URL(file.path,root));const ok=data.length===file.bytes&&createHash('sha256').update(data).digest('hex')===file.sha256;console.log(`${ok?'PASS':'FAIL'} ${file.path}`);if(!ok)failures++;}catch{console.error(`MISSING ${file.path}`);failures++;}}
console.log(`${manifest.files.length-failures}/${manifest.files.length} verified`);process.exitCode=failures?1:0;
