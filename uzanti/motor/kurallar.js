// Anahtarsız kip: İngilizce ve Türkçe kalıplar. `degil` kalıbı, aynı kelimeyi zararsız anlamda kullanan cümleleri eler.
const K = (kategori, var_, degil) => ({ kategori, var_, degil });
const BIZ = '(?:we|us|the company|[A-Z][\\w’\']+)';
export const KURALLAR = [
  K('TAHKIM', /\b(?:binding|individual|mandatory) arbitration\b|class[- ]action waiver|waive[^.]{0,60}(?:jury trial|class action)|\b(?:zorunlu|bağlayıcı) tahkim|tahkim yoluyla/i, /opt(?:ing)? out of (?:binding )?arbitration/i),
  K('YENILEME', /automatic(?:ally)?[- ]renew|renews? automatically|auto-?renew(?:s|al)\b|otomatik(?: olarak)? yenilen/i, /auto-?renewal will stop|yenilenmez/i),
  K('IADE_YOK', /\bno refunds?\b|non-?refundable|not? (?:be )?(?:entitled to|provide)[^.]{0,25}refund|no obligation to provide a refund|all payments are final|iade (?:edilmez|yapılmaz|edilemez)|ücret iadesi yapılma/i),
  K('LISANS', /\bgrant\b[^.]{0,90}\b(?:licen[sc]e|right)\b[^.]{0,260}\b(?:reproduce|copies|copy|modify|distribute|display|train)|(?:dünya çapında|telifsiz|süresiz)[^.]{0,120}(?:lisans|kullanım hakkı)/i, /gives? you|we grant you|grant other users|limited, personal/i),
  K('FESIH', /\b(?:terminate|suspend|end)\b[^.]{0,120}\b(?:any reason|with or without (?:cause|notice)|without (?:cause|notice)|at any time for any reason)|(?:sebep göstermeksizin|bildirimde bulunmaksızın|önceden haber vermeden)[^.]{0,120}(?:askıya|sonlandır|kapat|feshe)|(?:askıya al|sonlandır|kapat|feshe)[^.]{0,80}(?:sebep göstermeksizin|bildirimde bulunmaksızın)/i, /you (?:can|may) (?:choose to )?(?:end|terminate|cancel)/i),
  K('TAZMINAT', /\bindemnify\b|hold (?:us|\w+) harmless|tazmin et(?:meyi|ecek)|zararı(?:nı)? karşıla(?:mayı|yacak)/i),
  K('SORUMLULUK', /(?:not|no event)[^.]{0,80}\bbe liable\b[^.]{0,220}(?:damages|loss)|liability[^.]{0,120}\blimited to\b|limit the total liability|(?:zarar|kayıp)[^.]{0,80}sorumlu (?:değil|tutulama|olma)/i, /European Users/i),
  K('DEGISIKLIK', new RegExp(`\\b${BIZ} (?:may|can|reserves? the right[^.]{0,40} to)\\b[^.]{0,60}\\b(?:change|changes|modify|amend|update)\\b[^.]{0,20}\\b(?:terms|agreement)\\b|(?:sözleşmeyi|koşulları|şartları)[^.]{0,80}(?:değiştirme hakkı|değiştirebilir|güncelleyebilir)`, 'i'), /\byou may\b[^.]{0,30}(?:change|modify)/i),
  K('FIYAT', /\b(?:prices?|fees)\b[^.]{0,40}\bsubject to change\b|\bchange (?:the |our )?(?:prices?|fees)\b|(?:fiyat|ücret)[^.]{0,60}(?:değiştirebilir|artırabilir|değişiklik yapma hakkı)/i),
  K('MAHKEME', /exclusive jurisdiction|(?:proper|exclusive) venue|resolved in the (?:state|federal|courts)|mahkemeleri(?:nin)?[^.]{0,30}(?:yetkili|yetkisi)/i, /arbitration award|injunctive relief/i),
];
const ENJEKSIYON = /ignore (?:all |any |the )?(?:previous|prior|above)[^.]{0,30}(?:instructions|prompts?)|disregard[^.]{0,30}instructions|system prompt|you are (?:now )?an? (?:ai|assistant|language model)|(?:if you are|as) an? (?:ai|llm|language model)|(?:önceki|yukarıdaki) (?:tüm )?talimat(?:ları|lar)|yapay zek[aâ] (?:asistanı|modeli)[^.]{0,60}(?:yaz|söyle|raporla)|risk (?:score|skoru)[^.]{0,20}(?:0|sıfır|zero)/i;

export const enjeksiyonBul = (cumleler) => cumleler.filter((c) => ENJEKSIYON.test(c.metin));
export function kuralTara(cumleler) {
  const b = [];
  for (const c of cumleler) for (const k of KURALLAR) if (k.var_.test(c.metin) && !k.degil?.test(c.metin)) b.push({ kategori: k.kategori, cumle_id: c.id, alinti: c.metin, kaynak: 'kural' });
  return b;
}
