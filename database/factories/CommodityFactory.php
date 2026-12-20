<?php

namespace Database\Factories;

use App\Enums\CommodityCategory;
use App\Enums\WaterNeed;
use App\Models\Commodity;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Commodity>
 */
class CommodityFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'scientific_name' => fake()->words(2, true),
            'category' => fake()->randomElement(CommodityCategory::cases()),
            'harvest_days_estimate' => fake()->numberBetween(30, 120),
            'water_need' => fake()->randomElement(WaterNeed::cases()),
            'description' => fake()->sentence(),
        ];
    }
}
