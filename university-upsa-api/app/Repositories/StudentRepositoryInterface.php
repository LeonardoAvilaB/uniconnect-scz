<?php

namespace App\Repositories;

interface StudentRepositoryInterface
{
    public function findAll(): array;

    public function findById(string $id): ?array;

    public function findByDocument(string $nationalId): array;

    public function findByEnrollment(string $studentId): ?array;

    public function findByEmail(string $email): ?array;

    public function findActive(): array;

    public function findByStatus(bool $isActive, bool $isGraduated): array;

    public function findBySemester(int $semester): array;

    public function findByCareer(string $program): array;

    public function findGraduated(): array;

    public function findByMinAverage(float $gpa): array;

    public function getStatistics(): array;

    public function create(array $data): array;

    public function update(string $id, array $changes): ?array;
}
