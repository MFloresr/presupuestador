<?php

namespace App\Http\Controllers;

use App\Http\Requests\CalcularPresupuestoRequest;
use App\Http\Requests\EnviarPresupuestoRequest;
use App\Presupuesto\Calculadora;
use App\Presupuesto\Notificador;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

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

    /** Recalcula el presupuesto en el servidor y lo envía por correo (a Mario y, si hay dominio verificado, al cliente). */
    public function enviar(EnviarPresupuestoRequest $request): JsonResponse
    {
        $correo = config('presupuesto.correo');
        $origen = $request->headers->get('Origin');
        if ($origen && ! in_array($origen, $correo['origenes'], true)) {
            return response()->json(['message' => 'Origen no permitido.'], 403);
        }

        $notificador = new Notificador($correo);
        if (! $notificador->configurado()) {
            return response()->json(['message' => 'El envío por correo no está disponible ahora. Descarga el PDF y escríbeme.'], 503);
        }

        $datos = $request->validated();
        $presupuesto = (new Calculadora(config('presupuesto')))->calcular($datos);
        $cliente = [
            'nombre' => $datos['nombre'],
            'email' => $datos['email'],
            'telefono' => $datos['telefono'] ?? null,
            'mensaje' => $datos['mensaje'] ?? null,
        ];

        try {
            $notificador->avisarAlNegocio($presupuesto, $cliente);
            if ($correo['copia_al_cliente']) {
                $notificador->copiaAlCliente($presupuesto, $cliente, $datos['pdf'] ?? null);
            }
        } catch (Throwable $e) {
            Log::error('Fallo al enviar el presupuesto: '.$e->getMessage());

            return response()->json(['message' => 'No hemos podido enviar el correo. Inténtalo de nuevo en unos minutos.'], 502);
        }

        return response()->json([
            'enviado' => true,
            'numero' => $presupuesto['numero'],
            'copia_al_cliente' => (bool) $correo['copia_al_cliente'],
        ]);
    }
}
