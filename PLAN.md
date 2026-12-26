# PLAN — VatanGame mobil strukturunun ZeptoShop Preview-ə uyğunlaşdırılması

Status: İSTİFADƏÇİ TƏRƏFİNDƏN TƏSDİQLƏNİB (v6, 2026-12-26). İcra hələ başlamayıb — istifadəçinin ayrıca başlama əmri (və ya gecə GitHub Issue başlama əmri) gözlənilir. Bütün dəyişikliklər yalnız Preview qovluğunda (`C:\Zepto Shop\Preview\sayt`) aparılacaq; canlı `pages_deploy` qovluğuna toxunulmayacaq.

## Analiz xülasəsi (əsas götürülən faktlar)

**VatanGame.Az tərəfi:** Sayt Inertia/Vue SPA-dır — server HTML-də yalnız `#app` qabı gəlir, əsl struktur `app.js/app.css` bundle-larındadır. CSS-dən təsdiqlənən komponentlər: sticky, güclü blur-lu «pill» header (`.vg-header`, mobil hündürlüyü 64px, burger 44px), axtarış pill-i (`.vg-header__search`, 46px), sürüşən canlı zolaq (`.vg-ticker`, 40s marquee animasiyası), horizontal sürükməli sürətli keçid zolağı (`.vg-menurow`), blur backdrop-lı sol drawer (`.vg-drawer`), avatar-dan açılan profil paneli (`.vg-upanel`, radius 24px), yaşıl balans çipi və `+` düyməsi (`.vg-balance`), 42px avatar (`.vg-avatar`). Onların mətnləri/şəkilləri/kodu köçürülmür — yalnız struktur və nizam götürülür, bütün məzmun bizimki qalır.

**Bizim Preview tərəfi:** Header elementləri hər səhifənin HTML-ində təkrarlanır, amma faktiki header alətləri, hamburger menyu, axtarış paneli, profil paneli və alt naviqasiya `auth.js`-də mərkəzi olaraq qurulur (`auth.js:37-102`). Axtarış hazırda 15 elementlik əl siyahısıdır (`auth.js:19-35`), nəticələrdə şəkil/qiymət yoxdur, yalnız lupa ikonu var (`auth.js:70`). Kataloq məlumatı mövcuddur: `catalog.json` (158 məhsul, `{name, price, kind}`), `store.json` (sections/categories). Breadcrumb komponenti (`breadcrumbs.js`) hazırdır, `/page/hesab` zənciri hazırda "Şəxsi kabinet" adlanır (`breadcrumbs.js:39`). Header-də blur var, amma zəifdir (`style.css:170-178`); mobil avatar ≤480px-də 32px-ə kiçilir (`auth.css:24`). Statik status mətnləri: `page/xidmetler/index.html:1417,1430,1443,1456`, `page/mehsullar/index.html:1430,1443`; dinamik stok tam ayrı mexanizmdir (`script.js:802`, `shop.js:545`). Üzən WhatsApp hazırda `.fab-wa` (`style.css:785-802`: `bottom:25px; z-index:40`), bottom-nav isə `z-index:990` (`auth.css:124`) — mobilde nav onu örtür.

## Addım-addım icra planı

**Faza 0 — Hazırlıq və baseline.** Preview serveri (8789) ilə 390/768/1440px-də mövcud vəziyyət qeydə alınır. İş yalnız `C:\Zepto Shop\Preview\sayt`-dədir; canlı `pages_deploy`-a toxunulmur.

**Faza 1 — Header: blur + 40px avatar/axtarış düyməsi.**
- `style.css` `.header`: fon demək olar solid (~.94) + `backdrop-filter: blur(18px) saturate(1.5)` — sürüşdürəndə arxa mətn loqo altından görünməyəcək. Inline stil pozarsa `auth.css` override nümunəsi tətbiq olunur.
- `auth.css`: profil avatarı və axtarış düyməsi ikisi də **40px**; ≤480px-dəki 32px istisnası ləğv olunur; yaşıl status nöqtəsi avatarın sağ-alt küncündə ağ halqa ilə.
- `auth.js`: ≥1200px-də gizli axtarış düyməsi (`auth.css:106`) desktopda da görünür, eyni paneli açır.

