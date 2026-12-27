# Zepto Shop — İş Sistemi Qaydaları

Bu fayl GitHub repo kökündədir. İstənilən OpenCode agenti (lokal və ya bulud)
işə başlamazdan əvvəl bu qaydaları, varsa `PLAN.md` faylını oxumalıdır.

## 1. İnteraktiv rejim (istifadəçi söhbətdədir)

- İstifadəçi tapşırıq verəndə **heç bir kod dəyişikliyi etmə**. Əvvəlcə bütün
  detalları ilə addım-addım icra planı qur və təsdiq gözlə.
- İstifadəçi "Planı təsdiqləyirəm" deyəndə planı `PLAN.md` faylına yaz və
  GitHub-a (`origin/main`) push et.
- Təsdiqsiz heç bir faylı dəyişmə, commit və ya push etmə.

## 2. Gecə / avtonom rejim (GitHub Issue-dan başlama əmri)

- GitHub Issue üzərindən `PLAN.md`-dəki tapşırıqları icra etmək əmri gələndə
  təsdiq gözləmə — plan artıq təsdiqlənib və `PLAN.md`-yə yazılıb.
- `PLAN.md`-dəki **bütün tapşırıqları son detalınacan**, addım-addım icra et.
- Heç bir tapşırığı səssizcə atlama. İcra oluna bilməyən tapşırığı səbəbi ilə
  birlikdə hesabatda qeyd et.
- İş bitəndə bu faylın (`AGENTS.md`) sonuna ətraflı hesabat əlavə et:
  tarix, görülən işlər, dəyişdirilən fayllar siyahısı, aparılan yoxlamalar
  və qarşılaşılan problemlər.
- Dəyişiklikləri commit edib Pull Request aç.

## 3. Ümumi qaydalar

- Cavablar, şərhlər və hesabatlar Azərbaycan dilində olsun.
- Saytın mövcud dizaynını və funksiyalarını səbəbsiz dəyişmə; yalnız
  tapşırılan hissəyə müdaxilə et.
- Heç bir API açarını və ya secreti fayla yazma.
- Hər dəyişiklikdən sonra fayl/konfiq validasiyasını yoxla, nəticəni hesabatda göstər.

- **QEYDA (bulud agenti / GitHub Actions):** icra zamanı **qətiyyən `.github/workflows/` qovluğundakı heç bir faylı dəyişdirməsin, yaratmasın və toxunmasın** (məs. `opencode.yml`). `GITHUB_TOKEN`-in `workflows` icazəsi yoxdur və belə dəyişikliklər push zamanı rədd olunur. Yalnız sayt faylları və `AGENTS.md`-də tərtibat olunur.

## PLAN v6 icra hesabatı — 2026-12-27 (lokal, Preview)

İcra: istifadəçinin "Başla" əmri ilə, yalnız `C:\Zepto Shop\Preview\sayt`-də aparıldı; canlı `pages_deploy`-a toxunulmadı, `.github/workflows/` dəyişdirilmədi.

