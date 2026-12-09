# DapurScan — Deteksi Bahan & Asisten Masak AI

Aplikasi web berbasis Flask yang mendeteksi bahan makanan mentah menggunakan **YOLO11s**, lalu meracik rekomendasi resep siap praktik menggunakan **Google Gemini API** lengkap dengan ilustrasi hidangan dari **Cloudflare Workers AI**.

---

## Fitur Utama

- **Live Camera & Upload Foto:** Deteksi real-time langsung dari webcam/kamera HP atau unggah foto dari galeri.
- **Deteksi 9 Bahan Utama:** Bawang merah, bawang putih, cabai, kubis, tahu, telur, tempe, tomat, dan wortel.
- **Kontrol Stok Dapur:** Koreksi jumlah bahan, tambah bahan manual, pilih bumbu yang tersedia (beserta takaran opsional), dan tentukan alat masak.
- **Rekomendasi Resep AI:** Menghasilkan 2–3 resep terstruktur dengan takaran, penyesuaian bumbu, dan checklist langkah memasak.
- **Ilustrasi Masakan Otomatis:** Generate foto hasil masakan secara asinkron tanpa menghambat alur baca resep.
- **Tema Adaptif:** Mendukung mode tampilan Sistem, Terang, dan Gelap.

---

## Prasyarat

- **Python 3.10+**
- **Git**
- **Gemini API Key** (dari Google AI Studio)
- **Cloudflare Account ID & API Token** (opsional, untuk fitur generate foto ilustrasi masakan)

---

## Cara Instalasi & Menjalankan

### 1. Clone Repository

### 2. Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Konfigurasi File `.env`

Salin file `.env.example` menjadi `.env`:

**Windows:**
```bash
copy .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Buka file `.env`, lalu isi kredensial API sesuai variabel yang ada di `.env.example`:

```env
# Wajib untuk generate resep
GEMINI_API_KEY=isi_api_key_gemini_kamu

# Opsional untuk generate foto ilustrasi masakan
CLOUDFLARE_ACCOUNT_ID=isi_account_id_cloudflare
CLOUDFLARE_API_TOKEN=isi_api_token_cloudflare