**Faza 2 — Axtarış pəncərəsi.**
- `auth.js`: indeks üç mənbədən qurulur — kateqoriya/oyun/səhifə siyahısı (hər elementə öz kvadrat şəkli), `catalog.json`-dakı **bütün 158 məhsul** (ad + AZN qiymət + kateqoriya), `store.json` sections/categories. Təkrarlar href+ad üzrə təmizlənir; şəkilsiz məhsula kateqoriya şəkli düşür.
- Nəticə kartı: lupa silinir → 48px kvadrat thumbnail, ad, qiymət/kateqoriya sətri, `>` oxu. Boş sorğuda başlıq **"POPULYAR KATEQORİYALAR"**, ilk 6 kateqoriya şəkilli; yazdıqca canlı filtr.
- Input-un sağında görünən **`Esc` kbd düyməsi** (× əvəzinə); mövcud Esc məntiqi (`auth.js:76`) saxlanılır, fokus axtarış düyməsinə qayıdır. Panel mobilde header altında tam-enli sheet, desktopda mərkəzi enli pəncərə; nəticə limiti 12, şəkillər lazy.

**Faza 3 — Sürətli keçidlər zolağı və canlı zolaq (ticker).**
`auth.js` + `auth.css`: header altında şəkilli horizontal oyun/kateqoriya zolağı və şəxsi məlumatsız ticker — 40s linear marquee, hover-də pauza, `prefers-reduced-motion`-da söndürülür, "CANLI" nişanı yaşıl nöqtə ilə.

**Faza 4 — Sol burger menyusu (DRAWER) tam yenidən qurulur.**
Hazırkı uzun sürüşdürülən menyu (`auth.js:47-64`) silinir. Yeni drawer `flex-column` düzülüşündədir: üst və alt bloklar bərkidilir, yalnız orta "MENYU" siyahısı sürüşür.
- **Üst başlıq:** solda sayt loqosu (`ZEPTO SHOP`), sağ küncdə `X` bağla düyməsi. Drawer soldan sürüşərək açılır (backdrop blur + qaraltma); X / Esc / backdrop klik ilə bağlanır (mövcud `closeMenu` məntiqi `auth.js:79-83`).
- **Kompakt balans kartı:** avatar + **"Xoş gəldin, [Ad]"** + **"ƏSAS BALANS: məbləğ"** (dinamik, `data-zs-wallet` mexanizmi `auth.js:106`) + sağda böyük **"+ Artır"** düyməsi (bənövşəyi gradient, keçid `/page/hesab/#wallet`). Qonaqda kart "Xoş gəldin" + "Daxil ol / Qeydiyyat" variantına çevrilir. Qısa UID və "Təsdiqlənmiş" nişanı da bu kartdadır.
- **4-lü sürətli düymə zənciri (grid, 4 sütun):** **Sifarişlərim, Səbət** (badge ilə), **Xallar, Dəstək**. Qonaqda bu düymələr login dialoqunu açır.
- **Şəkilli "MENYU" siyahısı:** düz mətn linkləri silinir; hər sətirdə solda 44px real kvadrat thumbnail (bizim coverlər/`store-icons`), ad (+ kiçik kateqoriya sətri), sağda `>` oxu. Siyahı: Bütün Oyunlar, PUBG Mobile, PUBG UC, Free Fire, Steam, TikTok Jeton, PUBG Config, Roblox Robux + quyruqda Xidmətlər/FAQ/Haqqımızda — köhnə cloned-nav dublikatı aradan qalxır, keçid itmir.
- **Alt bölmə (bəridilmiş):** əlaqə nömrəsi + "24/7 xidmət" və yan-yana **WhatsApp** (yaşıl) / **Zəng** (bənövşəyi) düymələri.
- Mətn kəsilməsi: ad/e-poçtda `min-width:0` + ellipsis, düymələrdə wrap; 320px-də yoxlanılır. Fayllar: `auth.js`, `auth.css`.

