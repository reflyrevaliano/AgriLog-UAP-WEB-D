<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommodityController;
use App\Http\Controllers\Api\CropActivityController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PlotController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);
    Route::get('/commodities', [CommodityController::class, 'index']);

    Route::apiResource('plots', PlotController::class);
    Route::apiResource('activities', CropActivityController::class);
});
