// OTOKABUL — yerel arama (SEO) sayfaları: /aracimi-sat/ , /aracimi-sat/<il>/ , /aracimi-sat/istanbul/<ilce>/
// "Aracımı sat İstanbul", "Kadıköy araç alan", "Gebze ikinci el araç alımı" gibi aramalar için.
// İller paneldeki "hizmet illeri" ayarından gelir; ilçe sayfaları yalnızca İstanbul için açılır (öncelikli bölge).
// Metinlerde yalnızca sitede yazan hizmetler kullanılır: ücretsiz ön teklif, ücretsiz ekspertiz, noter işlemleri bizden, aynı gün ödeme.

const TR = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'c', 'Ğ': 'g', 'Ö': 'o', 'Ş': 's', 'Ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
export const slugla = (s) => String(s || '').split('').map((c) => TR[c] || c).join('').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// İstanbul ilçeleri (Adalar'da araç trafiği olmadığından dahil değil)
const IST_ANADOLU = ['Ataşehir', 'Beykoz', 'Çekmeköy', 'Kadıköy', 'Kartal', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sultanbeyli', 'Şile', 'Tuzla', 'Ümraniye', 'Üsküdar'];
const IST_AVRUPA = ['Arnavutköy', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kağıthane', 'Küçükçekmece', 'Sarıyer', 'Silivri', 'Sultangazi', 'Şişli', 'Zeytinburnu'];
export const IST_ILCELER = [...IST_ANADOLU, ...IST_AVRUPA].sort((a, b) => a.localeCompare(b, 'tr'));

// Diğer hizmet illerinin başlıca ilçeleri (yalnızca metinde anılır)
const IL_ILCELER = {
  'kocaeli': ['İzmit', 'Gebze', 'Darıca', 'Çayırova', 'Dilovası', 'Körfez', 'Derince', 'Gölcük', 'Kartepe', 'Başiskele', 'Karamürsel', 'Kandıra'],
  'sakarya': ['Adapazarı', 'Serdivan', 'Erenler', 'Arifiye', 'Sapanca', 'Hendek', 'Akyazı', 'Karasu'],
  'yalova': ['Yalova Merkez', 'Çiftlikköy', 'Altınova', 'Çınarcık', 'Termal', 'Armutlu'],
  'bursa': ['Osmangazi', 'Nilüfer', 'Yıldırım', 'İnegöl', 'Gemlik', 'Mudanya', 'Gürsu', 'Kestel', 'Mustafakemalpaşa'],
  'bilecik': ['Bilecik Merkez', 'Bozüyük', 'Osmaneli', 'Pazaryeri', 'Söğüt'],
  'duzce': ['Düzce Merkez', 'Akçakoca', 'Kaynaşlı', 'Gölyaka', 'Cumayeri'],
  'bolu': ['Bolu Merkez', 'Gerede', 'Mudurnu', 'Mengen'],
  'tekirdag': ['Süleymanpaşa', 'Çorlu', 'Çerkezköy', 'Kapaklı', 'Ergene', 'Malkara', 'Saray', 'Hayrabolu'],
  'kirklareli': ['Kırklareli Merkez', 'Lüleburgaz', 'Babaeski', 'Vize', 'Pınarhisar'],
  'edirne': ['Edirne Merkez', 'Keşan', 'Uzunköprü', 'İpsala', 'Havsa'],
};

// Türkçe ek uyumu: "İstanbul'da", "Kocaeli'de", "Bursa'da", "Ümraniye'de", "Tuzla'da", "Şişli'de"
const SESLI = 'aeıioöuüAEIİOÖUÜ';
const KALIN = 'aıouAIOU';
function sonSesli(s) { for (let i = s.length - 1; i >= 0; i--) if (SESLI.includes(s[i])) return s[i]; return 'e'; }
const SERT = 'çfhkpsştÇFHKPSŞT';
export function de(ad) { const k = KALIN.includes(sonSesli(ad)); const sert = SERT.includes(ad[ad.length - 1]); return `${ad}'${sert ? 't' : 'd'}${k ? 'a' : 'e'}`; }
export function den(ad) { const k = KALIN.includes(sonSesli(ad)); const sert = SERT.includes(ad[ad.length - 1]); return `${ad}'${sert ? 't' : 'd'}${k ? 'an' : 'en'}`; }

// sayfadan sayfaya küçük dil çeşitliliği (kopya içerik görünmesin); slug'a göre sabit seçilir
function sec(slug, l) { let x = 0; for (const c of slug) x = (x * 31 + c.charCodeAt(0)) >>> 0; return l[x % l.length]; }

export function ilListesi(hizmetIlleri) {
  const l = (hizmetIlleri || []).map((ad) => ({ ad, slug: slugla(ad) })).filter((x) => x.slug);
  if (!l.find((x) => x.slug === 'istanbul')) l.unshift({ ad: 'İstanbul', slug: 'istanbul' });
  return l;
}

const HIZMETLER = ['Ücretsiz ön teklif', 'Ücretsiz ekspertiz', 'Noter işlemleri bizden', 'Aynı gün ödeme'];

function sssIl(yer, istanbulMu) {
  return [
    [`${de(yer)} aracımı nasıl satarım?`, `Sitemizdeki değerleme ekranında aracının marka, model, yıl, kilometre ve boya-değişen bilgilerini gir; ön teklifin birkaç dakikada ekranda çıkar. Ad ve telefonunu bırakırsan uzmanımız seni arayıp ekspertiz ve noter randevusunu birlikte planlar.`],
    [`${de(yer)} ekspertiz için ücret ödüyor muyum?`, `Hayır, ekspertiz tamamen ücretsiz. Teklifimizi kabul etmek zorunda da değilsin.`],
    ['Paramı ne zaman alırım?', 'Teklifi onaylayıp noter satışını yaptığımız gün ödeme hesabına geçer.'],
    ['Noter işlemlerini kim yapıyor?', 'Noter işlemleri bizden. Satış günü noterde birlikte oluruz; süreci baştan sona biz yürütürüz.'],
    [`${den(yer)} hangi araçları alıyorsunuz?`, 'Her marka ve modeli değerlendiriyoruz. Çok eski, ağır hasar kayıtlı ya da çok yüksek kilometreli araçlarda fiyatı uzmanımız ekspertizden sonra belirler.'],
    istanbulMu
      ? [`Ofisiniz nerede?`, 'Ofisimiz İstanbul Ümraniye\'de: Yukarı Dudullu Mah. Göztepe Cad. No: 55-61A. Uygun gün ve saati telefonla birlikte belirleriz.']
      : [`${de(yer)} işlemler nasıl planlanıyor?`, 'İstanbul ve çevre illerden araç alıyoruz; ekspertiz ve noter için uygun gün ve saati telefonla birlikte planlarız.'],
  ];
}

function adimlar() {
  return `<ol class="rh-adimlar">
<li><b>Aracını değerle</b><span>Marka, model, yıl, kilometre ve boya-değişen bilgilerini gir; ön teklifin birkaç dakikada ekranda.</span></li>
<li><b>Ücretsiz ekspertiz</b><span>Uzmanımız seni arar, ekspertiz için uygun gün ve saati birlikte belirleriz. Ekspertiz ücretsizdir.</span></li>
<li><b>Kesin teklif</b><span>Ekspertiz raporuna dayanan kesin teklifimizi açıkça paylaşırız. Kabul etmek zorunda değilsin.</span></li>
<li><b>Noter ve aynı gün ödeme</b><span>Noter işlemleri bizden; satışın yapıldığı gün ödeme hesabına geçer.</span></li>
</ol>`;
}

const rozetler = () => `<ul class="rh-rozet">${HIZMETLER.map((x) => `<li>✓ ${x}</li>`).join('')}</ul>`;

// ---- sayfa gövdeleri (seo.js'teki sayfa() şablonuna verilir) ----

export function hubGovde(iller, h) {
  const ist = IST_ILCELER.map((i) => `<a href="/aracimi-sat/istanbul/${slugla(i)}/">${h(i)}</a>`).join('');
  return {
    baslik: 'Aracımı Sat — Hizmet Bölgelerimiz: İstanbul ve Çevre İller | OTOKABUL.COM.TR',
    aciklama: `İkinci el aracını ${iller.map((x) => x.ad).slice(0, 6).join(', ')} ve çevresinde hızlıca sat: ücretsiz ön teklif, ücretsiz ekspertiz, noter işlemleri bizden, aynı gün ödeme.`,
    h1: 'Aracını sat: hizmet verdiğimiz iller ve ilçeler',
    govde: `<p class="rh-giris">OTOKABUL olarak ${iller.map((x) => h(x.ad)).join(', ')} illerinden ikinci el araç alıyoruz. Öncelikli bölgemiz İstanbul; ofisimiz Ümraniye'de. Bulunduğun ili ya da ilçeyi seç, sana özel bilgileri gör ve aracının ön teklifini birkaç dakikada al.</p>
${rozetler()}
<h2>İller</h2>
<div class="rh-izgara">${iller.map((x) => `<a class="rh-kart" href="/aracimi-sat/${x.slug}/"><b>${h(x.ad)}</b><span>${h(de(x.ad))} aracını sat →</span></a>`).join('')}</div>
<h2>İstanbul ilçeleri</h2>
<div class="rh-etiketler">${ist}</div>`,
    sss: sssIl('İstanbul', true).slice(0, 5),
  };
}

export function ilGovde(il, iller, h) {
  const istanbulMu = il.slug === 'istanbul';
  const ilceler = istanbulMu ? IST_ILCELER : (IL_ILCELER[il.slug] || []);
  const giris = sec(il.slug, [
    `${de(il.ad)} aracını galeri galeri dolaşmadan, ilan vermeden ve pazarlıkla uğraşmadan satmak mümkün.`,
    `${de(il.ad)} ikinci el aracını hızlı ve güvenli şekilde satmak istiyorsan doğru yerdesin.`,
    `${de(il.ad)} aracını satarken zamanını ilan, telefon trafiği ve pazarlıkla harcamana gerek yok.`,
  ]);
  const ilceHtml = istanbulMu
    ? `<h2>İstanbul'un her ilçesinden araç alıyoruz</h2>
<h3>Anadolu Yakası</h3><div class="rh-etiketler">${IST_ANADOLU.map((i) => `<a href="/aracimi-sat/istanbul/${slugla(i)}/">${h(i)}</a>`).join('')}</div>
<h3>Avrupa Yakası</h3><div class="rh-etiketler">${IST_AVRUPA.map((i) => `<a href="/aracimi-sat/istanbul/${slugla(i)}/">${h(i)}</a>`).join('')}</div>`
    : (ilceler.length ? `<h2>${h(il.ad)} genelinde araç alıyoruz</h2><p>${h(ilceler.join(', '))} başta olmak üzere ${h(il.ad)} genelinden araç alıyoruz. Ekspertiz ve noter için uygun gün ve saati telefonla birlikte planlarız.</p>` : '');
  const diger = iller.filter((x) => x.slug !== il.slug).map((x) => `<a href="/aracimi-sat/${x.slug}/">${h(x.ad)}</a>`).join('');
  return {
    baslik: `${de(il.ad)} Aracını Hemen Sat — Aynı Gün Ödeme | OTOKABUL.COM.TR`,
    aciklama: `${de(il.ad)} ikinci el aracını hızlı sat: birkaç dakikada ücretsiz ön teklif, ücretsiz ekspertiz, noter işlemleri bizden, aynı gün ödeme. Hemen değerle.`,
    h1: `${de(il.ad)} aracını sat, ödemeni aynı gün al`,
    govde: `<p class="rh-giris">${h(giris)} OTOKABUL güncel piyasa verisine dayanan ön teklifi birkaç dakikada verir; ekspertiz ücretsizdir, noter işlemleri bizden, ödeme satış günü hesabına geçer.${istanbulMu ? ' Ofisimiz Ümraniye\'de.' : ' İstanbul ve çevre illerden araç alıyoruz.'}</p>
${rozetler()}
<h2>${de(il.ad)} araç satışı 4 adımda</h2>
${adimlar()}
${ilceHtml}
<h2>Neden OTOKABUL?</h2>
<ul class="rh-liste">
<li><b>Hızlı ön teklif:</b> Bilgilerini gir, teklifin birkaç dakikada ekranda. Kayıt gerektirmez.</li>
<li><b>Şeffaf ekspertiz:</b> Motor, mekanik aksam, kaporta, boya, değişen parçalar ve tramer kaydı kontrol edilir; sonuçları açıkça paylaşırız.</li>
<li><b>Aynı gün ödeme:</b> Noter satışının yapıldığı gün ödeme hesabına geçer.</li>
<li><b>Zorunluluk yok:</b> Teklifi kabul etmek zorunda değilsin.</li>
</ul>
${diger ? `<h2>Diğer hizmet illerimiz</h2><div class="rh-etiketler">${diger}</div>` : ''}`,
    sss: sssIl(il.ad, istanbulMu),
    alan: il.ad,
  };
}

export function ilceGovde(ilce, h) {
  const yaka = IST_ANADOLU.includes(ilce) ? 'Anadolu Yakası' : 'Avrupa Yakası';
  const umraniye = slugla(ilce) === 'umraniye';
  const komsu = (yaka === 'Anadolu Yakası' ? IST_ANADOLU : IST_AVRUPA).filter((x) => x !== ilce);
  const giris = sec(slugla(ilce), [
    `${de(ilce)} aracını satmak için ilan vermene, galeri galeri dolaşmana gerek yok.`,
    `${de(ilce)} oturuyor ve aracını hızlıca satmak istiyorsan OTOKABUL ile birkaç dakikada ön teklif alabilirsin.`,
    `${de(ilce)} ikinci el aracını güncel piyasa değeriyle, güvenle ve hızlıca sat.`,
  ]);
  return {
    baslik: `${de(ilce)} Aracını Sat — Ücretsiz Ekspertiz, Aynı Gün Ödeme | OTOKABUL`,
    aciklama: `${ilce} (İstanbul) ikinci el araç alımı: birkaç dakikada ücretsiz ön teklif, ücretsiz ekspertiz, noter işlemleri bizden, aynı gün ödeme. Aracını hemen değerle.`,
    h1: `${de(ilce)} aracını hızlı ve güvenle sat`,
    govde: `<p class="rh-giris">${h(giris)} ${h(ilce)}, İstanbul ${yaka}'nda; ${umraniye ? 'ofisimiz de tam burada, Yukarı Dudullu\'da.' : 'ofisimiz Ümraniye\'de.'} Ön teklifin birkaç dakikada ekranda çıkar; ekspertiz ücretsizdir, noter işlemleri bizden, ödeme satış günü hesabına geçer.</p>
${rozetler()}
<h2>${de(ilce)} araç satışı nasıl işliyor?</h2>
${adimlar()}
<h2>${yaka}'ndaki diğer ilçeler</h2>
<div class="rh-etiketler">${komsu.map((i) => `<a href="/aracimi-sat/istanbul/${slugla(i)}/">${h(i)}</a>`).join('')}</div>
<p><a href="/aracimi-sat/istanbul/">İstanbul'un tüm ilçeleri →</a></p>`,
    sss: sssIl(ilce, true),
    alan: ilce,
  };
}

export const ILCE_BUL = (slug) => IST_ILCELER.find((i) => slugla(i) === slug) || null;
