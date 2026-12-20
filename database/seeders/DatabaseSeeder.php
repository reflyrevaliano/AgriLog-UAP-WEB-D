<?php

namespace Database\Seeders;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use App\Enums\PlotStatus;
use App\Enums\SoilType;
use App\Models\Commodity;
use App\Models\CropActivity;
use App\Models\Plot;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database with realistic AgriLog demo data.
     */
    public function run(): void
    {
        $this->call(CommoditySeeder::class);

        $commodities = Commodity::query()->get()->keyBy('name');

        $primaryUser = User::query()->updateOrCreate(
            ['email' => 'revaliano@agrilog.test'],
            [
                'name' => 'Revaliano',
                'farm_name' => 'Kebun Nusantara Malang',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ],
        );

        $secondaryUser = User::query()->updateOrCreate(
            ['email' => 'siti@agrilog.test'],
            [
                'name' => 'Siti Rahma',
                'farm_name' => 'Tani Mandiri Batu',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ],
        );

        $primaryPlotsData = [
            [
                'name' => 'Blok Utara A1',
                'commodity' => 'Cabai Rawit Dewata',
                'location' => 'Karangploso, Malang',
                'latitude' => -7.8935,
                'longitude' => 112.5964,
                'area_m2' => 1250.00,
                'soil_type' => SoilType::Andosol,
                'planted_at' => now()->subDays(52)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Fase generatif berbunga; pemasangan mulsa plastik perak hitam sudah selesai.',
            ],
            [
                'name' => 'Greenhouse Selada B2',
                'commodity' => 'Selada Romaine Hidroponik',
                'location' => 'Dau, Malang',
                'latitude' => -7.9219,
                'longitude' => 112.5794,
                'area_m2' => 320.00,
                'soil_type' => SoilType::Hidroponik,
                'planted_at' => now()->subDays(36)->format('Y-m-d'),
                'status' => PlotStatus::SiapPanen,
                'notes' => 'Instalasi NFT 1.800 lubang tanam, kadar nutrisi dijaga pada 750 ppm.',
            ],
            [
                'name' => 'Sawah Terasering C1',
                'commodity' => 'Padi Inpari 32',
                'location' => 'Kepanjen, Malang',
                'latitude' => -8.1304,
                'longitude' => 112.5731,
                'area_m2' => 4500.00,
                'soil_type' => SoilType::Alluvial,
                'planted_at' => now()->subDays(68)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Pengairan sistem berselang (intermittent) berjalan lancar.',
            ],
            [
                'name' => 'Kebun Lereng D3',
                'commodity' => 'Tomat Cherry',
                'location' => 'Pujon, Malang',
                'latitude' => -7.8442,
                'longitude' => 112.4667,
                'area_m2' => 840.00,
                'soil_type' => SoilType::Andosol,
                'planted_at' => now()->subDays(64)->format('Y-m-d'),
                'status' => PlotStatus::SiapPanen,
                'notes' => 'Buah dompolan bawah mulai memerah seragam, siap petik bertahap.',
            ],
            [
                'name' => 'Lahan Timur E1',
                'commodity' => 'Jagung Manis Bonanza',
                'location' => 'Pakis, Malang',
                'latitude' => -7.9592,
                'longitude' => 112.7114,
                'area_m2' => 2600.00,
                'soil_type' => SoilType::Latosol,
                'planted_at' => now()->subDays(30)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Pertumbuhan vegetatif merata, bebas gejala bulai.',
            ],
            [
                'name' => 'Blok Lembah F2',
                'commodity' => 'Bawang Merah Brebes',
                'location' => 'Singosari, Malang',
                'latitude' => -7.8926,
                'longitude' => 112.6658,
                'area_m2' => 1100.00,
                'soil_type' => SoilType::Regosol,
                'planted_at' => null,
                'status' => PlotStatus::Persiapan,
                'notes' => 'Pengolahan bedengan dan pencampuran kompos matang sebelum tanam umbi.',
            ],
            [
                'name' => 'Screenhouse Melon G1',
                'commodity' => 'Melon Golden',
                'location' => 'Batu, Jawa Timur',
                'latitude' => -7.8712,
                'longitude' => 112.5283,
                'area_m2' => 600.00,
                'soil_type' => SoilType::Andosol,
                'planted_at' => now()->subDays(45)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Seleksi 1 buah per batang utama selesai, brix dipantau rutin.',
            ],
            [
                'name' => 'Kebun Tinggi H4',
                'commodity' => 'Kopi Arabika Gayo',
                'location' => 'Ngantang, Malang',
                'latitude' => -7.8489,
                'longitude' => 112.3714,
                'area_m2' => 3800.00,
                'soil_type' => SoilType::Latosol,
                'planted_at' => now()->subDays(220)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Naungan lamtoro terawat; buah ceri hijau mulai padat.',
            ],
            [
                'name' => 'Lahan Rotasi J1',
                'commodity' => 'Cabai Rawit Dewata',
                'location' => 'Lawang, Malang',
                'latitude' => -7.8358,
                'longitude' => 112.6947,
                'area_m2' => 950.00,
                'soil_type' => SoilType::Alluvial,
                'planted_at' => null,
                'status' => PlotStatus::Istirahat,
                'notes' => 'Masa bera & solarisasi tanah selama 3 minggu pascapanen sebelumnya.',
            ],
        ];

        $createdPlots = [];
        foreach ($primaryPlotsData as $item) {
            $commodity = $commodities->get($item['commodity']) ?? $commodities->first();
            $createdPlots[$item['name']] = Plot::query()->updateOrCreate(
                [
                    'user_id' => $primaryUser->id,
                    'name' => $item['name'],
                ],
                [
                    'commodity_id' => $commodity->id,
                    'location' => $item['location'],
                    'latitude' => $item['latitude'],
                    'longitude' => $item['longitude'],
                    'area_m2' => $item['area_m2'],
                    'soil_type' => $item['soil_type'],
                    'planted_at' => $item['planted_at'],
                    'status' => $item['status'],
                    'notes' => $item['notes'],
                ],
            );
        }

        $activitiesData = [
            [
                'plot' => 'Blok Utara A1',
                'activity_type' => ActivityType::Tanam,
                'title' => 'Penanaman Bibit Cabai Rawit Batch 1',
                'activity_date' => now()->subDays(52)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 2400,
                'unit' => 'bibit',
                'cost_idr' => 650000,
                'notes' => 'Jarak tanam 60x60 cm pola zig-zag.',
            ],
            [
                'plot' => 'Blok Utara A1',
                'activity_type' => ActivityType::Pupuk,
                'title' => 'Kocor NPK Mutiara 16-16-16 Susulan II',
                'activity_date' => now()->subDays(14)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 25.00,
                'unit' => 'kg',
                'cost_idr' => 425000,
                'notes' => 'Dilarutkan 200 gram per 20 liter air per 100 tanaman.',
            ],
            [
                'plot' => 'Blok Utara A1',
                'activity_type' => ActivityType::PengendalianHama,
                'title' => 'Penyemprotan Nabati Daun Mimba (Trips)',
                'activity_date' => now()->addDays(1)->format('Y-m-d'),
                'status' => ActivityStatus::Terjadwal,
                'quantity' => 15.00,
                'unit' => 'liter',
                'cost_idr' => 120000,
                'notes' => 'Jadwal penyemprotan sore hari pukul 16.30 WIB.',
            ],
            [
                'plot' => 'Greenhouse Selada B2',
                'activity_type' => ActivityType::Pupuk,
                'title' => 'Penyesuaian Nutrisi AB Mix 750 PPM',
                'activity_date' => now()->subDays(6)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 12.50,
                'unit' => 'liter',
                'cost_idr' => 185000,
                'notes' => 'pH stabil di angka 6.0 dan suhu tandon 23°C.',
            ],
            [
                'plot' => 'Greenhouse Selada B2',
                'activity_type' => ActivityType::Panen,
                'title' => 'Panen Perdana Selada Romaine Grade A',
                'activity_date' => now()->subDays(1)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 145.50,
                'unit' => 'kg',
                'cost_idr' => 150000,
                'notes' => 'Dikirim ke mitra ritel segar Malang.',
            ],
            [
                'plot' => 'Greenhouse Selada B2',
                'activity_type' => ActivityType::Panen,
                'title' => 'Panen Susulan Sektor Timur NFT',
                'activity_date' => now()->addDays(2)->format('Y-m-d'),
                'status' => ActivityStatus::Terjadwal,
                'quantity' => 110.00,
                'unit' => 'kg',
                'cost_idr' => 110000,
                'notes' => 'Siapkan keranjang berventilasi pada pagi hari.',
            ],
            [
                'plot' => 'Sawah Terasering C1',
                'activity_type' => ActivityType::Siram,
                'title' => 'Penggenangan Ulang Fase Bunting',
                'activity_date' => now()->subDays(9)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 3200.00,
                'unit' => 'liter',
                'cost_idr' => 95000,
                'notes' => 'Tinggi air dijaga 3-5 cm selama masa pembungaan.',
            ],
            [
                'plot' => 'Sawah Terasering C1',
                'activity_type' => ActivityType::Pengamatan,
                'title' => 'Monitoring Populasi Wereng & Penggerek Batang',
                'activity_date' => now()->subDays(3)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => null,
                'unit' => null,
                'cost_idr' => 0,
                'notes' => 'Populasi hama di bawah ambang kendali ekonomi.',
            ],
            [
                'plot' => 'Kebun Lereng D3',
                'activity_type' => ActivityType::Panen,
                'title' => 'Petik Tomat Cherry Minggu ke-1',
                'activity_date' => now()->subDays(2)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 92.00,
                'unit' => 'kg',
                'cost_idr' => 180000,
                'notes' => 'Tingkat kemanisan rata-rata sangat baik.',
            ],
            [
                'plot' => 'Kebun Lereng D3',
                'activity_type' => ActivityType::Panen,
                'title' => 'Petik Tomat Cherry Minggu ke-2',
                'activity_date' => now()->addDays(3)->format('Y-m-d'),
                'status' => ActivityStatus::Terjadwal,
                'quantity' => 105.00,
                'unit' => 'kg',
                'cost_idr' => 180000,
                'notes' => 'Sortasi berdasarkan ukuran kotak kemasan.',
            ],
            [
                'plot' => 'Lahan Timur E1',
                'activity_type' => ActivityType::Pupuk,
                'title' => 'Pemupukan Urea & KCl Pembumbunan',
                'activity_date' => now()->subDays(7)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 60.00,
                'unit' => 'kg',
                'cost_idr' => 540000,
                'notes' => 'Dilakukan bersamaan dengan pembumbunan barisan.',
            ],
            [
                'plot' => 'Lahan Timur E1',
                'activity_type' => ActivityType::Siram,
                'title' => 'Irigasi Alur Menjelang Keluar Bunga Jantan',
                'activity_date' => now()->addDays(1)->format('Y-m-d'),
                'status' => ActivityStatus::Terjadwal,
                'quantity' => 1800.00,
                'unit' => 'liter',
                'cost_idr' => 75000,
                'notes' => 'Cek kondisi cuaca terlebih dahulu sebelum pompa dinyalakan.',
            ],
            [
                'plot' => 'Blok Lembah F2',
                'activity_type' => ActivityType::Pupuk,
                'title' => 'Aplikasi Pupuk Kandang Terfermentasi Dasar',
                'activity_date' => now()->subDays(4)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 450.00,
                'unit' => 'kg',
                'cost_idr' => 520000,
                'notes' => 'Dicampur merata dengan dolomit di atas bedengan.',
            ],
            [
                'plot' => 'Screenhouse Melon G1',
                'activity_type' => ActivityType::Pengamatan,
                'title' => 'Pengukuran Brix & Pemeriksaan Embun Tepung',
                'activity_date' => now()->subDays(1)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => null,
                'unit' => null,
                'cost_idr' => 0,
                'notes' => 'Sampel buah mencapai 12.8 Brix, daun bagian atas bersih.',
            ],
            [
                'plot' => 'Kebun Tinggi H4',
                'activity_type' => ActivityType::Pengamatan,
                'title' => 'Pemangkasan Tunas Air & Cek Berry Borer',
                'activity_date' => now()->addDays(4)->format('Y-m-d'),
                'status' => ActivityStatus::Terjadwal,
                'quantity' => null,
                'unit' => null,
                'cost_idr' => 250000,
                'notes' => 'Ganti perangkap atraktan di 12 titik sampel.',
            ],
        ];

        foreach ($activitiesData as $item) {
            $plot = $createdPlots[$item['plot']];
            CropActivity::query()->updateOrCreate(
                [
                    'user_id' => $primaryUser->id,
                    'plot_id' => $plot->id,
                    'title' => $item['title'],
                ],
                [
                    'activity_type' => $item['activity_type'],
                    'activity_date' => $item['activity_date'],
                    'status' => $item['status'],
                    'quantity' => $item['quantity'],
                    'unit' => $item['unit'],
                    'cost_idr' => $item['cost_idr'],
                    'notes' => $item['notes'],
                ],
            );
        }

        // Data terpisah untuk akun ke-2 (pengujian isolasi & otorisasi kepemilikan)
        $secondaryPlot = Plot::query()->updateOrCreate(
            [
                'user_id' => $secondaryUser->id,
                'name' => 'Kebun Stroberi & Tomat Batu',
            ],
            [
                'commodity_id' => $commodities->get('Tomat Cherry')->id,
                'location' => 'Junrejo, Batu',
                'latitude' => -7.9056,
                'longitude' => 112.5519,
                'area_m2' => 450.00,
                'soil_type' => SoilType::Andosol,
                'planted_at' => now()->subDays(25)->format('Y-m-d'),
                'status' => PlotStatus::Aktif,
                'notes' => 'Lahan uji isolasi kepemilikan akun kedua.',
            ],
        );

        CropActivity::query()->updateOrCreate(
            [
                'user_id' => $secondaryUser->id,
                'plot_id' => $secondaryPlot->id,
                'title' => 'Penyiraman Tetes Pagi Kebun Batu',
            ],
            [
                'activity_type' => ActivityType::Siram,
                'activity_date' => now()->subDays(1)->format('Y-m-d'),
                'status' => ActivityStatus::Selesai,
                'quantity' => 250.00,
                'unit' => 'liter',
                'cost_idr' => 35000,
                'notes' => 'Aktivitas milik Siti Rahma.',
            ],
        );
    }
}
