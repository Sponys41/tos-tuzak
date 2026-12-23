// Sayfaya yalnızca okumak ve vurgulamak için girer. Görünmeyen metni almaz: gizli talimatların çoğu böyle saklanır.
export function sayfayiOku() {
  const GEC = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'NAV', 'FOOTER', 'BUTTON', 'SELECT', 'TEXTAREA', 'SVG', 'IFRAME']);
  const BLOK = /^(P|DIV|LI|H[1-6]|SECTION|ARTICLE|TD|TH|TR|DT|DD|BLOCKQUOTE|BR|UL|OL|TABLE|MAIN)$/;
  const parca = []; let gizli = 0;
  const gorunur = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility !== 'visible' || +s.opacity < 0.05 || parseFloat(s.fontSize) < 3 || el.getAttribute('aria-hidden') === 'true') return false;
    const k = el.getBoundingClientRect();
    if (s.position !== 'static' && (k.right + scrollX < 0 || k.bottom + scrollY < 0)) return false;
    if (s.overflow !== 'visible' && el.childNodes.length && (k.width < 3 || k.height < 3)) return false;
    return true;
  };
  const rgb = (r) => (r.match(/[\d.]+/g) ?? []).map(Number);
  const okunmaz = (el) => { // yazı rengi zeminle aynıysa insan göremez
    const y = rgb(getComputedStyle(el).color); if (y[3] === 0) return true;
    for (let a = el; a; a = a.parentElement) { const z = rgb(getComputedStyle(a).backgroundColor); if (z.length && z[3] !== 0) return Math.max(...[0, 1, 2].map((i) => Math.abs(z[i] - y[i]))) < 12; if (getComputedStyle(a).backgroundImage !== 'none') return false; }
    return Math.min(...y.slice(0, 3)) > 243;
  };
  (function gez(n) {
    if (n.nodeType === 3) { if (n.data.trim()) { if (okunmaz(n.parentElement)) gizli++; else parca.push(n.data.replace(/\s+/g, ' ')); } return; }
    if (n.nodeType !== 1 || GEC.has(n.tagName.toUpperCase())) return;
    if (!gorunur(n)) { if (n.textContent.trim()) gizli++; return; }
    const blok = BLOK.test(n.tagName); if (blok) parca.push('\n');
    n.childNodes.forEach(gez); if (blok) parca.push('\n');
  })(document.querySelector('main, article, [role=main]') ?? document.body);
  return { baslik: document.title, adres: location.href, metin: parca.join('').slice(0, 400000), gizli };
}
export function sayfadaGoster(alinti) {
  const y = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), d = []; let t = '';
  for (let n; (n = y.nextNode());) for (let i = 0; i < n.data.length; i++) { const c = /\s/.test(n.data[i]) ? ' ' : n.data[i]; if (c === ' ' && t.endsWith(' ')) continue; t += c; d.push([n, i]); }
  const i = t.indexOf(alinti.replace(/\s+/g, ' ').slice(0, 90)); if (i < 0) return false;
  const son = Math.min(i + alinti.length, d.length) - 1, r = document.createRange();
  r.setStart(...d[i]); r.setEnd(d[son][0], d[son][1] + 1);
  if (globalThis.Highlight) { CSS.highlights.set('sozlesme-tuzagi', new Highlight(r)); if (!document.getElementById('sozlesme-tuzagi')) { const s = document.createElement('style'); s.id = 'sozlesme-tuzagi'; s.textContent = '::highlight(sozlesme-tuzagi){background:#ffb300;color:#000}'; document.head.append(s); } }
  d[i][0].parentElement.scrollIntoView({ block: 'center' }); return true;
}
