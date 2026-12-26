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
