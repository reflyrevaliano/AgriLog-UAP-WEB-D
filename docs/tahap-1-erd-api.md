# Tahap 1 — Perancangan Tema, ERD, dan Spesifikasi API (AgriLog)

## 1. Identitas & Tema Aplikasi
- **Nama Aplikasi:** **AgriLog** — Sistem Manajemen Lahan & Jurnal Budidaya Pertanian
- **Domain:** Pertanian (*Smart Crop & Plot Management*)
- **Ringkasan Konsep:** Aplikasi web full-stack berbasis Laravel RESTful API dan antarmuka asinkron Fetch API untuk membantu petani/pengelola kebun mencatat blok lahan, memantau siklus budidaya (tanam, siram, pupuk, pengendalian hama, panen), melihat prakiraan cuaca lapangan per koordinat lahan melalui Open-Meteo API (dengan fallback lokal saat offline), serta melacak estimasi biaya dan hasil panen secara real-time tanpa reload halaman.

---

## 2. Daftar Fitur Utama
1. **Autentikasi & Otorisasi Aman (Laravel Sanctum):**
   - Register, Login, Profil (`/me`), dan Logout menggunakan Bearer Token.
   - Proteksi kepemilikan data (Policy): pengguna hanya dapat melihat, mengubah, dan menghapus lahan serta aktivitas budidaya miliknya sendiri (`403 Forbidden` jika mengakses data pengguna lain).
2. **Dashboard Ringkasan Kebun:**
   - Statistik total lahan, total luas tanam ($\text{m}^2$), lahan siap panen, aktivitas terjadwal vs selesai, total biaya budidaya, dan total hasil panen (kg).
3. **Manajemen Lahan Tanam (`Plots`) — Full CRUD Asinkron:**
   - List lahan dengan **pencarian** (nama/lokasi), **filter** (status, komoditas, jenis tanah), **sorting**, dan **paginasi**.
   - Detail lahan lengkap dengan riwayat aktivitas terbaru dan widget **Prakiraan Cuaca Lapangan** (Open-Meteo + fallback lokal).
   - Tambah, ubah, dan hapus lahan dengan validasi input ketat (`422`).
4. **Jurnal Aktivitas Budidaya (`Crop Activities`) — Full CRUD Asinkron:**
   - List jurnal dengan **pencarian** (judul/catatan), **filter** (lahan, tipe aktivitas, status `terjadwal`/`selesai`, rentang tanggal), dan **paginasi**.
   - Pencatatan kuantitas, satuan, dan biaya aktivitas (Rupiah), serta toggle status selesai tanpa reload halaman.
5. **Katalog Referensi Komoditas (`Commodities`):**
   - Data master komoditas (nama, nama ilmiah, kategori, estimasi hari panen, kebutuhan air) sebagai acuan saat mengelola lahan dan melakukan filter.
6. **UX & UI State Management:**
   - Indikator loading (skeleton/spinner & tombol disabled saat submit), error/validasi per-field (`422`), empty state informatif, notifikasi toast, tampilan responsif desktop & mobile, dan bebas error console.

---

