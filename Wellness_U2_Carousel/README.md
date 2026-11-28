# Wellness_U2_Carousel — Prepare with Pair

ชุดภาพ 8 หน้า "6 อย่างที่ประกันสุขภาพจ่ายได้ แม้ไม่ป่วย" ขนาด IG 4:5, TikTok 9:16, FB 1:1

## ครั้งแรก
1. ติดตั้ง Node 18+ (Windows: `winget install OpenJS.NodeJS.LTS`)
2. ในโฟลเดอร์นี้: `npm install` แล้ว `npx playwright install chromium`

## แก้ข้อความแล้ว render ใหม่
1. เปิด `pages\p1.html` … `pages\p8.html` แก้ข้อความในแท็กได้ตรง ๆ (ตัวเล็ก/ที่มาอยู่ใน `<p class="fine">`)
2. สี/ฟอนต์ทั้งชุดอยู่ที่ `styles\tokens.css` · ขนาดตัวอักษรและ safe area ต่อขนาดภาพอยู่ที่ `styles\layout.css`
3. ถ้าแก้ข้อความ ให้แก้ `worksheet.json` ให้ตรงด้วย แล้วรัน `node check.mjs` (ตรวจข้อความตรงใบงาน, คำต้องห้าม, pill/เลขหน้า, สี, ล้นกรอบ)
4. รัน
   - `node render.mjs preview` → ภาพตรวจทานใน `Output\_preview\` + `Output\contact-sheet.png`
   - `node render.mjs` → export จริงทุกขนาดลง `Output\`
   - `node render.mjs 4x5` → export เฉพาะขนาด (4x5 / 9x16 / 1x1)

ไฟล์ที่ได้: `Output\Wellness_U2_Carousel_p01_4x5.png` … `_p08_1x1.png`

ดูหน้าเดียวในเบราว์เซอร์: เปิด `pages\p3.html?size=9x16`

## โครงไฟล์
- `pages\` 8 หน้า · `styles\tokens.css` สี/ฟอนต์ · `styles\layout.css` เลย์เอาต์ · `icons\*.svg` ไอคอนวาดเอง
- `fonts\` IBM Plex Sans Thai (Medium/Bold), DM Serif Display — ทั้งคู่เป็นฟอนต์ OFL (ไฟล์สัญญาอยู่ในโฟลเดอร์)
