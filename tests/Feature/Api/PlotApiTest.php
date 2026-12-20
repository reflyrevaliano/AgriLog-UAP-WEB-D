<?php

namespace Tests\Feature\Api;

use App\Enums\PlotStatus;
use App\Enums\SoilType;
use App\Models\Commodity;
use App\Models\CropActivity;
use App\Models\Plot;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PlotApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_list_search_filter_and_paginate_only_own_plots(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $chili = Commodity::factory()->create(['name' => 'Cabai Rawit']);
        $rice = Commodity::factory()->create(['name' => 'Padi Sawah']);

        Plot::factory()->create([
            'user_id' => $user->id,
            'commodity_id' => $chili->id,
            'name' => 'Blok Cabai Timur',
            'location' => 'Karangploso, Malang',
            'status' => PlotStatus::SiapPanen,
            'soil_type' => SoilType::Andosol,
            'area_m2' => 1500,
        ]);

        Plot::factory()->count(6)->create([
            'user_id' => $user->id,
            'commodity_id' => $rice->id,
            'status' => PlotStatus::Aktif,
            'soil_type' => SoilType::Alluvial,
        ]);

        Plot::factory()->create([
            'user_id' => $otherUser->id,
            'commodity_id' => $chili->id,
            'name' => 'Blok Cabai Orang Lain',
            'status' => PlotStatus::SiapPanen,
        ]);

        Sanctum::actingAs($user);

        // Paginated default list contains only the user's 7 plots
        $this->getJson('/api/plots?per_page=4')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(4, 'data')
            ->assertJsonPath('meta.total', 7)
            ->assertJsonPath('meta.last_page', 2);

        // Search & filter combined returns exact match
        $this->getJson("/api/plots?search=Cabai&status=siap_panen&commodity_id={$chili->id}&soil_type=andosol")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Blok Cabai Timur');
    }

    public function test_user_can_create_show_update_and_delete_plot(): void
    {
        $user = User::factory()->create();
        $commodity = Commodity::factory()->create(['name' => 'Tomat Cherry']);
        Sanctum::actingAs($user);

        $createResponse = $this->postJson('/api/plots', [
            'commodity_id' => $commodity->id,
            'name' => 'Greenhouse Tomat 1',
            'location' => 'Pujon, Malang',
            'latitude' => -7.8442,
            'longitude' => 112.4667,
            'area_m2' => 540.5,
            'soil_type' => 'andosol',
            'planted_at' => '2026-11-01',
            'status' => 'aktif',
            'notes' => 'Irigasi tetes otomatis.',
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Greenhouse Tomat 1')
            ->assertJsonPath('data.commodity.name', 'Tomat Cherry');

        $plotId = $createResponse->json('data.id');

        CropActivity::factory()->create([
            'user_id' => $user->id,
            'plot_id' => $plotId,
            'title' => 'Cek pH Tanah',
        ]);

        $this->getJson("/api/plots/{$plotId}")
            ->assertOk()
            ->assertJsonPath('data.activities_count', 1)
            ->assertJsonPath('data.recent_activities.0.title', 'Cek pH Tanah');

        $this->patchJson("/api/plots/{$plotId}", [
            'status' => 'siap_panen',
            'area_m2' => 600,
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'siap_panen')
            ->assertJsonPath('data.area_m2', 600);

        $this->deleteJson("/api/plots/{$plotId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('plots', ['id' => $plotId]);
    }

    public function test_plot_creation_returns_422_on_invalid_input(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/plots', [
            'commodity_id' => 99999,
            'name' => 'AB',
            'location' => '',
            'latitude' => 120,
            'longitude' => -250,
            'area_m2' => 0,
            'soil_type' => 'unknown_soil',
            'status' => 'invalid_status',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors([
                'commodity_id',
                'name',
                'location',
                'latitude',
                'longitude',
                'area_m2',
                'soil_type',
                'status',
            ]);
    }

    public function test_user_cannot_access_modify_or_delete_another_users_plot(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherPlot = Plot::factory()->create(['user_id' => $otherUser->id]);

        Sanctum::actingAs($user);

        $this->getJson("/api/plots/{$otherPlot->id}")
            ->assertForbidden()
            ->assertJsonPath('success', false);

        $this->patchJson("/api/plots/{$otherPlot->id}", ['status' => 'istirahat'])
            ->assertForbidden()
            ->assertJsonPath('success', false);

        $this->deleteJson("/api/plots/{$otherPlot->id}")
            ->assertForbidden()
            ->assertJsonPath('success', false);
    }
}
