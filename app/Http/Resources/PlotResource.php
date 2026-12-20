<?php

namespace App\Http\Resources;

use App\Models\Plot;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Plot
 */
class PlotResource extends JsonResource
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
            'commodity_id' => $this->commodity_id,
            'name' => $this->name,
            'location' => $this->location,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'area_m2' => $this->area_m2,
            'soil_type' => $this->soil_type->value,
            'soil_type_label' => $this->soil_type->label(),
            'planted_at' => $this->planted_at?->format('Y-m-d'),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'notes' => $this->notes,
            'activities_count' => $this->whenCounted('activities'),
            'commodity' => $this->whenLoaded(
                'commodity',
                fn (): array => (new CommodityResource($this->commodity))->resolve($request),
            ),
            'recent_activities' => $this->whenLoaded(
                'activities',
                fn (): array => CropActivityResource::collection($this->activities)->resolve($request),
            ),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
