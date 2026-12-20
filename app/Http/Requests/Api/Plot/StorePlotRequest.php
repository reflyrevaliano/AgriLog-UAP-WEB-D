<?php

namespace App\Http\Requests\Api\Plot;

use App\Enums\PlotStatus;
use App\Enums\SoilType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePlotRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return self::sharedRules(isPartialUpdate: false);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return self::sharedMessages();
    }

    /**
     * Build shared plot validation rules for store and update requests.
     *
     * @return array<string, list<mixed>>
     */
    public static function sharedRules(bool $isPartialUpdate): array
    {
        $presence = $isPartialUpdate ? ['sometimes', 'required'] : ['required'];

        return [
            'commodity_id' => [...$presence, 'integer', 'exists:commodities,id'],
            'name' => [...$presence, 'string', 'min:3', 'max:120'],
            'location' => [...$presence, 'string', 'min:2', 'max:150'],
            'latitude' => [...$presence, 'numeric', 'between:-90,90'],
            'longitude' => [...$presence, 'numeric', 'between:-180,180'],
            'area_m2' => [...$presence, 'numeric', 'min:1', 'max:10000000'],
            'soil_type' => [...$presence, Rule::enum(SoilType::class)],
            'planted_at' => ['nullable', 'date'],
            'status' => [...$presence, Rule::enum(PlotStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * Shared Indonesian validation error messages for plot requests.
     *
     * @return array<string, string>
     */
    public static function sharedMessages(): array
    {
        return [
            'commodity_id.required' => 'Komoditas tanaman wajib dipilih.',
            'commodity_id.exists' => 'Komoditas yang dipilih tidak ditemukan.',
            'name.required' => 'Nama lahan wajib diisi.',
            'name.min' => 'Nama lahan minimal 3 karakter.',
            'location.required' => 'Lokasi lahan wajib diisi.',
            'latitude.required' => 'Koordinat lintang (latitude) wajib diisi.',
            'latitude.between' => 'Latitude harus berada di antara -90 dan 90.',
            'longitude.required' => 'Koordinat bujur (longitude) wajib diisi.',
            'longitude.between' => 'Longitude harus berada di antara -180 dan 180.',
            'area_m2.required' => 'Luas lahan (m²) wajib diisi.',
            'area_m2.numeric' => 'Luas lahan harus berupa angka.',
            'area_m2.min' => 'Luas lahan minimal 1 m².',
            'soil_type.required' => 'Jenis tanah/media wajib dipilih.',
            'soil_type.Illuminate\Validation\Rules\Enum' => 'Jenis tanah yang dipilih tidak valid.',
            'planted_at.date' => 'Format tanggal tanam tidak valid.',
            'status.required' => 'Status lahan wajib dipilih.',
            'status.Illuminate\Validation\Rules\Enum' => 'Status lahan tidak valid.',
        ];
    }
}
