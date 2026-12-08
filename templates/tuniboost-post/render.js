// Usage: node render.js posts/<name>.json [out.png]
// Renders template.html with the JSON content to a 2160x2700 PNG (1080x1350 at 2x).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const jsonPath = process.argv[2];
  if (!jsonPath) { console.error('Usage: node render.js posts/<name>.json [out.png]'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const out = process.argv[3] || jsonPath.replace(/\.json$/, '.png');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await page.addInitScript(d => { window.POST = d; }, data);
  await page.goto('file://' + path.resolve(__dirname, 'template.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  await browser.close();
  console.log('Saved', out);
})();
