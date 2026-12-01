// Re-renders the quick index (work list + contact) into index.html so it shows
// without JavaScript and is readable by search engines.
// Run after ANY change to ROOMS, CONTACT, THUMBS or buildIndex():
//   node tools/prerender.js
// Uses Playwright if installed (npm i -D playwright && npx playwright install chromium),
// otherwise puppeteer-core with your own Chrome: set PUPPETEER_CORE to its path and CHROME_PATH.
const fs = require('fs'); const path = require('path');
const FILE = path.resolve(__dirname, '..', 'index.html');
async function browser() {
  try { const { chromium } = require('playwright'); return await chromium.launch(); }
  catch (e) {
    const pp = require(process.env.PUPPETEER_CORE || 'puppeteer-core');
    return pp.launch({ executablePath: process.env.CHROME_PATH, headless: 'new', args: ['--allow-file-access-from-files'] });
  }
}
(async () => {
  const b = await browser();
  const p = await b.newPage();
  if (p.setViewport) await p.setViewport({ width: 1280, height: 800 }); else await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto('file://' + FILE + '#work'); await new Promise(r => setTimeout(r, 600));
  const rooms = await p.$eval('#ix-rooms', el => el.innerHTML);
  const contact = await p.$eval('#ix-contact', el => el.innerHTML);
  let s = fs.readFileSync(FILE, 'utf8');
  s = s.replace(/<div id="ix-rooms">[\s\S]*?<\/div>\n    <div class="ix-foot">/, () => `<div id="ix-rooms">${rooms}</div>\n    <div class="ix-foot">`);
  s = s.replace(/<div class="ix-contact[^"]*" id="ix-contact">[\s\S]*?<\/div>\n    <div id="ix-rooms">/, () => `<div class="ix-contact ix-links" id="ix-contact">${contact}</div>\n    <div id="ix-rooms">`);
  fs.writeFileSync(FILE, s); await b.close(); console.log('prerendered index.html');
})();
