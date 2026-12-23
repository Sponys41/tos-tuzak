# Eval raporu

Kip: **yalnızca kural (LLM kullanılmadı)**. En yavaş belge 6 ms sürdü.

## Kör test: asıl sonuç

Kurallar yazılırken görülmeyen 5 gerçek metin. Etiketler ilk çalıştırmadan önce commit edildi, kurallar bu sonuçlara bakılarak düzeltilmedi.

| Ölçü | Sonuç |
|---|---|
| Yakalanan madde türü | 21 / 27 (%77,8) |
| Kaçırılan | 6 |
| Yanlış alarm | 0 |
| Kesinlik | %100,0 |
| Beklenen cümleyi de gösteren | 19 / 21 (%90,5) |

| Metin | Cümle | Skor | Yakalanan | Kaçırılan | Yanlış alarm |
|---|---|---|---|---|---|
| commonvoice | 71 | 35 | 4 | İçeriğine geniş kullanım izni | - |
| mdnplus | 81 | 46 | 5 | - | - |
| cloudup | 78 | 60 | 5 | Şartları tek taraflı değiştirme | - |
| crowdsignal | 156 | 38 | 4 | Şartları tek taraflı değiştirme, Sebep göstermeden kapatma | - |
| ghmarketplace | 103 | 27 | 3 | Şartları tek taraflı değiştirme, Belirli yerin mahkemesi | - |

Hatalar:

- Kaçtı, **commonvoice**, İçeriğine geniş kullanım izni: "...Mozilla may offer all of the contributions..."
- Kaçtı, **cloudup**, Şartları tek taraflı değiştirme: "...we have to change the legal terms..."
- Yer hatası, **cloudup**, Sorumluluk sınırı: tür doğru, beklenen cümle listede yok.
- Kaçtı, **crowdsignal**, Şartları tek taraflı değiştirme: "...modify or replace any part of this Agreement..."
- Kaçtı, **crowdsignal**, Sebep göstermeden kapatma: "...with or without notice, suspend or terminate your access..."
- Yer hatası, **crowdsignal**, Sorumluluk sınırı: tür doğru, beklenen cümle listede yok.
- Kaçtı, **ghmarketplace**, Şartları tek taraflı değiştirme: "...by the posting by GitHub of a revised version..."
- Kaçtı, **ghmarketplace**, Belirli yerin mahkemesi: "...must be brought in a tribunal..."

## Geliştirme seti

Kurallar bu 5 gerçek metin okunarak yazıldı. Yüksek sonuç beklenir ve başarı kanıtı sayılmaz.

| Ölçü | Sonuç |
|---|---|
| Yakalanan madde türü | 33 / 33 (%100,0) |
| Kaçırılan | 0 |
| Yanlış alarm | 0 |
| Kesinlik | %100,0 |
| Beklenen cümleyi de gösteren | 33 / 33 (%100,0) |

| Metin | Cümle | Skor | Yakalanan | Kaçırılan | Yanlış alarm |
|---|---|---|---|---|---|
| mozilla | 150 | 46 | 5 | - | - |
| 37signals | 185 | 32 | 4 | - | - |
| medium | 147 | 73 | 7 | - | - |
| github | 457 | 71 | 8 | - | - |
| wordpress | 571 | 82 | 9 | - | - |

Hatalar:

- Yok.
