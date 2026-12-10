<?php

namespace App\Http\Requests;

class UpdateSemesterRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'current_semester' => ['required', 'integer', 'between:1,10'],
        ];
    }
}
