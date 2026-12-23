// Kullanım: npm run eval   |  Modelle: LLM_URL=... LLM_MODEL=... LLM_ANAHTAR=... npm run eval
import { readFile, writeFile } from 'node:fs/promises';
import { incele } from '../uzanti/motor/rapor.js';
import { markdownSil, parcala } from '../uzanti/motor/parcala.js';
import { modelKur } from '../uzanti/motor/model.js';
import { KATEGORI_ADLARI, KATEGORILER } from '../uzanti/motor/kategoriler.js';
const altin = JSON.parse(await readFile(new URL('altin.json', import.meta.url))).belgeler, e = process.env;
const model = e.LLM_URL && e.LLM_ANAHTAR ? modelKur({ url: e.LLM_URL, model: e.LLM_MODEL, anahtar: e.LLM_ANAHTAR }) : null;
const s = []; let D = 0, K = 0, Y = 0, A = 0;
for (const [ad, etiket] of Object.entries(altin)) {
  const metin = markdownSil(await readFile(new URL(`metinler/${ad}.md`, import.meta.url), 'utf8')), cumleler = parcala(metin);
  for (const [k, a] of Object.entries(etiket)) if (!cumleler.some((c) => c.metin.includes(a))) throw new Error(`Altın etiket metinde yok: ${ad}/${k}`);
  const t = performance.now(), r = await incele(metin, { model }), ms = performance.now() - t;
  const bulunan = new Map(r.maddeler.filter((m) => m.kesin).map((m) => [m.kategori, m]));
  const yakalanan = Object.keys(etiket).filter((k) => bulunan.has(k)), kacan = Object.keys(etiket).filter((k) => !bulunan.has(k)), yanlis = [...bulunan.keys()].filter((k) => !etiket[k]);
  const dogruYer = yakalanan.filter((k) => bulunan.get(k).alintilar.some((x) => x.metin.includes(etiket[k])));
  D += yakalanan.length; K += kacan.length; Y += yanlis.length; A += dogruYer.length;
  s.push({ ad, r, yakalanan, kacan, yanlis, dogruYer, ms, n: cumleler.length });
}
const y = (a, b) => (b ? `%${((100 * a) / b).toFixed(1).replace('.', ',')}` : '-'), adlar = (l) => l.map((k) => KATEGORILER[k].ad).join(', ') || '-';
const md = `# Eval raporu

Kip: **${model ? `kural ve model (${e.LLM_MODEL})` : 'yalnızca kural (LLM kullanılmadı)'}**

| Ölçü | Sonuç |
|---|---|
| Yakalanan madde türü | ${D} / ${D + K} (${y(D, D + K)}) |
| Kaçırılan | ${K} |
| Yanlış alarm | ${Y} |
| Kesinlik | ${y(D, D + Y)} |
| Beklenen cümleyi de gösteren | ${A} / ${D} (${y(A, D)}) |

| Metin | Cümle | Skor | Yakalanan | Kaçırılan | Yanlış alarm | Süre |
|---|---|---|---|---|---|---|
${s.map((x) => `| ${x.ad} | ${x.n} | ${x.r.skor} | ${x.yakalanan.length} | ${adlar(x.kacan)} | ${adlar(x.yanlis)} | ${x.ms.toFixed(0)} ms |`).join('\n')}

## Yanlış alarm ve yer hataları

${s.flatMap((x) => [...x.yanlis.map((k) => `- **${x.ad}**, ${KATEGORILER[k].ad}: "${x.r.maddeler.find((m) => m.kategori === k).alintilar[0].metin.slice(0, 220)}"`), ...x.yakalanan.filter((k) => !x.dogruYer.includes(k)).map((k) => `- **${x.ad}**, ${KATEGORILER[k].ad}: tür doğru ama beklenen cümle listede yok.`)]).join('\n') || 'Yok.'}
`;
await writeFile(new URL('../eval_report.md', import.meta.url), md); console.log(md);
