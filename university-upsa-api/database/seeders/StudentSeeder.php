<?php

namespace Database\Seeders;

use App\Data\StudentData;
use App\Models\Student;
use Illuminate\Database\Seeder;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $nuevos = 0;
        foreach (StudentData::all() as $student) {
            $registro = Student::query()->firstOrCreate(['student_id' => $student['student_id']], $student);
            if ($registro->wasRecentlyCreated) {
                $nuevos++;
            }
        }

        $total = Student::query()->count();
        $this->command?->info("Inserted {$nuevos} new students into UPSA. Total: {$total}.");
    }
}
