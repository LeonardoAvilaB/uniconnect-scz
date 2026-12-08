<?php

namespace App\Http\Requests;

class StoreStudentRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'string', 'regex:/^S-\d{5}$/'],
            'full_name' => ['required', 'string', 'max:150'],
            'program' => ['required', 'string', 'max:100'],
            'current_semester' => ['required', 'integer', 'between:1,10'],
            'gpa' => ['required', 'numeric', 'between:0,4'],
            'national_id' => ['required', 'string', 'regex:/^\d{5,15}$/'],
            'institutional_email' => ['required', 'email', 'max:120'],
            'is_active' => ['sometimes', 'boolean'],
            'is_graduated' => ['sometimes', 'boolean'],
            'enrollment_date' => ['required', 'date_format:Y-m-d'],
        ];
    }

    public function messages(): array
    {
        return [
            'student_id.regex' => 'The student id must have the format S-NNNNN.',
            'national_id.regex' => 'The national id must have between 5 and 15 digits.',
        ];
    }
}
