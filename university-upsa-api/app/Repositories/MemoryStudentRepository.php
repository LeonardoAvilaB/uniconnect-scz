<?php

namespace App\Repositories;

use App\Data\StudentData;
use Illuminate\Support\Str;

class MemoryStudentRepository implements StudentRepositoryInterface
{
    private array $students;

    public function __construct()
    {
        $this->students = StudentData::all();
    }

    public function findAll(): array
    {
        return $this->students;
    }

    public function findById(string $id): ?array
    {
        return $this->first(fn (array $s) => $s['student_id'] === $id);
    }

    public function findByDocument(string $nationalId): array
    {
        return $this->where(fn (array $s) => $s['national_id'] === $nationalId);
    }

    public function findByEnrollment(string $studentId): ?array
    {
        return $this->findById($studentId);
    }

    public function findByEmail(string $email): ?array
    {
        return $this->first(fn (array $s) => $s['institutional_email'] === $email);
    }

    public function findActive(): array
    {
        return $this->where(fn (array $s) => $s['is_active']);
    }

    public function findByStatus(bool $isActive, bool $isGraduated): array
    {
        return $this->where(
            fn (array $s) => $s['is_active'] === $isActive && $s['is_graduated'] === $isGraduated
        );
    }

    public function findBySemester(int $semester): array
    {
        return $this->where(fn (array $s) => $s['current_semester'] === $semester);
    }

    public function findByCareer(string $program): array
    {
        $text = $this->normalize($program);

        return $this->where(fn (array $s) => str_contains($this->normalize($s['program']), $text));
    }

    public function findGraduated(): array
    {
        return $this->where(fn (array $s) => $s['is_graduated']);
    }

    public function findByMinAverage(float $gpa): array
    {
        return $this->where(fn (array $s) => $s['gpa'] >= $gpa);
    }

    public function getStatistics(): array
    {
        $total = count($this->students);
        $average = $total === 0 ? 0 : array_sum(array_column($this->students, 'gpa')) / $total;

        $byProgram = [];
        foreach ($this->students as $student) {
            $byProgram[$student['program']] = ($byProgram[$student['program']] ?? 0) + 1;
        }

        return [
            'total_students' => $total,
            'active' => count($this->findActive()),
            'inactive' => count($this->where(fn (array $s) => ! $s['is_active'] && ! $s['is_graduated'])),
            'graduated' => count($this->findGraduated()),
            'average_gpa' => round($average, 2),
            'students_by_program' => (object) $byProgram,
        ];
    }

    public function create(array $data): array
    {
        $this->students[] = $data;

        return $data;
    }

    public function update(string $id, array $changes): ?array
    {
        foreach ($this->students as $index => $student) {
            if ($student['student_id'] === $id) {
                $this->students[$index] = array_merge($student, $changes);

                return $this->students[$index];
            }
        }

        return null;
    }

    private function where(callable $condition): array
    {
        return array_values(array_filter($this->students, $condition));
    }

    private function first(callable $condition): ?array
    {
        foreach ($this->students as $student) {
            if ($condition($student)) {
                return $student;
            }
        }

        return null;
    }

    private function normalize(string $value): string
    {
        return Str::lower(Str::ascii($value));
    }
}