# Pengaturan Flask
FLASK_DEBUG=True
```

### 4. Jalankan Aplikasi

```bash
python app.py
```

Buka browser dan akses:
```text
http://127.0.0.1:5000
```

Untuk mengecek status engine YOLO, Gemini, dan Cloudflare, buka:
```text
http://127.0.0.1:5000/api/health
```

---

## Petunjuk Penggunaan Aplikasi

Alur penggunaan **DapurScan** dirancang dalam 3 langkah utama:

### Langkah 1 — Pindai Bahan Utama
1. Pilih metode input pada panel utama:
   - **Live Camera:** Klik **Aktifkan Kamera**, lalu arahkan kamera ke bahan makanan di meja (usahakan pencahayaan terang dan bahan tidak saling menumpuk). Kotak deteksi akan muncul secara real-time. Jika perangkat memiliki lebih dari satu kamera, pilih lewat dropdown **Sumber Kamera** atau tombol **Ganti**, lalu tekan **Ambil Foto & Lanjut**.
   - **Upload Foto:** Pilih atau seret (*drag & drop*) foto bahan dari galeri (JPG, PNG, WebP, maks. 10 MB), lalu klik **Deteksi Bahan Sekarang**.
2. *(Opsional)* Buka **Pengaturan Lanjutan (Sensitivitas Deteksi)** untuk mengatur **Ambang Confidence** (default `0.30`). Turunkan ke `0.20–0.25` jika bahan kecil seperti cabai terlewat, atau naikkan ke `0.45` jika muncul deteksi keliru.

### Langkah 2 — Cek & Sesuaikan Stok Dapur
1. **Verifikasi Bahan Utama:** Periksa foto hasil deteksi (klik **Perbesar** untuk melihat detail kotak deteksi). Gunakan tombol **`+`** / **`-`** untuk mengubah jumlah, ikon tempat sampah untuk menghapus (tersedia tombol **Urungkan** di notifikasi jika salah hapus), atau tambah bahan yang terlewat melalui dropdown di bawah daftar.
2. **Pilih Stok Bumbu Dapur:** Ketuk kartu bumbu yang tersedia di dapur hingga berwarna aktif. Bumbu yang tidak aktif **tidak akan** digunakan oleh AI dalam resep.
3. *(Opsional)* Jika stok bumbu terbatas, buka **Stok bumbu terbatas? Atur takaran pasti (ml / sdt)** untuk menentukan jumlah spesifik (misalnya minyak goreng `15 ml` atau kaldu bubuk `1 sdt`).
4. **Atur Alat Masak & Preferensi:** Centang alat masak yang tersedia (*Kompor & Wajan*, *Panci Rebus*, atau *Rice Cooker*), pilih jumlah rekomendasi (**2 Resep** atau **3 Resep**), dan tambahkan **Catatan Selera** jika perlu (contoh: *berkuah hangat*, *tidak pedas*, atau *masak di bawah 15 menit*).
5. Klik **Racik Resep Sekarang**. Popup progres akan tampil selama AI menyusun resep (tekan **Batalkan** atau `ESC` kapan saja jika ingin menghentikan proses dan mengubah input).

### Langkah 3 — Panduan Memasak Interaktif
1. Pelajari daftar **Bahan & Persiapan** serta kotak **Penyesuaian Bumbu** pada setiap kartu resep.
2. Ilustrasi foto masakan akan dimuat otomatis di sisi atas kartu (klik foto untuk memperbesar).
3. Saat memasak, **ketuk setiap baris pada Langkah Memasak** untuk mencoret langkah yang sudah selesai dan memantau progres memasak.
4. Gunakan tombol **Ubah Stok Bumbu** untuk meracik ulang resep dengan bahan yang sama, atau **Pindai Bahan Baru** untuk memulai dari awal.

---

## Struktur Proyek

```text
.
├── app.py                  # Entry point Flask & routing API
├── requirements.txt        # Daftar library Python
├── .env.example            # Template environment variables
├── models/
│   ├── best.pt             # Model YOLO11s (PyTorch)
│   └── best.onnx           # Model YOLO11s (ONNX)
├── services/
│   ├── yolo_service.py     # Logika inferensi & anotasi YOLO
│   ├── gemini_service.py   # Prompting & parsing resep Gemini AI
│   └── image_service.py    # Generate gambar masakan (Cloudflare AI)
├── templates/
│   └── index.html          # Antarmuka utama
└── static/
    ├── css/style.css       # Styling responsif & tema terang/gelap
    ├── js/app.js           # Logika kamera, state, modal, & fetch API
    ├── upload/             # Penyimpanan sementara upload
    └── results/            # Hasil gambar deteksi & ilustrasi masakan
```

---

## Ringkasan Endpoint API

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/` | Halaman utama aplikasi |
| `GET` | `/api/health` | Cek status model YOLO & konfigurasi API |
| `POST` | `/api/detect-live` | Deteksi frame kamera secara in-memory |
| `POST` | `/api/detect` | Deteksi foto & simpan hasil gambar beranotasi |
| `POST` | `/api/recipe` | Generate rekomendasi resep dari bahan & bumbu |
| `POST` | `/api/generate-image` | Generate ilustrasi foto masakan |

---

## Catatan & Troubleshooting

- **Kamera tidak bisa dibuka:** Browser membatasi akses kamera hanya di `localhost`, `127.0.0.1`, atau domain **HTTPS**. Jika akses lewat IP lokal (`192.168.x.x`), gunakan mode **Upload Foto**.
- **Foto ilustrasi tidak muncul:** Resep tetap berjalan normal meskipun `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` belum diisi atau sedang terkena limit.
- **Ukuran file upload:** Maksimal ukuran gambar yang diunggah adalah **10 MB**.