**Faza 5 — Sağ profil paneli (`.zs-upanel`): blur + z-index + animasiya.**
- **Arxa fon bulanıqlığı:** panel açılanda modal örtük — `backdrop-filter: blur(16px); background: rgba(7, 7, 13, 0.75)` — həm mobil sheet-də, həm desktop dropdown-da işləyir (hazırkı `.zs-sheet-backdrop` blur 4px-dir, `auth.js:190` `applyMode` məntiqi yenilənir); klik/Esc ilə bağlanır. Panelin öz səthi də şüşəli olur (yarı-şəffaf tünd fon + blur).
- **`z-index` pilləkəni:** header (50) < bottom-nav (990) < **üzən WhatsApp (995)** < drawer backdrop/paneli (1000/1010) < **profil backdrop-u (1040) < `.zs-upanel` (1050)** < auth dialoqu. Panel açıq olanda alt naviqasiya və WhatsApp düyməsi bulanıq örtüyün altında qalır, panel tam modal kimi görünür. Menyu/panel qarşılıqlı bağlama məntiqi saxlanılır.
- **Forma/animasiya/hover:** bütün künclər `border-radius: 24px`; açılış `opacity` + `translateY(-8px) scale(.98) → none`, `cubic-bezier(.22,1,.36,1)`; menyu sətri hover-da ikon plitəsi bənövşəyi gradientlə dolur (turkuaz `is-fill` qaydaları bənövşəyi/yaşıl xəritəyə çevrilir), sürətli düymələrin göy ikonu (`#38bdf8`) → bənövşəyi `#8b5cf6`.
- **Kartlar/rənglər:** Balans yaşıl `#4ade80`, Xallar açıq bənövşəyi, "Təsdiqlənmiş" yaşıl, UID badge-i olduğu kimi.

**Faza 6 — İstifadəçi paneli səhifəsi və "+ Balans Yüklə".**
`shop.js`/`shop.css`: balans bölməsində böyük tam-enli "+ Balans Yüklə" (bənövşəyi gradient, mövcud wallet axınına bağlı), məlumat kartları (Balans yaşıl, Xallar bənövşəyi, Sifarişlər), aktiv tab vurğusu bənövşəyi, mobil tab zolağı horizontal scroll saxlanılır.

**Faza 7 — Breadcrumb.**
`breadcrumbs.js`: "Şəxsi kabinet" → "İstifadəçi Paneli" (admin zənciri də), hash-tab üçüncü seqmenti (Balans Yüklə/Sifarişlərim/Xallar/Dəstək/Parametrlər) komponentin özünübərpa mexanizmi ilə; alınmasa statik zəncir qalır.

**Faza 8 — Bottom nav.**
Mövcud 5 elementli sabit panel saxlanılır; mərkəzi Balans düyməsinin turkuaz gradienti (`auth.css:124`) → `#7c3aed → #8b5cf6`, aktiv ikon bənövşəyi, balans vurğusu yaşıl; safe-area və body padding yoxlanılır. Bottom-nav-ın `z-index: 990` dəyəri qalır — profil paneli və WhatsApp düyməsi ondan yuxarıda işləyir (Faza 5 və 9).

**Faza 9 — Üzən WhatsApp düyməsinin mövqeyi (mobil).**
- Problem: `.fab-wa` hazırda `bottom:25px; z-index:40` (`style.css:785-802`) — mobilde bottom-nav (`z-index:990`) onu örtür, düymə yarımçıq görünür.
- Həll (`style.css`, yalnız mobil `@media (max-width: 768px)`):
  - `bottom: calc(88px + env(safe-area-inset-bottom, 0px))` — 390px-də ölçülüb bottom-nav-ın üst kənarından azı 12px boşluq qalacaq şəkildə lazım olsa 96–104px-ə tənzimlənir.
  - `right: max(16px, env(safe-area-inset-right, 0px))`.
  - `z-index: 995` — bottom-nav-dan (990) yuxarı, drawer/profil backdrop-larından (1000+) aşağı.
- 56px dairə ölçü və yaşıl fon/kölgə olduğu kimi qalır. Desktopda (≥769px) mövqe dəyişmir: `right:25px; bottom:25px`.
- Yoxlama: 390px-də scroll zamanı düymə tam görünür, nav üzərinə çıxmır, basılanda `wa.me` açılır.

