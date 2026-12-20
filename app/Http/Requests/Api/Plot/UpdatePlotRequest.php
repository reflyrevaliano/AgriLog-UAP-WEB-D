<?php

namespace App\Http\Requests\Api\Plot;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePlotRequest extends FormRequest
{
    public function authorize(): bool
    {
        $plot = $this->route('plot');

        return $plot !== null && $this->user()?->can('update', $plot) === true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return StorePlotRequest::sharedRules(isPartialUpdate: $this->isMethod('PATCH'));
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return StorePlotRequest::sharedMessages();
    }
}
