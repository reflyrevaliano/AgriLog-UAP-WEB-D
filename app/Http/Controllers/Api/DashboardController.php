<?php

namespace App\Http\Controllers\Api;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use App\Enums\PlotStatus;
use App\Http\Concerns\RespondsWithJson;
use App\Http\Controllers\Controller;
use App\Http\Resources\CropActivityResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use RespondsWithJson;

    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        $plotsQuery = $user->plots();
        $activitiesQuery = $user->cropActivities();

        $totalPlots = (clone $plotsQuery)->count();
        $activePlots = (clone $plotsQuery)->where('status', PlotStatus::Aktif->value)->count();
        $readyToHarvestPlots = (clone $plotsQuery)->where('status', PlotStatus::SiapPanen->value)->count();
        $totalAreaM2 = round((float) (clone $plotsQuery)->sum('area_m2'), 2);

        $totalActivities = (clone $activitiesQuery)->count();
        $scheduledActivities = (clone $activitiesQuery)->where('status', ActivityStatus::Terjadwal->value)->count();
        $completedActivities = (clone $activitiesQuery)->where('status', ActivityStatus::Selesai->value)->count();
        $totalCostIdr = (int) (clone $activitiesQuery)->sum('cost_idr');
        $totalHarvestKg = round((float) (clone $activitiesQuery)
            ->where('activity_type', ActivityType::Panen->value)
            ->where('status', ActivityStatus::Selesai->value)
            ->whereRaw('LOWER(unit) = ?', ['kg'])
            ->sum('quantity'), 2);

        $upcomingActivities = (clone $activitiesQuery)
            ->with(['plot.commodity'])
            ->where('status', ActivityStatus::Terjadwal->value)
            ->orderBy('activity_date')
            ->orderBy('id')
            ->limit(5)
            ->get();

        $plotStatusBreakdown = [];
        foreach (PlotStatus::cases() as $statusCase) {
            $plotStatusBreakdown[] = [
                'status' => $statusCase->value,
                'label' => $statusCase->label(),
                'count' => (clone $plotsQuery)->where('status', $statusCase->value)->count(),
            ];
        }

        return $this->successResponse([
            'total_plots' => $totalPlots,
            'active_plots' => $activePlots,
            'ready_to_harvest_plots' => $readyToHarvestPlots,
            'total_area_m2' => $totalAreaM2,
            'total_activities' => $totalActivities,
            'scheduled_activities' => $scheduledActivities,
            'completed_activities' => $completedActivities,
            'total_cost_idr' => $totalCostIdr,
            'total_harvest_kg' => $totalHarvestKg,
            'plot_status_breakdown' => $plotStatusBreakdown,
            'upcoming_activities' => CropActivityResource::collection($upcomingActivities)->resolve($request),
        ], 'Ringkasan dashboard berhasil diambil.');
    }
}
