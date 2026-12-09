# DapurScan — Deteksi Bahan & Asisten Masak AI

Aplikasi web berbasis Flask yang mendeteksi bahan makanan mentah menggunakan **YOLO11s**, lalu meracik rekomendasi resep siap praktik menggunakan **Google Gemini API** lengkap dengan ilustrasi hidangan dari **Cloudflare Workers AI**.

---

## Fitur Utama

- **Live Camera & Upload Foto:** Deteksi real-time langsung dari webcam/kamera HP atau unggah foto dari galeri.
- **Deteksi 9 Bahan Utama:** Bawang merah, bawang putih, cabai, kubis, tahu, telur, tempe, tomat, dan wortel.
- **Kontrol Stok Dapur:** Koreksi jumlah bahan, tambah bahan manual, pilih bumbu yang tersedia (beserta takaran opsional), dan tentukan alat masak.
- **Rekomendasi Resep AI:** Menghasilkan 2–3 resep terstruktur dengan takaran, penyesuaian bumbu, dan checklist langkah memasak.
- **Ilustrasi Masakan Otomatis:** Generate foto hasil masakan secara asinkron tanpa menghambat alur baca resep.

---

## Prasyarat

- **Python 3.10+**
- **Git**
- **Gemini API Key** (dari Google AI Studio)
- **Cloudflare Account ID & API Token** (opsional, untuk fitur generate foto ilustrasi masakan)

---

## Cara Instalasi & Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/USERNAME/NAMA-REPO.git
cd NAMA-REPO
```

> Ganti `USERNAME/NAMA-REPO` dengan URL repository GitHub proyek ini.

### 2. Buat & Aktifkan Virtual Environment

**Windows (PowerShell / CMD):**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Konfigurasi File `.env`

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

> **Catatan:** Jangan pernah commit file `.env` ke repository publik. Pastikan `.env` sudah terdaftar di `.gitignore`.

### 5. Pastikan File Model Tersedia

Pastikan file model YOLO berada di folder `models/`:
- `models/best.pt`
- `models/best.onnx`

### 6. Jalankan Aplikasi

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