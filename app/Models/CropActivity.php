<?php

namespace App\Models;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use Database\Factories\CropActivityFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'plot_id',
    'activity_type',
    'title',
    'activity_date',
    'status',
    'quantity',
    'unit',
    'cost_idr',
    'notes',
])]
class CropActivity extends Model
{
    /** @use HasFactory<CropActivityFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'activity_type' => ActivityType::class,
            'status' => ActivityStatus::class,
            'activity_date' => 'date:Y-m-d',
            'quantity' => 'float',
            'cost_idr' => 'integer',
        ];
    }

    /**
     * Get the user that logged this activity.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the plot associated with this activity.
     *
     * @return BelongsTo<Plot, $this>
     */
    public function plot(): BelongsTo
    {
        return $this->belongsTo(Plot::class);
    }
}
