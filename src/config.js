// Ürün ayarları. Satıcı bilgileri ve ödeme bağlantısı ortam değişkenlerinden gelir (.env.local ya da Netlify'da
// Site configuration > Environment variables). Boş olanlar yasal metinlerde "doldurulacak" diye işaretlenir.
const E=import.meta.env||{};
export const CONFIG={PRICE:E.VITE_PRICE||"299 TL",FREE_MODE:false,SHOP_URL:E.VITE_SHOP_URL||"#",
  /** İade süresi (gün). Dijital içerikte yasal cayma hakkı yok; bu, satıcının gönüllü iade sözü. */
  REFUND_DAYS:+(E.VITE_REFUND_DAYS||14),
  /** Meta pikseli: boşsa hiç yüklenmez. Yalnız kayıt ve satın alma olayları, yalnız çerez onayıyla. */
  META_PIXEL:E.VITE_META_PIXEL_ID||"",
  /** Yönetici e-postaları (virgülle): demo araçlarını görür. */
  /** Namaz eğitiminde kodla çizilen 2D figür. "0" → eski piktogram figür (geri dönüş). Tarayıcıda ?figur=eski|yeni ile denenir. */
  FIG2D:E.VITE_FIG2D!=="0",
  ADMINS:(E.VITE_ADMIN_EMAILS||"").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean)};
export const SELLER={name:E.VITE_SELLER_NAME||"",address:E.VITE_SELLER_ADDRESS||"",email:E.VITE_SELLER_EMAIL||"",
  phone:E.VITE_SELLER_PHONE||"",taxId:E.VITE_SELLER_TAX_ID||"",mersis:E.VITE_SELLER_MERSIS||"",kep:E.VITE_SELLER_KEP||""};
