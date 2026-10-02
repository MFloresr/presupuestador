<?php

namespace App\Http\Controllers;

use App\Http\Requests\CalcularPresupuestoRequest;
use App\Presupuesto\Calculadora;
use Illuminate\Http\JsonResponse;

class PresupuestoController extends Controller
{
    /** Catálogo con los precios para pintar la calculadora. */
    public function catalogo(): JsonResponse
    {
        return response()->json(config('presupuesto'));
    }

    /** Calcula el presupuesto de una selección. El precio siempre lo decide el servidor. */
    public function calcular(CalcularPresupuestoRequest $request): JsonResponse
    {
        $calculadora = new Calculadora(config('presupuesto'));

        return response()->json($calculadora->calcular($request->validated()));
    }
}
