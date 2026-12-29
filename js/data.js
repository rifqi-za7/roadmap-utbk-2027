/* =====================================================================
 * data.js — Skema Data, Preset Awal & Helper localStorage
 * Aplikasi: Roadmap UTBK & Multi-PTN 2027
 * ===================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'roadmap_utbk_2027_state_v1';
  const DATA_VERSION = 1;

  // 7 Subtes UTBK-SNBT 2027 (Total: 160 soal | 195 menit)
  const SUBTEST_META = [
    {
      code: 'PU',
      name: 'Penalaran Umum',
      shortName: 'PU',
      category: 'TPS',
      questions: 30,
      minutes: 30,
      color: '#3b82f6',
      desc: 'Penalaran induktif, deduktif, dan kuantitatif berbasis teks/pola logika.'
    },
    {
      code: 'PPU',
      name: 'Pengetahuan & Pemahaman Umum',
      shortName: 'PPU',
      category: 'TPS',
      questions: 20,
      minutes: 15,
      color: '#0ea5e9',
      desc: 'Makna kata, sinonim/antonim kontekstual, hubungan antarparagraf, dan kohesi teks.'
    },
    {
      code: 'PBM',
      name: 'Pemahaman Bacaan & Menulis',
      shortName: 'PBM',
      category: 'TPS',
      questions: 20,
      minutes: 25,
      color: '#06b6d4',
      desc: 'Ejaan (EYD V), tanda baca, kalimat efektif, dan penyuntingan teks.'
    },
    {
      code: 'PK',
      name: 'Pengetahuan Kuantitatif',
      shortName: 'PK',
      category: 'TPS',
      questions: 20,
      minutes: 20,
      color: '#8b5cf6',
      desc: 'Aljabar, geometri, statistika dasar, peluang, dan kecukupan data.'
    },
    {
      code: 'LIP',
      name: 'Literasi Ilmu Pengetahuan',
      shortName: 'LIP',
      category: 'Literasi',
      questions: 30,
      minutes: 42.5,
      note: 'Nama baru LBI 2027',
      color: '#10b981',
      desc: 'Pemahaman kritis teks ilmiah, sosial, budaya, dan informasi lintas disiplin (pengganti LBI).'
    },
    {
      code: 'LBE',
      name: 'Literasi Bahasa Inggris',
      shortName: 'LBE',
      category: 'Literasi',
      questions: 20,
      minutes: 20,
      color: '#f59e0b',
      desc: 'Main idea, inference, author tone, vocabulary in context, dan detail passage.'
    },
    {
      code: 'PM',
      name: 'Penalaran Matematika',
      shortName: 'PM',
      category: 'Literasi',
      questions: 20,
      minutes: 42.5,
      color: '#ec4899',
      desc: 'Pemodelan matematika dan pemecahan masalah nyata (aritmetika, fungsi, peluang, geometri).'
    }
  ];

  // Jadwal Resmi SNBP 2027 (batas harian pukul 15.00 WIB)
  const OFFICIAL_SNBP_2027 = [
    {
      id: 'snbp-1',
      title: 'Pengumuman Kuota Sekolah',
      start: '2026-12-29',
      end: '2026-12-29',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Sekolah mengecek kuota siswa eligible SNBP 2027 berdasarkan akreditasi.'
    },
    {
      id: 'snbp-2',
      title: 'Masa Sanggah Kuota Sekolah',
      start: '2026-12-29',
      end: '2027-01-15',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Pengajuan sanggah jika terdapat ketidaksesuaian data kuota atau akreditasi sekolah.'
    },
    {
      id: 'snbp-3',
      title: 'Registrasi Akun SNPMB Sekolah',
      start: '2027-01-04',
      end: '2027-01-22',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Pembuatan dan verifikasi akun SNPMB sekolah oleh operator.'
    },
    {
      id: 'snbp-4',
      title: 'Pengisian PDSS oleh Sekolah',
      start: '2027-01-04',
      end: '2027-02-01',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Finalisasi Pangkalan Data Sekolah dan Siswa (nilai rapor semester 1–5).'
    },
    {
      id: 'snbp-5',
      title: 'Registrasi Akun SNPMB Siswa (SNBP)',
      start: '2027-01-13',
      end: '2027-02-16',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Pembuatan akun permanen siswa menggunakan NISN, NPSN, dan tanggal lahir.'
    },
    {
      id: 'snbp-6',
      title: 'Pendaftaran SNBP 2027',
      start: '2027-02-02',
      end: '2027-02-16',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Pemilihan PTN & prodi (maks. 2 prodi) serta unggah portofolio bila disyaratkan.'
    },
    {
      id: 'snbp-7',
      title: 'Unduh Kartu Peserta SNBP',
      start: '2027-02-02',
      end: '2027-04-30',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Simpan dan cetak kartu peserta SNBP sebagai bukti pendaftaran sah.'
    },
    {
      id: 'snbp-8',
      title: 'Pengumuman Hasil SNBP 2027',
      start: '2027-03-30',
      end: '2027-03-30',
      cutoff: '15.00 WIB',
      category: 'SNBP',
      desc: 'Pengumuman kelulusan SNBP. Lulus SNBP otomatis mengunci akses UTBK-SNBT & jalur mandiri PTN mana pun.'
    }
  ];

  // Jadwal Resmi UTBK-SNBT 2027 (batas harian pukul 15.00 WIB)
  const OFFICIAL_SNBT_2027 = [
    {
      id: 'snbt-1',
      title: 'Registrasi Akun SNPMB Siswa (SNBT)',
      start: '2027-01-13',
      end: '2027-04-05',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Registrasi dan simpan permanen akun SNPMB siswa untuk peserta UTBK-SNBT.'
    },
    {
      id: 'snbt-2',
      title: 'Pendaftaran UTBK-SNBT 2027',
      start: '2027-03-29',
      end: '2027-04-05',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Memilih pusat UTBK dan maksimal 4 pilihan prodi sesuai aturan kombinasi akademik & vokasi.'
    },
    {
      id: 'snbt-3',
      title: 'Pembayaran Biaya UTBK (Rp200.000)',
      start: '2027-03-29',
      end: '2027-04-06',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Pembayaran biaya seleksi melalui bank mitra (gratis untuk penerima KIP Kuliah yang tervalidasi).'
    },
    {
      id: 'snbt-4',
      title: 'Unduh Kartu Peserta UTBK',
      start: '2027-04-11',
      end: '2027-04-14',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Unduh dan cetak kartu peserta untuk dibawa wajib saat hari ujian.'
    },
    {
      id: 'snbt-5',
      title: 'Pelaksanaan UTBK 2027',
      start: '2027-04-20',
      end: '2027-04-29',
      cutoff: '2 sesi/hari',
      category: 'SNBT',
      desc: '1 gelombang, 10 hari pelaksanaan, 2 sesi per hari (pagi & siang). Total 160 soal, 195 menit.'
    },
    {
      id: 'snbt-6',
      title: 'Masa Sanggah UTBK-SNBT',
      start: '2027-05-07',
      end: '2027-05-11',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Periode sanggah apabila terdapat kendala atau ketidaksesuaian administrasi.'
    },
    {
      id: 'snbt-7',
      title: 'Pengumuman Hasil SNBT 2027',
      start: '2027-06-01',
      end: '2027-06-01',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Pengumuman kelulusan seleksi nasional berdasarkan tes UTBK-SNBT 2027.'
    },
    {
      id: 'snbt-8',
      title: 'Unduh Sertifikat UTBK 2027',
      start: '2027-06-01',
      end: '2027-07-23',
      cutoff: '15.00 WIB',
      category: 'SNBT',
      desc: 'Unduh sertifikat skor UTBK untuk daftar ulang PTN maupun seleksi jalur mandiri yang mensyaratkan skor UTBK.'
    }
  ];

  // Kartu Teknik Belajar
  const STUDY_TECHNIQUES = [
    {
      id: 'pomodoro-25',
      title: 'Pomodoro 25 / 5',
      badge: 'Fokus Cepat',
      mode: 'pomodoro',
      workMin: 25,
      breakMin: 5,
      color: '#3b82f6',
      summary: 'Belajar fokus penuh 25 menit tanpa distraksi, disusul istirahat 5 menit untuk menjaga stamina otak.',
      steps: [
        'Matikan notifikasi HP dan siapkan 1 topik subtes spesifik.',
        'Set timer 25 menit, kerjakan fokus sampai alarm berbunyi.',
        'Istirahat 5 menit: minum air, regangkan badan, jauhkan layar.',
        'Ulangi 4 siklus lalu ambil istirahat panjang 15–20 menit.'
      ],
      bestFor: 'Latihan soal PBM, PPU, dan review catatan ringan.'
    },
    {
      id: 'pomodoro-50',
      title: 'Pomodoro 50 / 10',
      badge: 'Deep Work',
      mode: 'pomodoro',
      workMin: 50,
      breakMin: 10,
      color: '#6366f1',
      summary: 'Durasi fokus lebih panjang untuk menyelami soal penalaran bertingkat dan simulasi subtes.',
      steps: [
        'Pilih 1 paket soal sulit (misal PK / PM / LIP panjang).',
        'Fokus 50 menit penuh tanpa berpindah tab atau aplikasi.',
        'Catat nomor soal yang ragu lalu istirahat 10 menit.',
        'Lanjutkan dengan pembahasan & update Error Log.'
      ],
      bestFor: 'Penalaran Matematika, PK, dan analisis bacaan panjang LIP/LBE.'
    },
    {
      id: 'active-recall',
      title: 'Active Recall',
      badge: 'Retensi Tinggi',
      mode: 'stopwatch',
      workMin: 30,
      breakMin: 5,
      color: '#10b981',
      summary: 'Uji ingatan langsung tanpa membuka buku terlebih dahulu—jauh lebih efektif daripada sekadar membaca ulang.',
      steps: [
        'Tutup catatan/ringkasan rumus lalu tulis ulang poin utama dari ingatan.',
        'Kerjakan soal latihan terlebih dahulu sebelum mengintip kunci jawaban.',
        'Tandai konsep yang macet lalu pelajari ulang hanya bagian yang salah.',
        'Masukkan kesalahan ke tab Error Log Tryout.'
      ],
      bestFor: 'Rumus PK/PM, kaidah EYD V, pola logika silogisme PU.'
    },
    {
      id: 'spaced-repetition',
      title: 'Spaced Repetition',
      badge: 'H+1 · H+3 · H+7 · H+14',
      mode: 'pomodoro',
      workMin: 25,
      breakMin: 5,
      color: '#8b5cf6',
      summary: 'Ulangi materi pada jeda waktu bertahap (H+1, H+3, H+7, H+14) untuk memindahkan ingatan ke memori jangka panjang.',
      steps: [
        'Hari H: Pahami konsep & catat rumus inti di tab Materi.',
        'H+1: Review cepat 10 menit menggunakan Active Recall.',
        'H+3 & H+7: Kerjakan 5–10 soal campuran topik tersebut.',
        'H+14: Uji ulang dalam paket Tryout atau simulasi subtes.'
      ],
      bestFor: 'Kosakata LBE, rumus cepat PK/PM, dan pencegahan lupa menjelang April.'
    },
    {
      id: 'feynman',
      title: 'Metode Feynman',
      badge: 'Paham Konsep',
      mode: 'stopwatch',
      workMin: 20,
      breakMin: 5,
      color: '#f59e0b',
      summary: 'Jelaskan ulang sebuah konsep sulit dengan bahasa sederhana seolah mengajar teman yang belum pernah belajar.',
      steps: [
        'Pilih 1 konsep dari Error Log yang bertanda "Belum Paham Konsep".',
        'Tulis atau ucapkan penjelasan sederhana tanpa jargon rumit.',
        'Temukan bagian penjelasan yang tersendat — di situlah celah pemahamanmu.',
        'Kembali ke sumber belajar, lalu sederhanakan kembali dengan analogi.'
      ],
      bestFor: 'Konsep peluang/fungsi, penalaran deduktif, dan analisis paragraf LIP.'
    }
  ];

  // Preset Database Multi-PTN (FK UI menggunakan data contoh 2026 dari spesifikasi; PTN lain adalah template fleksibel editable)
  function createDefaultPTNs() {
    return [
      {
        id: 'ptn-ui-fk',
        ptn: 'UI',
        ptnFull: 'Universitas Indonesia',
        prodi: 'Pendidikan Dokter (FK UI)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'DKI Jakarta',
        kuotaSNBP: 60,
        kuotaSNBT: 90,
        peminat: 1943,
        keketatanManual: null,
        mapelPendukung: 'Biologi, Kimia',
        uktRange: 'Rp500rb – Rp20jt/smt',
        ipiRange: 'Tidak ada (jalur SNBP/SNBT); cek IPI Mandiri',
        jalurMandiri: 'SIMAK UI, PPKB, Talent Scouting',
        portalPMB: 'https://penerimaan.ui.ac.id',
        syaratKhusus: 'Tes kesehatan & tidak buta warna (total/parsial sesuai ketentuan FK)',
        isTemplate: false,
        dataNote: 'Referensi data 2026: Kuota SNBP 60 (peminat 1.943), Kuota SNBT 90, UKT Rp500rb–Rp20jt/smt.'
      },
      {
        id: 'ptn-itb-stei',
        ptn: 'ITB',
        ptnFull: 'Institut Teknologi Bandung',
        prodi: 'STEI - Komputasi (Template)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'Jawa Barat',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Matematika Tingkat Lanjut, Fisika',
        uktRange: 'Silakan isi rentang UKT/IPI terbaru',
        ipiRange: 'Cek IPI jalur SM-ITB',
        jalurMandiri: 'SM-ITB',
        portalPMB: 'https://admission.itb.ac.id',
        syaratKhusus: 'Cek syarat tidak buta warna pada prodi tertentu',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-ugm-ilkom',
        ptn: 'UGM',
        ptnFull: 'Universitas Gadjah Mada',
        prodi: 'Ilmu Komputer (Template)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'DI Yogyakarta',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Matematika Tingkat Lanjut',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI jalur UM UGM CBT',
        jalurMandiri: 'UM UGM CBT / PBU',
        portalPMB: 'https://um.ugm.ac.id',
        syaratKhusus: 'Tidak ada syarat khusus fisik (cek ulang pengumuman resmi)',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-ipb-tekpan',
        ptn: 'IPB',
        ptnFull: 'IPB University',
        prodi: 'Teknologi Pangan (Template)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'Jawa Barat',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Kimia, Biologi',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI jalur SM-IPB',
        jalurMandiri: 'SM-IPB, Ketua OSIS, PIN',
        portalPMB: 'https://admisi.ipb.ac.id',
        syaratKhusus: 'Cek syarat bebas buta warna',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-unair-fkm',
        ptn: 'Unair',
        ptnFull: 'Universitas Airlangga',
        prodi: 'Kesehatan Masyarakat (Template)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'Jawa Timur',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Biologi, Matematika',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI jalur Mandiri Unair',
        jalurMandiri: 'Mandiri Prestasi / UTBK / Ujian Tulis',
        portalPMB: 'https://ppmb.unair.ac.id',
        syaratKhusus: 'Cek ketentuan kesehatan di laman PPMB Unair',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-unpad-ilkom',
        ptn: 'Unpad',
        ptnFull: 'Universitas Padjadjaran',
        prodi: 'Ilmu Komunikasi (Template)',
        rumpun: 'Soshum',
        jenjang: 'S1',
        provinsi: 'Jawa Barat',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Sosiologi, Bahasa Indonesia',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI jalur SMUP Unpad',
        jalurMandiri: 'SMUP Unpad',
        portalPMB: 'https://smup.unpad.ac.id',
        syaratKhusus: 'Cek ketentuan terbaru SMUP Unpad',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-its-ti',
        ptn: 'ITS',
        ptnFull: 'Institut Teknologi Sepuluh Nopember',
        prodi: 'Teknik Informatika (Template)',
        rumpun: 'Saintek',
        jenjang: 'S1',
        provinsi: 'Jawa Timur',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Matematika Tingkat Lanjut, Fisika',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI jalur SMITS',
        jalurMandiri: 'SMITS (Mandiri Prestasi / Umum)',
        portalPMB: 'https://www.its.ac.id/admission',
        syaratKhusus: 'Cek syarat tidak buta warna (sesuai prodi)',
        isTemplate: true,
        dataNote: 'Slot template — klik Edit untuk mengisi kuota & peminat resmi terbaru.'
      },
      {
        id: 'ptn-ugm-trpl',
        ptn: 'UGM',
        ptnFull: 'Universitas Gadjah Mada',
        prodi: 'Teknologi Rekayasa Perangkat Lunak (Template)',
        rumpun: 'Vokasi',
        jenjang: 'D4',
        provinsi: 'DI Yogyakarta',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Matematika, Informatika',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI Sekolah Vokasi UGM',
        jalurMandiri: 'UM UGM CBT / PBU Vokasi',
        portalPMB: 'https://um.ugm.ac.id',
        syaratKhusus: 'Program Sarjana Terapan (D4)',
        isTemplate: true,
        dataNote: 'Slot template vokasi D4 — berguna untuk menyusun kombinasi 3–4 pilihan SNBT.'
      },
      {
        id: 'ptn-ui-fisio',
        ptn: 'UI',
        ptnFull: 'Universitas Indonesia',
        prodi: 'Fisioterapi (Template)',
        rumpun: 'Vokasi',
        jenjang: 'D3',
        provinsi: 'DKI Jakarta',
        kuotaSNBP: null,
        kuotaSNBT: null,
        peminat: null,
        keketatanManual: null,
        mapelPendukung: 'Biologi, Pendidikan Jasmani',
        uktRange: 'Silakan isi rentang UKT terbaru',
        ipiRange: 'Cek IPI Program Vokasi UI',
        jalurMandiri: 'SIMAK UI Vokasi / PPKB Vokasi',
        portalPMB: 'https://penerimaan.ui.ac.id',
        syaratKhusus: 'Program Diploma Tiga (D3) — tes kesehatan sesuai ketentuan',
        isTemplate: true,
        dataNote: 'Slot template vokasi D3 — wajib ada min. 1 D3 bila memilih 4 prodi di SNBT.'
      }
    ];
  }

  function createDefaultMandiri() {
    return [
      {
        id: 'man-simak-ui',
        ptn: 'UI',
        namaJalur: 'SIMAK UI / PPKB UI',
        pendaftaranMulai: '2027-05-10',
        pendaftaranSelesai: '2027-06-15',
        ujianTanggal: '2027-06-20',
        pengumumanTanggal: '2027-07-05',
        portal: 'https://penerimaan.ui.ac.id',
        status: 'Estimasi',
        catatan: 'Tanggal contoh — sesuaikan begitu pengumuman resmi UI 2027 dirilis.'
      },
      {
        id: 'man-um-ugm',
        ptn: 'UGM',
        namaJalur: 'UM UGM CBT',
        pendaftaranMulai: '2027-05-05',
        pendaftaranSelesai: '2027-06-10',
        ujianTanggal: '2027-06-18',
        pengumumanTanggal: '2027-07-08',
        portal: 'https://um.ugm.ac.id',
        status: 'Estimasi',
        catatan: 'Tanggal contoh — pantau laman resmi um.ugm.ac.id untuk jadwal pasti.'
      },
      {
        id: 'man-sm-itb',
        ptn: 'ITB',
        namaJalur: 'SM-ITB',
        pendaftaranMulai: '2027-05-12',
        pendaftaranSelesai: '2027-06-18',
        ujianTanggal: '2027-06-24',
        pengumumanTanggal: '2027-07-10',
        portal: 'https://admission.itb.ac.id',
        status: 'Estimasi',
        catatan: 'Tanggal contoh — pantau laman resmi admission.itb.ac.id.'
      },
      {
        id: 'man-sm-ipb',
        ptn: 'IPB',
        namaJalur: 'SM-IPB',
        pendaftaranMulai: '2027-05-08',
        pendaftaranSelesai: '2027-06-14',
        ujianTanggal: '2027-06-22',
        pengumumanTanggal: '2027-07-04',
        portal: 'https://admisi.ipb.ac.id',
        status: 'Estimasi',
        catatan: 'Tanggal contoh — tersedia skema ujian online & skor UTBK.'
      }
    ];
  }

  function createDefaultTargetScores() {
    return {
      'ptn-ui-fk': { PU: 790, PPU: 760, PBM: 750, PK: 800, LIP: 780, LBE: 770, PM: 810 },
      'ptn-itb-stei': { PU: 780, PPU: 730, PBM: 720, PK: 820, LIP: 750, LBE: 760, PM: 830 },
      'ptn-ugm-trpl': { PU: 710, PPU: 680, PBM: 680, PK: 730, LIP: 700, LBE: 700, PM: 730 },
      'ptn-ui-fisio': { PU: 680, PPU: 660, PBM: 660, PK: 650, LIP: 690, LBE: 670, PM: 660 }
    };
  }

  function createDefaultTryouts() {
    return [
      {
        id: 'to-sample-1',
        name: 'Tryout Diagnostik Awal (Contoh)',
        organizer: 'TO Internal / Mandiri',
        date: '2026-11-15',
        scores: { PU: 610, PPU: 590, PBM: 605, PK: 540, LIP: 625, LBE: 585, PM: 520 },
        notes: 'Data contoh awal: PK & PM masih paling rendah karena belum terbiasa soal waktu ketat.'
      },
      {
        id: 'to-sample-2',
        name: 'Tryout Nasional #1 (Contoh)',
        organizer: 'Simulasi Platform Belajar',
        date: '2026-12-01',
        scores: { PU: 645, PPU: 620, PBM: 635, PK: 580, LIP: 660, LBE: 625, PM: 565 },
        notes: 'Data contoh awal: ada progres +37 poin rata-rata. Masih kehabisan waktu di 4 nomor PM.'
      },
      {
        id: 'to-sample-3',
        name: 'Tryout Nasional #2 (Contoh)',
        organizer: 'Simulasi Platform Belajar',
        date: '2026-12-20',
        scores: { PU: 685, PPU: 655, PBM: 670, PK: 615, LIP: 705, LBE: 650, PM: 600 },
        notes: 'Data contoh awal: LIP & PU mulai mendekati target, fokus berikutnya genjot PM, PK, dan LBE.'
      }
    ];
  }

  function createDefaultErrorLogs() {
    return [
      {
        id: 'err-1',
        tryoutId: 'to-sample-3',
        subtest: 'PM',
        wrongCount: 6,
        cause: 'Kehabisan Waktu',
        topic: 'Pemodelan fungsi kuadrat & aritmetika bertingkat',
        note: 'Terlalu lama membaca cerita panjang; latih skimming informasi angka utama.',
        resolved: false
      },
      {
        id: 'err-2',
        tryoutId: 'to-sample-3',
        subtest: 'PK',
        wrongCount: 5,
        cause: 'Belum Paham Konsep',
        topic: 'Kecukupan data & kombinatorika peluang',
        note: 'Perlu review syarat (1) saja vs (2) saja dan bedakan permutasi/kombinasi.',
        resolved: false
      },
      {
        id: 'err-3',
        tryoutId: 'to-sample-3',
        subtest: 'LBE',
        wrongCount: 4,
        cause: 'Kurang Teliti',
        topic: 'Inference & author attitude',
        note: 'Terjebak opsi ekstrem; pastikan kembali ke kalimat pendukung di paragraf.',
        resolved: true
      }
    ];
  }

  function createDefaultChecklist() {
    return [
      // Fase A: Pra-Seleksi & Administrasi Awal
      { id: 'chk-a1', phase: 'A', title: 'Cek status siswa eligible SNBP di sekolah (mulai 29 Des 2026)', done: false, tag: 'Wajib' },
      { id: 'chk-a2', phase: 'A', title: 'Pantau & verifikasi nilai rapor mapel pendukung sesuai PTN target', done: false, tag: 'Dinamis PTN', dynamicType: 'mapel' },
      { id: 'chk-a3', phase: 'A', title: 'Buat & simpan permanen akun SNPMB siswa (NISN, NPSN, tgl lahir)', done: false, tag: 'Wajib' },
      { id: 'chk-a4', phase: 'A', title: 'Siapkan berkas identitas: KTP/Kartu Pelajar, KK, NISN, pasfoto terbaru', done: true, tag: 'Dokumen' },
      { id: 'chk-a5', phase: 'A', title: 'Evaluasi opsi & pendaftaran KIP Kuliah (jika memenuhi syarat)', done: false, tag: 'Opsional' },
      { id: 'chk-a6', phase: 'A', title: 'Pastikan kombinasi maksimal 4 pilihan SNBT sudah valid (akademik & vokasi)', done: true, tag: 'Strategi' },
      // Fase B: Hari-H UTBK & Pasca-Ujian
      { id: 'chk-b1', phase: 'B', title: 'Bayar biaya UTBK (Rp200.000) sebelum 6 Apr 2027 pukul 15.00 WIB', done: false, tag: 'Deadline' },
      { id: 'chk-b2', phase: 'B', title: 'Unduh & cetak Kartu Peserta UTBK (11–14 Apr 2027)', done: false, tag: 'Wajib' },
      { id: 'chk-b3', phase: 'B', title: 'Survei lokasi ujian & estimasi waktu tempuh pada H-1', done: false, tag: 'Lapangan' },
      { id: 'chk-b4', phase: 'B', title: 'Siapkan dokumen fisik wajib: Kartu Peserta, KTP, Surat Ket. Kelas 12 / Ijazah', done: false, tag: 'Hari-H' },
      { id: 'chk-b5', phase: 'B', title: 'Atur tidur cukup & pakaian sesuai tata tertib pusat UTBK', done: false, tag: 'Hari-H' },
      { id: 'chk-b6', phase: 'B', title: 'Unduh Sertifikat Skor UTBK (1 Jun – 23 Jul 2027)', done: false, tag: 'Pasca-Ujian' },
      // Fase C: Daftar Ulang PTN
      { id: 'chk-c1', phase: 'C', title: 'Verifikasi jadwal & akun pada portal resmi PMB PTN yang diterima', done: false, tag: 'Dinamis PTN', dynamicType: 'portal' },
      { id: 'chk-c2', phase: 'C', title: 'Selesaikan pra-registrasi online & unggah berkas biodata/ekonomi', done: false, tag: 'Registrasi' },
      { id: 'chk-c3', phase: 'C', title: 'Pengajuan golongan & pembayaran UKT / IPI sesuai tenggat kampus', done: false, tag: 'Finansial' },
      { id: 'chk-c4', phase: 'C', title: 'Aktivasi email institusi, SSO, dan portal akademik (SIAK/Simaster/dll.)', done: false, tag: 'Akun Kampus' },
      { id: 'chk-c5', phase: 'C', title: 'Cek & penuhi syarat khusus prodi (tes kesehatan / bebas buta warna)', done: false, tag: 'Dinamis PTN', dynamicType: 'syarat' },
      // Fase D: Transisi Mahasiswa Baru
      { id: 'chk-d1', phase: 'D', title: 'Review materi akademik dasar sesuai rumpun jurusan yang dituju', done: false, tag: 'Akademik' },
      { id: 'chk-d2', phase: 'D', title: 'Perencanaan finansial bulanan, transportasi, & pencarian tempat tinggal/kos', done: false, tag: 'Kehidupan' },
      { id: 'chk-d3', phase: 'D', title: 'Siapkan perlengkapan kuliah dasar (laptop/buku/atribut jas almamater)', done: false, tag: 'Perlengkapan' },
      { id: 'chk-d4', phase: 'D', title: 'Ikuti PKKMB / orientasi resmi universitas & fakultas', done: false, tag: 'Orientasi' }
    ];
  }

  function createDefaultMateri() {
    return {
      PU: {
        formulas: 'Silogisme:\n• P → Q, P ⊢ Q (Modus Ponens)\n• P → Q, ¬Q ⊢ ¬P (Modus Tollens)\n• P → Q, Q → R ⊢ P → R (Silogisme Hipotetis)\nNegasi: ¬(P ∧ Q) ≡ ¬P ∨ ¬Q | ¬(∀x, P) ≡ ∃x, ¬P',
        topics: [
          { id: 'pu-1', title: 'Penalaran Induktif (Kesesuaian & Simpulan)', status: 'Paham', priority: 'Mudah' },
          { id: 'pu-2', title: 'Penalaran Deduktif (Silogisme & Ekuivalensi)', status: 'Proses', priority: 'Sedang' },
          { id: 'pu-3', title: 'Penalaran Kuantitatif (Deret & Perbandingan)', status: 'Proses', priority: 'Sedang' }
        ]
      },
      PPU: {
        formulas: 'Cek konteks kalimat terlebih dahulu sebelum memilih sinonim/antonim.\nHubungan antarparagraf: elaborasi, kontras, sebab-akibat, penegasan, atau ilustrasi.',
        topics: [
          { id: 'ppu-1', title: 'Makna Kata, Imbuhan & Sinonim Kontekstual', status: 'Paham', priority: 'Mudah' },
          { id: 'ppu-2', title: 'Ide Pokok, Kohesi & Koherensi Paragraf', status: 'Proses', priority: 'Sedang' },
          { id: 'ppu-3', title: 'Asosiasi Makna & Kalimat Berpola Sama', status: 'Belum', priority: 'Sedang' }
        ]
      },
      PBM: {
        formulas: 'EYD V cepat:\n• "di" dirangkai untuk imbuhan (ditulis), dipisah untuk kata depan tempat (di rumah).\n• "pun" dipisah kecuali yang sudah padu (meskipun, walaupun, adapun).\n• Kalimat efektif: minimal S + P, hemat kata, paralel.',
        topics: [
          { id: 'pbm-1', title: 'Ejaan (EYD V), Huruf Kapital & Kata Baku', status: 'Proses', priority: 'Mudah' },
          { id: 'pbm-2', title: 'Penggunaan Tanda Baca (Koma, Titik Koma, Petik)', status: 'Paham', priority: 'Sedang' },
          { id: 'pbm-3', title: 'Kalimat Efektif, Inti Kalimat & Penyuntingan', status: 'Belum', priority: 'Sulit' }
        ]
      },
      PK: {
        formulas: '• Persamaan kuadrat: ax²+bx+c=0 ⇒ x₁+x₂=-b/a, x₁·x₂=c/a\n• Barisan aritmetika: Un = a + (n-1)b\n• Kecukupan data: uji (1) saja dulu, lalu (2) saja, baru gabungan (1)&(2)!',
        topics: [
          { id: 'pk-1', title: 'Aljabar, Fungsi & Pertidaksamaan', status: 'Proses', priority: 'Sedang' },
          { id: 'pk-2', title: 'Geometri Bangun Datar & Ruang', status: 'Belum', priority: 'Sulit' },
          { id: 'pk-3', title: 'Statistika Dasar, Peluang & Kecukupan Data', status: 'Belum', priority: 'Sulit' }
        ]
      },
      LIP: {
        formulas: 'LIP (nama baru LBI 2027) menekankan evaluasi bukti ilmiah & argumen teks:\n• Baca pertanyaan dulu, baru scan paragraf terkait.\n• Bedakan fakta eksplisit, inferensi logis, dan asumsi berlebihan.',
        topics: [
          { id: 'lip-1', title: 'Teks Sains & Teknologi (Interpretasi Data/Grafik)', status: 'Paham', priority: 'Sedang' },
          { id: 'lip-2', title: 'Teks Sosial-Humaniora & Kebijakan Publik', status: 'Proses', priority: 'Sedang' },
          { id: 'lip-3', title: 'Evaluasi Argumen, Bukti & Inferensi Lintas Paragraf', status: 'Belum', priority: 'Sulit' }
        ]
      },
      LBE: {
        formulas: 'Strategi Passage Cepat:\n• Main Idea → cek kalimat pertama & terakhir tiap paragraf.\n• Inference → harus didukung teks, hindari opsi ekstrem (always/never/only).\n• Tone → perhatikan kata sifat bernuansa positif/negatif/netral.',
        topics: [
          { id: 'lbe-1', title: 'Main Idea, Purpose & Organization of Passage', status: 'Proses', priority: 'Mudah' },
          { id: 'lbe-2', title: 'Inference, Implied Detail & Author Attitude', status: 'Belum', priority: 'Sulit' },
          { id: 'lbe-3', title: 'Vocabulary in Context & Pronoun Reference', status: 'Paham', priority: 'Sedang' }
        ]
      },
      PM: {
        formulas: '• Bunga majemuk: Mₜ = M₀(1 + i)ᵗ\n• Kecepatan rata-rata = Total jarak / Total waktu\n• Peluang bersyarat: P(A|B) = P(A∩B) / P(B)\n• Luas juring = (θ/360°) × πr²',
        topics: [
          { id: 'pm-1', title: 'Aritmetika Sosial, Rasio, Persen & Finansial', status: 'Proses', priority: 'Sedang' },
          { id: 'pm-2', title: 'Pemodelan Aljabar, SPLDV & Fungsi Kuadrat', status: 'Belum', priority: 'Sulit' },
          { id: 'pm-3', title: 'Peluang, Statistika Data & Geometri Aplikasi', status: 'Belum', priority: 'Sulit' }
        ]
      }
    };
  }

  function createDefaultStudyLogs() {
    // 5 contoh log 7 hari terakhir agar statistik terlihat langsung saat dibuka
    const today = new Date();
    const fmt = (daysAgo) => {
      const d = new Date(today.getTime() - daysAgo * 86400000);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    };
    return [
      { id: 'slog-1', date: fmt(6), subtest: 'PU', mode: 'pomodoro', technique: 'Pomodoro 25 / 5', minutes: 50, note: 'Latihan silogisme' },
      { id: 'slog-2', date: fmt(4), subtest: 'PK', mode: 'pomodoro', technique: 'Pomodoro 50 / 10', minutes: 100, note: 'Drill soal kecukupan data' },
      { id: 'slog-3', date: fmt(3), subtest: 'LIP', mode: 'stopwatch', technique: 'Active Recall', minutes: 65, note: 'Analisis teks sains panjang' },
      { id: 'slog-4', date: fmt(2), subtest: 'LBE', mode: 'pomodoro', technique: 'Spaced Repetition', minutes: 45, note: 'Review vocab & inference' },
      { id: 'slog-5', date: fmt(1), subtest: 'PM', mode: 'pomodoro', technique: 'Pomodoro 50 / 10', minutes: 80, note: 'Pemodelan fungsi & peluang' }
    ];
  }

  function createDefaultCustomEvents() {
    return [
      {
        id: 'ev-study-1',
        title: 'Review Spaced Repetition PK (H+3)',
        date: '2026-12-26',
        endDate: '2026-12-26',
        category: 'study', // Hijau
        time: '19.00 WIB',
        desc: 'Ulangi konsep kecukupan data dan kombinatorika peluang.'
      },
      {
        id: 'ev-study-2',
        title: 'Drill Soal Penalaran Matematika (20 soal)',
        date: '2026-12-28',
        endDate: '2026-12-28',
        category: 'study',
        time: '16.00 WIB',
        desc: 'Target waktu maksimal 42 menit dengan mode Stopwatch.'
      },
      {
        id: 'ev-to-1',
        title: 'Tryout Nasional #3',
        date: '2027-01-03',
        endDate: '2027-01-03',
        category: 'tryout', // Oranye
        time: '08.00 WIB',
        desc: 'Simulasi penuh 160 soal (195 menit) lalu input skor & error log.'
      },
      {
        id: 'ev-to-2',
        title: 'Deadline Pengecekan Rapor Semester 5',
        date: '2027-01-10',
        endDate: '2027-01-10',
        category: 'tryout',
        time: '15.00 WIB',
        desc: 'Pastikan data rapor di sekolah cocok sebelum finalisasi PDSS.'
      }
    ];
  }

  function createDefaultState() {
    return {
      version: DATA_VERSION,
      theme: null, // 'light' | 'dark' | null (follow system)
      ptns: createDefaultPTNs(),
      // 4 slot target pilihan SNBT default (bisa diubah/dikosongkan): 2 S1 + 1 D4 + 1 D3 (valid!)
      targetSlots: ['ptn-ui-fk', 'ptn-itb-stei', 'ptn-ugm-trpl', 'ptn-ui-fisio'],
      compareIds: ['ptn-ui-fk', 'ptn-itb-stei', 'ptn-ugm-ilkom'],
      activeTargetPtnId: 'ptn-ui-fk',
      targetScores: createDefaultTargetScores(),
      tryouts: createDefaultTryouts(),
      errorLogs: createDefaultErrorLogs(),
      mandiri: createDefaultMandiri(),
      checklist: createDefaultChecklist(),
      materi: createDefaultMateri(),
      studyLogs: createDefaultStudyLogs(),
      customEvents: createDefaultCustomEvents(),
      ui: {
        activeView: 'dashboard'
      }
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      // Safe shallow merge with fallbacks for missing slices
      const merged = Object.assign({}, base, parsed, {
        version: DATA_VERSION,
        ptns: Array.isArray(parsed.ptns) ? parsed.ptns : base.ptns,
        targetSlots: Array.isArray(parsed.targetSlots) ? parsed.targetSlots.slice(0, 4) : base.targetSlots,
        compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds.slice(0, 3) : base.compareIds,
        targetScores: parsed.targetScores && typeof parsed.targetScores === 'object' ? parsed.targetScores : base.targetScores,
        tryouts: Array.isArray(parsed.tryouts) ? parsed.tryouts : base.tryouts,
        errorLogs: Array.isArray(parsed.errorLogs) ? parsed.errorLogs : base.errorLogs,
        mandiri: Array.isArray(parsed.mandiri) ? parsed.mandiri : base.mandiri,
        checklist: Array.isArray(parsed.checklist) ? parsed.checklist : base.checklist,
        materi: parsed.materi && typeof parsed.materi === 'object' ? Object.assign({}, base.materi, parsed.materi) : base.materi,
        studyLogs: Array.isArray(parsed.studyLogs) ? parsed.studyLogs : base.studyLogs,
        customEvents: Array.isArray(parsed.customEvents) ? parsed.customEvents : base.customEvents,
        ui: Object.assign({}, base.ui, parsed.ui || {})
      });
      // Ensure targetSlots always has length 4
      while (merged.targetSlots.length < 4) merged.targetSlots.push(null);
      return merged;
    } catch (err) {
      console.warn('Gagal membaca localStorage, menggunakan data awal:', err);
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('Gagal menyimpan ke localStorage:', err);
      return false;
    }
  }

  function resetState() {
    const fresh = createDefaultState();
    saveState(fresh);
    return fresh;
  }

  global.RoadmapData = {
    STORAGE_KEY,
    SUBTEST_META,
    OFFICIAL_SNBP_2027,
    OFFICIAL_SNBT_2027,
    STUDY_TECHNIQUES,
    createDefaultState,
    createDefaultTargetScores,
    loadState,
    saveState,
    resetState
  };
})(window);
