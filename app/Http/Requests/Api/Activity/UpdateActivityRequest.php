<?php

namespace App\Http\Requests\Api\Activity;

use App\Models\Plot;
use Illuminate\Foundation\Http\FormRequest;

class UpdateActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        $activity = $this->route('activity');
        if ($activity === null || $this->user()?->can('update', $activity) !== true) {
            return false;
        }

        $plotId = $this->input('plot_id');
        if ($plotId !== null && is_numeric($plotId)) {
            $plot = Plot::query()->find((int) $plotId);
            if ($plot !== null && $plot->user_id !== $this->user()?->id) {
                return false;
            }
        }

        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return StoreActivityRequest::sharedRules(isPartialUpdate: $this->isMethod('PATCH'));
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return StoreActivityRequest::sharedMessages();
    }
}
