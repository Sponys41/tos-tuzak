import { KATEGORILER } from './kategoriler.js';
const sade = (m) => String(m).normalize('NFKC').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

// Modele güvenilmez. Şemaya uymayan, listede olmayan veya sayfada bulunmayan her şey elenir ve sayılır.
export function dogrula(ham, cumleler) {
  let v = ham;
  if (typeof v === 'string') { try { v = JSON.parse(v.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { return { gecerli: false, bulgular: [], elenen: [{ neden: 'JSON okunamadı' }] }; } }
  if (!v || typeof v !== 'object' || !Array.isArray(v.bulgular)) return { gecerli: false, bulgular: [], elenen: [{ neden: 'Şemaya uymuyor' }] };
  const bulgular = [], elenen = [], harita = new Map(cumleler.map((c) => [c.id, c.metin])), gorulen = new Set();
  for (const b of v.bulgular.slice(0, 200)) {
    const ele = (neden) => elenen.push({ neden, bulgu: b });
    if (!b || typeof b !== 'object') { ele('Bulgu nesne değil'); continue; }
    if (!Object.hasOwn(KATEGORILER, String(b.kategori))) { ele('Bilinmeyen kategori'); continue; }
    if (!Number.isInteger(b.cumle_id) || !harita.has(b.cumle_id)) { ele('Olmayan cümle numarası'); continue; }
    if (typeof b.alinti !== 'string' || sade(b.alinti).length < 12) { ele('Alıntı yok'); continue; }
    const tam = harita.get(b.cumle_id);
    if (!sade(tam).includes(sade(b.alinti))) { ele('Alıntı metinde yok'); continue; }
    const guven = typeof b.guven === 'number' && b.guven >= 0 && b.guven <= 1 ? b.guven : 0;
    const anahtar = `${b.kategori}:${b.cumle_id}`;
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    bulgular.push({ kategori: b.kategori, cumle_id: b.cumle_id, alinti: tam, guven, kaynak: 'model' }); // ekrana modelin değil sayfanın cümlesi gider
  }
  return { gecerli: true, bulgular, elenen };
}
