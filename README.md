# AgriLog — Sistem Manajemen Lahan & Jurnal Budidaya Pertanian

**Project UAS Pemrograman Web (Semester Ganjil 2026/2027 — Kelas C/D/E)**  
Aplikasi web full-stack berbasis **Laravel 13 (RESTful API + Sanctum)** dan **Frontend API Client asinkron (Fetch API + Vite + Tailwind CSS)** untuk membantu pengelola lahan mencatat blok tanam, memantau aktivitas budidaya (tanam, siram, pemupukan, pengendalian hama, panen), melacak biaya serta hasil panen, dan menampilkan prakiraan cuaca lapangan melalui **Open-Meteo API** lengkap dengan fallback offline.

---

## Anggota Kelompok (3–5 Orang)

> **Catatan:** Lengkapi NIM, Nama, dan peran masing-masing anggota sebelum pengumpulan di Google Form.

| No | NIM | Nama Lengkap | Kelas | Peran & Kontribusi Utama |
| :-: | :--- | :--- | :-: | :--- |
| 1 | *(Isi NIM)* | Revaliano | C/D/E | Perancangan ERD, Arsitektur REST API Laravel & Autentikasi Sanctum |
| 2 | *(Isi NIM)* | *(Nama Anggota 2)* | C/D/E | Migration, Model Eloquent, Seeder & Validasi FormRequest |
| 3 | *(Isi NIM)* | *(Nama Anggota 3)* | C/D/E | Frontend Fetch API Client, UI Responsif & State Management |
| 4 | *(Isi NIM)* | *(Nama Anggota 4 — opsional)* | C/D/E | Integrasi Open-Meteo API, Fallback, Pengujian & Dokumentasi |

---

## Arsitektur Singkat & Teknologi

