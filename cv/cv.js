// CV-only progressive enhancement; the academic record is readable without JavaScript.
const printButton = document.getElementById('cv-print');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());
const download = document.getElementById('cv-download');
async function enablePdf(){
  try {
    const base = new URL('../', import.meta.url);
    const res = await fetch(new URL('data/profile.json', base));
    if (!res.ok) return;
    const profile = await res.json();
    // Only allow an explicit PDF inside this public site. No guessed or external downloads.
    if (typeof profile.cv !== 'string' || !profile.cv.trim()) return;
    const url = new URL(profile.cv, base);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || !/\.pdf$/i.test(url.pathname)) return;
    const check = await fetch(url, {method:'HEAD'});
    if (!check.ok || !(check.headers.get('content-type') || '').toLowerCase().includes('application/pdf')) return;
    download.href = url.href;
    download.setAttribute('download', 'Jiwoung-Kang-CV.pdf');
    download.hidden = false;
  } catch { /* Optional attachment unavailable; keep the web CV and print action. */ }
}
enablePdf();
