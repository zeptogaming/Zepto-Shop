# PLAN — VatanGame mobil strukturunun ZeptoShop Preview-ə uyğunlaşdırılması

Status: İSTİFADƏÇİ TƏRƏFİNDƏN TƏSDİQLƏNİB (2026-12-26). İcra hələ başlamayıb — istifadəçinin növbəti əmri/gecə başlama əmri gözlənilir. Bütün dəyişikliklər yalnız Preview qovluğunda (`C:\Zepto Shop\Preview\sayt`) aparılacaq; canlı `pages_deploy` qovluğuna toxunulmayacaq.

## Analiz xülasəsi (əsas götürülən faktlar)

**VatanGame.Az tərəfi:** Sayt Inertia/Vue SPA-dır — server HTML-də yalnız `#app` qabı gəlir, əsl struktur `app.js/app.css` bundle-larındadır. CSS-dən təsdiqlənən komponentlər: sticky, güclü blur-lu «pill» header (`.vg-header`, mobil hündürlüyü 64px, burger 44px), axtarış pill-i (`.vg-header__search`, 46px), sürüşən canlı zolaq (`.vg-ticker`, 40s marquee animasiyası), horizontal sürükməli sürətli keçid zolağı (`.vg-menurow`), blur backdrop-lı sol drawer (`.vg-drawer`), avatar-dan açılan profil paneli (`.vg-upanel`, radius 24px), yaşıl balans çipi və `+` düyməsi (`.vg-balance`), 42px avatar (`.vg-avatar`). Onların mətnləri/şəkilləri/kodu köçürülmür — yalnız struktur və nizam götürülür, bütün məzmun bizimki qalır.

**Bizim Preview tərəfi:** Header elementləri hər səhifənin HTML-ində təkrarlanır, amma faktiki header alətləri, hamburger menyu, axtarış paneli, profil paneli və alt naviqasiya `auth.js`-də mərkəzi olaraq qurulur (`auth.js:37-102`) — bu, dəyişiklikləri 30 fayla səpmədən bir yerdən aparmağa imkan verir. Axtarış hazırda 15 elementlik əl siyahısıdır (`auth.js:19-35`), nəticələrdə şəkil/qiymət yoxdur, yalnız lupa ikonu var (`auth.js:70`). Kataloq məlumatı mövcuddur: `catalog.json` (158 məhsul, `{name, price, kind}`), `store.json` (sections/categories). Breadcrumb komponenti (`breadcrumbs.js`) hazırdır, `/page/hesab` zənciri hazırda "Şəxsi kabinet" adlanır (`breadcrumbs.js:39`). Header-də blur var, amma zəifdir (`style.css:170-178`, `rgba(7,7,13,.8)` + blur 16px); mobil avatar ≤480px-də 32px-ə kiçilir (`auth.css:24`), axtarış düyməsi ilə ölçüsü bərabər deyil.

## Addım-addım icra planı

**Faza 0 — Hazırlıq və baseline.** Preview serveri (8789) ilə 390/768/1440px ölçülərdə mövcud header/menyu/panel ekran görüntüləri və console xəta vəziyyəti qeydə alınır. İş yalnız `C:\Zepto Shop\Preview\sayt`-də aparılır; canlı `pages_deploy` qovluğuna toxunulmur.

**Faza 1 — Header (şəffaflıq və avatar ölçüsü).**
- `style.css` `.header`: fon `rgba(7,7,13,.8)` → demək olar solid (`~.94`) + `backdrop-filter: blur(18px) saturate(1.5)`, alt sərhəd və `z-index` mövcud ardıcıllığa görə yoxlanılır — məqsəd sürüşdürəndə arxa mətnlərin loqo altından görünməməsidir. Səhifə daxili inline stillər pozarsa, eyni `auth.css` `!important` nümunəsi tətbiq olunur.
- `auth.css`: header-dəki profil avatarı (`.zs-user-btn .zs-avatar`, hazırda 42/36px qarışıq) və axtarış düyməsi (`.zs-search-btn`) hər ikisi **40px** yüksəkliyə gətirilir; ≤480px qaydasındakı 32px istisnası ləğv olunur. Yaşıl status nöqtəsi (`.zs-online`) avatarın sağ-alt küncünə səliqəli, ağ halqa ilə yerləşdirilir.
- `auth.js`: ≥1200px-də hazırda gizli olan axtarış düyməsi (`auth.css:106`) desktop-da da görünür və eyni axtarış panelini açır.

