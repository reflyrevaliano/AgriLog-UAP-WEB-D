<?php

namespace App\Http\Controllers\Api;

use App\Http\Concerns\RespondsWithJson;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Plot\StorePlotRequest;
use App\Http\Requests\Api\Plot\UpdatePlotRequest;
use App\Http\Resources\PlotResource;
use App\Models\Plot;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PlotController extends Controller
{
    use RespondsWithJson;

    public function index(Request $request): JsonResponse
    {
        $query = $request->user()
            ->plots()
            ->with('commodity')
            ->withCount('activities');

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($subQuery) use ($search): void {
                $subQuery
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhereHas('commodity', function ($commodityQuery) use ($search): void {
                        $commodityQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        $status = trim((string) $request->query('status', ''));
        if ($status !== '') {
            $query->where('status', $status);
        }

        $commodityId = $request->query('commodity_id');
        if ($commodityId !== null && $commodityId !== '' && is_numeric($commodityId)) {
            $query->where('commodity_id', (int) $commodityId);
        }

        $soilType = trim((string) $request->query('soil_type', ''));
        if ($soilType !== '') {
            $query->where('soil_type', $soilType);
        }

        match ($request->query('sort', 'latest')) {
            'name_asc' => $query->orderBy('name')->orderByDesc('id'),
            'area_desc' => $query->orderByDesc('area_m2')->orderByDesc('id'),
            'planted_desc' => $query->orderByDesc('planted_at')->orderByDesc('id'),
            default => $query->orderByDesc('updated_at')->orderByDesc('id'),
        };

        $perPage = max(1, min(50, $request->integer('per_page', 6)));
        $paginator = $query->paginate($perPage);

        return $this->paginatedResponse(
            $paginator,
            PlotResource::collection($paginator->getCollection()),
            'Daftar lahan berhasil diambil.',
        );
    }

    public function store(StorePlotRequest $request): JsonResponse
    {
        $plot = $request->user()->plots()->create($request->validated());
        $plot->load('commodity')->loadCount('activities');

        return $this->successResponse(
            new PlotResource($plot),
            'Lahan tanam berhasil ditambahkan.',
            201,
        );
    }

    public function show(Plot $plot): JsonResponse
    {
        Gate::authorize('view', $plot);

        $plot->load([
            'commodity',
            'activities' => fn ($query) => $query->orderByDesc('activity_date')->orderByDesc('id')->limit(10),
        ])->loadCount('activities');

        return $this->successResponse(
            new PlotResource($plot),
            'Detail lahan tanam berhasil diambil.',
        );
    }

    public function update(UpdatePlotRequest $request, Plot $plot): JsonResponse
    {
        $plot->update($request->validated());
        $plot->load('commodity')->loadCount('activities');

        return $this->successResponse(
            new PlotResource($plot),
            'Data lahan tanam berhasil diperbarui.',
        );
    }

    public function destroy(Plot $plot): JsonResponse
    {
        Gate::authorize('delete', $plot);

        $plot->delete();

        return $this->successResponse(null, 'Lahan tanam berhasil dihapus.');
    }
}
