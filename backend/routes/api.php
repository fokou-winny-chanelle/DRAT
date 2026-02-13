<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('categories', \App\Http\Controllers\CategoryController::class);
    Route::apiResource('products', \App\Http\Controllers\ProductController::class);
    Route::apiResource('users', \App\Http\Controllers\UserController::class);
    Route::apiResource('suppliers', \App\Http\Controllers\SupplierController::class);
    Route::get('/locations', [\App\Http\Controllers\LocationController::class, 'index']);
    Route::post('/locations', [\App\Http\Controllers\LocationController::class, 'store']);

    Route::get('/stocks', [\App\Http\Controllers\StockController::class, 'index']);
    Route::get('/stock-movements', [\App\Http\Controllers\StockController::class, 'movements']);
    Route::post('/stock-adjustment', [\App\Http\Controllers\StockController::class, 'adjustment']);

    Route::apiResource('purchase-orders', \App\Http\Controllers\ProcurementController::class);
    Route::post('/purchase-orders/{purchaseOrder}/receive', [\App\Http\Controllers\ProcurementController::class, 'receive']);

    Route::apiResource('sales', \App\Http\Controllers\SalesController::class)->only(['index', 'store', 'show']);

    Route::apiResource('transfers', \App\Http\Controllers\TransferController::class);
    Route::post('/transfers/{transferRequest}/approve', [\App\Http\Controllers\TransferController::class, 'approve']);
    Route::post('/transfers/{transferRequest}/receive', [\App\Http\Controllers\TransferController::class, 'receive']);

    Route::apiResource('production-requests', \App\Http\Controllers\ProductionController::class);
    Route::post('/production-requests/{productionRequest}/approve', [\App\Http\Controllers\ProductionController::class, 'approve']);
    Route::post('/production-requests/{productionRequest}/complete', [\App\Http\Controllers\ProductionController::class, 'complete']);

    Route::get('/reports/dashboard', [\App\Http\Controllers\ReportController::class, 'dashboard']);
    Route::get('/reports/inventory', [\App\Http\Controllers\ReportController::class, 'inventoryReport']);
});
