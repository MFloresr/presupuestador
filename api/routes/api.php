<?php

use App\Http\Controllers\PresupuestoController;
use Illuminate\Support\Facades\Route;

// Rutas de la API (prefijo /api). Sin sesión ni base de datos: cada petición se calcula sola.
Route::middleware('throttle:60,1')->group(function () {
    Route::get('/catalogo', [PresupuestoController::class, 'catalogo']);
    Route::post('/presupuesto', [PresupuestoController::class, 'calcular']);
});

// El envío por correo tiene un límite mucho más estricto contra el spam
Route::post('/presupuesto/enviar', [PresupuestoController::class, 'enviar'])->middleware('throttle:5,10');
