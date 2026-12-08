<?php

namespace Database\Seeders;

use App\Data\StudentData;
use App\Models\Student;
use Illuminate\Database\Seeder;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $total = Student::query()->count();
        if ($total > 0) {
            $this->command?->info("The students table already has {$total} records. Nothing was inserted.");

            return;
        }

        foreach (StudentData::all() as $student) {
            Student::query()->create($student);
        }

        $this->command?->info('Inserted '.count(StudentData::all()).' students into UPSA.');
    }
}
