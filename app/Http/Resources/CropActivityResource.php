<?php

namespace App\Http\Resources;

use App\Models\CropActivity;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CropActivity
 */
class CropActivityResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'plot_id' => $this->plot_id,
            'activity_type' => $this->activity_type->value,
            'activity_type_label' => $this->activity_type->label(),
            'title' => $this->title,
            'activity_date' => $this->activity_date->format('Y-m-d'),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'quantity' => $this->quantity,
            'unit' => $this->unit,
            'cost_idr' => $this->cost_idr,
            'notes' => $this->notes,
            'plot' => $this->whenLoaded('plot', function (): array {
                return [
                    'id' => $this->plot->id,
                    'name' => $this->plot->name,
                    'location' => $this->plot->location,
                    'commodity_name' => $this->plot->relationLoaded('commodity')
                        ? $this->plot->commodity?->name
                        : null,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
