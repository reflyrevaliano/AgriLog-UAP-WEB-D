<?php

namespace App\Models;

use App\Enums\PlotStatus;
use App\Enums\SoilType;
use Database\Factories\PlotFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'commodity_id',
    'name',
    'location',
    'latitude',
    'longitude',
    'area_m2',
    'soil_type',
    'planted_at',
    'status',
    'notes',
])]
class Plot extends Model
{
    /** @use HasFactory<PlotFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'area_m2' => 'float',
            'planted_at' => 'date:Y-m-d',
            'soil_type' => SoilType::class,
            'status' => PlotStatus::class,
        ];
    }

    /**
     * Get the user that owns this plot.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the commodity planted in this plot.
     *
     * @return BelongsTo<Commodity, $this>
     */
    public function commodity(): BelongsTo
    {
        return $this->belongsTo(Commodity::class);
    }

    /**
     * Get the crop activities logged for this plot.
     *
     * @return HasMany<CropActivity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(CropActivity::class);
    }
}
