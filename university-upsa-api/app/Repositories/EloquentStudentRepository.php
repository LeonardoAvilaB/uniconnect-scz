<?php

namespace App\Repositories;

use App\Models\Student;

class EloquentStudentRepository implements StudentRepositoryInterface
{
    public function findAll(): array
    {
        return Student::query()->orderBy('student_id')->get()->toArray();
    }

    public function findById(string $id): ?array
    {
        return Student::query()->find($id)?->toArray();
    }

    public function findByDocument(string $nationalId): array
    {
        return Student::query()->where('national_id', $nationalId)->get()->toArray();
    }

    public function findByEnrollment(string $studentId): ?array
    {
        return Student::query()->find($studentId)?->toArray();
    }

    public function findByEmail(string $email): ?array
    {
        return Student::query()->where('institutional_email', $email)->first()?->toArray();
    }

    public function findActive(): array
    {
        return Student::query()->where('is_active', true)->get()->toArray();
    }

    public function findByStatus(bool $isActive, bool $isGraduated): array
    {
        return Student::query()
            ->where('is_active', $isActive)
            ->where('is_graduated', $isGraduated)
            ->get()
            ->toArray();
    }

    public function findBySemester(int $semester): array
    {
        return Student::query()->where('current_semester', $semester)->get()->toArray();
    }

    public function findByCareer(string $program): array
    {
        return Student::query()->where('program', 'like', "%{$program}%")->get()->toArray();
    }

    public function findGraduated(): array
    {
        return Student::query()->where('is_graduated', true)->get()->toArray();
    }

    public function findByMinAverage(float $gpa): array
    {
        return Student::query()->where('gpa', '>=', $gpa)->get()->toArray();
    }

    public function getStatistics(): array
    {
        $byProgram = Student::query()
            ->selectRaw('program, COUNT(*) as total')
            ->groupBy('program')
            ->pluck('total', 'program')
            ->map(fn ($total) => (int) $total)
            ->all();

        return [
            'total_students' => Student::query()->count(),
            'active' => Student::query()->where('is_active', true)->count(),
            'inactive' => Student::query()->where('is_active', false)->where('is_graduated', false)->count(),
            'graduated' => Student::query()->where('is_graduated', true)->count(),
            'average_gpa' => round((float) (Student::query()->avg('gpa') ?? 0), 2),
            'students_by_program' => (object) $byProgram,
        ];
    }

    public function create(array $data): array
    {
        return Student::query()->create($data)->fresh()->toArray();
    }

    public function update(string $id, array $changes): ?array
    {
        $student = Student::query()->find($id);
        if ($student === null) {
            return null;
        }

        $student->update($changes);

        return $student->fresh()->toArray();
    }
}