**Faza 2 — Axtarış pəncərəsinin yenilənməsi.**
- `auth.js` `searchIndex` və `renderSearch` yenidən qurulur: indeks üç mənbədən yığılır — (a) kateqoriya/oyun/səhifə siyahısı (hər elementə layihəmizdəki mövcud kvadrat şəkil əlavə olunur: oyun coverləri, `store-icons/*.svg` kateqoriya ikonları), (b) `catalog.json`-dakı 158 məhsul (ad + qiymət AZN formatında + `kind`-dən kateqoriya adı), (c) `store.json` categories/sections elementləri. Təkrarlar href+ad üzrə təmizlənir; şəkli olmayan məhsul üçün kateqoriya şəklinə düşülür.
- Nəticə kartı: lupa silinir, yerinə 48px kvadrat thumbnail (`object-fit: cover`, radius 12px), ad, ikinci sətirdə qiymət/kateqoriya, sağda → ox. Boş sorğuda başlıq **"POPULYAR KATEQORİYALAR"** olur və ilk 6 kateqoriya şəkilli göstərilir; yazdıqca canlı filtr (mövcud `input` hadisəsi saxlanılır).
- Input-un sağındakı × düyməsi `Esc` kbd düyməsi ilə əvəz olunur (mövcud Esc ilə bağlama məntiqi `auth.js:76` saxlanılır, fokus axtarış düyməsinə qayıdır). Panel mobilde header altında tam-enli sheet, desktop-da mərkəzi enli pəncərə olur; nəticələr 12 elementlə məhdudlaşdırılır, şəkillər lazımi yüklənir — sürət itkisi olmamasına nəzarət.

**Faza 3 — Sürətli keçidlər zolağı və canlı zolaq (ticker).**
- `auth.js` `mountHeader`-ə iki yeni element əlavə olunur (bütün səhifələrdə avtomatik): header altında oyun/kateqoriya şəkilli horizontal zolaq (mövcud coverlərlə, "Hamısı" keçidi ilə) və canlı bildiriş zolağı. Ticker məzmunu şəxsi məlumatsız ümumi elanlardan qurulur (məs. xidmət xəbərləri — ad/filial məlumatı yox).
- `auth.css`: zolaqlara VatanGame nizamı — horizontal scroll + gizli scrollbar, ticker-də 40s linear marquee, hover-də pauza, `prefers-reduced-motion`-da animasiya söndürülür, canlı nişan yaşıl nöqtə + "CANLI" mətn.

**Faza 4 — Hamburger menyu (drawer) harmoniyası.**
- `auth.js`: hazırda header altında açılan menyu sol drawer-ə çevrilir — backdrop (blur + qaraltma), sürüşmə animasiyası, Esc/backdrop klik ilə bağlanma (mövcud `closeMenu` məntiqi yenidən istifadə olunur).
- Mobil profil kartına desktop paneldən eyni məlumat bloku əlavə olunur: qısaldılmış UID (`#123456` məntiqi `auth.js:125-126` yenidən istifadə), "Təsdiqlənmiş" nişanı (yalnız `emailVerified` olarsa), Balans/Xallar mini-kartları (mövcud `data-zs-wallet` mexanizmi `auth.js:106` — yeni API çağırışı yox). Qonaq vəziyyətində mövcud welcome + 3 sürətli tile saxlanılır.
- Mətn qırılması yoxlanışı: ad/e-poçt üçün `min-width:0` + ellipsis, düymə mətnləri üçün wrap — 320px enində yoxlanılır (`auth.css:21` qaydaları əsas götürülür).

**Faza 5 — İstifadəçi paneli və "+ Balans Yüklə".**
- `auth.js` profil paneli (`.zs-upanel`, `auth.js:151-198`) strukturca saxlanılır, rəngləri uyğunlaşdırılır: sürətli düymələrin göy (`#38bdf8`) ikonu → bənövşəyi (`#8b5cf6`), balans vurğusu → yaşıl `#4ade80`, "Təsdiqlənmiş" nişanı yaşıl qalır.
- `shop.js` / `shop.css`: panelin ümumi/balans bölməsində böyük tam-enli **"+ Balans Yüklə"** düyməsi (gradient `#7c3aed → #8b5cf6`, `+` ikonu) mövcud wallet axınına bağlanır; məlumat kartları (Balans yaşıl, Xallar bənövşəyi, Sifarişlər) mövcud `zs-profile-stats` quruluşu ilə razılaşdırılır, aktiv tab vurğusu bənövşəyi olur. Mobil tab zolağının horizontal scroll davranışı (`shop.css:17`) saxlanılır.

**Faza 6 — Breadcrumb.** `breadcrumbs.js:39,48`-də "Şəxsi kabinet" → "İstifadəçi Paneli" dəyişir, admin zənciri də uyğunlaşır. Əlavə alt-addım: `#wallet/#orders/#bonus/#support/#settings` hash-lərinə görə üçüncü seqment (Balans Yüklə, Sifarişlərim …) — komponentin mövcud özünübərpa mexanizmi ilə; alınmasa statik zəncir qalır (risk qeydi planda).

