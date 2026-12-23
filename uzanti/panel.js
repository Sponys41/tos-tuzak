import { incele } from './motor/rapor.js';
import { modelKur } from './motor/model.js';
import { sayfayiOku, sayfadaGoster } from './sayfa.js';
const $ = (s) => document.querySelector(s), uzanti = globalThis.chrome?.scripting, sekme = Number(new URLSearchParams(location.search).get('sekme'));
const bellek = {}, depo = globalThis.chrome?.storage?.session ?? { get: async () => ({ ...bellek }), set: async (v) => void Object.assign(bellek, v), remove: async (k) => void delete bellek[k] };
// Panel uzantı dışında (demo sayfasında) da açılabilsin diye sayfa erişimi tek yerde toplanır.
const calistir = async (func, ...args) => uzanti ? (await chrome.scripting.executeScript({ target: { tabId: sekme }, func, args }))[0].result : window.parent.sayfaKopru(func.name, args);
const el = (ad, ozellik = {}, ...cocuk) => { const e = Object.assign(document.createElement(ad), ozellik); e.append(...cocuk.filter((c) => c != null)); return e; };

const ayarOku = async () => (await depo.get("ayar")).ayar ?? null;
async function baslat() {
  const kutu = $('#sonuc'); kutu.replaceChildren(el('p', { textContent: 'Sayfa okunuyor.' }));
  let sayfa;
  try { sayfa = await calistir(sayfayiOku); } catch { kutu.replaceChildren(el('p', { textContent: 'Bu sayfa okunamıyor. Sözleşmenin olduğu sekmede uzantı simgesine bas.' })); return; }
  const ayar = await ayarOku();
  if (ayar) kutu.replaceChildren(el('p', { textContent: `${ayar.model} ile inceleniyor.` }));
  ciz(await incele(sayfa.metin, { model: ayar ? modelKur({ ...ayar, cek: fetch.bind(globalThis) }) : null }), sayfa);
}
function madde(m) {
  const govde = el('div', {}, el('p', { textContent: m.aciklama }), el('p', { className: 'k', textContent: `Kontrol et: ${m.sor}` }));
  for (const a of m.alintilar.slice(0, 4)) {
    const b = el('button', { type: 'button', textContent: 'Sayfada göster' });
    b.onclick = async () => { if (!(await calistir(sayfadaGoster, a.metin))) b.textContent = 'Sayfada bulunamadı'; };
    govde.append(el('blockquote', { textContent: a.metin }), b);
  }
  if (m.alintilar.length > 4) govde.append(el('p', { className: 'k', textContent: `${m.alintilar.length - 4} benzer cümle daha var.` }));
  return el('details', {}, el('summary', {}, el('span', { textContent: m.ad }), el('small', { textContent: `${m.agirlik} puan` })), govde);
}
function ciz(r, sayfa) {
  const kesin = r.maddeler.filter((m) => m.kesin), emin = r.maddeler.filter((m) => !m.kesin), p = [];
  p.push(el('p', { className: 'k', textContent: sayfa.baslik }));
  if (!r.sozlesmeMi) p.push(el('div', { className: 'not' }, el('strong', { textContent: 'Bu sayfa sözleşmeye benzemiyor.' }), el('p', { textContent: 'Sonuç yanıltıcı olabilir. Kullanım koşulları sayfasını açıp yeniden dene.' })));
  p.push(el('div', { className: 'skor' }, el('b', { textContent: r.skor }), el('span', { textContent: `/ 100, ${r.seviye} risk` })));
  const i = el('i'); i.style.width = r.skor + '%'; p.push(el('div', { className: 'serit' }, i));
  p.push(el('p', { className: 'k', textContent: `${r.cumleSayisi} cümle tarandı (${r.kip}). Skor, bulunan madde türlerinin sabit ağırlıklarının toplamıdır.` }));
  if (r.uyari) p.push(el('div', { className: 'not', textContent: r.uyari }));
  if (r.manipulasyon.length) p.push(el('div', { className: 'not kotu' }, el('strong', { textContent: 'Bu sayfa yapay zekâyı yönlendirmeye çalışıyor' }), ...r.manipulasyon.slice(0, 3).map((m) => el('p', { textContent: `"${m}"` })), el('p', { textContent: 'Bu cümleler rapora etki etmedi.' })));
  if (sayfa.gizli) p.push(el('p', { className: 'k', textContent: `Sayfada görünmeyen ${sayfa.gizli} metin parçası okunmadı.` }));
  p.push(el('section', {}, el('h2', { textContent: `Riskli maddeler (${kesin.length})` }), ...(kesin.length ? kesin.map(madde) : [el('p', { textContent: 'Bilinen kalıplardan hiçbiri bulunmadı.' })])));
  if (emin.length) p.push(el('section', {}, el('h2', { textContent: `Emin değilim (${emin.length})` }), el('p', { className: 'k', textContent: 'Model bunları düşük güvenle işaretledi. Skora eklenmedi.' }), ...emin.map(madde)));
  p.push(el('div', { className: 'not' }, el('strong', { textContent: 'Listede olmayan madde güvenli demek değildir.' }), el('p', { textContent: r.kip === 'kural' ? 'Şu an yalnızca bilinen kelime kalıpları aranıyor, farklı yazılmış bir madde kaçabilir.' : 'Model de madde kaçırabilir.' }), r.elenen.length ? el('p', { textContent: `Alıntısı doğrulanamayan ${r.elenen.length} model iddiası gösterilmedi.` }) : null));
  $('#sonuc').replaceChildren(...p);
}
$('#ayarDugme').onclick = async () => { const f = $('#ayar'); f.hidden = !f.hidden; $('#ayarDugme').setAttribute('aria-expanded', !f.hidden); const a = await ayarOku(); if (a) for (const k of ['url', 'model', 'anahtar']) f[k].value = a[k]; };
$('#ayar').onsubmit = async (o) => {
  o.preventDefault(); const f = o.target, a = { url: f.url.value.trim(), model: f.model.value.trim(), anahtar: f.anahtar.value.trim() };
  if (!a.url.startsWith('https://') || !a.model || !a.anahtar) { f.querySelector('.k').textContent = 'Adres https ile başlamalı, model ve anahtar dolu olmalı.'; return; }
  if (globalThis.chrome?.permissions && !(await chrome.permissions.request({ origins: [new URL(a.url).origin + '/*'] }))) return;
  await depo.set({ ayar: a }); f.hidden = true; baslat();
};
$('#sil').onclick = async () => { await depo.remove('ayar'); $('#ayar').reset(); $('#ayar').hidden = true; baslat(); };
baslat();
