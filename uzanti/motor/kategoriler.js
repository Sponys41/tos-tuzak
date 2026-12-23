// Ağırlıklar ve açıklamalar sabittir: risk skorunu model değil bu tablo belirler. Toplam 100'dür.
export const KATEGORILER = {
  TAHKIM: { ad: 'Mahkeme yerine tahkim', agirlik: 18, aciklama: 'Anlaşmazlıkta mahkemeye veya toplu davaya gitme hakkından vazgeçmiş olabilirsin.', sor: 'Tahkimden çıkma süresi var mı?' },
  LISANS: { ad: 'İçeriğine geniş kullanım izni', agirlik: 14, aciklama: 'Yüklediğin içeriği kopyalama, değiştirme veya yapay zekâ eğitiminde kullanma izni veriyorsun.', sor: 'Hesabı silince bu izin bitiyor mu?' },
  FESIH: { ad: 'Sebep göstermeden kapatma', agirlik: 11, aciklama: 'Şirket hesabını sebep göstermeden veya haber vermeden kapatabilir.', sor: 'Verini önceden dışarı aktarabiliyor musun?' },
  YENILEME: { ad: 'Otomatik yenileme', agirlik: 11, aciklama: 'Sen iptal etmedikçe abonelik yenilenir ve kartından ödeme alınır.', sor: 'İptal için son gün ne zaman?' },
  IADE_YOK: { ad: 'Para iadesi yok', agirlik: 10, aciklama: 'Ödediğin para, erken bıraksan bile geri verilmeyebilir.', sor: 'Yasadan gelen cayma hakkın var mı?' },
  TAZMINAT: { ad: 'Şirketin zararını sen ödersin', agirlik: 9, aciklama: 'Kullanımın yüzünden açılan davalarda şirketin masraflarını üstlenebilirsin.', sor: 'Hangi durumlar kapsamda?' },
  SORUMLULUK: { ad: 'Sorumluluk sınırı', agirlik: 8, aciklama: 'Zarar görsen bile şirket çok az ödeyebilir veya hiç ödemeyebilir.', sor: 'Üst sınır ne kadar?' },
  DEGISIKLIK: { ad: 'Şartları tek taraflı değiştirme', agirlik: 7, aciklama: 'Şirket kuralları sonradan değiştirebilir.', sor: 'Değişiklik nasıl ve kaç gün önce bildiriliyor?' },
  FIYAT: { ad: 'Fiyat değişebilir', agirlik: 6, aciklama: 'Ödediğin fiyat sonradan artabilir.', sor: 'Artış önceden bildiriliyor mu?' },
  MAHKEME: { ad: 'Belirli yerin mahkemesi', agirlik: 6, aciklama: 'Dava açmak için şirketin seçtiği yerdeki mahkemeye gitmen gerekebilir.', sor: 'Kendi ülkende dava açabiliyor musun?' },
};
export const KATEGORI_ADLARI = Object.keys(KATEGORILER);
