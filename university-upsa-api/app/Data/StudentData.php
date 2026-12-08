<?php

namespace App\Data;

final class StudentData
{
    public static function all(): array
    {
        return [
            [
                'student_id' => 'S-10045',
                'full_name' => 'Andrés Castillo Montaño',
                'program' => 'Ingeniería Comercial',
                'current_semester' => 5,
                'gpa' => 3.4,
                'national_id' => '8456712',
                'institutional_email' => 'acastillo@upsa.edu.bo',
                'is_active' => true,
                'is_graduated' => false,
                'enrollment_date' => '2022-02-07',
            ],
            [
                'student_id' => 'S-09871',
                'full_name' => 'Valeria Justiniano Ortiz',
                'program' => 'Arquitectura',
                'current_semester' => 10,
                'gpa' => 3.8,
                'national_id' => '6987452',
                'institutional_email' => 'vjustiniano@upsa.edu.bo',
                'is_active' => false,
                'is_graduated' => true,
                'enrollment_date' => '2019-02-11',
            ],
            [
                'student_id' => 'S-11230',
                'full_name' => 'Mateo Rivero Saucedo',
                'program' => 'Ingeniería de Sistemas',
                'current_semester' => 2,
                'gpa' => 2.9,
                'national_id' => '9874563',
                'institutional_email' => 'mrivero@upsa.edu.bo',
                'is_active' => false,
                'is_graduated' => false,
                'enrollment_date' => '2025-08-04',
            ],
        ];
    }
}