**Faza 10 — Kateqoriya/məhsul kartlarında "Mövcuddur" nişanı.**
- **Statik mətnlərin əvəzlənməsi:** kartlardakı bütün **"Sifariş qəbul olunur"** və **"Stokda var"** yazıları **"Mövcuddur"** ilə əvəz olunur. Təsdiqlənən konkret yerlər: `page/xidmetler/index.html:1417,1430,1443,1456` (4 ədəd `.zepto-status-badge`), `page/mehsullar/index.html:1430` (`#zepto-steam-status`), `page/mehsullar/index.html:1443` (`#zepto-config-status`). İcra zamanı bütün səhifələrdə təkrar grep ilə başqa statik hallar da yoxlanılır; elementlərin `id`/class qarmaqları saxlanılır, yalnız mətn və vizual dəyişir.
- **Nişan dizaynı (VatanGame nizamı, ZeptoShop rəngləri ilə):** müasir pill/badge — `border-radius: 999px`, dolğu `4px 11px`, şrift ~12px/700; yarı-şəffaf yaşıl fon `rgba(74,222,128,.12)`, incə parlaq yaşıl sərhəd `1px solid rgba(74,222,128,.45)`, mətn yaşıl `#4ade80`; solunda kiçik yanan yaşıl nöqtə — 7px dairə, `box-shadow: 0 0 8px rgba(74,222,128,.8)` (mövcud `.zs-game-status[data-stock]:before` parıltı nümunəsi `shop.css:20` əsas götürülür). Qayda `style.css`-də mərkəzi `.zepto-status-badge` tərifi kimi yazılır (səhifə inline stilləri pozarsa `auth.css` override nümunəsi); `--steam`/`--ok` variantları da eyni yaşıl pill olur.
- **VACİB İSTİSNA — PUBG Random dinamik stoku toxunulmazdır:** `script.js:802`-dəki `.pd-stock-badge[data-stock]` şablonu, `shop.js:545`-dəki `stocks()` funksiyası, `/stock` API sorğusu və `[data-stock]` elementləri plan xaricindədir — dəyişdirilmir, adına/mətninə/yenilənməsinə toxunulmur. Orada sayı avtomatik yazılan "Stok: N" göstəricisi olduğu kimi qalır (0 olduqda `.zs-stock-zero` qırmızı vəziyyəti də daxil). Eyni şəkildə admin panelindəki təsvir cümləsi (`shop.js:387`) kart nişanı olmadığı üçün dəyişmir.
- Yoxlama: Xidmətlər/Məhsullar kartlarında yalnız "Mövcuddur" pill-i görünür; PUBG Random kart/detalında dinamik stok sayı əvvəlki kimi çıxır və yenilənir.

