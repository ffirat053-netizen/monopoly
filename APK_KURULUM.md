# Android APK Kurulum Rehberi (GitHub → Capacitor)

Bu projede Firebase istemci ayarları (`firebase-applet-config.json`), `capacitor.config.json`, relative Vite `base: './'` ayarı ve `public/manifest.json` hazırdır. Ekstra `.env` dosyası veya manuel ayar gerekmez.

## Adımlar

1. GitHub'a gönderdikten sonra projeyi bilgisayarınızda klonlayın ve bağımlılıkları kurun:
   ```bash
   npm install
   npm run build
   ```
2. Capacitor Android platformunu ekleyip derlemeyi eşitleyin:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync
   npx cap open android
   ```
3. Android Studio içinde **Build → Build Bundle(s) / APK(s) → Build APK(s)** seçerek APK çıktısını alın.

## Önemli Firebase Notu

- **Yönetici hesabı:** `ffurkanffirat@gmail.com` ile giriş yaptığınızda üst barda ve **Ayarlar** ekranında **Yönetici Paneli** otomatik açılır.
- **Google ve Apple Giriş:** Firebase Console → *Authentication → Sign-in method* ekranında **Google** ve **Apple** sağlayıcılarının etkin olduğundan ve APK paket adının / alan adının yetkili listesinde eklendiğinden emin olun.
