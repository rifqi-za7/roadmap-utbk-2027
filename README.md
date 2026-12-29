# Roadmap UTBK & Multi-PTN 2027

Aplikasi web responsif (*mobile-first*, bersih, modern, dan interaktif) untuk membantu siswa SMA/SMK/MA mempersiapkan diri dari pra-UTBK hingga masuk kuliah sekaligus membandingkan berbagai PTN/jurusan.

## Cara Menjalankan
Aplikasi ini dirancang **tanpa build step & 100% offline-ready** (HTML5 + CSS3 + JavaScript modular + grafik SVG interaktif kustom + `localStorage`).

- Cukup buka file `index.html` langsung di browser (Chrome / Edge / Firefox / Safari).
- Semua perubahan data tersimpan otomatis di `localStorage` browser dan dapat dicadangkan/dipulihkan lewat tombol **Data** (Export/Import JSON).

## Struktur Fitur
1. **Dashboard Utama**: Countdown real-time menuju UTBK 20 April 2027, peringatan aturan penguncian SNBP, KPI ringkasan, grafik tren tryout, subtes prioritas otomatis, dan ringkasan 4 slot target pilihan.
2. **Eksplorasi & Perbandingan Multi-PTN**: Pencarian + 5 filter (PTN, Rumpun, Jenjang, Provinsi, Keketatan), CRUD jurusan baru, preset FK UI 2026 + template PTN lain (ITB, UGM, IPB, Unair, Unpad, ITS), **Target Pilihan Saya (maks. 4 slot SNBT)** dengan validasi otomatis akademik (S1) vs vokasi (D3/D4), dan tabel perbandingan side-by-side (2–3 prodi).
3. **Linimasa, Countdown & Event Penting**: Jadwal resmi SNBP 2027 & UTBK-SNBT 2027 (batas 15.00 WIB), jadwal Jalur Mandiri PTN (CRUD dinamis), serta peringatan penguncian SNBP.
4. **Target Nilai & Tracker Tryout**: Kalkulator target 7 subtes (0–1000) per pilihan PTN dengan disclaimer resmi, input & riwayat Tryout (CRUD), tombol "Bandingkan ke Target", grafik **Line Chart** & **Radar/Bar Chart**, serta **Error Log** evaluasi kesalahan.
5. **Checklist Persiapan (Fase A–D)**: Dinamis mengikuti target PTN terpilih (mapel pendukung SNBP, portal PMB, dan syarat khusus prodi).
6. **Materi 7 Subtes (160 soal | 195 menit)**: TPS (PU, PPU, PBM, PK) & Tes Literasi (LIP — nama baru LBI 2027, LBE, PM), tracker status/prioritas, catatan rumus penting, dan badge prioritas otomatis dari gap skor Tryout.
7. **Teknik Belajar & Timer Fokus**: Kartu Pomodoro 25/5, 50/10, Active Recall, Spaced Repetition (H+1/H+3/H+7/H+14 + generator jadwal kalender), dan Metode Feynman; Timer multi-mode (Pomodoro otomatis, Simulasi UTBK 195 mnt, Stopwatch per subtes) yang tetap berjalan di latar belakang; serta statistik durasi belajar 7 hari.
8. **Kalender Terpadu**: Tampilan bulanan kode warna Biru (SNPMB), Ungu (Jalur Mandiri), Hijau (Belajar/Review), Oranye (Tryout & Deadline), dengan filter kategori dan CRUD agenda.
