// อ่าน ?size=4x5|9x16|1x1 แล้วตั้งให้ <html>
document.documentElement.dataset.size = new URLSearchParams(location.search).get('size') || '4x5';
