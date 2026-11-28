// ตัดบรรทัดเฉพาะที่ช่องว่าง: แตกข้อความใน [data-wrap] เป็นก้อนที่ห้ามตัดกลางคำ
document.querySelectorAll('[data-wrap]').forEach(el => {
  const parts = el.textContent.trim().split(/( +)/);
  el.textContent = '';
  for (const p of parts) {
    if (/^ +$/.test(p)) el.append(' ');
    else { const s = document.createElement('span'); s.className = 'nw'; s.textContent = p; el.append(s); }
  }
});
