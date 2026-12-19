// Turns the results of measure.mjs into a markdown table, smallest first, against the app without a UI library.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dir = process.argv[2];
const all = [];
for (const file of (await readdir(dir)).filter(file => file.endsWith('.json')))
    all.push(JSON.parse(await readFile(join(dir, file), 'utf8')));
all.sort((a, b) => a.bytes - b.bytes);
const results = all.filter(result => !result.site);

const baseline = results.find(result => result.name === 'Pure.Blazor');
const mb = bytes => `${(bytes / 1e6).toFixed(2)} MB`;
const diff = bytes => `${bytes < 0 ? '-' : '+'}${mb(Math.abs(bytes))}`;

console.log('| Sample | Transferred | Diff |');
console.log('|---|---:|---:|');
for (const result of results)
    console.log(`| ${result.name}${!result.rendered ? ' (did not render)' : result.interactive ? '' : ' (counter did not respond)'} | ${mb(result.bytes)} | ${!baseline || result === baseline ? 'N/A' : diff(result.bytes - baseline.bytes)} |`);

for (const site of all.filter(result => result.site))
    console.log(`\n${site.name}: ${mb(site.bytes)}`);

for (const result of all) {
    console.log(`\n<details><summary>${result.name}: ${result.files.length} files</summary>\n`);
    console.log('| Bytes | Encoding | File |');
    console.log('|---:|---|---|');
    for (const file of result.files) console.log(`| ${file.bytes} | ${file.encoding} | ${file.url} |`);
    if (result.errors.length) {
        console.log('\nErrors:\n');
        for (const error of result.errors) console.log(`- ${error.replaceAll('\n', ' ')}`);
    }
    console.log('\n</details>');
}
