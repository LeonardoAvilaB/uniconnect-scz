<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->string('student_id', 10)->primary();
            $table->string('full_name', 150);
            $table->string('program', 100);
            $table->unsignedTinyInteger('current_semester');
            $table->decimal('gpa', 3, 2);
            $table->string('national_id', 20)->unique();
            $table->string('institutional_email', 120)->unique();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_graduated')->default(false);
            $table->date('enrollment_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
