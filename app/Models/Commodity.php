<?php

namespace App\Models;

use App\Enums\CommodityCategory;
use App\Enums\WaterNeed;
use Database\Factories\CommodityFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'name',
    'scientific_name',
    'category',
    'harvest_days_estimate',
    'water_need',
    'description',
])]
class Commodity extends Model
{
    /** @use HasFactory<CommodityFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => CommodityCategory::class,
            'water_need' => WaterNeed::class,
            'harvest_days_estimate' => 'integer',
        ];
    }

    /**
     * Get all plots growing this commodity.
     *
     * @return HasMany<Plot, $this>
     */
    public function plots(): HasMany
    {
        return $this->hasMany(Plot::class);
    }
}