## 3. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ PLOTS : "memiliki"
    USERS ||--o{ CROP_ACTIVITIES : "mencatat"
    COMMODITIES ||--o{ PLOTS : "ditanam pada"
    PLOTS ||--o{ CROP_ACTIVITIES : "memiliki"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        string farm_name
        timestamp created_at
        timestamp updated_at
    }

    COMMODITIES {
        bigint id PK
        string name UK
        string scientific_name
        string category
        integer harvest_days_estimate
        string water_need
        text description
        timestamp created_at
        timestamp updated_at
    }

    PLOTS {
        bigint id PK
        bigint user_id FK
        bigint commodity_id FK
        string name
        string location
        decimal latitude
        decimal longitude
        decimal area_m2
        string soil_type
        date planted_at
        string status
        text notes
        timestamp created_at
        timestamp updated_at
    }

    CROP_ACTIVITIES {
        bigint id PK
        bigint user_id FK
        bigint plot_id FK
        string activity_type
        string title
        date activity_date
        string status
        decimal quantity
        string unit
        bigint cost_idr
        text notes
        timestamp created_at
        timestamp updated_at
    }
```

### Rincian Relasi Eloquent ORM
- `User`: `hasMany(Plot::class)`, `hasMany(CropActivity::class)`
- `Commodity`: `hasMany(Plot::class)`
- `Plot`: `belongsTo(User::class)`, `belongsTo(Commodity::class)`, `hasMany(CropActivity::class)`
- `CropActivity`: `belongsTo(User::class)`, `belongsTo(Plot::class)`

*(Ditambah tabel `personal_access_tokens` bawaan Laravel Sanctum untuk autentikasi token API).*

---

## 4. Standar Respons JSON & Status Code

- **200 OK / 201 Created (Single Resource / Action):**
  ```json
  {
    "success": true,
    "message": "Lahan berhasil ditambahkan.",
    "data": { }
  }
  ```
- **200 OK (Paginated Collection):**
  ```json
  {
    "success": true,
    "message": "Daftar lahan berhasil diambil.",
    "data": [ ],
    "meta": {
      "current_page": 1,
      "last_page": 2,
      "per_page": 6,
      "total": 10
    }
  }
  ```
- **422 Unprocessable Entity (Validasi Ketat):**
  ```json
  {
    "success": false,
    "message": "Data yang dikirim tidak valid.",
    "errors": {
      "name": ["Nama lahan wajib diisi."],
      "area_m2": ["Luas lahan minimal 1 m²."]
    }
  }
  ```
- **401 Unauthorized / 403 Forbidden / 404 Not Found:**
  ```json
  {
    "success": false,
    "message": "Anda tidak memiliki izin mengakses data ini."
  }
  ```

---

## 5. Spesifikasi Endpoint API (`/api/...`)

### A. Autentikasi
| Method | Endpoint | Deskripsi | Auth |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Registrasi akun baru + menghasilkan token Sanctum | Publik |
| `POST` | `/api/auth/login` | Login (`email`, `password`) + menghasilkan token Sanctum | Publik |
| `GET` | `/api/auth/me` | Mengambil profil pengguna yang sedang login | Bearer |
| `POST` | `/api/auth/logout` | Menghapus token akses aktif | Bearer |

### B. Dashboard & Master Komoditas
| Method | Endpoint | Parameter Query | Deskripsi | Auth |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/api/dashboard/summary` | — | Ringkasan statistik lahan, luas, biaya, & panen user | Bearer |
| `GET` | `/api/commodities` | `search`, `category` | Daftar master komoditas tanaman | Bearer |

### C. Lahan Tanam (`Plots`) — Full CRUD
| Method | Endpoint | Parameter / Payload | Deskripsi | Auth |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/api/plots` | `search`, `status`, `commodity_id`, `soil_type`, `sort`, `page`, `per_page` | Daftar lahan milik user (paginasi + filter + search) | Bearer |
| `GET` | `/api/plots/{plot}` | — | Detail 1 lahan + komoditas + aktivitas terbaru | Bearer + Owner |
| `POST` | `/api/plots` | `commodity_id`, `name`, `location`, `latitude`, `longitude`, `area_m2`, `soil_type`, `planted_at`, `status`, `notes` | Tambah lahan baru (`201`) | Bearer |
| `PUT/PATCH` | `/api/plots/{plot}` | Field lahan yang diperbarui | Ubah data lahan (`200`) | Bearer + Owner |
| `DELETE` | `/api/plots/{plot}` | — | Hapus lahan & aktivitas terkait (`200`) | Bearer + Owner |

### D. Jurnal Aktivitas Budidaya (`Crop Activities`) — Full CRUD
| Method | Endpoint | Parameter / Payload | Deskripsi | Auth |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/api/activities` | `search`, `plot_id`, `activity_type`, `status`, `date_from`, `date_to`, `sort`, `page`, `per_page` | Daftar aktivitas budidaya milik user | Bearer |
| `GET` | `/api/activities/{activity}` | — | Detail 1 aktivitas + informasi lahan | Bearer + Owner |
| `POST` | `/api/activities` | `plot_id`, `activity_type`, `title`, `activity_date`, `status`, `quantity`, `unit`, `cost_idr`, `notes` | Catat aktivitas baru (validasi `plot_id` milik user) | Bearer |
| `PUT/PATCH` | `/api/activities/{activity}` | Field aktivitas yang diperbarui | Ubah aktivitas / tandai selesai (`200`) | Bearer + Owner |
| `DELETE` | `/api/activities/{activity}` | — | Hapus catatan aktivitas (`200`) | Bearer + Owner |

---

## 6. Integrasi API Publik Eksternal & Fallback
- **API:** **Open-Meteo Forecast API** (`https://api.open-meteo.com/v1/forecast`)
- **Parameter:** `latitude`, `longitude`, `current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m`, `daily=precipitation_probability_max`, `timezone=auto`.
- **Cara Kerja:** Frontend mengambil data prakiraan cuaca secara asinkron untuk koordinat lahan yang dipilih (dengan timeout 4 detik menggunakan `AbortController`).
- **Mekanisme Fallback:** Jika jaringan terputus/timeout/error:
  - Tidak ada uncaught error di console.
  - UI menampilkan kartu cuaca mode **Offline / Fallback** yang memberi rekomendasi penyiraman berdasarkan `water_need` komoditas dan `soil_type` lahan dari data internal API Laravel, disertai tombol *Coba Muat Ulang*.
