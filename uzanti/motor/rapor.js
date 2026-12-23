import { KATEGORILER, KATEGORI_ADLARI } from './kategoriler.js';
import { kuralTara, enjeksiyonBul } from './kurallar.js';
import { parcala } from './parcala.js';
import { dogrula } from './dogrula.js';
export const EN_AZ_GUVEN = 0.6;

export async function incele(metin, { model = null } = {}) {
  const cumleler = parcala(metin), supheli = enjeksiyonBul(cumleler), yasak = new Set(supheli.map((c) => c.id));
  // Yapay zekâya seslenen cümleler modele hiç gönderilmez.
  const temiz = cumleler.filter((c) => !yasak.has(c.id));
  const kural = kuralTara(temiz);
  let modelSonuc = null, uyari = null;
  if (model) {
    try { modelSonuc = dogrula(await model(temiz), temiz); if (!modelSonuc.gecerli) uyari = 'Modelin yanıtı kurala uymadı, yalnızca kural taraması gösteriliyor.'; }
    catch (h) { uyari = `Modele ulaşılamadı (${h.message}). Yalnızca kural taraması gösteriliyor.`; }
  }
  const maddeler = [];
  for (const kategori of KATEGORI_ADLARI) {
    const k = kural.filter((b) => b.kategori === kategori), m = (modelSonuc?.bulgular ?? []).filter((b) => b.kategori === kategori);
    if (!k.length && !m.length) continue;
    const alintilar = [...new Map([...k, ...m].map((b) => [b.cumle_id, b.alinti])).entries()].map(([cumle_id, a]) => ({ cumle_id, metin: a }));
    // Kuralın bulduğu kesin sayılır. Yalnızca modelin, düşük güvenle söylediği "emin değilim" bölümüne gider ve skoru artırmaz.
    const kesin = k.length > 0 || m.some((b) => b.guven >= EN_AZ_GUVEN);
    maddeler.push({ kategori, ...KATEGORILER[kategori], alintilar, kesin, kaynak: [k.length && 'kural', m.length && 'model'].filter(Boolean) });
  }
  const skor = skorla(maddeler);
  return { skor, seviye: seviye(skor), maddeler: maddeler.sort((a, b) => b.agirlik - a.agirlik), manipulasyon: supheli.map((c) => c.metin), elenen: modelSonuc?.elenen ?? [], uyari, cumleSayisi: cumleler.length, sozlesmeMi: sozlesmeMi(cumleler), kip: modelSonuc?.gecerli ? 'kural ve model' : 'kural' };
}
const TOPLAM = Object.values(KATEGORILER).reduce((t, k) => t + k.agirlik, 0);
export const skorla = (maddeler) => Math.round((100 * maddeler.filter((m) => m.kesin).reduce((t, m) => t + m.agirlik, 0)) / TOPLAM);
export const seviye = (s) => (s >= 60 ? 'yüksek' : s >= 30 ? 'orta' : 'düşük');
function sozlesmeMi(c) {
  const t = c.map((x) => x.metin).join(' ');
  return c.length >= 8 && (t.match(/\b(?:terms|agreement|privacy|liab\w+|subscription|sözleşme\w*|koşul\w*|gizlilik|yükümlü\w*|abonelik\w*)\b/gi) ?? []).length >= 5;
}
