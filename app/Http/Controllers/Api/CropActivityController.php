<?php

namespace App\Http\Controllers\Api;

use App\Http\Concerns\RespondsWithJson;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Activity\StoreActivityRequest;
use App\Http\Requests\Api\Activity\UpdateActivityRequest;
use App\Http\Resources\CropActivityResource;
use App\Models\CropActivity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CropActivityController extends Controller
{
    use RespondsWithJson;

    public function index(Request $request): JsonResponse
    {
        $query = $request->user()
            ->cropActivities()
            ->with(['plot.commodity']);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($subQuery) use ($search): void {
                $subQuery
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%")
                    ->orWhereHas('plot', function ($plotQuery) use ($search): void {
                        $plotQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        $plotId = $request->query('plot_id');
        if ($plotId !== null && $plotId !== '' && is_numeric($plotId)) {
            $query->where('plot_id', (int) $plotId);
        }

        $activityType = trim((string) $request->query('activity_type', ''));
        if ($activityType !== '') {
            $query->where('activity_type', $activityType);
        }

        $status = trim((string) $request->query('status', ''));
        if ($status !== '') {
            $query->where('status', $status);
        }

        $dateFrom = trim((string) $request->query('date_from', ''));
        if ($dateFrom !== '') {
            $query->whereDate('activity_date', '>=', $dateFrom);
        }

        $dateTo = trim((string) $request->query('date_to', ''));
        if ($dateTo !== '') {
            $query->whereDate('activity_date', '<=', $dateTo);
        }

        match ($request->query('sort', 'date_desc')) {
            'date_asc' => $query->orderBy('activity_date')->orderBy('id'),
            'cost_desc' => $query->orderByDesc('cost_idr')->orderByDesc('id'),
            default => $query->orderByDesc('activity_date')->orderByDesc('id'),
        };

        $perPage = max(1, min(50, $request->integer('per_page', 8)));
        $paginator = $query->paginate($perPage);

        return $this->paginatedResponse(
            $paginator,
            CropActivityResource::collection($paginator->getCollection()),
            'Daftar aktivitas budidaya berhasil diambil.',
        );
    }

    public function store(StoreActivityRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['cost_idr'] = $validated['cost_idr'] ?? 0;

        $activity = $request->user()->cropActivities()->create($validated);
        $activity->load('plot.commodity');

        return $this->successResponse(
            new CropActivityResource($activity),
            'Aktivitas budidaya berhasil dicatat.',
            201,
        );
    }

    public function show(CropActivity $activity): JsonResponse
    {
        Gate::authorize('view', $activity);

        $activity->load('plot.commodity');

        return $this->successResponse(
            new CropActivityResource($activity),
            'Detail aktivitas budidaya berhasil diambil.',
        );
    }

    public function update(UpdateActivityRequest $request, CropActivity $activity): JsonResponse
    {
        $validated = $request->validated();
        if (array_key_exists('cost_idr', $validated) && $validated['cost_idr'] === null) {
            $validated['cost_idr'] = 0;
        }

        $activity->update($validated);
        $activity->load('plot.commodity');

        return $this->successResponse(
            new CropActivityResource($activity),
            'Aktivitas budidaya berhasil diperbarui.',
        );
    }

    public function destroy(CropActivity $activity): JsonResponse
    {
        Gate::authorize('delete', $activity);

        $activity->delete();

        return $this->successResponse(null, 'Aktivitas budidaya berhasil dihapus.');
    }
}
