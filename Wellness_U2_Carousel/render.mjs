// node render.mjs            -> export ทุกขนาดลง Output\  + contact-sheet.png
// node render.mjs preview    -> render ลง Output\_preview\ + contact-sheet.png (ไว้ให้แพร์ตรวจก่อน)
// node render.mjs 4x5        -> export เฉพาะขนาดที่ระบุ (4x5 / 9x16 / 1x1)
import { chromium } from 'playwright';
import { mkdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const NAME = 'Wellness_U2_Carousel';
const PAGES = 8;
const SIZES = { '4x5': [1080, 1350], '9x16': [1080, 1920], '1x1': [1080, 1080] };
const args = process.argv.slice(2);
const preview = args.includes('preview');
const sizes = args.filter(a => SIZES[a]).length ? args.filter(a => SIZES[a]) : Object.keys(SIZES);
const outDir = join(ROOT, 'Output', preview ? '_preview' : '');
mkdirSync(outDir, { recursive: true });

// ใช้ Chromium ที่ติดตั้งในเครื่อง ถ้า Playwright หา browser ของตัวเองไม่เจอ
const launchOpts = {};
for (const p of [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium']) if (p && existsSync(p)) launchOpts.executablePath = p;
const browser = await chromium.launch(launchOpts);

const made = [];
for (const size of sizes) {
  const [w, h] = SIZES[size];
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  for (let i = 1; i <= PAGES; i++) {
    const url = pathToFileURL(join(ROOT, 'pages', `p${i}.html`)).href + `?size=${size}`;
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; })));
    });
    const file = join(outDir, `${NAME}_p${String(i).padStart(2, '0')}_${size.replace('x', 'x')}.png`);
    await page.screenshot({ path: file, type: 'png' });
    const mb = statSync(file).size / 1048576;
    if (mb > 3) console.warn(`!! ${file} ใหญ่ ${mb.toFixed(2)} MB (เกิน 3 MB)`);
    made.push({ size, i, file });
    console.log(`${size} p${i}  ${mb.toFixed(2)} MB`);
  }
  await page.close();
}

// contact sheet: แถวละขนาด
const rows = sizes.map(s => `<div class="row"><div class="lab">${s}</div>${made.filter(m => m.size === s)
  .map(m => `<figure><img src="${pathToFileURL(m.file).href}"><figcaption>p${m.i}</figcaption></figure>`).join('')}</div>`).join('');
const sheetHtml = join(ROOT, 'Output', '_contact.html');
writeFileSync(sheetHtml, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:30px;background:#ddd;font:20px sans-serif;width:fit-content}
.row{display:flex;gap:16px;align-items:flex-end;margin-bottom:26px}.lab{width:70px;font-weight:bold}
figure{margin:0;text-align:center}img{height:360px;display:block;box-shadow:0 2px 6px #0003}figcaption{margin-top:6px}</style>${rows}`);
const sp = await browser.newPage({ viewport: { width: 800, height: 600 } });
await sp.goto(pathToFileURL(sheetHtml).href, { waitUntil: 'load' });
await sp.screenshot({ path: join(ROOT, 'Output', 'contact-sheet.png'), fullPage: true });
await browser.close();
console.log('contact-sheet.png done');
