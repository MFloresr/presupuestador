<?php

namespace App\Presupuesto;

use Carbon\CarbonImmutable;
use InvalidArgumentException;

/**
 * Calcula un presupuesto a partir del catálogo (config/presupuesto.php).
 *
 * Todo el dinero se maneja en céntimos (enteros) para evitar errores de redondeo con decimales.
 * No toca la base de datos ni el exterior: recibe datos y devuelve datos, así se prueba fácil.
 */
final class Calculadora
{
    /** @param array<string, mixed> $catalogo */
    public function __construct(private readonly array $catalogo)
    {
    }

    /**
     * @param array{
     *     pack: string,
     *     paginas_simples?: int,
     *     paginas_dinamicas?: int,
     *     idiomas_adicionales?: int,
     *     extras?: list<string>,
     *     mantenimiento?: string
     * } $entrada
     * @return array<string, mixed>
     */
    public function calcular(array $entrada, ?CarbonImmutable $fecha = null): array
    {
        $fecha ??= CarbonImmutable::now('Europe/Madrid');

        $pack = $this->catalogo['packs'][$entrada['pack']] ?? throw new InvalidArgumentException('Pack desconocido');
        $simples = max(0, (int) ($entrada['paginas_simples'] ?? 0));
        $dinamicas = max(0, (int) ($entrada['paginas_dinamicas'] ?? 0));
        $idiomas = max(0, (int) ($entrada['idiomas_adicionales'] ?? 0));
        $extras = array_values(array_unique($entrada['extras'] ?? []));
        $claveMantenimiento = $entrada['mantenimiento'] ?? 'ninguno';
        $mantenimiento = $this->catalogo['mantenimiento'][$claveMantenimiento] ?? throw new InvalidArgumentException('Mantenimiento desconocido');

        $lineas = [];
        $lineas[] = $this->linea($pack['nombre'], 'Incluye '.$pack['paginas_incluidas'].' páginas', 1, $this->centimos($pack['precio']));

        if ($simples > 0) {
            $p = $this->catalogo['pagina_extra']['simple'];
            $lineas[] = $this->linea($p['nombre'], $p['descripcion'], $simples, $this->centimos($p['precio']));
        }
        if ($dinamicas > 0) {
            $p = $this->catalogo['pagina_extra']['dinamica'];
            $lineas[] = $this->linea($p['nombre'], $p['descripcion'], $dinamicas, $this->centimos($p['precio']));
        }
        if ($idiomas > 0) {
            $p = $this->catalogo['idioma_adicional'];
            $lineas[] = $this->linea($p['nombre'], null, $idiomas, $this->centimos($p['precio']));
        }
        foreach ($extras as $clave) {
            $e = $this->catalogo['extras'][$clave] ?? throw new InvalidArgumentException("Extra desconocido: {$clave}");
            $lineas[] = $this->linea($e['nombre'], $e['descripcion'] ?? null, 1, $this->centimos($e['precio']));
        }

        $subtotal = array_sum(array_column($lineas, 'importe_centimos'));
        $iva = intdiv($subtotal * $this->catalogo['iva'] + 50, 100); // redondeo al céntimo más cercano
        $mensual = $this->centimos($mantenimiento['mensual']);

        return [
            'numero' => $this->numero($fecha),
            'fecha' => $fecha->toDateString(),
            'valido_hasta' => $fecha->addDays($this->catalogo['validez_dias'])->toDateString(),
            'moneda' => $this->catalogo['moneda'],
            'pack' => ['clave' => $entrada['pack'], 'nombre' => $pack['nombre']],
            'paginas_totales' => $pack['paginas_incluidas'] + $simples + $dinamicas,
            'lineas' => $lineas,
            'subtotal_centimos' => $subtotal,
            'iva_porcentaje' => $this->catalogo['iva'],
            'iva_centimos' => $iva,
            'total_centimos' => $subtotal + $iva,
            'mantenimiento' => [
                'clave' => $claveMantenimiento,
                'nombre' => $mantenimiento['nombre'],
                'mensual_centimos' => $mensual,
                'iva_centimos' => intdiv($mensual * $this->catalogo['iva'] + 50, 100),
                'incluye' => $mantenimiento['incluye'],
            ],
            'condiciones' => $this->catalogo['condiciones'],
        ];
    }

    /** @return array{concepto: string, detalle: ?string, cantidad: int, precio_centimos: int, importe_centimos: int} */
    private function linea(string $concepto, ?string $detalle, int $cantidad, int $precioCentimos): array
    {
        return [
            'concepto' => $concepto,
            'detalle' => $detalle,
            'cantidad' => $cantidad,
            'precio_centimos' => $precioCentimos,
            'importe_centimos' => $cantidad * $precioCentimos,
        ];
    }

    private function centimos(int|float $euros): int
    {
        return (int) round($euros * 100);
    }

    /** Número de presupuesto: P-AAAAMMDD-XXXX (sin base de datos no hay correlativo; el sufijo evita repetidos). */
    private function numero(CarbonImmutable $fecha): string
    {
        return 'P-'.$fecha->format('Ymd').'-'.strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));
    }
}