- **Backend:** Laravel 13 (PHP 8.3), Eloquent ORM, Laravel Sanctum (Bearer Token), Policy Authorization, `FormRequest` (`422`), dan API Resources.
- **Database:** SQLite (default portabel, siap dijalankan tanpa server DB terpisah; kompatibel juga dengan MySQL).
- **Frontend:** Blade Shell (`resources/views/app.blade.php`) + ES Modules JavaScript (`Fetch API`) + Tailwind CSS v4 (Vite). Seluruh alur login, register, dashboard, filter, pencarian, paginasi, dan CRUD berjalan **asinkron tanpa page reload**.
- **API Eksternal:** [Open-Meteo Forecast API](https://open-meteo.com/) (mengambil suhu, kelembapan, kecepatan angin, dan peluang hujan per koordinat lahan, dengan fallback panduan agronomi lokal apabila offline/timeout).
- **Dokumen Perancangan Tahap 1 (ERD & Spesifikasi API):** Lihat [`docs/tahap-1-erd-api.md`](docs/tahap-1-erd-api.md).

### Struktur Tabel & Relasi Database
1. `users` (`id`, `name`, `email`, `farm_name`, `password`, timestamps) — *1:N ke `plots` dan `crop_activities`*
2. `commodities` (`id`, `name`, `scientific_name`, `category`, `harvest_days_estimate`, `water_need`, `description`) — *1:N ke `plots`*
3. `plots` (`id`, `user_id`, `commodity_id`, `name`, `location`, `latitude`, `longitude`, `area_m2`, `soil_type`, `planted_at`, `status`, `notes`) — *1:N ke `crop_activities`*
4. `crop_activities` (`id`, `user_id`, `plot_id`, `activity_type`, `title`, `activity_date`, `status`, `quantity`, `unit`, `cost_idr`, `notes`)
5. `personal_access_tokens` *(tabel bawaan Laravel Sanctum)*

---

## Langkah Instalasi & Menjalankan Proyek

### Prasyarat
- PHP `>= 8.3` (ekstensi `pdo_sqlite`, `mbstring`, `openssl`, `curl`, `fileinfo`, `zip`)
- Composer `>= 2.x`
- Node.js `>= 20.x` & npm

### 1. Clone & Instal Dependensi
```bash
git clone <URL_REPOSITORY_GITHUB_ANDA>
cd "UAS Project"

composer install
npm install
```

### 2. Konfigurasi Environment & Database
```bash
# Salin file konfigurasi (di Windows PowerShell gunakan: Copy-Item .env.example .env)
cp .env.example .env

# Generate APP_KEY
php artisan key:generate

# Buat file SQLite (jika belum ada)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"

# Jalankan migration & seeder data awal
php artisan migrate:fresh --seed
```

### 3. Build Asset Frontend & Jalankan Server
```bash
npm run build
php artisan serve
```
Buka **`http://127.0.0.1:8000`** di browser.

*(Opsional untuk mode pengembangan hot-reload: jalankan `npm run dev` di terminal terpisah sambil menjalankan `php artisan serve`).*

### 4. Menjalankan Pengujian Otomatis
```bash
php artisan test
```

---

## Kredensial Akun Uji (Hasil Seeder)

| Peran | Email | Password | Data Awal |
| :--- | :--- | :--- | :--- |
| **Akun Utama (Demo)** | `revaliano@agrilog.test` | `password123` | 9 blok lahan, 15 aktivitas budidaya |
| **Akun Ke-2 (Uji Isolasi / Otorisasi)** | `siti@agrilog.test` | `password123` | 1 blok lahan, 1 aktivitas budidaya |

*(Tersedia tombol **Akun Uji Cepat** langsung di halaman login untuk mempercepat demo. Gunakan akun ke-2 untuk memverifikasi bahwa data antar pengguna terisolasi dan akses silang mengembalikan `403 Forbidden`).*

---

## Dokumentasi Endpoint RESTful API (`/api/...`)

Seluruh endpoint terproteksi mewajibkan header:
```http
Accept: application/json
Authorization: Bearer <TOKEN_SANCTUM>
```

### Standar Format Respons JSON
- **Sukses (`200` / `201`):** `{ "success": true, "message": "...", "data": ... }`
- **Paginasi (`200`):** `{ "success": true, "message": "...", "data": [...], "meta": { "current_page": 1, "last_page": 2, "per_page": 6, "total": 9 } }`
- **Gagal Validasi (`422`):** `{ "success": false, "message": "...", "errors": { "field": ["pesan error"] } }`
- **Error Auth / Akses / Tidak Ditemukan (`401` / `403` / `404`):** `{ "success": false, "message": "..." }`

### Daftar Endpoint

#### 1. Autentikasi
| Method | Endpoint | Auth | Deskripsi & Payload |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Publik | Daftar akun baru (`name`, `email`, `farm_name?`, `password`, `password_confirmation`) → `201` + token |
| `POST` | `/api/auth/login` | Publik | Login (`email`, `password`) → `200` + token (atau `422` jika salah) |
| `GET` | `/api/auth/me` | Bearer | Mengambil profil pengguna yang sedang login (`200`) |
| `POST` | `/api/auth/logout` | Bearer | Mencabut token aktif saat ini (`200`) |

#### 2. Dashboard & Master Komoditas
| Method | Endpoint | Auth | Query / Deskripsi |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/dashboard/summary` | Bearer | Statistik total lahan, luas $\text{m}^2$, lahan aktif/siap panen, total biaya, total panen kg, dan jadwal mendatang |
| `GET` | `/api/commodities` | Bearer | Daftar komoditas tanaman; mendukung `?search=` dan `?category=` |

#### 3. Lahan Tanam (`Plots`)
| Method | Endpoint | Auth | Query / Payload & Keterangan |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/plots` | Bearer | List lahan milik user; mendukung `?search=`, `?status=`, `?commodity_id=`, `?soil_type=`, `?sort=`, `?page=`, `?per_page=` |
| `GET` | `/api/plots/{plot}` | Bearer + Owner | Detail 1 lahan + komoditas + 10 aktivitas terbaru (`403` jika milik user lain) |
| `POST` | `/api/plots` | Bearer | Tambah lahan (`commodity_id`, `name`, `location`, `latitude`, `longitude`, `area_m2`, `soil_type`, `planted_at?`, `status`, `notes?`) → `201` |
| `PUT` / `PATCH` | `/api/plots/{plot}` | Bearer + Owner | Perbarui data lahan (`200`, validasi `422`) |
| `DELETE` | `/api/plots/{plot}` | Bearer + Owner | Hapus lahan dan riwayat aktivitas terkait (`200`) |

#### 4. Jurnal Aktivitas Budidaya (`Crop Activities`)
| Method | Endpoint | Auth | Query / Payload & Keterangan |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/activities` | Bearer | List aktivitas milik user; mendukung `?search=`, `?plot_id=`, `?activity_type=`, `?status=`, `?date_from=`, `?date_to=`, `?sort=`, `?page=`, `?per_page=` |
| `GET` | `/api/activities/{activity}` | Bearer + Owner | Detail aktivitas beserta informasi lahan (`403` jika bukan milik user) |
| `POST` | `/api/activities` | Bearer + Plot Owner | Catat aktivitas (`plot_id`, `activity_type`, `title`, `activity_date`, `status`, `quantity?`, `unit?`, `cost_idr?`, `notes?`) → `201` |
| `PUT` / `PATCH` | `/api/activities/{activity}` | Bearer + Owner | Ubah aktivitas atau toggle status `terjadwal`/`selesai` (`200`) |
| `DELETE` | `/api/activities/{activity}` | Bearer + Owner | Hapus catatan aktivitas (`200`) |

---

## Ringkasan Alur Pertukaran Data (Catatan Demo)

1. **Client → API Laravel (`resources/js/api/client.js`):** Setiap aksi pengguna di UI (login, filter, tambah/ubah/hapus) memicu `fetch('/api/...')` dengan header `Accept: application/json` dan `Authorization: Bearer <token>` tanpa memuat ulang halaman.
2. **Routing & Middleware (`routes/api.php`):** Middleware `auth:sanctum` memverifikasi token dan mengikat `$request->user()`.
3. **Validasi & Otorisasi (`FormRequest` & `Policy`):** Input diperiksa oleh `StorePlotRequest`/`StoreActivityRequest` (mengembalikan HTTP `422` + `errors` per field bila gagal), sedangkan `PlotPolicy`/`CropActivityPolicy` memastikan pengguna hanya bisa mengakses datanya sendiri (`403`).
4. **Database & API Resource (`Eloquent` + `JsonResource`):** Controller memuat relasi Eloquent (`commodity`, `plot`, `activities`) lalu memformat respons JSON konsisten melalui `RespondsWithJson` agar frontend dapat langsung memperbarui DOM, pagination, toast notifikasi, dan state loading/empty/error.
5. **API Eksternal (`resources/js/api/weather.js`):** Saat membuka detail lahan, frontend mengambil data cuaca real-time dari **Open-Meteo API** dengan batas waktu 4,5 detik; jika koneksi terputus, aplikasi beralih otomatis ke mode **Fallback Lokal** tanpa error pada browser console.
