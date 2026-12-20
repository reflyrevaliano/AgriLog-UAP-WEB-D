<?php

namespace Database\Factories;

use App\Enums\PlotStatus;
use App\Enums\SoilType;
use App\Models\Commodity;
use App\Models\Plot;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Plot>
 */
class PlotFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'commodity_id' => Commodity::factory(),
            'name' => 'Blok '.fake()->bothify('?-##'),
            'location' => fake()->city().', Jawa Timur',
            'latitude' => fake()->latitude(-8.3, -7.7),
            'longitude' => fake()->longitude(112.4, 112.9),
            'area_m2' => fake()->randomFloat(2, 150, 5000),
            'soil_type' => fake()->randomElement(SoilType::cases()),
            'planted_at' => fake()->dateTimeBetween('-90 days', 'now')->format('Y-m-d'),
            'status' => fake()->randomElement(PlotStatus::cases()),
            'notes' => fake()->sentence(),
        ];
    }
}
