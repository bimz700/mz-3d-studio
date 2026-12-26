# Mz 3D Studio — APK Android

Versi **1.0.0** (versionCode 100), package `com.mz.studio`, minSdk 26, targetSdk 34.
Orientasi terkunci **sensorLandscape** (boleh dibalik kiri-kanan, tidak pernah portrait).

Editor web satu file di `../editor/index.html` tertanam offline
di `app/src/main/assets/index.html` bersama `shim.js` jembatan APK:

- Simpan/Export (.mz3d, GLB, OBJ, STL, PNG) lewat pemilih file Android (SAF Create Document).
- Buka/Import lewat SAF Open Document.
- Autosave IndexedDB WebView; tombol Home/masuk latar memicu `flushAutosave()`.
- Back Android: dialog Simpan Sebelum Keluar / Keluar Tanpa Simpan / Batal dari editor;
  di layar awal Back keluar aplikasi.
- WebView `mediaPlaybackRequiresUserGesture=false`: suara splash (±5 detik, synth
  WebAudio) boleh bunyi otomatis saat aplikasi dibuka tanpa sentuhan.
- Cek panel `https://mz-3d-studio.vercel.app/api/config` saat dibuka: notif update
  (tombol unduh), pemberitahuan, mode perawatan. Gagal jaringan tidak mengganggu editor.

Build: `bash build-apk.sh` (aapt2 + javac + d8 + zipalign + apksigner, tanpa Gradle).
Hasil: `../Mz-3D-Studio-1.0.0.apk`.

Kunci rilis privat **tidak ikut repo ini**; build membaca folder privat dari env `MZ3D_PRIVATE_DIR`. Kunci yang sama wajib
dipakai semua versi berikutnya supaya update bisa menimpa instalasi lama.

Skema versi pengguna: mulai 1.0.0, angka terakhir naik; 1.0.9 -> 1.1.0; 9.9.9 -> 10.0.0.
Source GitHub cukup sekali di 1.0.0, sesudahnya hanya APK di Releases (setelah dites pengguna).

Keamanan anti-modif: APK ditandatangani kunci rilis; kode editor di dalam APK
di-minify/obfuscate saat build (minify-asset.js); saat dibuka aplikasi mengecek
hash sertifikat tanda tangannya sendiri dan hash SHA-256 aset editor, menolak
jalan dengan pesan jelas bila bukan versi resmi. Batas jujur: ini mempersulit
dan membuat modifikasi ketahuan, bukan mustahil dibongkar orang yang nekat.
