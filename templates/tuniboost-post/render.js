// Usage: node render.js posts/<name>.json [out.png] [--story]
// Post: 1080x1350 (4:5). With --story: 1080x1920 (9:16). Saved at 2x.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const story = process.argv.includes('--story');
  const args = process.argv.slice(2).filter(a => a !== '--story');
  const jsonPath = args[0];
  if (!jsonPath) { console.error('Usage: node render.js posts/<name>.json [out.png]'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const out = args[1] || jsonPath.replace(/\.json$/, story ? '-story.png' : '.png');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: story ? 1920 : 1350 }, deviceScaleFactor: 2 });
  await page.addInitScript(([d, f]) => { window.POST = d; window.FORMAT = f; }, [data, story ? 'story' : 'post']);
  await page.goto('file://' + path.resolve(__dirname, 'template.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  await browser.close();
  console.log('Saved', out);
})();
