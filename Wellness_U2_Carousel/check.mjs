// node check.mjs  -> ตรวจข้อความ/สี/องค์ประกอบ/ล้นกรอบ ทุกหน้า ทุกขนาด
import { chromium } from 'playwright';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = dirname(fileURLToPath(import.meta.url));
const ws = JSON.parse(readFileSync(join(ROOT, 'worksheet.json'), 'utf8'));
const SIZES = { '4x5': [1080, 1350], '9x16': [1080, 1920], '1x1': [1080, 1080] };
const norm = s => s.replace(/\s+/g, ' ').trim();
const opts = {}; for (const p of [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium']) if (p && existsSync(p)) opts.executablePath = p;
const b = await chromium.launch(opts);
let fails = 0; const log = (ok, m) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); };
for (const [size, [w, h]] of Object.entries(SIZES)) {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  for (let i = 1; i <= 8; i++) {
    await pg.goto(pathToFileURL(join(ROOT, 'pages', `p${i}.html`)).href + `?size=${size}`);
    await pg.evaluate(() => document.fonts.ready);
    const r = await pg.evaluate(() => {
      const txt = document.body.innerText;
      const cs = getComputedStyle(document.body); const bg = cs.backgroundColor;
      const pad = getComputedStyle(document.querySelector('.page'));
      const box = { l: parseFloat(pad.paddingLeft), t: parseFloat(pad.paddingTop), r: innerWidth - parseFloat(pad.paddingRight), b: innerHeight - parseFloat(pad.paddingBottom) };
      const issues = [], pairs = new Set();
      const effBg = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; } return 'rgb(255, 255, 255)'; };
      for (const el of document.querySelectorAll('.page *')) {
        if (el.closest('.ghost')) continue;
        const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (!own) continue;
        pairs.add(getComputedStyle(el).color + '|' + effBg(el));
        const rc = el.getBoundingClientRect();
        if (rc.left < box.l - 12 || rc.right > box.r + 12 || rc.top < box.t - 2 || rc.bottom > box.b + 2) issues.push(`นอก safe area: "${el.textContent.trim().slice(0, 24)}" ${Math.round(rc.left)},${Math.round(rc.top)}-${Math.round(rc.right)},${Math.round(rc.bottom)}`);
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') issues.push(`ล้นแนวนอน: "${el.textContent.trim().slice(0, 24)}"`);
      }
      return { txt, bg, issues, pairs: [...pairs],
        pill: document.querySelector('.pill')?.textContent, brand: document.querySelector('.brand')?.innerText, fine: document.querySelector('.fine')?.textContent };
    });
    const T = norm(r.txt), tag = `${size} p${i}`;
    const exp = [...ws.pages[i], i === 8 ? ws.fine8 : ws.fine17];
    const miss = exp.filter(e => !T.includes(norm(e)));
    log(!miss.length, `${tag} ข้อความครบตามใบงาน${miss.length ? ' ขาด: ' + miss.join(' | ') : ''}`);
    const bad = ws.forbidden.filter(f => T.includes(f)); log(!bad.length, `${tag} ไม่มีคำต้องห้าม${bad.length ? ': ' + bad : ''}`);
    log(r.pill === `0${i} / ${i === 8 ? 'PLAN' : 'WELLNESS'}` && /Prepare with Pair/.test(r.brand) && norm(r.brand).includes(`No. 0${i} — 08`) && !!r.fine, `${tag} pill "${r.pill}" + Prepare with Pair + No. 0${i} — 08 + บรรทัดที่มา`);
    const RED = 'rgb(232, 61, 61)', YEL = 'rgb(246, 228, 155)';
    const badc = r.pairs.filter(p => p === `${RED}|rgb(16, 42, 86)` || p === `${YEL}|rgb(247, 242, 232)`);
    log(!badc.length, `${tag} สี: ไม่มีตัวแดงบนน้ำเงิน / ตัวเหลืองบนครีม (ตรวจกับพื้นจริงใต้ตัวอักษร)${badc.length ? ' → ' + badc : ''}`);
    log(!r.issues.length, `${tag} ไม่ล้นการ์ด/safe area${r.issues.length ? ' → ' + r.issues.join(' ; ') : ''}`);
  }
  await pg.close();
}
await b.close();
for (const d of ['Output', 'Output/_preview']) { const p = join(ROOT, d); if (existsSync(p)) for (const f of readdirSync(p).filter(f => f.endsWith('.png') && f.startsWith('Wellness'))) { const mb = statSync(join(p, f)).size / 1048576; if (mb > 3) log(false, `${d}/${f} ${mb.toFixed(2)} MB > 3 MB`); } }
console.log(fails ? `\n${fails} รายการไม่ผ่าน` : '\nผ่านทุกข้อ');
