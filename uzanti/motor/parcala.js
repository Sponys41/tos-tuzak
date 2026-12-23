// Metni numaralı cümlelere böler. Her bulgu bir cümle numarasına bağlanır; alıntı buradan alınır.
const KISALTMA = /(?:\b(?:Inc|Ltd|LLC|Corp|No|Art|Sec|vs|e\.g|i\.e|U\.S|U\.S\.A|Mr|Ms|Dr|vb|vs|bkz|md|T\.C|A\.Ş|Ltd\. Şti)|\b[A-Z])\.$/;
export function markdownSil(m) {
  return m.replace(/^---[\s\S]*?\n---\n/, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\{[%:{][^}]*\}+/g, '').replace(/<[^>\n]{1,200}>/g, '').replace(/[*_`#]+/g, '').replace(/\\/g, '');
}
export function parcala(metin) {
  const cumleler = [];
  for (const satir of String(metin).normalize('NFC').split(/\n+/)) {
    const s = satir.replace(/\s+/g, ' ').trim();
    if (!s) continue;
    let bas = 0;
    for (const m of s.matchAll(/[.!?]["”’)]*\s+(?=["“(]?[A-ZÇĞİÖŞÜ0-9])/g)) {
      const son = m.index + m[0].trimEnd().length;
      if (KISALTMA.test(s.slice(bas, m.index + 1))) continue;
      cumleler.push(s.slice(bas, son).trim()); bas = m.index + m[0].length;
    }
    if (s.slice(bas).trim()) cumleler.push(s.slice(bas).trim());
  }
  return cumleler.map((c, id) => ({ id, metin: c }));
}
