<?php

namespace Database\Seeders;

use App\Enums\CommodityCategory;
use App\Enums\WaterNeed;
use App\Models\Commodity;
use Illuminate\Database\Seeder;

class CommoditySeeder extends Seeder
{
    /**
     * Seed master agricultural commodities.
     */
    public function run(): void
    {
        $commodities = [
            [
                'name' => 'Padi Inpari 32',
                'scientific_name' => 'Oryza sativa',
                'category' => CommodityCategory::Pangan,
                'harvest_days_estimate' => 115,
                'water_need' => WaterNeed::Tinggi,
                'description' => 'Varietas padi sawah unggul tahan hama wereng dan cocok di dataran rendah hingga menengah.',
            ],
            [
                'name' => 'Cabai Rawit Dewata',
                'scientific_name' => 'Capsicum frutescens',
                'category' => CommodityCategory::Sayuran,
                'harvest_days_estimate' => 85,
                'water_need' => WaterNeed::Sedang,
                'description' => 'Komoditas hortikultura produktivitas tinggi dengan kebutuhan drainase baik dan pemupukan rutin.',
            ],
            [
                'name' => 'Tomat Cherry',
                'scientific_name' => 'Solanum lycopersicum var. cerasiforme',
                'category' => CommodityCategory::Hortikultura,
                'harvest_days_estimate' => 70,
                'water_need' => WaterNeed::Sedang,
                'description' => 'Cocok untuk dataran menengah-tinggi maupun greenhouse dengan penyiraman terjadwal.',
            ],
            [
                'name' => 'Jagung Manis Bonanza',
                'scientific_name' => 'Zea mays saccharata',
                'category' => CommodityCategory::Pangan,
                'harvest_days_estimate' => 75,
                'water_need' => WaterNeed::Sedang,
                'description' => 'Tanaman pangan berumur genjah dengan tongkol seragam dan toleran terhadap embun bulu.',
            ],
            [
                'name' => 'Selada Romaine Hidroponik',
                'scientific_name' => 'Lactuca sativa var. longifolia',
                'category' => CommodityCategory::Sayuran,
                'harvest_days_estimate' => 40,
                'water_need' => WaterNeed::Tinggi,
                'description' => 'Sayuran daun siklus cepat yang ideal untuk sistem NFT/DFT dengan kontrol EC dan pH nutrisi.',
            ],
            [
                'name' => 'Bawang Merah Brebes',
                'scientific_name' => 'Allium cepa var. aggregatum',
                'category' => CommodityCategory::Hortikultura,
                'harvest_days_estimate' => 65,
                'water_need' => WaterNeed::Sedang,
                'description' => 'Komoditas umbi lapis yang menyukai tanah gembur berdrainase baik dan paparan sinar matahari penuh.',
            ],
            [
                'name' => 'Melon Golden',
                'scientific_name' => 'Cucumis melo',
                'category' => CommodityCategory::Buah,
                'harvest_days_estimate' => 75,
                'water_need' => WaterNeed::Sedang,
                'description' => 'Buah bernilai ekonomi tinggi yang membutuhkan pengurangan irigasi menjelang fase pematangan.',
            ],
            [
                'name' => 'Kopi Arabika Gayo',
                'scientific_name' => 'Coffea arabica',
                'category' => CommodityCategory::Perkebunan,
                'harvest_days_estimate' => 240,
                'water_need' => WaterNeed::Rendah,
                'description' => 'Komoditas perkebunan dataran tinggi (>1000 mdpl) dengan kebutuhan naungan dan pemangkasan berkala.',
            ],
        ];

        foreach ($commodities as $item) {
            Commodity::query()->updateOrCreate(
                ['name' => $item['name']],
                $item,
            );
        }
    }
}
