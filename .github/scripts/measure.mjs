// Adds up the bytes a first visit transfers: the number DevTools shows as "transferred".
import { mkdir, writeFile } from 'node:fs/promises';

process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = '1';
const { chromium } = await import('playwright-core');

const [url, name] = process.argv.slice(2);
const site = process.argv.includes('--site');
await mkdir('results', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

const responses = new Map();
const files = [];
cdp.on('Network.responseReceived', e => responses.set(e.requestId, e.response));
cdp.on('Network.loadingFinished', e => {
    const response = responses.get(e.requestId);
    if (!response || response.fromServiceWorker) return;
    const encoding = Object.entries(response.headers).find(([key]) => key.toLowerCase() === 'content-encoding')?.[1] ?? '';
    files.push({ url: response.url, encoding, bytes: e.encodedDataLength });
});

// A service worker, such as the one bitplatform.dev installs, downloads files the page's own requests don't show.
let pending = 0, lastActivity = 0;
context.on('request', request => request.serviceWorker() && (pending++, lastActivity = Date.now()));
context.on('requestfailed', request => request.serviceWorker() && (pending--, lastActivity = Date.now()));
context.on('requestfinished', async request => {
    if (!request.serviceWorker()) return;
    const sizes = await request.sizes();
    const response = await request.response();
    files.push({ url: request.url(), encoding: response?.headers()['content-encoding'] ?? '', bytes: sizes.responseHeadersSize + sizes.responseBodySize });
    pending--;
    lastActivity = Date.now();
});

const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));

let rendered = true;
await page.goto(url);
if (!site) {
    try {
        await page.getByText('Counter').first().waitFor({ timeout: 120_000 });
    } catch {
        rendered = false;
    }
}
await page.waitForLoadState('networkidle');
await page.waitForTimeout(5_000);
const deadline = Date.now() + 180_000;
while (Date.now() < deadline && (pending > 0 || Date.now() - lastActivity < 10_000)) await page.waitForTimeout(500);
await page.screenshot({ path: `results/${name}.png`, fullPage: true });

files.sort((a, b) => b.bytes - a.bytes);
const bytes = files.reduce((sum, file) => sum + file.bytes, 0);

let interactive = site;
if (rendered && !site) {
    try {
        await page.getByText('Counter: 0').first().click({ timeout: 10_000 });
        await page.getByText('Counter: 1').first().waitFor({ timeout: 10_000 });
        interactive = true;
    } catch { }
}
await browser.close();

await writeFile(`results/${name}.json`, JSON.stringify({ name, site, rendered, interactive, bytes, files, errors }, null, 2));

console.log(`${name}: ${(bytes / 1e6).toFixed(2)} MB in ${files.length} files${rendered ? '' : ', the page did not render'}${!rendered || interactive ? '' : ', its counter did not respond'}`);
for (const file of files) console.log(`${String(file.bytes).padStart(10)}  ${file.encoding.padEnd(4)}  ${file.url}`);
for (const error of errors) console.log(`error: ${error}`);
if (!interactive) process.exitCode = 1;
