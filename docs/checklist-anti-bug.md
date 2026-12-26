# Checklist Anti-Bug Resmi — Mz 3D Studio

Status: konsep, belum dibangun. Disepakati 26 Desember 2026.
Nama aplikasi: **Mz 3D Studio**. Publisher: **Bimz**. Credit: **Bima Aldyansyah**, dengan daftar Dukung Kreator dan media sosial yang sudah tercatat.

Checklist ini lahir dari riset bug Blender, Prisma3D, dan Maya. Tujuannya bukan menjanjikan nol bug, tetapi mencegah bug yang menghancurkan karya pengguna: crash, proyek rusak, import gagal, undo ngaco, mesh/rig berubah sendiri, dan regresi update.

Prinsip utama: **operasi berbahaya tidak pernah menyentuh satu-satunya salinan karya pengguna. Semua lewat salinan sementara, verifikasi, baru sah.**

## 1. Import, save, export

- [ ] Import masuk ruang karantina dulu; proyek yang sedang dibuka tidak tersentuh sebelum file dinyatakan aman.
- [ ] Kartu ringkasan import menampilkan segitiga, tekstur, tulang, animasi, skala, dan peringatan berat untuk HP.
- [ ] Pilihan import: apa adanya, versi ringan, atau batal. Penurunan kualitas tidak diam-diam.
- [ ] Aset impor disalin ke dalam paket proyek `.mz3d`; tidak bergantung pada path file luar.
- [ ] Save atomik: tulis file sementara, baca ulang, verifikasi checksum, baru tukar dengan file lama.
- [ ] Autosave berkala, sebelum operasi berat, dan saat aplikasi masuk latar.
- [ ] Snapshot versi beberapa lapis; proyek rusak menawarkan versi sebelumnya, bukan layar kosong.
- [ ] Indikator save jujur: belum tersimpan, menyimpan, tersimpan beserta jam, atau gagal beserta alasannya.
- [ ] Export GLB diverifikasi dengan membaca ulang hasil export: objek, tulang, tekstur, dan klip animasi harus sama dengan scene.
- [ ] Laporan export: ukuran file, segitiga, tekstur yang diturunkan, dan klip animasi yang ikut.
- [ ] Pemulihan crash menawarkan autosave terakhir, snapshot sebelumnya, atau file manual, lengkap dengan pratinjau dan jam.

## 2. Mesh dan extrude

- [ ] Data edit berupa topologi vertex/edge/face ber-ID tetap, terpisah dari segitiga render Three.js.
- [ ] Extrude/inset/bevel/boolean adalah transaksi: pratinjau dulu, sah setelah selesai, batal berarti kembali persis.
- [ ] Extrude jarak nol dibatalkan otomatis agar tidak lahir face dobel tak terlihat.
- [ ] Face terpilih jelas menyala; face belakang tidak ikut terpilih kecuali X-ray dinyalakan sengaja; ada kaca pembesar jari.
- [ ] Normal dicek setelah operasi; face kebalik ditandai dan bisa dirapikan satu ketuk; ada mode orientasi luar/dalam.
- [ ] Face baru mewarisi material, warna, UV, dan weight dari face asal dengan aturan jelas.
- [ ] Tombol Cek Mesh: vertex dobel, edge menggantung, lubang, face nol, non-manifold; tiap masalah bisa diketuk dan kamera terbang ke titiknya.
- [ ] Boolean memperingatkan mesh belum manifold sebelum jalan, bukan menghasilkan sampah diam-diam.
- [ ] Mirror menghasilkan geometri dan normal benar; skala negatif dirapikan sebelum edit/rigging.
- [ ] Tiap alat modeling lolos tes: jalankan, undo, redo, save, buka lagi, export, periksa hasil.

## 3. Rigging dan weight

- [ ] Template rig dan manual satu per satu sama-sama bisa; tampilan bola sendi plus garis tulang.
- [ ] Bind pose punya mode khusus dan terkunci; mengubah sendi setelah skinning wajib peringatan dan pilihan penyesuaian weight atau batal.
- [ ] Tulang ber-ID tetap; ganti nama tidak memutus animasi, weight, atau salin gerakan.
- [ ] Hapus tulang yang memegang weight wajib memindahkan weight ke tulang lain dulu dengan pratinjau dampak.
- [ ] Weight tiap vertex berjumlah tepat 1, maksimal 4 tulang, tanpa weight negatif/sisa kecil.
- [ ] Vertex tanpa tulang ditandai merah terang di mode weight.
- [ ] Auto-weight menghormati bentuk dan pemisahan anggota badan, lalu langsung diuji pose contoh.
- [ ] Edit mesh setelah rigging: vertex baru mewarisi weight tetangga; operasi merusak membuat snapshot weight dan memperingatkan dampak.
- [ ] Weight manual bisa disimpan sebagai lapisan cadangan; auto-weight ulang tidak menghapusnya.
- [ ] IK punya arah tekuk dan batas sudut siku/lutut; target tidak membuat anggota badan membalik mendadak.
- [ ] Mirror tulang menukar nama, weight, dan kontrol IK kiri-kanan dengan benar.
- [ ] Ukuran karakter diubah lewat pengatur resmi yang menyesuaikan tulang dan animasi.
- [ ] Tombol Tes Rig memeriksa pose ekstrem, vertex tertinggal, weight yatim, dan deformasi meledak sebelum export.

