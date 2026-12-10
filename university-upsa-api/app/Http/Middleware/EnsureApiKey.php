<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

class EnsureApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $apiKey = (string) config('students.api_key');
        if ($apiKey === '') {
            throw new RuntimeException('STUDENTS_API_KEY is not configured');
        }

        $received = (string) $request->header('x-api-key', '');
        if ($received === '' || ! hash_equals($apiKey, $received)) {
            throw new UnauthorizedHttpException('ApiKey', 'Invalid or missing API key');
        }

        return $next($request);
    }
}
