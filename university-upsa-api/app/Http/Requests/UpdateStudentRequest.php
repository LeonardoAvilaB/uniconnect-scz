<?php

namespace App\Http\Requests;

class UpdateStudentRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:150'],
            'program' => ['required', 'string', 'max:100'],
            'current_semester' => ['required', 'integer', 'between:1,10'],
            'gpa' => ['required', 'numeric', 'between:0,4'],
            'national_id' => ['required', 'string', 'regex:/^\d{5,15}$/'],
            'institutional_email' => ['required', 'email', 'max:120'],
            'enrollment_date' => ['required', 'date_format:Y-m-d'],
        ];
    }

    public function messages(): array
    {
        return [
            'national_id.regex' => 'The national id must have between 5 and 15 digits.',
        ];
    }
}
