<?php

namespace App\Http\Requests;

class PatchStudentRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'full_name' => ['sometimes', 'filled', 'string', 'max:150'],
            'program' => ['sometimes', 'filled', 'string', 'max:100'],
            'current_semester' => ['sometimes', 'integer', 'between:1,10'],
            'gpa' => ['sometimes', 'numeric', 'between:0,4'],
            'national_id' => ['sometimes', 'string', 'regex:/^\d{5,15}$/'],
            'institutional_email' => ['sometimes', 'email', 'max:120'],
            'enrollment_date' => ['sometimes', 'date_format:Y-m-d'],
        ];
    }

    public function messages(): array
    {
        return [
            'national_id.regex' => 'The national id must have between 5 and 15 digits.',
        ];
    }
}
