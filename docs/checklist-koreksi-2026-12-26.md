# Mz 3D Studio — Checklist Koreksi Terkunci
Disusun 26 Desember 2026 siang dari koreksi Bima hari ini. Tujuannya satu: build berikutnya tidak menghilangkan yang sudah diputuskan. Centang hanya sesudah dites, bukan sesudah dikoding.

## Bar atas & menu
- [ ] Semua menu Tambah di bar atas, satu tempat: Mesh, Light, Camera, Empty, Text.
- [ ] File di pojok kiri atas: New, Import, Export.
- [ ] Bar atas tetap di tempat yang sama dan rapi di mode apa pun (Object/Edit/Rig/Pose), seperti Blender.
- [ ] Pilihan layar penuh dihapus.
- [ ] Panel modifier tidak terlalu di bawah; gampang dijangkau jempol.

## Kamera & lampu
- [ ] Scene awal berisi Kubus, Kamera, dan Lampu sebagai objek beneran di Outliner.
- [ ] Kamera bisa digeser/diputar; ada lihat-dari-kamera dengan bingkai.
- [ ] Camera to View: orbit viewport ikut menggerakkan kamera.
- [ ] Render PNG dari sudut kamera aktif, bukan sudut viewport bebas.
- [ ] Lampu empat jenis: Point, Sun, Spot, Area; warna dan terang bisa diatur.

## Pilih, grup, Outliner
- [ ] Pilih banyak objek sesuai jumlah yang dimau (2 ya 2, 3 ya 3), tidak langsung semua kepilih.
- [ ] Objek hasil Tambah tidak masuk grup apa pun.
- [ ] Import GLB otomatis jadi grup.
- [ ] Tekan lama objek di Outliner: muncul opsi Group/Ungroup dan sejenisnya.

## Mode Edit & modifier
- [ ] Vertex, edge, face bisa dipilih, termasuk pilih banyak sekaligus.
- [ ] Alat edit mudah dijangkau, minimal Extrude, Insert/Inset, Bevel.
- [ ] Modifier bisa ditumpuk: Apply, Duplicate, Copy to Selected, Move to First/Last.
- [ ] Mirror yang dobel dihapus (sudah ada di tempat lain) — cek dulu mana yang dipertahankan sebelum build.
- [ ] Setiap angka yang bisa ditambah/kurang punya panah naik-turun di sampingnya, di mana pun.

## Sumbu & navigasi
- [ ] Klik sumbu yang sama lagi = pindah ke sisi seberangnya (X lalu -X, Y lalu -Y, Z lalu -Z), arah mengikuti konteks alatnya.

## Simpan, keluar, credit
- [ ] Credit tampil sebelum mulai modeling; ada pilihan Lanjut, Buat Baru, Export (beberapa format yang didukung).
- [ ] Autosave tiap beberapa menit.
- [ ] Keluar lewat tombol Back; kalau belum tersimpan, ditanya simpan dulu atau biarkan. Tombol Home HP tidak diutak-atik.

## APK & rilis
- [ ] Package `com.mz.studio`, otomatis landscape, tidak bisa portrait.
- [ ] Versi sekarang 1.0.0; jangan naikkan versi dulu tanpa perintah.
- [ ] Skema versi sesudahnya: 1.0.1 naik terus, sesudah 1.0.9 jadi 1.1.0, sesudah 9.9.9 jadi 10.0.0.
- [ ] APK ditandatangani (signed) dan diberi keamanan agar tidak gampang dimodifikasi orang.
- [ ] Source GitHub cukup sekali upload; yang selalu diperbarui hanya APK di Release.
- [ ] Panel admin di mz-3d-studio.vercel.app hanya untuk notif update dan pemberitahuan penting; login pakai email + kata sandi, bisa reset lewat OTP dan ganti kata sandi.

## Gerbang tiap build
- [ ] Semua butir di atas yang relevan dites di HP (Infinix HOT 50), bukan cuma probe/sintetis.
- [ ] Fitur lama tidak hilang/pindah diam-diam; yang belum terverifikasi ditulis belum terverifikasi.

## Koreksi terakhir 26 Desember 13.24 WIB (sudah masuk APK 1.0.0 yang dikirim 13.30, belum dites di HP)
- [ ] Outliner menampilkan SEMUA objek (Kubus, Kamera, Lampu — bukan cuma dua) dan daftarnya bisa di-scroll pakai jari.
- [ ] Garis pembatas panel kanan bisa diseret untuk memperlebar/memperkecil panel, ada batas minimumnya jadi panel tidak pernah hilang; lebar pilihan tersimpan, ketuk dua kali garisnya balik ke lebar bawaan.
- [ ] Splash ±5 detik, animasi smooth fase tumpang tindih, tidak langsung hilang; ketuk tetap bisa melewati.
- [ ] Suara splash bunyi per proses (sendi, garis tulang, balok, pivot, nama aplikasi) dan autoplay di APK tanpa sentuhan dulu.
- [ ] Versi tetap 1.0.0 untuk koreksi ini; jangan naik versi sebelum Bima bilang aman.

## Status malam 26 Desember
APK 1.0.0 hasil koreksi di atas sudah dikirim ke chat. Yang belum terbukti tinggal rasa di Infinix HOT 50: seret pembatas, scroll Outliner, smooth splash, dan bunyi splash. Upload source ke GitHub + APK ke Release hanya sesudah Bima bilang aman.

## Koreksi 26 Desember malam (splash aman di HP, lanjutannya)
- [ ] Autosave/proyek lama tanpa Lampu dimigrasi sekali jadi Kubus+Kamera+Lampu; reload tidak dobel; Lampu yang sengaja dihapus sesudah migrasi tidak dihidupkan lagi.
- [ ] Layout menyesuaikan layar HP landscape secara efisien: nama proyek + status autosave tampil utuh tidak dipendekin, Wire/Solid/Mat/Render terlihat penuh di kanan atas, panel tidak menelan viewport, area UI yang tidak muat bisa di-scroll pakai jari tanpa mengorbit kamera.
- [ ] Mode Edit bisa menghapus vertex/edge/face terpilih termasuk multi-select, satu Undo, mesh sisa tidak rusak.
- [ ] Mirror seperti Blender: live saat edit separuh, sumbu X/Y/Z, Merge mengelas di tengah, Clipping membuat vertex nempel terkunci di bidang cermin sampai Clipping dimatikan (boleh geser menyusuri bidang, tidak bisa menjauh/tembus).
- [ ] Mirror sumbu X/Y/Z toggle independen bisa nyala barengan (X+Y 4 salinan, X+Y+Z 8 salinan); Mirror baru default Clipping+Merge NYALA, Jarak Merge 0,001 m; baris Clipping/Merge bisa diketuk jari status NYALA/MATI; di Edit mesh asal oranye, cermin abu-abu; bentuk simetris utuh diberi petunjuk cermin menimpa persis.
- [ ] Pilih Banyak: ketuk singkat tambah-kurang pilihan, seretan yang bergerak jadi transform (geser/putar/skala/extrude) atas semua elemen/objek terpilih di Edit dan Object; orbit area kosong tetap jalan. Clipping/Merge yang dimatikan pengguna dihormati, default NYALA hanya Mirror baru.
