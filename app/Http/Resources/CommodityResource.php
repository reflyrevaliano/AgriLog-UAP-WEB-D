<?php

namespace App\Http\Resources;

use App\Models\Commodity;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Commodity
 */
class CommodityResource extends JsonResource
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
            'name' => $this->name,
            'scientific_name' => $this->scientific_name,
            'category' => $this->category->value,
            'category_label' => $this->category->label(),
            'harvest_days_estimate' => $this->harvest_days_estimate,
            'water_need' => $this->water_need->value,
            'water_need_label' => $this->water_need->label(),
            'description' => $this->description,
        ];
    }
}
