<?php

use Illuminate\Support\Facades\Route;

// La raíz solo indica que la API está viva; la calculadora es el frontend (Angular).
Route::get('/', fn () => response()->json([
    'nombre' => config('app.name'),
    'endpoints' => ['GET /api/catalogo', 'POST /api/presupuesto'],
]));