## 4. Animasi dan salin gerakan

- [ ] Keyframe adalah data tulang/waktu/easing; playhead dan playback tidak mengubah data dan tidak masuk undo.
- [ ] Status autokey mencolok; pose berubah tanpa keyframe diberi penanda.
- [ ] Interpolasi rotasi memakai jalur terpendek; beda putaran ekstrem antar-keyframe diperingatkan.
- [ ] FPS dan durasi klip tertulis jelas; ubah FPS menawarkan mempertahankan detik atau frame.
- [ ] Loop klip dicek nyambungnya; lompatan loop ditandai.
- [ ] Root motion jelas: bergerak maju atau di tempat; kontak kaki ditandai dan foot sliding diperingatkan.
- [ ] Preset gerakan berupa slider, bisa diubah jadi keyframe, preset asli tetap tersimpan terpisah.
- [ ] Lapisan gerakan terpisah: badan, tangan, ekspresi; hapus satu lapisan tidak mengacak lainnya.
- [ ] Salin gerakan lewat pemetaan peran tulang, menyesuaikan bind pose, proporsi, tinggi pinggul, panjang langkah, dan kontak tanah.
- [ ] Tulang tanpa padanan dilaporkan dan dilewati, tidak dipaksakan ke tulang acak.
- [ ] Pratinjau salin gerakan berdampingan sebelum sah; bisa sebagian badan/ekspresi/rentang waktu dan cermin kiri-kanan.
- [ ] Hasil salinan adalah klip baru; klip asal tidak berubah.
- [ ] Cek animasi menandai pose melompat, kaki menembus lantai, putaran ekstrem, dan loop tidak nyambung.

## 5. Performa

- [ ] Meteran fps, segitiga, objek, dan memori tekstur yang bisa disembunyikan, dengan warna hijau/kuning/merah.
- [ ] Kualitas adaptif hanya menurunkan pratinjau/bayangan/efek, tidak mengubah data karya atau export diam-diam; mode hemat diumumkan dan bisa dimatikan.
- [ ] Objek berulang memakai instancing; objek jauh memakai proxy; tekstur kecil bisa digabung atlas bila aman.
- [ ] Operasi berat berjalan di latar dengan progres dan tombol Batal yang benar-benar membatalkan.
- [ ] Hapus model/tekstur melepas memori GPU; tes buka-tutup proyek besar berulang harus menunjukkan memori kembali turun.
- [ ] Konteks WebGL hilang dipulihkan dari data proyek dan turun ke mode Solid, bukan layar hitam.
- [ ] Patokan rasa mulus adalah Infinix HOT 50 dengan scene patokan tetap; penurunan fps jauh antar-versi dianggap bug.

## 6. Update dan regresi

- [ ] Format `.mz3d` berversi; migrasi proyek lama membuat salinan cadangan otomatis.
- [ ] Pengaturan, layout panel, preset, dan keputusan pengguna terbawa antar-update.
- [ ] Fitur tidak hilang/pindah diam-diam; perubahan besar dijelaskan dan tata letak lama sebisa mungkin bisa dikembalikan.
- [ ] Checklist regresi wajib sebelum rilis: extrude, boolean, cat/tekstur/UV, rigging template/manual, weight, animasi, salin gerakan, import/export GLB, proyek versi lama, undo-redo semua alat, autosave, pemulihan crash.
- [ ] Satu tes regresi gagal berarti versi belum boleh dikirim.
- [ ] Catatan perubahan berbahasa manusia: yang baru, yang diperbaiki, yang berubah.

## 7. Undo dan autosave

- [ ] Satu aksi pengguna = satu undo bernama jelas; panel riwayat bisa diketuk untuk lompat titik.
- [ ] Kamera, pilihan objek, mode preview, panel, dan playback tidak masuk undo.
- [ ] Cabang redo yang akan hilang diperingatkan dan snapshot titiknya disimpan sebentar.
- [ ] Riwayat menyimpan selisih perubahan, bukan salinan seluruh scene; operasi besar hanya snapshot objek terdampak.
- [ ] Batas riwayat berdasarkan memori; langkah tertua dilepas dengan pemberitahuan, bukan crash.
- [ ] Autosave setelah berhenti mengubah, saat masuk latar, dan sebelum operasi berat; penulisan atomik.
- [ ] Autosave tidak menghapus undo/redo; pemulihan crash sebisa mungkin mengembalikan riwayat terakhir.
- [ ] Snapshot berkala dan manual; snapshot manual tidak ikut dibersihkan otomatis.
- [ ] Tes kejam tiap alat: lakukan, undo, redo, undo, save, tutup paksa, buka lagi, bandingkan scene harus identik.
- [ ] Tes baterai mati saat autosave, penyimpanan penuh, dan pindah aplikasi di tengah operasi.

## Gerbang rilis

Versi Mz 3D Studio hanya boleh dikirim bila:

- [ ] Semua checklist di atas yang relevan dengan fitur versi itu lolos.
- [ ] Scene patokan tetap mulus di Infinix HOT 50 atau penurunan performanya dijelaskan dan disetujui.
- [ ] Proyek versi sebelumnya bisa dibuka, dimigrasi, disimpan, dan diexport tanpa kehilangan data.
- [ ] Hal yang belum terverifikasi dinyatakan belum terverifikasi, bukan diklaim beres.
