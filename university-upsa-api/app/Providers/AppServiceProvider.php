<?php

namespace App\Providers;

use App\Repositories\EloquentStudentRepository;
use App\Repositories\MemoryStudentRepository;
use App\Repositories\StudentRepositoryInterface;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Dedoc\Scramble\Support\Generator\SecurityScheme;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(StudentRepositoryInterface::class, function () {
            return config('students.repository') === 'memory'
                ? new MemoryStudentRepository()
                : new EloquentStudentRepository();
        });
    }

    public function boot(): void
    {
        Scramble::configure()->withDocumentTransformers(function (OpenApi $openApi) {
            $openApi->secure(SecurityScheme::apiKey('header', 'x-api-key'));
        });
    }
}
