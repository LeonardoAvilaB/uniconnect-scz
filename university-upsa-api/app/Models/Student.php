<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $table = 'students';

    protected $primaryKey = 'student_id';

    protected $keyType = 'string';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'student_id',
        'full_name',
        'program',
        'current_semester',
        'gpa',
        'national_id',
        'institutional_email',
        'is_active',
        'is_graduated',
        'enrollment_date',
    ];

    protected function casts(): array
    {
        return [
            'current_semester' => 'integer',
            'gpa' => 'float',
            'is_active' => 'boolean',
            'is_graduated' => 'boolean',
            'enrollment_date' => 'date:Y-m-d',
        ];
    }
}
