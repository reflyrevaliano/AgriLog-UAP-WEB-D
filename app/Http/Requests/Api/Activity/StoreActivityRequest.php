<?php

namespace App\Http\Requests\Api\Activity;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use App\Models\Plot;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        $plotId = $this->input('plot_id');
        if ($plotId === null || ! is_numeric($plotId)) {
            return true;
        }

        $plot = Plot::query()->find((int) $plotId);
        if ($plot === null) {
            return true;
        }

        return $plot->user_id === $this->user()?->id;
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
     * Build shared crop activity validation rules for store and update requests.
     *
     * @return array<string, list<mixed>>
     */
    public static function sharedRules(bool $isPartialUpdate): array
    {
        $presence = $isPartialUpdate ? ['sometimes', 'required'] : ['required'];

        return [
            'plot_id' => [...$presence, 'integer', 'exists:plots,id'],
            'activity_type' => [...$presence, Rule::enum(ActivityType::class)],
            'title' => [...$presence, 'string', 'min:3', 'max:150'],
            'activity_date' => [...$presence, 'date'],
            'status' => [...$presence, Rule::enum(ActivityStatus::class)],
            'quantity' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'unit' => ['nullable', 'string', 'max:30', 'required_with:quantity'],
            'cost_idr' => ['nullable', 'integer', 'min:0', 'max:1000000000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * Shared Indonesian validation error messages for crop activity requests.
     *
     * @return array<string, string>
     */
    public static function sharedMessages(): array
    {
        return [
            'plot_id.required' => 'Lahan tanam wajib dipilih.',
            'plot_id.exists' => 'Lahan tanam tidak ditemukan.',
            'activity_type.required' => 'Jenis aktivitas wajib dipilih.',
            'activity_type.Illuminate\Validation\Rules\Enum' => 'Jenis aktivitas tidak valid.',
            'title.required' => 'Judul aktivitas wajib diisi.',
            'title.min' => 'Judul aktivitas minimal 3 karakter.',
            'activity_date.required' => 'Tanggal aktivitas wajib diisi.',
            'activity_date.date' => 'Format tanggal aktivitas tidak valid.',
            'status.required' => 'Status aktivitas wajib dipilih.',
            'status.Illuminate\Validation\Rules\Enum' => 'Status aktivitas tidak valid.',
            'quantity.numeric' => 'Jumlah/kuantitas harus berupa angka.',
            'quantity.min' => 'Jumlah/kuantitas tidak boleh negatif.',
            'unit.required_with' => 'Satuan wajib diisi apabila jumlah/kuantitas dicantumkan.',
            'cost_idr.integer' => 'Biaya harus berupa bilangan bulat (Rupiah).',
            'cost_idr.min' => 'Biaya tidak boleh negatif.',
        ];
    }
}
