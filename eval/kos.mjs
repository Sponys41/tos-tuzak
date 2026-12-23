// Kullanım: npm run eval   |  Modelle: LLM_URL=... LLM_MODEL=... LLM_ANAHTAR=... npm run eval
import { readFile, writeFile } from 'node:fs/promises';
import { incele } from '../uzanti/motor/rapor.js';
import { markdownSil, parcala } from '../uzanti/motor/parcala.js';
import { modelKur } from '../uzanti/motor/model.js';
import { KATEGORI_ADLARI, KATEGORILER } from '../uzanti/motor/kategoriler.js';
const e = process.env;
const model = e.LLM_URL && e.LLM_ANAHTAR ? modelKur({ url: e.LLM_URL, model: e.LLM_MODEL, anahtar: e.LLM_ANAHTAR }) : null;

async function olc(etiketDosyasi, klasor) {
  const s = [], t = { D: 0, K: 0, Y: 0, A: 0 };
  for (const [ad, etiket] of Object.entries(JSON.parse(await readFile(new URL(etiketDosyasi, import.meta.url))).belgeler)) {
    const metin = markdownSil(await readFile(new URL(`${klasor}/${ad}.md`, import.meta.url), 'utf8')), cumleler = parcala(metin);
    for (const [k, a] of Object.entries(etiket)) if (!cumleler.some((c) => c.metin.includes(a))) throw new Error(`Altın etiket metinde yok: ${ad}/${k}`);
    const bas = performance.now(), r = await incele(metin, { model }), ms = performance.now() - bas;
    const bulunan = new Map(r.maddeler.filter((m) => m.kesin).map((m) => [m.kategori, m]));
    const yakalanan = Object.keys(etiket).filter((k) => bulunan.has(k)), kacan = Object.keys(etiket).filter((k) => !bulunan.has(k)), yanlis = [...bulunan.keys()].filter((k) => !etiket[k]);
    const dogruYer = yakalanan.filter((k) => bulunan.get(k).alintilar.some((x) => x.metin.includes(etiket[k])));
    t.D += yakalanan.length; t.K += kacan.length; t.Y += yanlis.length; t.A += dogruYer.length;
    s.push({ ad, r, etiket, yakalanan, kacan, yanlis, dogruYer, ms, n: cumleler.length });
  }
  return { s, ...t };
}
const y = (a, b) => (b ? `%${((100 * a) / b).toFixed(1).replace('.', ',')}` : '-'), adlar = (l) => l.map((k) => KATEGORILER[k].ad).join(', ') || '-';
const bolum = (b, not, { s, D, K, Y, A }) => `## ${b}

${not}

| Ölçü | Sonuç |
|---|---|
| Yakalanan madde türü | ${D} / ${D + K} (${y(D, D + K)}) |
| Kaçırılan | ${K} |
| Yanlış alarm | ${Y} |
| Kesinlik | ${y(D, D + Y)} |
| Beklenen cümleyi de gösteren | ${A} / ${D} (${y(A, D)}) |

| Metin | Cümle | Skor | Yakalanan | Kaçırılan | Yanlış alarm |
|---|---|---|---|---|---|
${s.map((x) => `| ${x.ad} | ${x.n} | ${x.r.skor} | ${x.yakalanan.length} | ${adlar(x.kacan)} | ${adlar(x.yanlis)} |`).join('\n')}

Hatalar:

${s.flatMap((x) => [...x.kacan.map((k) => `- Kaçtı, **${x.ad}**, ${KATEGORILER[k].ad}: "...${x.etiket[k]}..."`), ...x.yanlis.map((k) => `- Yanlış alarm, **${x.ad}**, ${KATEGORILER[k].ad}: "${x.r.maddeler.find((m) => m.kategori === k).alintilar[0].metin.slice(0, 220)}"`), ...x.yakalanan.filter((k) => !x.dogruYer.includes(k)).map((k) => `- Yer hatası, **${x.ad}**, ${KATEGORILER[k].ad}: tür doğru, beklenen cümle listede yok.`)]).join('\n') || '- Yok.'}
`;
const kor = await olc('altin-kor.json', 'kor'), gel = await olc('altin.json', 'metinler');
const md = `# Eval raporu

Kip: **${model ? `kural ve model (${e.LLM_MODEL})` : 'yalnızca kural (LLM kullanılmadı)'}**. En yavaş belge ${Math.max(...[...kor.s, ...gel.s].map((x) => x.ms)).toFixed(0)} ms sürdü.

${bolum('Kör test: asıl sonuç', 'Kurallar yazılırken görülmeyen 5 gerçek metin. Etiketler ilk çalıştırmadan önce commit edildi, kurallar bu sonuçlara bakılarak düzeltilmedi.', kor)}
${bolum('Geliştirme seti', 'Kurallar bu 5 gerçek metin okunarak yazıldı. Yüksek sonuç beklenir ve başarı kanıtı sayılmaz.', gel)}`;
await writeFile(new URL('../eval_report.md', import.meta.url), md); console.log(md);
