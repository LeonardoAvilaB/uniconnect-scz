<?php

namespace App\Services;

use App\Repositories\StudentRepositoryInterface;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class StudentService
{
    private const STATUS_FLAGS = [
        'active' => ['is_active' => true, 'is_graduated' => false],
        'inactive' => ['is_active' => false, 'is_graduated' => false],
        'graduated' => ['is_active' => false, 'is_graduated' => true],
    ];

    public function __construct(private readonly StudentRepositoryInterface $repository)
    {
    }

    public function findAll(): array
    {
        return $this->repository->findAll();
    }

    public function findById(string $id): array
    {
        return $this->repository->findById($id)
            ?? throw new NotFoundHttpException('Student not found');
    }

    public function findByDocument(string $nationalId): array
    {
        return $this->repository->findByDocument($nationalId);
    }

    public function findActive(): array
    {
        return $this->repository->findActive();
    }

    public function findByStatus(string $status): array
    {
        $value = strtolower(trim($status));
        if (! array_key_exists($value, self::STATUS_FLAGS)) {
            throw new BadRequestHttpException('The status must be active, inactive or graduated');
        }

        $flags = self::STATUS_FLAGS[$value];

        return $this->repository->findByStatus($flags['is_active'], $flags['is_graduated']);
    }

    public function validateEnrollment(string $studentId): array
    {
        $student = $this->repository->findByEnrollment($studentId)
            ?? throw new NotFoundHttpException('Enrollment not found');

        return [
            'student_id' => $student['student_id'],
            'is_active' => $student['is_active'],
            'is_graduated' => $student['is_graduated'],
            'valid' => $student['is_active'],
        ];
    }

    public function findBySemester(int $semester): array
    {
        if ($semester < 1 || $semester > 10) {
            throw new BadRequestHttpException('The semester must be between 1 and 10');
        }

        return $this->repository->findBySemester($semester);
    }

    public function findByCareer(string $program): array
    {
        $text = trim($program);
        if (mb_strlen($text) < 3) {
            throw new BadRequestHttpException('The program must have at least 3 characters');
        }

        $result = $this->repository->findByCareer($text);
        if (count($result) === 0) {
            throw new NotFoundHttpException("No students found in program \"{$text}\"");
        }

        return $result;
    }

    public function findGraduated(): array
    {
        return $this->repository->findGraduated();
    }

    public function findByMinAverage(float $gpa): array
    {
        if ($gpa < 0 || $gpa > 4) {
            throw new BadRequestHttpException('The GPA must be between 0 and 4');
        }

        return $this->repository->findByMinAverage($gpa);
    }

    public function getStatistics(): array
    {
        return $this->repository->getStatistics();
    }

    public function create(array $data): array
    {
        $isActive = (bool) ($data['is_active'] ?? true);
        $isGraduated = (bool) ($data['is_graduated'] ?? false);

        if ($isActive && $isGraduated) {
            throw new BadRequestHttpException('A graduated student cannot be active');
        }

        $this->ensureUnique($data['student_id'], $data['national_id'], $data['institutional_email']);

        return $this->repository->create([
            'student_id' => $data['student_id'],
            'full_name' => $data['full_name'],
            'program' => $data['program'],
            'current_semester' => (int) $data['current_semester'],
            'gpa' => (float) $data['gpa'],
            'national_id' => $data['national_id'],
            'institutional_email' => $data['institutional_email'],
            'is_active' => $isActive,
            'is_graduated' => $isGraduated,
            'enrollment_date' => $data['enrollment_date'],
        ]);
    }

    public function update(string $id, array $data): array
    {
        $this->findById($id);
        $this->ensureUnique(null, $data['national_id'], $data['institutional_email'], $id);

        return $this->save($id, $this->normalize($data));
    }

    public function patch(string $id, array $data): array
    {
        if (count($data) === 0) {
            throw new BadRequestHttpException('At least one field must be sent to update');
        }

        $this->findById($id);
        $this->ensureUnique(null, $data['national_id'] ?? null, $data['institutional_email'] ?? null, $id);

        return $this->save($id, $this->normalize($data));
    }

    public function changeStatus(string $id, string $status): array
    {
        $student = $this->findById($id);
        $current = $this->statusOf($student);

        if ($current === $status) {
            throw new BadRequestHttpException("The student is already {$status}");
        }
        if ($current === 'graduated') {
            throw new BadRequestHttpException('A graduated student cannot change status');
        }
        if ($current === 'inactive' && $status === 'graduated') {
            throw new BadRequestHttpException('An inactive student cannot graduate; reactivate it first');
        }

        return $this->save($id, self::STATUS_FLAGS[$status]);
    }

    public function updateSemester(string $id, int $semester): array
    {
        $student = $this->findById($id);
        $status = $this->statusOf($student);

        if ($status !== 'active') {
            throw new BadRequestHttpException("Cannot change the semester of a {$status} student");
        }
        if ((int) $student['current_semester'] === $semester) {
            throw new BadRequestHttpException("The student is already in semester {$semester}");
        }

        return $this->save($id, ['current_semester' => $semester]);
    }

    public function remove(string $id): array
    {
        $student = $this->changeStatus($id, 'inactive');

        return [
            'message' => 'Student deactivated (status inactive)',
            'student' => $student,
        ];
    }

    private function save(string $id, array $changes): array
    {
        return $this->repository->update($id, $changes)
            ?? throw new NotFoundHttpException('Student not found');
    }

    private function statusOf(array $student): string
    {
        if ($student['is_graduated']) {
            return 'graduated';
        }

        return $student['is_active'] ? 'active' : 'inactive';
    }

    private function normalize(array $data): array
    {
        if (array_key_exists('current_semester', $data)) {
            $data['current_semester'] = (int) $data['current_semester'];
        }
        if (array_key_exists('gpa', $data)) {
            $data['gpa'] = (float) $data['gpa'];
        }

        return $data;
    }

    private function ensureUnique(?string $studentId, ?string $nationalId, ?string $email, ?string $excludeId = null): void
    {
        if ($studentId !== null) {
            $existing = $this->repository->findByEnrollment($studentId);
            if ($existing !== null && $existing['student_id'] !== $excludeId) {
                throw new ConflictHttpException("A student with id {$studentId} already exists");
            }
        }

        if ($nationalId !== null) {
            foreach ($this->repository->findByDocument($nationalId) as $existing) {
                if ($existing['student_id'] !== $excludeId) {
                    throw new ConflictHttpException("A student with national id {$nationalId} already exists");
                }
            }
        }

        if ($email !== null) {
            $existing = $this->repository->findByEmail($email);
            if ($existing !== null && $existing['student_id'] !== $excludeId) {
                throw new ConflictHttpException("A student with email {$email} already exists");
            }
        }
    }
}
