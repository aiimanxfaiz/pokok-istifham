# Spesifikasi Peta Minda Interaktif: الاستفهام (Al-Istifham)

Bina aplikasi web satu halaman (single-page) peta minda Balaghah Arab menggunakan tema **Studio** (kertas editorial bersih, tipografi Arab jelas seperti Amiri / Noto Naskh Arabic, dan susunan pokok mendatar/menegak yang kemas tanpa kad bertindih atau garisan SVG bersilang).

## 1. Struktur Pokok & Interaksi ("Pokok Tumbuh" Bertahap)
- **Mula:** Paparkan **الاستفهام** (Al-Istifham) sahaja di tengah/pangkal sebagai *starter*.
- **Klik الاستفهام:** Tumbuh 2 cabang utama dengan garisan sambungan SVG yang kemas:
  1. **أغراض** (Aghrad / Tujuan Balaghah)
  2. **أدوات** (Adawat / Kata Tanya)

### Cabang A: أغراض (Klik untuk keluarkan SEMUA sekali gus, bukan satu-satu)
1. **الأمر** (Perintah)
2. **النهي** (Larangan)
3. **الإنكار** (Pengingkaran) — mempunyai 2 sub-cabang: **توبيخي** (Celaan) dan **تكذيبي** (Pendustaan)
4. **النفي** (Penafian)
5. **التشويق** (Menarik minat)
6. **التقرير** (Pengakuan/Penegasan)
7. **التهكم** (Ejekan/Sarkastik)
8. **الاستبطاء** (Menganggap lambat)
9. **التنبيه على الضلال** (Peringatan atas kesesatan)

### Cabang B: أدوات (Klik untuk keluarkan 2 cabang utama)
1. **تصديق** (Tasdiq — jawapan Ya/Tidak):
   - Bila diklik, keluarkan **SEMUA** adawatnya sekali gus:
     - **أ** (Hamzah) — beserta nota sub-cabang penggunaan untuk ayat **مُثْبَت** (positif) dan **مَنْفِي** (negatif)
     - **هَلْ** (Hal)
2. **تصور** (Tasawwur — jawapan penentuan/penjelasan):
   - Bila diklik, keluarkan **SEMUA** adawatnya sekali gus sambil memainkan bunyi muzik/chime:
     - **أ** (Hamzah)
     - **مَا** (Apa)
     - **مَنْ** (Siapa)
     - **أيّ** (Yang mana)
     - **كَمْ** (Berapa)
     - **كَيْفَ** (Bagaimana)
     - **أَيَّانَ** (Bila — masa depan)
     - **مَتَى** (Bila — masa)
     - **أَيْنَ** (Di mana)
     - **أَنَّى** (Bagaimana / Dari mana / Bila — bercabang kepada makna **مَتَى**, **كَيْفَ**, dan **مِنْ أَيْنَ**)

## 2. Ciri Wajib (Ikon, Lagu & Suara)
- **Lagu/Muzik Bila Jenis Keluar:** Setiap kali cabang **تصور** (dan **تصديق**) diklik dan jenis-jenisnya keluar, mainkan melodi/chime ringkas menggunakan Web Audio API (sertakan butang Mute/Unmute di bar atas).
- **Ikon/Gambar Visual:** Gunakan ikon SVG minimalis yang konsisten (JANGAN guna emoji) pada tempat tertentu mengikut makna — contohnya ikon jam untuk **مَتَى** dan **أَيَّانَ**, ikon lokasi/kompas untuk **أَيْنَ**, ikon orang untuk **مَنْ**, ikon soalan/benda untuk **مَا**, dan ikon nombor/kiraan untuk **كَمْ**.
- **Suara Sebutan untuk Setiap Contoh:** Setiap kad hujung mempunyai bahagian contoh ayat Balaghah Arab yang sahih (berbaris penuh) berserta maksud ringkas (Bahasa Melayu/Inggeris) dan butang audio (**Dengar**) menggunakan Web Speech API (`ar-SA`) untuk membaca contoh ayat Arab tersebut.
- **Kawalan Pokok:** Sediakan butang **Reset Pokok** (kembali ke الاستفهام sahaja) dan **Buka Semua** di bahagian atas, serta pastikan kad contoh dibuka dalam panel sisi atau bawah supaya tidak menutup kad pokok lain.