<?php

namespace App\Http\Controllers;

use App\Http\Requests\ChangeStatusRequest;
use App\Http\Requests\PatchStudentRequest;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateSemesterRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Services\StudentService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

class StudentController extends Controller
{
    public function __construct(private readonly StudentService $studentService)
    {
    }

    public function findAll(): JsonResponse
    {
        return response()->json($this->studentService->findAll());
    }

    public function findActive(): JsonResponse
    {
        return response()->json($this->studentService->findActive());
    }

    public function findByStatus(string $status): JsonResponse
    {
        return response()->json($this->studentService->findByStatus($status));
    }

    public function findByDocument(string $nationalId): JsonResponse
    {
        return response()->json($this->studentService->findByDocument($nationalId));
    }

    public function validateEnrollment(string $studentId): JsonResponse
    {
        return response()->json($this->studentService->validateEnrollment($studentId));
    }

    public function findGraduated(): JsonResponse
    {
        return response()->json($this->studentService->findGraduated());
    }

    public function getStatistics(): JsonResponse
    {
        return response()->json($this->studentService->getStatistics());
    }

    public function findBySemester(string $semester): JsonResponse
    {
        return response()->json($this->studentService->findBySemester($this->toInt($semester)));
    }

    public function findByCareer(string $program): JsonResponse
    {
        return response()->json($this->studentService->findByCareer($program));
    }

    public function findByMinAverage(string $gpa): JsonResponse
    {
        return response()->json($this->studentService->findByMinAverage($this->toFloat($gpa)));
    }

    public function findById(string $id): JsonResponse
    {
        return response()->json($this->studentService->findById($id));
    }

    public function store(StoreStudentRequest $request): JsonResponse
    {
        return response()->json($this->studentService->create($request->validated()), 201);
    }

    public function update(UpdateStudentRequest $request, string $id): JsonResponse
    {
        return response()->json($this->studentService->update($id, $request->validated()));
    }

    public function patch(PatchStudentRequest $request, string $id): JsonResponse
    {
        return response()->json($this->studentService->patch($id, $request->validated()));
    }

    public function changeStatus(ChangeStatusRequest $request, string $id): JsonResponse
    {
        return response()->json($this->studentService->changeStatus($id, $request->validated('status')));
    }

    public function updateSemester(UpdateSemesterRequest $request, string $id): JsonResponse
    {
        return response()->json(
            $this->studentService->updateSemester($id, (int) $request->validated('current_semester'))
        );
    }

    public function destroy(string $id): JsonResponse
    {
        return response()->json($this->studentService->remove($id));
    }

    private function toInt(string $value): int
    {
        $number = filter_var($value, FILTER_VALIDATE_INT);
        if ($number === false) {
            throw new BadRequestHttpException('Validation failed (numeric string is expected)');
        }

        return $number;
    }

    private function toFloat(string $value): float
    {
        $number = filter_var($value, FILTER_VALIDATE_FLOAT);
        if ($number === false) {
            throw new BadRequestHttpException('Validation failed (numeric string is expected)');
        }

        return $number;
    }
}
