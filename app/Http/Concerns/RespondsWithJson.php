<?php

namespace App\Http\Concerns;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

trait RespondsWithJson
{
    /**
     * Return a standardized successful JSON response.
     */
    protected function successResponse(mixed $data = null, string $message = 'Berhasil.', int $status = 200): JsonResponse
    {
        $resolvedData = $data instanceof JsonResource
            ? $data->resolve(request())
            : $data;

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $resolvedData,
        ], $status);
    }

    /**
     * Return a standardized paginated JSON response.
     */
    protected function paginatedResponse(
        LengthAwarePaginator $paginator,
        AnonymousResourceCollection $collection,
        string $message = 'Data berhasil diambil.',
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $collection->resolve(request()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    /**
     * Return a standardized error JSON response.
     *
     * @param  array<string, list<string>>|null  $errors
     */
    protected function errorResponse(string $message, int $status = 400, ?array $errors = null): JsonResponse
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== null) {
            $payload['errors'] = $errors;
        }

        return response()->json($payload, $status);
    }
}
