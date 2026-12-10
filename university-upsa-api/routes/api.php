<?php

use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

Route::controller(StudentController::class)->prefix('students')->group(function () {
    Route::get('/', 'findAll');
    Route::get('active', 'findActive');
    Route::get('status/{status}', 'findByStatus');
    Route::get('document/{nationalId}', 'findByDocument');
    Route::get('validate/{studentId}', 'validateEnrollment');
    Route::get('graduated', 'findGraduated');
    Route::get('statistics', 'getStatistics');
    Route::get('semester/{semester}', 'findBySemester');
    Route::get('career/{program}', 'findByCareer');
    Route::get('average/{gpa}', 'findByMinAverage');
    Route::get('{id}', 'findById');
    Route::post('/', 'store');
    Route::put('{id}', 'update');
    Route::patch('{id}/status', 'changeStatus');
    Route::patch('{id}/semester', 'updateSemester');
    Route::patch('{id}', 'patch');
    Route::delete('{id}', 'destroy');
});
