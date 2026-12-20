<?php

namespace Database\Factories;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use App\Models\CropActivity;
use App\Models\Plot;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CropActivity>
 */
class CropActivityFactory extends Factory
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
            'plot_id' => Plot::factory(),
            'activity_type' => fake()->randomElement(ActivityType::cases()),
            'title' => fake()->sentence(3),
            'activity_date' => fake()->dateTimeBetween('-30 days', '+14 days')->format('Y-m-d'),
            'status' => fake()->randomElement(ActivityStatus::cases()),
            'quantity' => fake()->randomFloat(2, 2, 100),
            'unit' => fake()->randomElement(['kg', 'liter', 'gram']),
            'cost_idr' => fake()->numberBetween(15000, 350000),
            'notes' => fake()->sentence(),
        ];
    }
}
