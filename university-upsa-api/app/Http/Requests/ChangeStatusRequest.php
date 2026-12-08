<?php

namespace App\Http\Requests;

class ChangeStatusRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'status' => ['required', 'in:active,inactive,graduated'],
        ];
    }
}
