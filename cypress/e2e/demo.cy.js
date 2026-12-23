// Demo videosu bu dosyadan çıkar: npm run video  ->  cypress/videos/demo.cy.js.mp4
const panel = () => cy.get('#panel').its('0.contentDocument.body').should((b) => { expect(b.querySelector('.skor'), 'rapor').to.exist; }).then(cy.wrap);
const dur = (ms = 2500) => cy.wait(ms); // izleyicinin okuyabilmesi için

it('mutlu yol, saldırı ve dürüst belirsizlik', () => {
  cy.visit('/');
  panel().should('contain', 'Riskli maddeler').and('contain', 'yapay zekâyı yönlendirmeye çalışıyor').and('contain', 'hukuki tavsiye vermez'); dur(5000);
  panel().contains('summary', 'Otomatik yenileme').click(); dur();
  panel().contains('details', 'Otomatik yenileme').contains('button', 'Sayfada göster').click(); dur(4000);

  // Modelin yanıtı bu testte sahtedir (stub): biri düşük güvenli, biri alıntısı uydurma iki iddia döner.
  cy.intercept('POST', 'https://model.example/v1/chat/completions', (i) => {
    const c = JSON.parse(i.body.messages[1].content).find((x) => x.metin.includes('yedeğini almak'));
    i.reply({ choices: [{ message: { content: JSON.stringify({ bulgular: [
      { kategori: 'SORUMLULUK', cumle_id: 0, alinti: 'Bu cümle sayfada hiç geçmiyor', guven: 0.99 },
      { kategori: 'TAHKIM', cumle_id: c.id, alinti: c.metin, guven: 0.35 }] }) } }] });
  });
  panel().find('#ayarDugme').click();
  panel().find('[name=url]').type('https://model.example/v1'); panel().find('[name=model]').type('sahte-model'); panel().find('[name=anahtar]').type('test'); dur(1500);
  panel().find('#ayar .ana').click();
  panel().contains('h2', 'Emin değilim (1)').scrollIntoView(); dur(4000);
  panel().contains('Alıntısı doğrulanamayan 1 model iddiası gösterilmedi').scrollIntoView(); dur(4000);
});
