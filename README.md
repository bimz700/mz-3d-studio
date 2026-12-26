# Mz 3D Studio

*3D modeling, rigging & animation, right on your phone*

Editor 3D ringan di HP berbasis Three.js, terinspirasi Blender: modeling,
rigging, pose, dan animasi dasar untuk model low-poly, langsung dari Android.

**Versi 1.0.0** · Package `com.mz.studio` · Credit: **Bima Aldyansyah** ·
Publisher: **Bimz**

Unduh APK resmi dari halaman
[Releases](https://github.com/bimz700/mz-3d-studio/releases).

## Fitur

- **Object** — tambah primitif (kubus, bola UV/ICO, silinder, kerucut, torus,
  bidang, prisma, piramida, kapsul), Light Point/Sun/Spot/Area, Camera,
  Empty, Teks 3D; geser/putar/skala pakai gizmo, duplikat, hapus, grup,
  Pilih Banyak, Outliner, tekan lama untuk menu konteks.
- **Edit** — vertex/edge/face termasuk pilih banyak, geser/putar/skala elemen,
  Extrude tanpa batas jarak, Inset, Bevel, Hapus Elemen, cat warna per face.
- **Modifier** — Mirror multi-sumbu X/Y/Z yang bisa nyala barengan dengan
  Clipping (vertex nempel terkunci di bidang cermin sampai dimatikan) dan
  Merge, Array, Solidify, Subdivision, Bevel; bisa ditumpuk, Apply,
  Duplicate, Copy to Selected, Move to First/Last.
- **Rig** — template manusia normal dan kucing, bola sendi + garis tulang
  bisa diseret, mirror kiri-kanan, Auto-Weight, Tes Pose.
- **Pose** — putar tulang, keyframe, timeline, preset gerakan Lambai/Jalan
  (manusia) dan Duduk/Ekor Bergoyang (kucing), Pose Library.
- **Material & Render** — warna, kasar/logam, empat mode preview
  Wireframe/Solid/Material/Rendered, Lihat dari Kamera, render PNG dari
  kamera aktif.
- **Import/Export** — GLB (termasuk rig dan klip animasi), OBJ, STL, PNG
  latar transparan; proyek `.mz3d` dengan autosave dan undo/redo.
- Panel kanan tab ikon tetap ala Blender di semua mode, panah angka di semua
  kolom angka, splash screen 5 detik smooth bersuara, layout menyesuaikan
  layar HP landscape, panel bisa diseret dan disembunyikan.
- Notif update dan pemberitahuan dari panel admin
  [mz-3d-studio.vercel.app](https://mz-3d-studio.vercel.app).

## Struktur repo

- `editor/` — editor web satu file (`index.html`, Three.js tertanam).
- `android/` — pembungkus APK Android (WebView + jembatan file SAF) dan
  skrip build tanpa Gradle.
- `admin-panel/` — panel admin update/pemberitahuan (Vercel + Blob).
  Nilai env var (email admin, kata sandi, kunci API) **tidak** ada di repo.
- `docs/` — spesifikasi konsep dan checklist anti-bug/koreksi.

## Build APK

Butuh Android SDK (build-tools + platform android-34), JDK 17, Node.js,
dan Python 3 + Pillow untuk ikon.

```bash
export ANDROID_HOME=/path/ke/android-sdk
export MZ3D_PRIVATE_DIR=/path/privat/kamu   # berisi release.keystore
bash android/build-apk.sh
```

Kunci rilis bersifat privat dan tidak pernah ikut repo ini. Build sendiri
dengan kunci lain menghasilkan APK yang tidak bisa menimpa instalasi resmi.

## Lisensi

Mz 3D Studio dilisensikan di bawah **GNU General Public License v3.0**
(GPL-3.0). Lihat [LICENSE](LICENSE). Artinya kamu boleh memakai dan
memodifikasi, tetapi hasil modifikasi yang disebarkan wajib membuka source
code-nya juga dengan lisensi yang sama.

Copyright © 2026 Bima Aldyansyah (Bimz).

Kontributor: Bima Aldyansyah, dengan bantuan Muse.

## Dukung kreator

- Sociabuzz: https://sociabuzz.com/bimaldysh
- Saweria: https://saweria.co/BimaGigu

## Media sosial

- Facebook: https://www.facebook.com/bima.aldyansyah
- TikTok: https://www.tiktok.com/@bimasianakpintar
- Instagram: https://www.instagram.com/bimaldysh
- GitHub: https://github.com/bimz700
- YouTube: BimzGigu