**Faza 7 — Alt sabit naviqasiya.** `auth.css:124` mövcud bottom-nav saxlanılır (5 element, mərkəzi qaldırılmış Balans, safe-area, body alt padding). Turkuaz→bənövşəyi gradient dəyişir: mərkəzi düymə `#7c3aed → #8b5cf6`, aktiv element ikonu bənövşəyi, balans məbləği vurğusu yaşıl. Balans rəqəmi/qalan funksionallıq dəyişmir.

**Faza 8 — Rəng palitrası təmizliyi (yalnız toxunulan səthlərdə).** VatanGame-in firuzəyi/göyü heç yerə köçürülmür. Bizdəki səpələnmiş turkuaz/göy vurğular yalnız bu komponentlərdə dəyişir: bottom-nav mərkəz gradienti (`auth.css:124`, `#1AD1B9→#6B73FF`), drawer balans rəngi (`#7dd3fc`), upanel sürətli ikonu (`#38bdf8`), panel wallet rəngi (`shop.css` `#80d8f2`). Əsas dəyişənlər (`--zs-accent` və s.) planda təsdiqlənib `#7c3aed/#8b5cf6/#4ade80` xəritəsinə salınır; saytın qalan hissəsinin dizaynına toxunulmur.

**Faza 9 — Versiya artırılması.** Dəyişən CSS/JS fayllarının `?v=` parametri bütün real səhifələrdə artırılır (redirect stub-lar istisna; siyahı icra zamanı çıxarılır, təxmini ~30 fayl). Preview python server keş başlığı vermədiyi üçün yoxlamada Ctrl+F5 qeydi saxlanılır.

**Faza 10 — Yoxlama, müqayisə və hesabat.** 390/768/1440px-də Preview ekran görüntüləri VatanGame mobil görünüşü ilə yan-yana yoxlanılır: header-da yazı görünməməsi (scroll testi), avatar/axtarış bərabər ölçüsü, axtarışda boş→populyar şəkillər, "pubg" yazdıqda qiymətli məhsullar, Esc ilə bağlanma və fokus, drawer-də 320px-də mətn kəsilməməsi, bottom-nav mərkəz düyməsi, ticker animasiya/pauza, console xətası = 0 (qonaq + demo-giriş vəziyyətləri, yalnız localhost-da). Nəticə repo kökündəki `AGENTS.md`-yə hesabat bölməsi kimi yazılır (müqayisə cədvəli + fərqlər + qəbul olunan kompromislər), dəyişikliklər commit/push olunur. Canlı sayta (Cloudflare `pages_deploy`) **toxunulmur**.

## Fayl-fayl xülasə

| Fayl | Dəyişiklik |
|---|---|
| `auth.js` | Header alətləri, axtarış indeksi+render (şəkil/qiymət/Esc), ticker və sürətli zolaq elementləri, drawer profilinə UID/Təsdiqlənmiş/Balans/Xallar |
| `auth.css` | Avatar/axtarış 40px, status nöqtəsi, axtarış kartları+thumbnail, ticker/menurow, drawer keçidi, bottom-nav rəngləri, mətn qırılması düzəlişləri |
| `style.css` | `.header` fonu daha solid + güclü blur |
| `breadcrumbs.js` | "İstifadəçi Paneli" etiketi + tab seqmenti |
| `shop.js` / `shop.css` | "+ Balans Yüklə" böyük düymə, məlumat kartları rəngləri, aktiv tab vurğusu |
| `catalog.json` / `store.json` | Yalnız axtarış indeksi üçün oxunur; sahə çatışmasa minimal əlavə |
| Real səhifə HTML-ləri (~30) | Yalnız `?v=` artırılması |
| `AGENTS.md` (repo) | Sonda hesabat bölməsi |

## Risklər və qeydlər

- VatanGame panel/axtarış daxili səhifələri login/JS arxasındadır — struktur CSS class-larından və routes siyahısından çıxarılıb, icra zamanı vizual müqayisə ilə dəqiqləşəcək.
- Kataloqda məhsul şəkli sahəsi yoxdur — kateqoriya şəkli xəritələməsinə ehtiyac var.
- Səhifə daxili inline header stilləri `style.css` dəyişikliyini zəiflədə bilər — `auth.css` override nümunəsi ehtiyat kimi plandadır.
- İcra istifadəçinin ayrıca başlama əmri (gecə GitHub Issue əmri) olmadan başlamır.
