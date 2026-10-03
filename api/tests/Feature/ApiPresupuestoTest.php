<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiPresupuestoTest extends TestCase
{
    public function test_el_catalogo_devuelve_packs_extras_y_mantenimiento(): void
    {
        $this->getJson('/api/catalogo')
            ->assertOk()
            ->assertJsonStructure(['iva', 'packs' => ['esencial', 'corporativa', 'panel'], 'pagina_extra', 'extras', 'mantenimiento', 'condiciones']);
    }

    public function test_cada_pack_describe_exactamente_las_paginas_que_incluye(): void
    {
        foreach (config('presupuesto.packs') as $clave => $pack) {
            $this->assertCount($pack['paginas_incluidas'], $pack['paginas'], "El pack {$clave} dice incluir {$pack['paginas_incluidas']} páginas");
            $claves = array_column($pack['paginas'], 'clave');
            $this->assertSame($claves, array_values(array_unique($claves)), "Páginas repetidas en {$clave}");
            foreach ([...$pack['paginas'], ...$pack['funciones']] as $pagina) {
                foreach (['clave', 'nombre', 'plantilla', 'tipo', 'resumen', 'incluye'] as $campo) {
                    $this->assertArrayHasKey($campo, $pagina, "Falta {$campo} en {$clave}/".($pagina['clave'] ?? '?'));
                }
                $this->assertNotEmpty($pagina['incluye']);
            }
        }
    }

    public function test_calcula_un_presupuesto_valido(): void
    {
        $pack = config('presupuesto.packs.esencial.precio');

        $r = $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'paginas_simples' => 2])->assertOk();

        $esperado = (int) round(($pack + 2 * config('presupuesto.pagina_extra.simple.precio')) * 100);
        $r->assertJsonPath('subtotal_centimos', $esperado)
            ->assertJsonPath('pack.clave', 'esencial')
            ->assertJsonPath('iva_porcentaje', 21);
    }

    public function test_exige_elegir_un_pack(): void
    {
        $this->postJson('/api/presupuesto', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['pack'])
            ->assertJsonPath('errors.pack.0', 'Elige un tipo de web.');
    }

    public function test_rechaza_valores_fuera_de_rango_o_inexistentes(): void
    {
        $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'paginas_simples' => 500])->assertStatus(422)->assertJsonValidationErrors(['paginas_simples']);
        $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'paginas_simples' => -1])->assertStatus(422)->assertJsonValidationErrors(['paginas_simples']);
        $this->postJson('/api/presupuesto', ['pack' => 'inventado'])->assertStatus(422)->assertJsonValidationErrors(['pack']);
        $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'extras' => ['no-existe']])->assertStatus(422)->assertJsonValidationErrors(['extras.0']);
        $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'mantenimiento' => 'gratis'])->assertStatus(422)->assertJsonValidationErrors(['mantenimiento']);
    }

    public function test_el_cliente_no_puede_poner_su_propio_precio(): void
    {
        $normal = $this->postJson('/api/presupuesto', ['pack' => 'esencial'])->json('total_centimos');
        $trampa = $this->postJson('/api/presupuesto', ['pack' => 'esencial', 'precio' => 1, 'total_centimos' => 1])->json('total_centimos');

        $this->assertSame($normal, $trampa);
    }

    public function test_la_api_responde_con_cabeceras_cors_para_el_frontend(): void
    {
        $this->withHeaders(['Origin' => 'http://localhost:4200'])
            ->getJson('/api/catalogo')
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:4200');
    }
}
