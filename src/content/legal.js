// Yasal metinler. Satıcı bilgileri config.js'ten (ortam değişkenleri) gelir; eksik olanlar işaretli görünür.
// NOT: Bu metinler taslaktır; yayından önce avukat/mali müşavir kontrolünden geçmelidir.
import {CONFIG,SELLER} from "../config.js";

const f=(v,label)=>v?v:`<mark>[${label} doldurulacak]</mark>`;
const seller=()=>`<p><b>${f(SELLER.name,"Satıcı adı / unvanı")}</b><br>Adres: ${f(SELLER.address,"Adres")}<br>E-posta: ${f(SELLER.email,"E-posta")}${SELLER.phone?`<br>Telefon: ${SELLER.phone}`:""}${SELLER.taxId?`<br>Vergi no: ${SELLER.taxId}`:""}${SELLER.mersis?`<br>MERSİS: ${SELLER.mersis}`:""}${SELLER.kep?`<br>KEP: ${SELLER.kep}`:""}</p>`;
const mail=()=>SELLER.email?`<a href="mailto:${SELLER.email}">${SELLER.email}</a>`:f("","E-posta");

export const LEGAL_UPDATED="13 Kasım 2026";

/** slug → [başlık, gövde HTML] */
export const LEGAL={
  yaklasim:["Yaklaşımımız",()=>`
<p>Sebat, alışkanlık ve davranış değişikliği üzerine yayımlanmış araştırmalardan yararlanır. Bu çalışmalar alışkanlık oluşumunu <b>genel olarak</b> inceler; namaz alışkanlığına özel değildir. Aşağıda her bulgunun Sebat’ta hangi özelliğe dönüştüğünü ve bunun <b>bizim ürün yorumumuz</b> olduğunu ayrı ayrı belirtiyoruz. Hiçbir kurum Sebat’ı onaylamamıştır; kesin sonuç vaat etmiyoruz.</p>
<h2>1. Aynı bağlamda tekrar → otomatikleşme</h2>
<p><b>Araştırma:</b> Gönüllüler her gün aynı bağlamda yeni bir davranış tekrarladığında davranış giderek otomatikleşti; otomatikleşme ortalama (medyan) 66 günde plato yaptı, ama kişiden kişiye 18 ile 254 gün arasında değişti. Tek bir günü kaçırmak süreci belirgin şekilde bozmadı.<br><small>Lally, van Jaarsveld, Potts ve Wardle (2010), European Journal of Social Psychology 40(6):998–1009. doi:10.1002/ejsp.674</small></p>
<p>Sağlık alışkanlıkları üzerine 2024 tarihli sistematik bir derleme de ortanca süreyi 59–66 gün, kişisel süreleri 4 ile 335 gün arasında buldu.<br><small>Singh ve ark. (2024), Healthcare (sistematik derleme)</small></p>
<p><b>Sebat’ta:</b> 66 günlük yol; her vakit için aynı “an” (plan); kaçırılan gün ilerlemeyi silmez; birkaç gün aradan sonra “kaldığın yerden devam” akışı. Namaz abdest, ezber ve beş ayrı zaman içerdiği için basit bir davranıştan karmaşıktır; bu yüzden “şu kadar günde kesin alışkanlık” vaat etmiyoruz.</p>
<h2>2. Küçük ve tutarlı başlangıç, sabit ipucu</h2>
<p><b>Araştırma:</b> Alışkanlık önerileri basit, belirli bir bağlama (zaman/yer/önceki eylem) bağlı ve tekrarlanabilir olduğunda daha uygulanabilir.<br><small>Gardner, Lally ve Wardle (2012), British Journal of General Practice 62(605):664–666. doi:10.3399/bjgp12X659466 · Wood ve Neal (2007), Psychological Review 114(4):843–863. doi:10.1037/0033-295X.114.4.843</small></p>
<p><b>Sebat’ta:</b> Beş vakti birden değil, bir vakitle başlama; yeni vakit ancak öncekiler düzenli olunca öneriliyor (son 14 günün en az %80’i — <i>bu eşik bizim ürün kararımızdır</i>).</p>
<h2>3. Eğer–o zaman planı</h2>
<p><b>Araştırma:</b> “X olunca Y’yi yapacağım” biçiminde önceden kurulan planların (uygulama niyeti) hedefe ulaşmayı anlamlı ölçüde artırdığı 94 çalışmalık bir meta-analizde gösterildi (orta-yüksek etki büyüklüğü).<br><small>Gollwitzer ve Sheeran (2006), Advances in Experimental Social Psychology 38:69–119. doi:10.1016/S0065-2601(06)38002-1</small></p>
<p><b>Sebat’ta:</b> Her vakit için “eve girince”, “yemekten önce” gibi plan; plana rağmen kaçan vakit için planı değiştirme önerisi.</p>
<h2>4. İlerlemeyi izleme ve geri bildirim</h2>
<p><b>Araştırma:</b> Hedefe yönelik ilerlemeyi izlemek hedefe ulaşmayı destekliyor; özellikle izleme kaydedildiğinde ve düzenli bakıldığında etki daha büyük.<br><small>Harkin ve ark. (2016), Psychological Bulletin 142(2):198–229. doi:10.1037/bul0000025</small></p>
<p><b>Sebat’ta:</b> Kıldığın vakti senin işaretlemen (uygulama hiçbir vakti kendiliğinden kılınmış saymaz); haftalık oran, önceki haftayla karşılaştırma, 8 haftalık grafik, haftalık değerlendirme sorusu.</p>
<h2>5. Engellere karşı plan</h2>
<p><b>Araştırma:</b> Davranış değişikliği tekniklerinin ortak sınıflandırmasında “problem çözme / engel planlama”, “eylem planlama”, “öz-izleme” ve “hatırlatıcı ipuçları” ayrı teknikler olarak tanımlanır.<br><small>Michie ve ark. (2013), Annals of Behavioral Medicine 46(1):81–95. doi:10.1007/s12160-013-9486-6</small></p>
<p><b>Sebat’ta:</b> Kaçan vakitte sebebi sorup ona göre öneri; aynı sebep tekrarlarsa özel strateji; geç kılma eğiliminde hatırlatmayı öne alma önerisi.</p>
<h2>6. Seri sayacı yerine toplam ilerleme</h2>
<p><b>Araştırma:</b> Yedi çalışmada, kayıtlarında kopmuş bir seri görenlerin davranışa devam etme ihtimali düştü; seri kişinin kontrolü dışında kopsa bile. Kopan seriyi onarabilmek bu olumsuz etkiyi azalttı.<br><small>Silverman ve Barasch (2023), Journal of Consumer Research</small></p>
<p><b>Sebat’ta:</b> “Art arda gün” sayacı yok; gösterge 66 günün kaçında kıldığın ve haftalık oran. Kaçan vakit kaza olarak kılınınca işaretlenir.</p>
<h2>7. Taze başlangıç anları</h2>
<p><b>Araştırma:</b> Hafta, ay başı gibi zaman dönüm noktalarından sonra insanlar hedeflerine yönelik davranışlara daha çok başlıyor; ama bir dönüm noktasını beklemek bugünkü çabayı da erteletebiliyor.<br><small>Dai, Milkman ve Riis (2014), Management Science</small></p>
<p><b>Sebat’ta:</b> Ara verdiysen Cuma ve hicrî ay başında “yeni bir başlangıç” mesajı; mesaj hep bugünkü ilk vakti gösterir, “pazartesi başlarım”a itmez.</p>
<h2>8. Puan ve rozet yerine anlam</h2>
<p><b>Araştırma:</b> 128 çalışmalık bir meta-analizde somut ödüller içsel motivasyonu zayıflattı; sözlü olumlu geri bildirim artırdı (kontrol edici dil olmadıkça). Dini değerleri benimseyerek yapılan ibadetin sürekliliği daha güçlü bulundu.<br><small>Deci, Koestner ve Ryan (1999), Psychological Bulletin · Hardy ve ark. (2022)</small></p>
<p><b>Sebat’ta:</b> Sıralama ve puan yok; sıcak, yargılamayan dil; kurulumda yazdığın “neden” zor günlerde sana gösterilir; derslerde okunanların anlamı.</p>
<h2>9. Karmaşıklığı azaltmak</h2>
<p><b>Araştırma:</b> Davranış karmaşık algılandıkça otomatiklik düşüyor; sıklık ve sabit ortam artırıyor.<br><small>McCloskey ve Johnson (2019), Frontiers in Psychology</small></p>
<p><b>Sebat’ta:</b> Bildirim “namaz kıl” yerine başlatıcı adımı söyler: “Kalk, abdest al.” Kısa dersler, adım adım izleme ve hafız sesi.</p>
<h2>Önemli</h2>
<ul><li>Uygulamadaki öneriler kural tabanlıdır ve her zaman senin onayınla uygulanır; nedenini kartta görürsün, istersen reddedersin.</li>
<li>Takip odağını daraltmak ya da küçük başlamak, namazın dini hükmünü değiştirmez; yalnızca düzen kurmanı kolaylaştıran bir yöntemdir.</li>
<li>Kanıtların çoğu sağlık ve egzersiz alışkanlıklarından geliyor; namaza özgü nicel araştırma az. Bu yöntemlerin Sebat kullanıcılarındaki etkisini anonim ve toplu sayılarla ölçüyoruz; sonuçlar kişiden kişiye değişir.</li></ul>`],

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
<p><b>Ödeme:</b> Lisanslı ödeme kuruluşu üzerinden kredi/banka kartı.</p>`],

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
<p>${CONFIG.PRICE}, tüm vergiler dahil, tek seferlik. Ödeme lisanslı bir ödeme kuruluşu aracılığıyla kredi/banka kartı ile alınır. Ek ücret, kargo ya da abonelik yoktur.</p>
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
<li>Bulut yedeğini sen açarsan ilerlemen sunucumuzda saklanır; kapatınca silinir. Verilerini istediğin an JSON dosyası olarak indirebilirsin.</li>
<li>Kart bilgilerini yalnız ödeme kuruluşu işler; bize ulaşmaz.</li>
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
<li><b>Ön kayıt (isteğe bağlı):</b> satış açılınca haber verilmesini onaylarsan e-posta adresin; duyurudan sonra silinir.</li>
<li><b>Kullanım istatistiği:</b> kişiyle eşleştirilemeyen, günlük toplam sayılar (ör. "bugün kaç kişi kurulumu bitirdi"). IP adresi ya da cihaz kimliği saklanmaz.</li>
</ul>
<p>Kart bilgilerin bize hiç ulaşmaz; ödemeyi ödeme sağlayıcısı alır.</p>
<h2>3. Amaçlar ve hukuki sebepler</h2>
<ul>
<li>Uygulamanın sunulması, 66 günlük planın hazırlanması, ilerlemenin saklanması: sözleşmenin kurulması ve ifası (KVKK m.5/2-c).</li>
<li>İbadet verileri ve özel gün modu: <b>açık rızan</b> (KVKK m.6/2). Rıza vermezsen uygulamanın koçluk özelliği çalışamaz; rızanı istediğin an geri alabilirsin.</li>
<li>Satış, fatura ve muhasebe kayıtları: kanuni yükümlülük (m.5/2-ç).</li>
<li>Hukuki taleplere karşı savunma: hakkın tesisi ve korunması (m.5/2-e).</li>
<li>Hizmetin iyileştirilmesi için anonim kullanım ölçümü: cihazında üretilen rastgele bir numara (adın, e-postan, telefonun ve konumunla eşleştirilmez), hangi adıma kadar ilerlediğin ve sayfa açıkken şu an hangi ekranda olduğun (ör. hangi soruda kaldığın, ödeme ekranını açıp açmadığın), geldiğin reklam/bağlantı ve cihaz türü. Namaz verilerin bu ölçüme <b>girmez</b>. 90 gün sonra silinir. Hukuki sebep: meşru menfaat (m.5/2-f).</li>
<li>Pazarlama ölçümü (Meta pikseli; yalnız analizin tamamlanması, ödemeye geçiş ve satın alma olayları): açık rızan (çerez tercihi). İbadet verilerin reklam sistemlerine <b>asla</b> gönderilmez.</li>
</ul>
<h2>4. Nerede saklanır, kime aktarılır?</h2>
<p>Verilerin varsayılan olarak <b>yalnız kendi telefonunda</b> durur. Profil › Verilerim’den <b>bulut yedeği</b> açarsan, ilerlemen satın alma e-postanın özetine bağlı olarak Cloudflare sunucularında saklanır; yedeği kapattığında buluttaki kopya silinir. Hesap açarsan, telefon değişince kaybolmasın diye hesabına yedeklenir. Hizmet aldığımız ve verilerin işlendiği altyapı sağlayıcıları:</p>
<ul>
<li>Barındırma, erişim ve bildirim sunucusu: Cloudflare, Inc. (ABD; küresel sunucular)</li>
<li>Hesap ve yedekleme (hesap açılırsa): Google Firebase (Google LLC, ABD/AB sunucuları)</li>
<li>Ödeme: satın alma sırasında adı belirtilen lisanslı ödeme kuruluşu (Türkiye). Ödeme için ad soyad, e-posta ve telefon bu kuruluşa iletilir; kart bilgilerini yalnız o işler.</li>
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
<li>Ödeme: lisanslı ödeme kuruluşu üzerinden kredi/banka kartı. Kart bilgileri Satıcı’ya iletilmez.</li></ul>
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
<li><b>Pazarlama (yalnız onay verirsen):</b> Meta pikseli. Yalnız "analizi tamamladı", "ödemeye geçti", "planı başlattı" ve "satın aldı" olaylarını (cevapların değil, yalnız olayın kendisini) reklamlarımızın işe yarayıp yaramadığını ölçmek için kullanırız. Meta bu amaçla tarayıcına çerez yerleştirir. İbadet verilerin bu sisteme <b>gönderilmez</b>. Onay vermezsen piksel hiç yüklenmez.</li>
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
export const LEGAL_LIST=[["yaklasim","Yaklaşımımız"],["hakkimizda","Hakkımızda"],["iletisim","İletişim"],["urun","Ürün ve fiyat"],["onbilgi","Ön bilgilendirme formu"],["satis","Mesafeli satış sözleşmesi"],["teslimat","Teslimat ve iade koşulları"],["iade","İade politikası"],["gizlilik","Gizlilik politikası"],["kvkk","KVKK aydınlatma metni"],["riza","Açık rıza metni"],["cerez","Çerez politikası"],["hesap-silme","Hesap ve veri silme"]];
