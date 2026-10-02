<?php

namespace Tests\Unit;

use App\Presupuesto\Calculadora;
use Carbon\CarbonImmutable;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

class CalculadoraTest extends TestCase
{
    /** Catálogo de prueba, independiente de config/presupuesto.php para que los tests no dependan de los precios reales. */
    private function calculadora(): Calculadora
    {
        return new Calculadora([
            'moneda' => 'EUR',
            'iva' => 21,
            'validez_dias' => 30,
            'packs' => [
                'basico' => ['nombre' => 'Básico', 'precio' => 1000, 'paginas_incluidas' => 3],
            ],
            'pagina_extra' => [
                'simple' => ['nombre' => 'Página adicional', 'precio' => 90, 'descripcion' => 'Estática'],
                'dinamica' => ['nombre' => 'Página dinámica', 'precio' => 150, 'descripcion' => 'Con datos'],
            ],
            'idioma_adicional' => ['nombre' => 'Idioma adicional', 'precio' => 200],
            'extras' => ['ia' => ['nombre' => 'Asistente IA', 'precio' => 450, 'descripcion' => 'IA']],
            'mantenimiento' => [
                'ninguno' => ['nombre' => 'Sin mantenimiento', 'mensual' => 0, 'incluye' => []],
                'basico' => ['nombre' => 'Básico', 'mensual' => 60, 'incluye' => ['Copias']],
            ],
            'condiciones' => ['Pago 50 %'],
        ]);
    }

    private function fecha(): CarbonImmutable
    {
        return CarbonImmutable::parse('2026-10-02', 'Europe/Madrid');
    }

    public function test_solo_el_pack_suma_su_precio_mas_iva(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico'], $this->fecha());

        $this->assertSame(100000, $r['subtotal_centimos']);
        $this->assertSame(21000, $r['iva_centimos']);
        $this->assertSame(121000, $r['total_centimos']);
        $this->assertCount(1, $r['lineas']);
        $this->assertSame(3, $r['paginas_totales']);
    }

    public function test_cada_pagina_extra_se_cobra_segun_su_tipo(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico', 'paginas_simples' => 2, 'paginas_dinamicas' => 1], $this->fecha());

        // 1000 + 2 x 90 + 1 x 150 = 1330
        $this->assertSame(133000, $r['subtotal_centimos']);
        $this->assertSame(6, $r['paginas_totales']);
        $this->assertSame(18000, $r['lineas'][1]['importe_centimos']);
        $this->assertSame(15000, $r['lineas'][2]['importe_centimos']);
    }

    public function test_idiomas_y_extras_se_suman_y_el_total_cuadra(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico', 'idiomas_adicionales' => 2, 'extras' => ['ia']], $this->fecha());

        // 1000 + 2 x 200 + 450 = 1850; IVA 388,50
        $this->assertSame(185000, $r['subtotal_centimos']);
        $this->assertSame(38850, $r['iva_centimos']);
        $this->assertSame($r['subtotal_centimos'] + $r['iva_centimos'], $r['total_centimos']);
    }

    public function test_un_extra_repetido_solo_se_cobra_una_vez(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico', 'extras' => ['ia', 'ia']], $this->fecha());

        $this->assertSame(145000, $r['subtotal_centimos']);
    }

    public function test_el_iva_se_redondea_al_centimo(): void
    {
        $calc = new Calculadora([
            'moneda' => 'EUR', 'iva' => 21, 'validez_dias' => 30,
            'packs' => ['x' => ['nombre' => 'X', 'precio' => 0.05, 'paginas_incluidas' => 1]],
            'pagina_extra' => [], 'idioma_adicional' => [], 'extras' => [],
            'mantenimiento' => ['ninguno' => ['nombre' => 'N', 'mensual' => 0, 'incluye' => []]],
            'condiciones' => [],
        ]);

        $r = $calc->calcular(['pack' => 'x'], $this->fecha());

        // 5 céntimos x 21 % = 1,05 céntimos -> 1
        $this->assertSame(5, $r['subtotal_centimos']);
        $this->assertSame(1, $r['iva_centimos']);
    }

    public function test_el_mantenimiento_va_aparte_y_no_entra_en_el_total(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico', 'mantenimiento' => 'basico'], $this->fecha());

        $this->assertSame(121000, $r['total_centimos']);
        $this->assertSame(6000, $r['mantenimiento']['mensual_centimos']);
        $this->assertSame(1260, $r['mantenimiento']['iva_centimos']);
    }

    public function test_fecha_validez_y_numero(): void
    {
        $r = $this->calculadora()->calcular(['pack' => 'basico'], $this->fecha());

        $this->assertSame('2026-10-02', $r['fecha']);
        $this->assertSame('2026-11-01', $r['valido_hasta']);
        $this->assertMatchesRegularExpression('/^P-20261002-[0-9A-F]{4}$/', $r['numero']);
    }

    public function test_pack_desconocido_lanza_error(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->calculadora()->calcular(['pack' => 'no-existe'], $this->fecha());
    }
}
