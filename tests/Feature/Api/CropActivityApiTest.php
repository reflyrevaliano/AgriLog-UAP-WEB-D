<?php

namespace Tests\Feature\Api;

use App\Enums\ActivityStatus;
use App\Enums\ActivityType;
use App\Enums\PlotStatus;
use App\Models\Commodity;
use App\Models\CropActivity;
use App\Models\Plot;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CropActivityApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_crud_activities_and_filter_results(): void
    {
        $user = User::factory()->create();
        $commodity = Commodity::factory()->create(['name' => 'Selada Romaine']);
        $plotA = Plot::factory()->create([
            'user_id' => $user->id,
            'commodity_id' => $commodity->id,
            'name' => 'Greenhouse A',
            'area_m2' => 400,
            'status' => PlotStatus::SiapPanen,
        ]);
        $plotB = Plot::factory()->create([
            'user_id' => $user->id,
            'commodity_id' => $commodity->id,
            'name' => 'Blok Terbuka B',
            'area_m2' => 800,
            'status' => PlotStatus::Aktif,
        ]);

        Sanctum::actingAs($user);

        $createResponse = $this->postJson('/api/activities', [
            'plot_id' => $plotA->id,
            'activity_type' => 'panen',
            'title' => 'Panen Selada Batch Pagi',
            'activity_date' => '2026-12-20',
            'status' => 'selesai',
            'quantity' => 85.5,
            'unit' => 'kg',
            'cost_idr' => 120000,
            'notes' => 'Kualitas daun segar.',
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('data.plot.name', 'Greenhouse A')
            ->assertJsonPath('data.quantity', 85.5);

        $activityId = $createResponse->json('data.id');

        CropActivity::factory()->create([
            'user_id' => $user->id,
            'plot_id' => $plotB->id,
            'activity_type' => ActivityType::Siram,
            'title' => 'Penyiraman Sore',
            'activity_date' => '2026-12-15',
            'status' => ActivityStatus::Terjadwal,
            'cost_idr' => 50000,
        ]);

        // Filter by plot_id, activity_type, and date range
        $this->getJson("/api/activities?plot_id={$plotA->id}&activity_type=panen&date_from=2026-12-18&date_to=2026-12-21")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Panen Selada Batch Pagi');

        // Dashboard summary reflects user aggregates accurately
        $this->getJson('/api/dashboard/summary')
            ->assertOk()
            ->assertJsonPath('data.total_plots', 2)
            ->assertJsonPath('data.ready_to_harvest_plots', 1)
            ->assertJsonPath('data.total_area_m2', 1200)
            ->assertJsonPath('data.total_activities', 2)
            ->assertJsonPath('data.scheduled_activities', 1)
            ->assertJsonPath('data.completed_activities', 1)
            ->assertJsonPath('data.total_cost_idr', 170000)
            ->assertJsonPath('data.total_harvest_kg', 85.5);

        // Toggle status via PATCH
        $this->patchJson("/api/activities/{$activityId}", [
            'status' => 'terjadwal',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'terjadwal');

        $this->deleteJson("/api/activities/{$activityId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('crop_activities', ['id' => $activityId]);
    }

    public function test_activity_validation_and_ownership_protection(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherPlot = Plot::factory()->create(['user_id' => $otherUser->id]);
        $otherActivity = CropActivity::factory()->create([
            'user_id' => $otherUser->id,
            'plot_id' => $otherPlot->id,
        ]);

        Sanctum::actingAs($user);

        // Quantity without unit & negative cost should return 422
        $this->postJson('/api/activities', [
            'plot_id' => 99999,
            'activity_type' => 'invalid',
            'title' => 'Hi',
            'activity_date' => 'not-a-date',
            'status' => 'invalid',
            'quantity' => 10,
            'unit' => '',
            'cost_idr' => -500,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'plot_id',
                'activity_type',
                'title',
                'activity_date',
                'status',
                'unit',
                'cost_idr',
            ]);

        // Creating an activity on another user's plot must return 403
        $this->postJson('/api/activities', [
            'plot_id' => $otherPlot->id,
            'activity_type' => 'siram',
            'title' => 'Akses Tidak Sah',
            'activity_date' => '2026-12-20',
            'status' => 'terjadwal',
        ])->assertForbidden();

        // Reading, updating, or deleting another user's activity must return 403
        $this->getJson("/api/activities/{$otherActivity->id}")->assertForbidden();
        $this->patchJson("/api/activities/{$otherActivity->id}", ['status' => 'selesai'])->assertForbidden();
        $this->deleteJson("/api/activities/{$otherActivity->id}")->assertForbidden();
    }

    public function test_commodities_endpoint_supports_search_and_category_filter(): void
    {
        $user = User::factory()->create();
        Commodity::factory()->create(['name' => 'Bayam Merah', 'category' => 'sayuran']);
        Commodity::factory()->create(['name' => 'Kopi Robusta', 'category' => 'perkebunan']);

        Sanctum::actingAs($user);

        $this->getJson('/api/commodities?search=Bayam&category=sayuran')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Bayam Merah');
    }
}