**Faza 11 — Bütün Preview səhifələrinin dərin analizi və VatanGame UX həllərinin tətbiqi.**
Yalnız header/menyu ilə kifayətlənilmir: Preview qovluğundakı **bütün real səhifələr** analiz olunur (redirect stub-lar istisna) — Ana səhifə, Məhsullar, Kateqoriyalar, Məhsul detalı (details + category/mehsul səhifələri), Səbət (`/sebetim/`), Hesab (`/page/hesab`) və s. (Xidmətlər, Əlaqə/FAQ/Haqqımızda/Niyə biz, 404).
- **11.1 Audit xəritəsi (hər səhifə tipi üzrə):** düzülüş iyerarxiyası, kart şəbəkəsi, tipoqrafiya ölçüləri, 44px-dən kiçik toxunuş sahələri, hover-only vəziyyətlər (mobildə işləmir), inline stil təkrarlanması xəritəsi (ortaq `style.css/auth.css/shop.css` qaydaları ilə səhifə daxili stillərin fərqi). Audit nəticəsi Faza 12-14 hesabatının əsasını təşkil edir.
- **11.2 VatanGame-dən götürüləcək UX/UI həlləri (yalnız fayda verənlər, ZeptoShop palitrasında):** (a) kart düzülüşləri — kvadrat thumbnail, tam-kart keçidi, qiymət+status pill-inin vahid xətti, hover-də qaldırma/sərhəd parıltısı (bənövşəyi); (b) mikro-animasiyalar — düymə press (`scale(.97)`), `+` ikonunun hover fırlanması, drawer/upanel/ticker keçidlərinin vahid easing-i (`cubic-bezier(.22,1,.36,1)`), transform/opacity-only (sürət itkisiz), `prefers-reduced-motion` hörməti; (c) mobil oxunaqlılıq — gutter birliyi, `clamp()` tipoqrafiya, minimum 44px toxunuş sahəsi, sticky header ofsetində mövcud zoom (`html{zoom:.9}`) qaydalarına riayət; (d) sürətli keçidlər — hər səhifə tipində menurow/subnav nizamı, məhsul detallında sticky altdan-al (səbətə at/əldə et) sahəsinin vizual qiymətləndirilməsi (funksional axın dəyişməz); (e) footer strukturu — loqo+qısa mətn, Kateqoriyalar, Dəstək/Şərtlər, Əlaqə sütunları bizim məzmun və keçidlərlə, alt copyright zolağı; mobilde yığcam/stacked düzülüş; (f) boş/yüklənmə vəziyyətləri — mövcud `zs-empty-state` nümunəsinin bütün səhifə tiplərində vahid görünüşü; (g) status nişanlarının vahid sistemi (Faza 10 pill-i hər yerdə, dinamik stoklar istisna qalmaq şərti ilə).
- **11.3 Tətbiq qaydaları:** dəyişikliklər əvvəlcə ortaq CSS/JS-lərə (`style.css`, `auth.css`, `shop.css`, `auth.js`, `script.js` şablonları — stok elementi istisna olmaqla) yazılır; səhifəyə xas inline stil yalnız ortaq qayda ilə həll olunmasa dəyişir və siyahısı hesabatda göstərilir. Yeni kitabxana/font xarici şəkil əlavə olunmur (yalnız mövcud assetlər). Heç bir VatanGame mətn/şəkil/marka elementi köçürülmür — yalnız struktur, nizam və qarşılıqlı əlaqə nümunələri götürülür, rənglər yalnız `#7c3aed / #8b5cf6 / #4ade80`.
- **11.4 İstisna yenidən təsdiqlənir:** bütün səhifə auditində PUBG Random dinamik stoku (`[data-stock]`, `stocks()`, `/stock`) heç bir fazada dəyişdirilmir.

**Faza 12 — Palitra təmizliyi və versiyalar.**
Bütün firuzəyi/göy vurğular yalnız toxunulan komponentlərdə ZeptoShop palitrasına (`#7c3aed / #8b5cf6 / #4ade80`) salınır: bottom-nav gradienti, drawer balans rəngi (`#7dd3fc`), upanel sürətli ikonu (`#38bdf8`), panel wallet rəngi (`#80d8f2`), turkuaz `is-fill` hover-ları, Faza 11-də götürülən bütün yeni elementlər. Saytın qalan dizaynına toxunulmur. Dəyişən CSS/JS-lərin `?v=` parametri bütün real səhifələrdə artırılır (~30 fayl, stub-lar istisna; nişan mətnləri dəyişən iki HTML faylında mətn redaktəsi də bu fəsiləyə daxildir).

**Faza 13 — Yoxlama, VatanGame müqayisəsi və hesabat.**
390/768/1440px-də Preview ↔ VatanGame yan-yana, səhifə tipi üzrə yoxlama cədvəli ilə: Ana səhifə, Məhsullar, Kateqoriyalar, Məhsul detalı, Səbət, Hesab, Xidmətlər, footer. Yoxlanacaq əsas nöqtələr: header blur scroll testi; avatar/axtarış 40px bərabərliyi; axtarış (boş→populyar şəkillər, “pubg”→qiymətli 158-lik indeks, Esc+fokus); drawer (loqo+X, balans kartı, 4-grid, şəkilli MENYU, alt əlaqə — 320px-də mətn kəsilmədən); profil paneli (blur örtük, panelin bottom-nav və WhatsApp düyməsinin üstündə görünməsi, Esc/backdrop ilə bağlanma); üzən WhatsApp-ın mobilde bottom-nav-dan yuxarıda tam görünməsi; kartlarda “Mövcuddur” pill-i və PUBG Random dinamik stokunun toxunulmaz qalması; ticker; hər səhifə tipində kart/mikro-animasiya/mobil oxunaqlılıq/sürətli keçid/footer cədvəli; console = 0 (qonaq + localhost demo rejimi). Nəticə repo `AGENTS.md`-sinə hesabat bölməsi kimi yazılır (müqayisə cədvəli + fərqlər + kompromislər), dəyişikliklər commit/push olunur. Canlı sayta toxunulmur.

