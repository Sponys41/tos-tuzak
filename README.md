# Sözleşme Tuzağı

Kullanım koşullarını okuyup riskli maddeleri **orijinal cümlesiyle** gösteren Chrome uzantısı. YZM301 Ödev 4.

> Bu uygulama hukuki tavsiye vermez.

![Demo](ekranlar/demo.png)

## Kurulum

1. `chrome://extensions` sayfasında **Geliştirici modu**nu aç.
2. **Paketlenmemiş öğe yükle** ile `uzanti` klasörünü seç.
3. Bir kullanım koşulları sayfası aç, uzantı simgesine bas.

Anahtar olmadan çalışır. LLM de kullanmak için paneldeki **Ayarlar**'a OpenAI uyumlu bir adres, model adı ve kendi anahtarını gir. Bu durumda sözleşme metni o servise gönderilir.

## Veri akışı

```
Sayfa ─> yalnızca görünen metin ─> numaralı cümleler ─> yapay zekâya seslenen cümleler ayrılır
                                                          │
                     ┌────────────────────────────────────┤
                     v                                    v
              kural taraması                    LLM (isteğe bağlı, JSON şeması)
                     │                                    v
                     │                 doğrulama: kategori listede mi, cümle var mı,
                     │                 alıntı o cümlede birebir geçiyor mu?
                     └────────────> rapor <───────────────┘
                                     │
                     skor = bulunan türlerin sabit ağırlık toplamı (0-100)
```

| Ödev şartı | Karşılığı |
|---|---|
| JSON şema ve deterministik doğrulama | `motor/model.js`, `motor/dogrula.js` |
| Alıntısız iddia geçersiz | Elenir, kaç tane elendiği panelde yazar |
| Prompt injection testi | Gizli metin okunmaz, görünen saldırı cümlesi modele gitmez ve kullanıcıya gösterilir. Model kanarsa bile kuralın bulduğunu silemez, skoru veremez. |
| Hukuki tavsiye uyarısı | Panelin altında hep görünür |
| Belirsizliği dürüst gösterme | "Emin değilim" bölümü ve "Listede olmayan madde güvenli demek değildir" uyarısı |

## Eval

Ayrıntı: [eval_report.md](eval_report.md). LLM olmadan, yalnızca kurallarla:

| | Kör test (5 metin) | Geliştirme seti (5 metin) |
|---|---|---|
| Yakalanan | 21 / 27 (%77,8) | 33 / 33 |
| Yanlış alarm | 0 | 0 |

Asıl sonuç kör testtir. Etiketler kurallar o metinlerde çalıştırılmadan önce commit edildi (`git log` ile görülebilir), kurallar sonra düzeltilmedi. Kaçan 6 maddenin 3'ü "şartları değiştirme" türünde: farklı yazılan cümleler kalıba takılmıyor. LLM kipinin çözmesi beklenen boşluk budur, ancak **LLM kipi henüz gerçek bir modelle ölçülmedi**.

```bash
npm test        # 11 birim test
npm run eval    # raporu yeniden üretir
npm run demo    # http://localhost:4180, kurulumsuz deneme
npm install && npx playwright install chromium && npm run e2e   # uzantıyı gerçek tarayıcıda dener
npm run video   # Cypress ile demo videosu: cypress/videos/
```

Modelle ölçmek için: `LLM_URL=... LLM_MODEL=... LLM_ANAHTAR=... npm run eval`

Cypress senaryosundaki model yanıtı sahtedir (stub). Amacı, uydurma alıntının elendiğini ve düşük güvenin nasıl gösterildiğini göstermektir.

## Tasarım kararları

- **page-agent kullanılmadı.** Ödevde önerilen `alibaba/page-agent` sayfada işlem yapabilen bir ajan. Burada yalnızca okumak gerekiyor. Güvenilmeyen bir sayfaya tıklama yetkisi olan bir ajan vermek, prompt injection başarılı olursa zararı büyütürdü.
- **İzinler dar tutuldu.** `activeTab` yalnızca simgeye basılan sekmeyi açar. Anahtar diske yazılmaz, `storage.session` içinde durur.
- **Skoru model vermez.** Aynı bulgular her zaman aynı skoru üretir.

## Bilinen sınırlar

- Eval metinlerinin hepsi İngilizce. Türkçe kalıplar birim testle ve uydurma demo sayfasıyla denendi, gerçek Türkçe sözleşmelerle ölçülmedi.
- Kör test metinlerinden bazıları geliştirme setiyle aynı şirketlere ait (Mozilla, Automattic, GitHub). Bambaşka bir şirkette sonuç daha düşük olabilir.
- Etiketleri bir avukat değil, yapay zekâ metni okuyarak koydu.
- PDF sözleşmeler okunmaz.

## Metin kaynakları

GitHub (CC BY 4.0, Marketplace metni CC0), 37signals (CC BY 4.0), Automattic: WordPress.com, Cloudup, Crowdsignal (CC BY-SA 4.0), Medium (CC BY-SA 4.0), Mozilla (CC BY-SA 3.0). Metinler değiştirilmeden `eval/metinler` ve `eval/kor` altına kondu.

## Yapay zekâ beyanı

- Kod, kurallar, etiketler ve testler Claude ile hazırlandı.
- İlk eval yüzde 100 çıktı. Kurallar aynı metinlere bakılarak yazıldığı için bu sonuç yanıltıcıydı, kör test bu yüzden eklendi ve oran yüzde 77,8'e indi.
- Bir test, ağırlıkların toplamının 108 olduğunu ve skorun açıklandığı gibi hesaplanmadığını ortaya çıkardı. Ağırlıklar 100'e göre düzeltildi.
