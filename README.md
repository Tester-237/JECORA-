# Jemuran Pintar - proyek APK (Capacitor)

## Yang perlu dipasang dulu
- Node.js (LTS)
- Android Studio (sudah termasuk Android SDK dan JDK)

## Langkah membuat APK
```bash
cd jemuran-app
npm i @capacitor/core @capacitor/android @capacitor/local-notifications
npm i -D @capacitor/cli
npx cap add android
npx cap sync
npx cap open android
```
Di Android Studio: Build > Build Bundle(s) / APK(s) > Build APK(s).
File APK ada di android/app/build/outputs/apk/debug/.

## Kalau mengubah halaman
Edit www/index.html, lalu jalankan `npx cap sync` dan build ulang.

## Catatan
- capacitor.config.json sudah diatur supaya aplikasi boleh mengakses ESP8266 lewat http
  (androidScheme http, cleartext true, dan CapacitorHttp aktif).
- Notifikasi hujan memakai plugin LocalNotifications. Di Android 13 ke atas aplikasi
  akan meminta izin saat lonceng ditekan. Kalau notifikasi tidak muncul, tambahkan di
  android/app/src/main/AndroidManifest.xml:
  <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
- Notifikasi ini hanya berjalan saat aplikasi terbuka. Untuk notifikasi saat aplikasi
  ditutup, ESP8266 yang harus mengirim push (FCM, ntfy, atau Telegram).
- Ikon dan font sekarang diambil dari internet (jsdelivr dan Google Fonts). Agar tetap
  tampil tanpa internet, unduh file lucide.min.js dan font-nya ke folder www lalu ubah
  alamat di index.html.

## Build lewat GitHub + Codemagic (tanpa Android Studio)
1. Unggah isi folder ini ke repo GitHub (file codemagic.yaml harus ada di root repo).
2. Di Codemagic: Add application > pilih repo > pilih proyek Ionic/Capacitor.
3. Pilih konfigurasi dari file codemagic.yaml, lalu Start new build.
4. Setelah selesai, unduh file .apk dari bagian Artifacts dan pasang di HP.

Catatan: ini menghasilkan APK debug yang bisa langsung dipasang. Untuk rilis ke Play Store
kamu perlu menandatangani APK dengan keystore (lihat dokumentasi code signing Codemagic).
Versi Node dan Java di codemagic.yaml (22 dan 21) mengikuti kebutuhan Capacitor terbaru.
Kalau build gagal karena versi, sesuaikan dengan syarat versi Capacitor yang terpasang.