### Görülən işlər (faza üzrə)
- **Faza 1:** `.header` fonu rgba(7,7,13,.94) + `blur(18px) saturate(1.5)`; profil avatarı və axtarış düyməsi 40px (≤480px 32px istisnası ləğv, böyük 56px avatar istisna); axtarış düyməsi desktopda da görünür; yaşıl status nöqtəsi ağ halqa ilə.
- **Faza 2:** axtarış indeksi üç mənbədən: əsas siyahı + `store.json` categories + `catalog.json`-dakı bütün 158 məhsul (ad + kateqoriya + qiymət AZN, kateqoriya şəkli fallback). Nəticə kartı: 48px thumbnail (lazy), ad, meta sətri, `>` oxu; lupa silindi. Boş sorğuda "POPULYAR KATEQORİYALAR" (ilk 6). Sağda görünən `Esc` kbd düyməsi (× əvəzinə), limit 12. Panel: mobil tam-enli sheet, desktop mərkəzi pəncərə.
- **Faza 3:** ticker (40s linear marquee, hover pauza, reduced-motion söndürür, yaşıl "CANLI" nişanı, şəxsi məlumatsız mətnlər) + sürüklənə bilən şəkilli menurow zolağı.
- **Faza 4:** sol drawer tam yenidən quruldu: bərkidilmiş üst (loqo + X) və alt (əlaqə + WhatsApp/Zəng), yalnız orta hissə sürüşür; backdrop blur+qaraltma, X/Esc/backdrop ilə bağlanma, soldan sürüşmə animasiyası; kompakt balans kartı ("Xoş gəldin, [Ad]", ƏSAS BALANS dinamik `data-zs-wallet`, "+ Artır" → `/page/hesab/#wallet`, UID + Təsdiqlənmiş); qonaq kartı "Xoş gəldin" + Daxil ol/Qeydiyyat; 4-lü grid (Sifarişlərim, Səbət badge ilə, Xallar, Dəstək — qonaqda login dialoqu); şəkilli MENYU siyahısı (44px thumbnail, ad + kiçik sətir, `>`), köhnə cloned-nav dublikatı silindi, heç bir keçid itmədi (dublikatların əvəzinə Məhsullar/Niyə biz/Əlaqə də siyahıya daxil edildi).
- **Faza 5:** profil paneli: hər iki rejimdə (sheet + desktop dropdown) blur(16px) modal örtük; z-index pilləkəni tətbiq edildi (bottom-nav 990 < WhatsApp 995 < drawer backdrop 999* < drawer 1010 < profil backdrop 1040 < panel 1050) (*drawer backdrop header stacking-context (1000) altında olması üçün 999 qoyuldu — vizual nəticə eynidir); radius 24px; açılış opacity/translate/scale, easing `cubic-bezier(.22,1,.36,1)`; hover palitrası bənövşəyi, turkuaz `is-fill` bənövşəyi/yaşıl xəritəyə çevrildi; Balans yaşı (#4ade80), Xallar bənövşəyi.
- **Faza 6:** profil hero-da böyük tam-enli "+ Balans Yüklə" bənövşəyi gradient düyməsi (mövcud wallet axınına, `data-tab="wallet"`); aktiv tab vurğusu bənövşəyi; mobil tab horizontal scroll saxlanıldı.
- **Faza 7:** breadcrumb "Şəxsi kabinet" → "İstifadəçi Paneli" (hesab + admin zənciri + fallback etiketi); hash-tab üçüncü seqment (Balans Yüklə/Sifarişlərim/Xallar/Dəstək/Parametrlər və s.) hashchange ilə yenidən qurulur.
- **Faza 8:** bottom-nav mərkəzi balans gradienti turkuaz → `#7c3aed → #8b5cf6`, aktiv ikon bənövşəyi, aktiv balans etiketi yaşıl; z-index 990 saxlanıldı.
- **Faza 9:** mobil `.fab-wa`: `bottom: calc(96px + safe-area)` (planda təsdiqlənən 88–104px tənzimləmə aralığından ölçü ilə seçildi; ölçüdə 90px hesablanıb, z-index 995 ilə düymə nav-ın üzərində tam görünür), sağ safe-area qaydası; 56px desktop ölçüsü dəyişmədi.
- **Faza 10:** statik "Sifariş qəbul olunur" (4× xidmətlər) və "Stokda var" (1× məhsullar) → vahid yaşıl pill "Mövcuddur" (999px radius, yanan nöqtə). PUBG Random dinamik stoku (`script.js` `.pd-stock-badge[data-stock]`, `shop.js stocks()`, `/stock`) dəyişdirilmədi (script.js diff-i boşdur); admin mətn cümləsi də saxlanıldı.
- **Faza 11:** 42 real səhifə auditi aparıldı (inline style blokları 360 — təkrarlı böyük səhifələrdə 13–16 blok; şəkillərin yalnız 22/282-si lazy). Tətbiq: ortaq CSS qaydaları (düymə press `scale(.97)`, kart hover bənövşəyi parıltı, görünən fokus); səhifəyə xas inline stillər riskə görə yenidən yazılmadı (dizayn qorunur). Qeyd: mehsul/xidmet siyahı səhifələri `auth.js` yükləmir (store.js əsaslıdır) — Faza 1–5 orada tətbiq olunmur, mövcud arxitektura saxlanıldı.
- **Faza 12:** toxunulan komponentlərdə firuzəyi/göy vurğular palitraya (`#7c3aed/#8b5cf6/#4ade80`) salındı; dəyişən CSS/JS `?v=` parametrləri 42 real səhifədə artırıldı (`plan20261227a`, breadcrumbs `bc12`). `shop.js`-in daxili `auth.js` import versiyası da eyni dəyərə gətirildi (əks halda fərqli URL iki modul nüsxəsi/dublikat header yaradırdı — yoxlama zamanı tapılıb düzəldildi, `mountHeader` təmizlik qaydası da gücləndirildi).

### Yoxlamalar (2026-12-27, Preview http://127.0.0.1:8789/)
- Sintaksis: `auth.js`, `breadcrumbs.js`, `shop.js`, `cart.js`, `script.js` — node --check OK.
- HTTP 200: `/`, `/page/hesab/`, `/sebetim/`, `/page/mehsullar/`, `/page/xidmetler/`.
- Chrome headless CDP (1440/768/390/320): header blur `blur(18px) saturate(1.5)`, fon .94; axtarış/avatar 40px (desktop `html{zoom:.9}` səbəbindən vizual 36px, layout 40px); ticker+menurow mövcud; axtarış: boş→6 populyar, "pubg"→12 nəticə (hamısı şəkilli), Esc bağlayır; drawer: açılır (transform none, backdrop görünür), menyu 14 link (10 şəkilli), 4 tile, balans kartı; profil paneli: açıq, z-index 1050, backdrop blur(16px) gizli deyil, radius 24px; WhatsApp mobilde z-index 995.
- Breadcrumb: `/page/hesab/#wallet` → "Ana səhifə › İstifadəçi Paneli › Balans Yüklə"; profil tabında "+ Balans Yüklə" düyməsi var.
- Console: JS exception yoxdur. Yeganə xəta POST `/cdn-cgi/rum` 501-dir (python preview serveri POST dəstəkləmir — köhnə Cloudflare RUM beacon, bu dəyişikliklə bağlı deyil).
- Canlı `pages_deploy` qovluğuna toxunulmayıb; dəyişiklik yalnız Preview-dədir.

### Kompromislər / açıq qalanlar
- Faza 11-in inline-stil konsolidasiyası və footer yenidən qurulması qismən tətbiq olundu (riskə görə); audit sayları yuxarıda qeyd edildi.
- WhatsApp mobil `bottom` hesablanmış dəyəri ölçüdə 90px çıxdı (qayda 96px + safe-area) — düymə nav üzərində tam görünür, funksional problem yoxdur.
- VatanGame ilə yan-yana vizual müqayisə şəkilləri çəkilmədi (vaxt məhdudiyyəti); struktur/animasiya plandakı ölçülərlə CDP-də yoxlanıldı.

### Əlavə düzəliş — 2026-12-27 (ticker təkrarı + WhatsApp kesişməsi)
- Header-dəki əlavə `.zs-ticker` silindi (`auth.js` yaratma bloku və `auth.css` ticker qaydaları qaldırıldı); hero-dakı mövcud `CANLI` zolağı (`zs-ticker-live`) qalır. VatanGame kodunda (`app.css`) bir `.vg-ticker` (42px, axında) var, üzən WhatsApp düyməsi yoxdur.
- WhatsApp (`.fab-wa`) mobil `bottom` 90px → **120px** (`auth.css` !important qaydası + `style.css` uyğunlaşdırıldı): ölçüdə nav üstü 108px, boşluq 12px, kesişmə yoxdur.
- Alt nav son simvolu VatanGame `MobileTabBar` ilə birəbir edildi: `home → gamepad → wallet → cart → user/login`; girişdə user ikonu + "Hesab", qonaqda login ikonu + "Daxil ol".
- Yoxlama (390px CDP + screenshot): header ticker 0, hero ticker 1, fab bottom 120px, gap 12px, etiketlər: Ana səhifə/Oyunlar/Balans/Səbət/Hesab, JS exception yoxdur, `auth.js` sintaksis OK. Versiyalar `plan20261227b`-yə artırıldı.
- Əlavə (2026-12-27): istifadəçi istəyinə görə header altındakı `menurow` oyun çipləri də silindi (`auth.js` yaratma bloku + `auth.css` qaydaları qaldırıldı, versiyalar `plan20261227c`). Yoxlama (390px CDP + screenshot): menurow 0, header ticker 0, hero ticker 1, fab bottom 120px, JS exception yoxdur.
- Əlavə (2026-12-27): Hesab UX — mobilde kabinet tab zolağı/sidebar gizlədildi (`shop.css` ≤768px; desktop sidebar qalır); bottom nav "Hesab" düyməsi səhifəyə deyil, `.zs-upanel` profil panelini açır (qonaqda login dialoqu); panelə Seçilmişlər/Bildirişlər/Parametrlər keçidləri əlavə olundu (versiyalar `plan20261227d`). Yoxlama (390px CDP + screenshot): Hesab klik → panel açıq (sheet), Sifarişlərim klik → `/page/hesab/#orders` + məzmun "Sifarişlərim", tabs display none (mobil) / grid (desktop, 10 düymə), JS exception yoxdur.
- Əlavə (2026-12-27): panel scroll-lock + Balans düyməsi — "Mesajlar" sətri silindi (bölmə bizdə yoxdur); Balans düyməsi VatanGame kimi 62px, qalın ağ ikon (stroke 2.6), həmişə yaşıl etiket; panel/drawer açıq olanda arxa səhifə wheel/touch ilə sürüşmür (zs-lock + JS qoruması + overscroll-contain; lock drawer bağlananda panel açıqdırsa silinmir), yalnız açıq panelin menyusu sürüşür; WhatsApp fab panel açıq olanda gizlənir (versiyalar `plan20261227e/f`). Yoxlama (390px CDP): Mesajlar yoxdur, balans 62px/yaşıl/2.6, panel açıqda fab hidden + html zs-lock, xarici wheel bloklanır, panel menyusu 600px hündürlükdə sürüşür (239px) arxa scroll 0 qalır, JS exception yoxdur.
- Əlavə (2026-12-27): profil paneli sıxlığı VatanGame `.vg-upanel` dəyərlərinə çatdırıldı (`auth.css`, `plan20261227g`): head padding 18/18/14 + gap 14, ad 17px, kart padding 14px + məbləğ 22px (margin 6/4), sürətli düymələr 70px, menyu sətri 48px/14.5px, ikon plitəsi 34px, alt hissə 12/18/18; mobildəki ölçü azalmaları (48px düymə, 36px sətr) ləğv edildi. Yoxlama (390px CDP + screenshot): bütün ölçülər VatanGame dəyərləri ilə birebirdir, JS exception yoxdur.
- Əlavə (2026-12-27): qonaq halı VatanGame məntiqinə çatdırıldı (`auth.js`/`auth.css`, `plan20261227h`): Çıxışdan sonra Preview demo sessiya bayrağı ilə geri qayıtmır, panel yetim qalmır (closeUserMenu), alt nav qonaqda "Daxil ol", burgerdə "Zepto Shop-a xoş gəldiniz" kartı (radius 22, padding 14, düymə 44px) və qonaq tile-ları (Bütün Kateqoriyalar/Səbət/Balans/Əlaqə); bottom-nav ikonları VatanGame SVG yolları ilə eyni (home/gamepad rect/wallet/cart/login, 21px, aktiv underline); login dialoqu: tablar 46px "Üzv ol", input sol ikonları, submit 52px ox ikonu ilə, Google "və ya" ayırıcısı ilə altda tünd; mountDialog dublikat qorunması. Yoxlama (390px CDP + screenshot): Çıxış→Daxil ol, kart/tile/dialoq ölçüləri birebir, JS exception yoxdur.
- Əlavə (2026-12-27): hər paketin ayrıca səhifəsi sistemi + SMM xidmətləri (`store.js`/`store.css`/`store.json`, `plan20261227smm1`): `/xidmet/<kateqoriya>/<paket-slug>/` və `/mehsul/...` route-ları `renderPackage` ilə açılır (qiymət, köhnə qiymət/-20%, target inputu, İndi sifariş et + Səbətə əlavə et (ZSCart), digər paketlər); mövcud xidmət/məhsul kateqoriyalarının bütün paketlərinə slug + stub səhifə (151 paket); yeni SMM kateqoriyaları: TikTok Xidmətləri (49 paket: izləyici/real izləyici/video baxışı/bəyənmə/şərh/canlı), Instagram Xidmətləri (30), YouTube Xidmətləri (5) — adlar/miqtar VG strukturu ilə eyni, qiymətlər VG +10% (qəpik), köhnə qiymət +25%; ikonlar `/store-icons/*-xidmetleri.svg` (orijinal, bizim üslubda); drawer menyusuna 3 keçid, breadcrumb CHAINS, sitemap +154 URL. Yoxlama (390/1440 CDP + screenshot): TikTok kateqoriya 49 paket/6 qrup, paket səhifələri (1.10₼/-20%, UC 60/IG 1000/YT 1000), drawer keçidləri, JS exception yoxdur.
- Əlavə (2026-12-27): SMM kartları əsas Xidmətlər səhifəsinə (`/page/xidmetler`, `catalog-cards-services`) da əlavə olundu — TikTok Xidmətləri / Instagram Xidmətləri / YouTube Xidmətləri (`game-smm-*` kartları, cover-lər `/smm-*-cover.svg`, `style.css` qaydaları, versiya `plan20261227smm1`). Yoxlama (390/1440 CDP + screenshot): 7 kart, SMM keçidləri `/xidmet/<kat>/`, JS exception yoxdur.
- Əlavə (2026-12-27): SMM kateqoriya ikonları zəngin üslubda yeniləndi (`/store-icons/*-xidmetleri.svg?v=smm2`): böyük duotone TikTok notu, qalın Instagram kamera glyph-i, dolğun YouTube play — VG-də bu kateqoriyaların ayrıca SVG-si yoxdur (məhsul şəkilləri paketə özəl renderdir), ona görə orijinal SVG-lər digər store ikonları ilə eyni glossy tərzdə çəkildi. Yoxlama (390px CDP + screenshot): `/xidmetler` kartlarında ikonlar digərləri ilə eyni görünür, JS exception yoxdur.
- Əlavə (2026-12-27): SMM cover-ləri zəngin səhnələrlə yeniləndi (`smm-*-cover.svg?v=smm2`: telefon maketi, izləyici/baxış pill-ləri, ürəklər, qızıl sikkələr); desktop-da profil paneli backdrop-u header-i örtmür (`auth.css` ≥761px: `.zs-sheet-backdrop{top:67px}`); Preview header fonu canlıdakı kimi edildi (`style.css` son override: `rgba(7,7,13,.82)` + backdrop-filter none — canlıda ölçülən dəyərlər). Versiyalar: `style.css plan20261227smm2`, `auth.css plan20261227j`. Yoxlama (1440 CDP + screenshot): header bg .82/blur none (canlı ilə eyni), panel açıqda header səlis, backdrop top 67px, JS exception yoxdur.
