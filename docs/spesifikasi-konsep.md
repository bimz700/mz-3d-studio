# Mz 3D Studio — Spesifikasi Konsep

Editor/modeling 3D ringan di HP berbasis Three.js, terinspirasi Blender.
Status: konsep terkunci 2026-12-26, belum dibangun (menunggu perintah gas dari Bima).

## Identitas
- Nama: **Mz 3D Studio** (keluarga Mz Local Agent)
- Logo: Pivot Rigging — huruf M balok 3D, bola oranye di tengah sebagai pivot,
  garis tulang oranye menyambung ke sendi tiap bagian M.
  Makna: satu titik pusat mengendalikan seluruh model.
  File: `logo/mz-3d-studio-logo-final.webp`
- Splash screen: mograph 60fps 4,2 detik dengan suara per proses
  (sendi muncul → garis tulang nyambung → balok M terakit → pivot berdenyut → teks fade in).
  File: `logo/mz-3d-studio-splash-mograph-suara.mp4`
- Tagline splash (tetap bahasa Inggris, tidak ikut berubah bahasa):
  "3D modeling, rigging & animation, right on your phone"
- Credit: Bima Aldyansyah, publisher Bimz.
  Dukung Kreator: Sociabuzz bimaldysh, Saweria BimaGigu.
  Media sosial: Facebook bima.aldyansyah, TikTok @bimasianakpintar,
  Instagram bimaldysh, GitHub bimz700, YouTube BimzGigu.
- Bahasa isi aplikasi mengikuti bahasa HP pengguna (fallback Inggris,
  bisa diganti manual di Pengaturan). Splash tidak berubah bahasa.

## Tampilan (mockup disetujui)
- Landscape ala Blender, hitam elegan, flat, satu aksen oranye, panel bisa
  disembunyikan dengan panah kecil di tepi panel.
- Bar atas: logo, nama proyek, undo/redo, tab Object–Edit–Rig–Pose,
  empat mode preview (Wireframe, Solid, Material, Rendered).
- Toolbar vertikal kiri, panel kanan Outliner + Properties,
  bar bawah kontekstual (mode Pose menjadi timeline keyframe).
- Mockup: `mockup-editor.webp`, `mockup-mode-edit.webp`,
  `mockup-mode-rig.webp`, `mockup-mode-pose.webp`.
- Layout mengikuti kenyamanan pengguna: panel/toolbar bisa dipindah dan
  ukurannya diatur, pilihan tersimpan, ada reset layout.

## Kontrol
- Ketuk objek memilih; satu jari geser area kosong orbit kamera;
  cubit zoom; geser dua jari pan; ketuk dua kali fokus.
- Gizmo sumbu XYZ kanan atas ala Blender: ketuk sumbu lompat tampak
  depan/samping/atas, seret gizmo orbit presisi.
- Gizmo/objek/tulang menang atas orbit: sentuhan mulai di sana tidak
  memutar kamera.
- Pengaturan → View: mode orbit (Satu Jari / Tombol Kamera / Gizmo Saja),
  tampil/sembunyi gizmo XYZ, sensitivitas, balik arah.
- Gizmo besar untuk jari, kaca pembesar untuk vertex/tulang kecil,
  snap, pilih banyak, kunci sumbu, input angka manual.

## Versi 1 (ramping tapi utuh sampai export)
Masuk:
- Splash mograph, kubus default, grid, kamera, lampu.
- Object: primitif + preset dasar, transform gizmo, duplikat, hapus.
- Edit: vertex/edge/face, extrude, inset, bevel, mirror.
- Warna: cat per face + material sederhana.
- Rig: template manusia normal + kucing, geser bola sendi, auto-weight.
- Pose: keyframe dasar, preset lambai/jalan, timeline.
- Import/export GLB, proyek .mz3d, autosave, undo/redo.
- Empat mode preview, panel sembunyi, orbit satu jari + gizmo XYZ.

Menyusul:
- Kuas lukis bebas, tekstur + UV editor, weight paint manual.
- Rig manual satu-satu, IK, salin animasi antar karakter (retargeting).
- Preset bangunan/karakter lengkap, boolean, loop cut, knife.
- Export MP4/PNG render, bahasa tambahan.

## Prinsip anti-bug
Checklist resmi: `checklist-anti-bug.md` (74 poin).
Inti: operasi berbahaya tidak menyentuh satu-satunya salinan karya;
import lewat karantina, save atomik + autosave + pemulihan crash,
export diverifikasi baca ulang, satu aksi = satu undo bernama,
patokan performa Infinix HOT 50, kualitas tidak diturunkan diam-diam.
