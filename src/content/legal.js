// Yasal metinler. Satıcı bilgileri config.js'ten (ortam değişkenleri) gelir; eksik olanlar işaretli görünür.
// NOT: Bu metinler taslaktır; yayından önce avukat/mali müşavir kontrolünden geçmelidir.
import {CONFIG,SELLER} from "../config.js";

const f=(v,label)=>v?v:`<mark>[${label} doldurulacak]</mark>`;
const seller=()=>`<p><b>${f(SELLER.name,"Satıcı adı / unvanı")}</b><br>Adres: ${f(SELLER.address,"Adres")}<br>E-posta: ${f(SELLER.email,"E-posta")}${SELLER.phone?`<br>Telefon: ${SELLER.phone}`:""}${SELLER.taxId?`<br>Vergi no: ${SELLER.taxId}`:""}${SELLER.mersis?`<br>MERSİS: ${SELLER.mersis}`:""}${SELLER.kep?`<br>KEP: ${SELLER.kep}`:""}</p>`;
const mail=()=>SELLER.email?`<a href="mailto:${SELLER.email}">${SELLER.email}</a>`:f("","E-posta");

export const LEGAL_UPDATED="7 Kasım 2026";

/** slug → [başlık, gövde HTML] */
export const LEGAL={
  hakkimizda:["Hakkımızda",()=>`
<p><b>Sebat</b>, namazı öğrenmek ya da düzenli kılmak isteyenler için hazırlanmış 66 günlük kişisel bir namaz koçu uygulamasıdır. Telefonda ve bilgisayarda tarayıcıdan çalışır, ana ekrana eklenince uygulama gibi açılır.</p>
<h2>Ne sunuyoruz?</h2>
<ul><li>Birkaç soruyla kişiye özel 66 günlük plan: namazı bilmeyene önce dersler, bilene tek vakitle başlayıp adım adım beş vakit.</li>
<li>14 kısa ders, hareket animasyonları ve hafız sesiyle okunuşlar.</li>
<li>Bulunduğun yere göre namaz vakitleri ve vakit bildirimleri.</li>
<li>Kıble pusulası, zikirmatik, kaza takibi, dualar ve Kur’an-ı Kerim dinleme.</li>
<li>Haftalık değerlendirme ve kişisel koçluk önerileri.</li></ul>
<h2>Satıcı</h2>${seller()}
<p>Sebat bağımsız bir uygulamadır; herhangi bir dernek, vakıf ya da resmî kurumla bağlantısı yoktur. Dini konulardaki temel kaynak Diyanet İşleri Başkanlığı’dır.</p>`],

  iletisim:["İletişim",()=>`
<p>Soru, öneri, iade ve KVKK başvuruların için bize yazabilirsin. Genellikle 1 iş günü içinde cevap veririz.</p>${seller()}
<p>E-posta: ${mail()}${SELLER.phone?`<br>Telefon: ${SELLER.phone}`:""}</p>`],

  urun:["Ürün ve Fiyat",()=>`
<h2>Sebat · 66 Günlük Namaz Koçu</h2>
<p><b>Ürün türü:</b> Dijital içerik / yazılım kullanım hakkı (fiziksel ürün değildir).</p>
<p><b>Fiyat:</b> ${CONFIG.PRICE} (KDV dahil), tek seferlik ödeme. Abonelik ve otomatik yenileme yoktur.</p>
<p><b>Kapsam:</b> Kişiye özel 66 günlük plan ve haftalık koçluk; 14 ders, hareket animasyonları, hafız sesi; vakit bildirimleri; kıble, zikirmatik, kaza takibi, dualar, Kur’an-ı Kerim dinleme; sonraki güncellemeler.</p>
<p><b>Kullanım:</b> Tek kişi, en fazla 2 cihaz. Telefonda ve bilgisayarda tarayıcıdan çalışır.</p>
<p><b>Teslimat:</b> Ödeme onaylanınca erişim, ödemede kullanılan e-posta ile hemen açılır. Bkz. <a href="/yasal/teslimat" data-legal="teslimat">Teslimat ve İade Koşulları</a>.</p>
<p><b>Ödeme:</b> PayTR güvenli ödeme altyapısı ile kredi/banka kartı.</p>`],

  teslimat:["Teslimat ve İade Koşulları",()=>`
<h2>Teslimat</h2>
<p>Sebat dijital bir üründür; kargo ile gönderim yapılmaz. Ödemen onaylandığı anda erişimin, ödemede kullandığın e-posta adresine bağlanarak <b>hemen</b> açılır ve uygulamayı kullanmaya başlarsın. Erişim açılmazsa “Satın aldım” bölümüne e-postanı yazarak ya da ${mail()} adresine yazarak destek alabilirsin.</p>
<h2>İade</h2>
<p>Dijital içerik anında teslim edildiği için yasal cayma hakkı kapsamında değildir (Mesafeli Sözleşmeler Yönetmeliği m.15/1-ğ). Buna rağmen satın alma tarihinden itibaren <b>${CONFIG.REFUND_DAYS} gün içinde</b> gerekçe göstermeden iade isteyebilirsin. Ayrıntılar: <a href="/yasal/iade" data-legal="iade">İade Politikası</a>.</p>`],

  onbilgi:["Ön Bilgilendirme Formu",()=>`
<p>6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca, sözleşme kurulmadan önce aşağıdaki bilgileri sunarız.</p>
<h2>1. Satıcı</h2>${seller()}<p>E-posta: ${mail()}</p>
<h2>2. Ürün</h2>
<p>Sebat · 66 Günlük Namaz Koçu, dijital içerik / yazılım kullanım hakkı. Tek kişi, en fazla 2 cihaz, süresiz.</p>
<h2>3. Fiyat ve ödeme</h2>
<p>${CONFIG.PRICE}, tüm vergiler dahil, tek seferlik. Ödeme PayTR aracılığıyla kredi/banka kartı ile alınır. Ek ücret, kargo ya da abonelik yoktur.</p>
<h2>4. Teslimat</h2>
<p>Ödeme onaylanınca erişim hemen, elektronik ortamda açılır.</p>
<h2>5. Cayma hakkı</h2>
<p>Elektronik ortamda anında ifa edilen ve anında teslim edilen gayri maddi mallarda cayma hakkı bulunmaz (Yönetmelik m.15/1-ğ). Satıcı gönüllü olarak ${CONFIG.REFUND_DAYS} günlük iade imkânı tanır: <a href="/yasal/iade" data-legal="iade">İade Politikası</a>.</p>
<h2>6. Şikâyet ve başvuru</h2>
<p>Şikâyetlerini ${mail()} adresine iletebilirsin. Uyuşmazlıklarda Ticaret Bakanlığı’nın ilan ettiği parasal sınırlar içinde Tüketici Hakem Heyetleri, aşan durumlarda Tüketici Mahkemeleri yetkilidir.</p>
<p>Sözleşmenin tamamı: <a href="/yasal/satis" data-legal="satis">Mesafeli Satış Sözleşmesi</a>.</p>`],

  gizlilik:["Gizlilik Politikası",()=>`
<p>Gizliliğin bizim için önemli. Kısaca:</p>
<ul><li>Namaz takibin, planın ve ayarların <b>telefonunda</b> saklanır.</li>
<li>Satın alma için e-postanın geri çevrilemez özeti ve cihaz kimliği (en fazla 2), bildirimleri açarsan şehir koordinatın ve vakit tercihlerin sunucumuzda tutulur.</li>
<li>Kart bilgilerini yalnız PayTR işler; bize ulaşmaz.</li>
<li>İbadet verilerin reklam ya da pazarlama amacıyla <b>kullanılmaz</b>, satılmaz.</li>
<li>Verilerini istediğin an Profil › Yasal ve gizlilik › “Verilerimi sil” ile silebilirsin.</li></ul>
<p>Ayrıntılar: <a href="/yasal/kvkk" data-legal="kvkk">KVKK Aydınlatma Metni</a>, <a href="/yasal/cerez" data-legal="cerez">Çerez Politikası</a>.</p>`],

  kvkk:["KVKK Aydınlatma Metni",()=>`
<p>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) 10. maddesi uyarınca, Sebat uygulamasını kullanırken kişisel verilerinin nasıl işlendiğini aşağıda açıklıyoruz.</p>
<h2>1. Veri sorumlusu</h2>${seller()}
<h2>2. İşlenen veriler</h2>
<ul>
<li><b>Kimlik:</b> uygulamaya yazdığın ad (takma ad da olabilir).</li>
<li><b>İletişim:</b> hesap açarsan e-posta adresin; satın alırsan ödeme sağlayıcısının bize ilettiği sipariş numarası ve e-postanın geri çevrilemez özeti (SHA-256; e-postanın kendisi erişim sunucusunda saklanmaz) ile erişim açılan cihazların rastgele kimlikleri (en fazla 2).</li>
<li><b>Konum:</b> seçtiğin şehir ya da izin verirsen telefonunun yaklaşık konumu (yalnız vakit ve kıble hesabı için).</li>
<li><b>İbadet verileri (özel nitelikli):</b> hangi vakitleri kıldığın, ders ilerlemen, engellerin, planların, ezber durumun, kaza sayıların. Bu veriler dini inancını gösterebileceği için KVKK 6. maddesi kapsamında <b>özel nitelikli kişisel veridir</b>.</li>
<li><b>Özel gün modu (özel nitelikli):</b> kadın kullanıcı bu modu açarsa, açık olduğu tarihler. Sağlık verisi sayılabileceği için özel nitelikli kabul edilir.</li>
<li><b>Bildirim aboneliği:</b> bildirimleri açarsan tarayıcının bildirim adresi, şehir koordinatı, takip ettiğin vakitler ve sessiz saat tercihin.</li>
<li><b>Kullanım istatistiği:</b> kişiyle eşleştirilemeyen, günlük toplam sayılar (ör. "bugün kaç kişi kurulumu bitirdi"). IP adresi ya da cihaz kimliği saklanmaz.</li>
</ul>
<p>Kart bilgilerin bize hiç ulaşmaz; ödemeyi ödeme sağlayıcısı alır.</p>
<h2>3. Amaçlar ve hukuki sebepler</h2>
<ul>
<li>Uygulamanın sunulması, 66 günlük planın hazırlanması, ilerlemenin saklanması: sözleşmenin kurulması ve ifası (KVKK m.5/2-c).</li>
<li>İbadet verileri ve özel gün modu: <b>açık rızan</b> (KVKK m.6/2). Rıza vermezsen uygulamanın koçluk özelliği çalışamaz; rızanı istediğin an geri alabilirsin.</li>
<li>Satış, fatura ve muhasebe kayıtları: kanuni yükümlülük (m.5/2-ç).</li>
<li>Hukuki taleplere karşı savunma: hakkın tesisi ve korunması (m.5/2-e).</li>
<li>Pazarlama ölçümü (Meta pikseli, yalnız kayıt ve satın alma olayı): açık rızan (çerez tercihi). İbadet verilerin reklam sistemlerine <b>asla</b> gönderilmez.</li>
</ul>
<h2>4. Nerede saklanır, kime aktarılır?</h2>
<p>Hesap açmadıysan verilerin <b>yalnız kendi telefonunda</b> durur. Hesap açarsan, telefon değişince kaybolmasın diye hesabına yedeklenir. Hizmet aldığımız ve verilerin işlendiği altyapı sağlayıcıları:</p>
<ul>
<li>Barındırma, erişim ve bildirim sunucusu: Cloudflare, Inc. (ABD; küresel sunucular)</li>
<li>Hesap ve yedekleme (hesap açılırsa): Google Firebase (Google LLC, ABD/AB sunucuları)</li>
<li>Ödeme: PayTR Ödeme ve Elektronik Para Kuruluşu A.Ş. (Türkiye). Ödeme için ad soyad, e-posta ve telefon PayTR’ye iletilir; kart bilgilerini yalnız PayTR işler.</li>
<li>Pazarlama ölçümü (yalnız çerez onayı verirsen): Meta Platforms Ireland Ltd.</li>
</ul>
<p>Bu sağlayıcıların sunucuları yurt dışında olabilir. Yurt dışına aktarım KVKK m.9 uyarınca açık rızana ya da Kurul'un öngördüğü standart sözleşmelere dayanır. Veriler kamu kurumlarına ancak kanunen zorunlu olduğunda verilir.</p>
<h2>5. Saklama süresi</h2>
<p>Hesabını silene kadar saklanır. Hesap silindiğinde ilerleme verilerin en geç 30 gün içinde yedeklerden de silinir. Satış ve fatura kayıtları vergi mevzuatı gereği 10 yıl saklanır. Bildirim aboneliği, bildirimleri kapattığında hemen silinir.</p>
<h2>6. Hakların (KVKK m.11)</h2>
<p>Verilerinin işlenip işlenmediğini öğrenme, bilgi isteme, amacına uygun kullanılıp kullanılmadığını öğrenme, aktarıldığı kişileri bilme, düzeltilmesini, silinmesini ya da yok edilmesini isteme, bunların aktarıldığı kişilere bildirilmesini isteme, otomatik analizle aleyhine bir sonuç çıkmasına itiraz etme ve zararının giderilmesini isteme hakların var.</p>
<p>Başvurunu ${mail()} adresine ya da yukarıdaki posta adresine yazılı olarak iletebilirsin. En geç 30 gün içinde ücretsiz cevap veririz. Verilerinin çoğunu uygulama içinden kendin de silebilirsin: <a href="/yasal/hesap-silme" data-legal="hesap-silme">Hesap ve veri silme</a>.</p>`],

  riza:["Açık Rıza Metni",()=>`
<p><a href="/yasal/kvkk" data-legal="kvkk">KVKK Aydınlatma Metni</a>'ni okudum. Sebat uygulamasında:</p>
<ul>
<li>kıldığım vakitler, ders ilerlemem, engellerim ve planlarım gibi <b>dini inancımı gösterebilecek verilerimin</b>,</li>
<li>özel gün modunu kullanırsam bu moda ait tarihlerin,</li>
</ul>
<p>bana kişisel namaz planı hazırlanması, ilerlememin takibi ve hatırlatma gönderilmesi amacıyla işlenmesine; hesap açarsam ya da bildirimleri açarsam bu verilerin aydınlatma metninde sayılan yurt dışındaki altyapı sağlayıcılarına (Cloudflare, Google Firebase) aktarılmasına <b>açık rıza veriyorum</b>.</p>
<p>Rızamı dilediğim zaman Profil &gt; Yasal &gt; "Verilerimi sil" ile ya da ${mail()} adresine yazarak geri alabileceğimi biliyorum. İbadet verilerimin reklam ya da pazarlama amacıyla kullanılmayacağı ve üçüncü kişilere satılmayacağı taahhüt edilmiştir.</p>`],

  satis:["Mesafeli Satış Sözleşmesi",()=>`
<h2>1. Taraflar</h2>
<p><b>Satıcı:</b></p>${seller()}
<p><b>Alıcı:</b> Satın alma sırasında adını ve e-posta adresini bildiren kişi.</p>
<h2>2. Konu</h2>
<p>Bu sözleşme, Alıcı'nın Sebat dijital uygulamasına (66 günlük namaz alışkanlığı koçu) elektronik ortamda satın aldığı kullanım hakkına ilişkin olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca tarafların hak ve yükümlülüklerini düzenler.</p>
<h2>3. Ürün ve fiyat</h2>
<ul><li>Ürün: Sebat uygulaması, süresiz kişisel kullanım hakkı (tek kullanıcı, en fazla 2 cihaz).</li>
<li>Fiyat: ${CONFIG.PRICE} (KDV dahil), tek seferlik. Abonelik ve otomatik yenileme yoktur.</li>
<li>Ödeme: PayTR güvenli ödeme altyapısı ile kredi/banka kartı. Kart bilgileri Satıcı’ya iletilmez.</li></ul>
<h2>4. Teslimat</h2>
<p>Ürün dijitaldir; fiziksel teslimat yoktur. Ödeme onaylanınca erişim, satın almada kullanılan e-posta adresiyle hemen açılır. Teslim, erişimin açıldığı andır.</p>
<h2>5. Cayma hakkı</h2>
<p>Mesafeli Sözleşmeler Yönetmeliği m.15/1-ğ uyarınca, <b>elektronik ortamda anında ifa edilen ve tüketiciye anında teslim edilen gayri maddi mallara</b> ilişkin sözleşmelerde cayma hakkı kullanılamaz. Alıcı, satın alma sırasında erişimin hemen başlamasını onaylayarak cayma hakkını kaybettiğini kabul eder.</p>
<p>Buna rağmen Satıcı, gönüllü olarak <a href="/yasal/iade" data-legal="iade">İade Politikası</a>'nda belirtilen koşullarla iade imkânı tanır.</p>
<h2>6. Genel hükümler</h2>
<ul><li>Uygulama dini bilgi ve alışkanlık desteği sunar; fetva makamı değildir. Dini konulardaki nihai kaynak Diyanet İşleri Başkanlığı'dır.</li>
<li>Namaz vakitleri astronomik hesapla bulunur; resmî takvimden birkaç dakika sapabilir.</li>
<li>Alıcı, kullanım hakkını başkasına devredemez ya da satamaz.</li>
<li>Uyuşmazlıklarda Ticaret Bakanlığı'nın her yıl belirlediği parasal sınırlar içinde Alıcı'nın yerleşim yerindeki Tüketici Hakem Heyeti, sınırı aşan durumlarda Tüketici Mahkemesi yetkilidir.</li></ul>
<p>Alıcı, ödeme öncesinde bu sözleşmeyi ve ön bilgilendirme bilgilerini okuyup kabul ettiğini beyan eder. Sözleşme ödemenin onaylandığı tarihte kurulmuş sayılır ve bir kopyası Alıcı'nın e-posta adresine gönderilir.</p>`],

  iade:["İade Politikası",()=>`
<p>Sebat dijital bir üründür ve satın alır almaz erişimin açılır; bu yüzden yasal cayma hakkı kapsamında değildir (Mesafeli Sözleşmeler Yönetmeliği m.15/1-ğ). Yine de memnun kalmazsan seni zorlamak istemeyiz:</p>
<ul>
<li>Satın alma tarihinden itibaren <b>${CONFIG.REFUND_DAYS} gün içinde</b>, gerekçe göstermeden iade isteyebilirsin.</li>
<li>Talebini satın aldığın e-posta adresinden ${mail()} adresine "İade" konusuyla yaz; sipariş numaranı eklersen işlem hızlanır.</li>
<li>İade onaylanınca ücret, ödemede kullandığın karta en geç 14 gün içinde geri yatırılır (bankana göre hesabına geçmesi birkaç gün daha sürebilir).</li>
<li>İadeden sonra o e-postanın erişimi kapanır. İlerleme verilerin istersen silinir.</li>
</ul>
<p>Teknik bir sorun yaşıyorsan önce bize yaz; çoğu zaman hemen çözebiliyoruz.</p>`],

  cerez:["Çerez Politikası",()=>`
<p>Sebat kendi amaçları için <b>çerez kullanmaz</b>. Uygulamanın çalışması için telefonundaki tarayıcı depolama alanlarını kullanır:</p>
<ul>
<li><b>Zorunlu (her zaman):</b> ilerlemen, ayarların ve tema tercihin (localStorage); çevrimdışı çalışma ve ses kayıtları için önbellek (Cache Storage); hesap açarsan oturum bilgisi (IndexedDB). Bunlar olmadan uygulama çalışmaz; cihazından çıkmaz (hesap açarsan yedeklenir).</li>
<li><b>Pazarlama (yalnız onay verirsen):</b> Meta pikseli. Yalnız "kayıt oldu" ve "satın aldı" olaylarını reklamlarımızın işe yarayıp yaramadığını ölçmek için kullanırız. Meta bu amaçla tarayıcına çerez yerleştirir. İbadet verilerin bu sisteme <b>gönderilmez</b>. Onay vermezsen piksel hiç yüklenmez.</li>
</ul>
<p>Tercihini Profil &gt; Yasal &gt; "Çerez tercihi" bölümünden istediğin zaman değiştirebilirsin. Tarayıcı ayarlarından site verilerini silerek tüm depolanan bilgileri de kaldırabilirsin (bu, cihazdaki ilerlemeni de siler).</p>`],

  "hesap-silme":["Hesap ve Veri Silme",()=>`
<p>Verilerin senin. İstediğin zaman, kimseye sormadan silebilirsin.</p>
<h2>Uygulamanın içinden</h2>
<ol><li>Profil sekmesine gir.</li><li>En alttaki <b>Yasal ve gizlilik</b> bölümünde <b>Verilerimi sil</b>'e dokun.</li><li>Onayla.</li></ol>
<p>Bu işlem: telefonundaki tüm ilerlemeni siler, bildirim aboneliğini sunucudan kaldırır ve hesabın varsa hesaptaki yedeği ile hesabını siler. Geri alınamaz.</p>
<h2>E-postayla</h2>
<p>Uygulamaya ulaşamıyorsan ${mail()} adresine hesabının e-postasından "Hesap silme" konusuyla yaz. En geç 30 gün içinde silinir ve sana bildirilir.</p>
<p>Satın alma ve fatura kayıtları vergi mevzuatı gereği saklanmak zorundadır; bunlar ibadet verisi içermez.</p>`]
};
export const LEGAL_LIST=[["hakkimizda","Hakkımızda"],["iletisim","İletişim"],["urun","Ürün ve fiyat"],["onbilgi","Ön bilgilendirme formu"],["satis","Mesafeli satış sözleşmesi"],["teslimat","Teslimat ve iade koşulları"],["iade","İade politikası"],["gizlilik","Gizlilik politikası"],["kvkk","KVKK aydınlatma metni"],["riza","Açık rıza metni"],["cerez","Çerez politikası"],["hesap-silme","Hesap ve veri silme"]];
