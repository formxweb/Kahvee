# VÉLORK Coffee — vitrin sitesi (Kahvee)

Statik site: Tailwind (derlenmiş), kendi sunucusundan fontlar, dış CDN yok. Vercel `npm run build` ile `dist/` üretir.
Yönetim paneli ayrı repodadır: **formxweb/Panell**.

## Tek ayar dosyası: `site.config.json`
GitHub'da bu dosyayı düzenleyip kaydedince Vercel siteyi otomatik yeniden kurar.

| Alan | Ne yapar |
|---|---|
| `domain` | Alan adı alınınca `https://ornek.com` yaz. **Boşken site noindex'tir** (arama motoruna kapalı); doluyken canonical, sitemap.xml, robots.txt, og:url üretilir. |
| `company.*` | Firma unvanı, vergi dairesi/no, MERSİS, adres, e-posta, KEP. Yasal sayfalar ve footer bununla dolar. Boş alanlar sayfada **sarı uyarı** olarak görünür. |
| `shop.paymentMethods`, `shop.deliveryDays` | Satış koşulları sayfasında kullanılır. |
| `supabase.url`, `supabase.anonKey` | Panel ile ortak veritabanı. Boşken site gömülü örnek ürünleri gösterir. |

### Alan adı alınınca
1. Vercel → Project → Settings → Domains → alan adını ekle, DNS kayıtlarını alan adı sağlayıcısında gir.
2. `site.config.json` → `"domain": "https://ornek.com"` → kaydet. (Site indekslenmeye açılır, sitemap oluşur.)
3. Google Search Console'da alan adını doğrula, `https://ornek.com/sitemap.xml` gönder.

## Ürünleri panelden yönetmek için (Supabase)
1. Supabase'de bir proje aç, **Panell** reposundaki `supabase/schema.sql` dosyasını SQL Editor'da çalıştır.
2. Project Settings → API'den **Project URL** ve **anon/publishable key**'i `site.config.json` içine yaz (service_role ASLA).
3. Aynı değerleri Panell reposundaki `site.config.json`'a da yaz. Ayrıntı: Panell README.

Bağlı değilken panel demo modunda çalışır ve siteyi **etkilemez**.

## Yerelde çalıştırma
```
npm install
npm run build
npx serve dist
```

## Yayın öncesi kontrol listesi
- [ ] Firma bilgileri girildi (`company.*`), yasal sayfalar bir hukukçuya okutuldu (metinler şablondur)
- [ ] Ürün fiyatları müşteriyle netleşti; panelde "Fiyatları sitede göster" kararı verildi (varsayılan: kapalı)
- [ ] Ürün açıklamaları / tadım notaları müşteri tarafından onaylandı
- [ ] Domain bağlandı ve `domain` alanı dolduruldu
- [ ] Sitede analiz/reklam aracı eklenecekse çerez onay banner'ı gerekir (şu an çerez kullanılmıyor)