## Fayl-fayl xülasə (v6)

| Fayl | Dəyişiklik |
|---|---|
| `auth.js` | Drawer tam yenidən qurulması (loqo+X, balans kartı, 4-grid, şəkilli MENYU, alt WhatsApp/Zəng), profil backdrop məntiqi hər iki rejimdə, axtarış indeksi+render (şəkil/qiymət/Esc), ticker+sürətli zolaq, desktop axtarış düyməsi |
| `auth.css` | Drawer pinned layout+keçid, `.zs-upanel` blur fonu + `z-index:1050` (backdrop 1040, aşağıda bottom-nav 990), avatar/axtarış 40px, status nöqtəsi, axtarış thumbnail kartları, ticker/menurow, hover palitrası, bottom-nav rəngləri, mətn wrap/ellipsis |
| `style.css` | `.header` solid fon + güclü blur; `.fab-wa` mobil qaydası: `bottom: calc(88px + env(safe-area-inset-bottom))`, `right: max(16px, env(safe-area-inset-right))`, `z-index: 995`; `.zepto-status-badge` pill dizaynı (yaşıl sərhəd/fon + yanan nöqtə); Faza 11-in ortaq kart/footer/mobil qaydaları |
| `page/xidmetler/index.html` | 4 nişan mətninin dəyişdirilməsi → “Mövcuddur” |
| `page/mehsullar/index.html` | 2 nişan mətninin dəyişdirilməsi → “Mövcuddur” (id-lər saxlanılır) |
| `breadcrumbs.js` | “İstifadəçi Paneli” etiketi + tab seqmenti |
| `shop.js` / `shop.css` | “+ Balans Yüklə” böyük düymə, kart/tab rəngləri (admin cümləsi və `stocks()` funksiyası dəyişmir) |
| `script.js` | Yalnız kart/detal şablonlarının vizual düzülüşü (Faza 11 çərçivəsində); `script.js:802` `.pd-stock-badge[data-stock]` şablonu istisna olaraq olduğu kimi qalır |
| Bütün real səhifələr (audit) | Faza 11 auditinə görə ortaq CSS/JS ilə uyğunlaşdırma; konkret səhifəyə xas dəyişikliklər hesabatda sadalanır |
| `catalog.json` / `store.json` | Yalnız oxunur (axtarış indeksi); şəkil sahəsi çatışmasa minimal xəritələmə |
| Real səhifə HTML-ləri (~30) | Yalnız `?v=` artırılması (yuxarıdakı iki fayl istisna olmaqla) |
| `AGENTS.md` (repo) | Sonda müqayisə hesabatı |

## Risklər və qeydlər

- VatanGame panel/axtarış daxili səhifələri login/JS arxasındadır — struktur CSS class-larından və routes siyahısından çıxarılıb, icra zamanı vizual müqayisə ilə dəqiqləşəcək.
- Kataloqda məhsul şəkli sahəsi yoxdur — kateqoriya şəkli xəritələməsinə ehtiyac var.
- Səhifə daxili inline header stilləri `style.css` dəyişikliyini zəiflədə bilər — `auth.css` override nümunəsi ehtiyat kimi plandadır.
- Faza 11-in heç bir maddəsi funksional axını (səbət/checkout/stok API) dəyişmir; yalnız vizual/UX təkmilləşdirmələri daxildir.
- İcra istifadəçinin ayrıca başlama əmri (gecə GitHub Issue başlama əmri) olmadan başlamır.
