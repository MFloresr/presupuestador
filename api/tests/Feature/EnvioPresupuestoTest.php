<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EnvioPresupuestoTest extends TestCase
{
    private function datos(array $extra = []): array
    {
        return [
            'pack' => 'esencial',
            'nombre' => 'Ana Prueba',
            'email' => 'ana@example.com',
            'acepto' => true,
            ...$extra,
        ];
    }

    private function configurar(bool $clave = true, bool $copia = false): void
    {
        config([
            'presupuesto.correo.api_key' => $clave ? 're_test' : null,
            'presupuesto.correo.copia_al_cliente' => $copia,
            'presupuesto.correo.origenes' => ['http://localhost:4200'],
        ]);
    }

    public function test_envia_aviso_a_mario_con_importes_del_servidor(): void
    {
        $this->configurar();
        Http::fake(['api.resend.com/*' => Http::response(['id' => 'x'], 200)]);

        $this->postJson('/api/presupuesto/enviar', $this->datos())
            ->assertOk()->assertJson(['enviado' => true, 'copia_al_cliente' => false]);

        Http::assertSentCount(1);
        Http::assertSent(fn ($r) => $r['to'] === [config('presupuesto.correo.destino')]
            && $r['reply_to'] === 'ana@example.com'
            && str_contains($r['text'], '650,00'));
    }

    public function test_envia_copia_con_pdf_al_cliente_si_esta_activada(): void
    {
        $this->configurar(copia: true);
        Http::fake(['api.resend.com/*' => Http::response(['id' => 'x'], 200)]);

        $this->postJson('/api/presupuesto/enviar', $this->datos(['pdf' => base64_encode('%PDF-1.4 prueba')]))->assertOk();

        Http::assertSentCount(2);
        Http::assertSent(fn ($r) => $r['to'] === ['ana@example.com'] && isset($r['attachments'][0]['filename']));
    }

    public function test_ignora_un_adjunto_que_no_es_pdf(): void
    {
        $this->configurar(copia: true);
        Http::fake(['api.resend.com/*' => Http::response(['id' => 'x'], 200)]);

        $this->postJson('/api/presupuesto/enviar', $this->datos(['pdf' => base64_encode('MZ ejecutable')]))->assertOk();

        Http::assertSent(fn ($r) => $r['to'] === ['ana@example.com'] && ! isset($r['attachments']));
    }

    public function test_sin_clave_responde_503(): void
    {
        $this->configurar(clave: false);
        Http::fake();

        $this->postJson('/api/presupuesto/enviar', $this->datos())->assertStatus(503);
        Http::assertNothingSent();
    }

    public function test_exige_consentimiento_y_datos_validos(): void
    {
        $this->configurar();
        Http::fake();

        $this->postJson('/api/presupuesto/enviar', $this->datos(['acepto' => false]))->assertStatus(422)->assertJsonValidationErrors('acepto');
        $this->postJson('/api/presupuesto/enviar', $this->datos(['email' => 'no-es-email']))->assertStatus(422)->assertJsonValidationErrors('email');
        $this->postJson('/api/presupuesto/enviar', $this->datos(['nombre' => '']))->assertStatus(422)->assertJsonValidationErrors('nombre');
        Http::assertNothingSent();
    }

    public function test_la_trampa_de_bots_bloquea(): void
    {
        $this->configurar();
        Http::fake();

        $this->postJson('/api/presupuesto/enviar', $this->datos(['web' => 'http://spam']))->assertStatus(422);
        Http::assertNothingSent();
    }

    public function test_rechaza_un_origen_ajeno(): void
    {
        $this->configurar();
        Http::fake();

        $this->postJson('/api/presupuesto/enviar', $this->datos(), ['Origin' => 'https://malo.example'])->assertStatus(403);
        Http::assertNothingSent();
    }

    public function test_si_resend_falla_responde_502_sin_filtrar_detalles(): void
    {
        $this->configurar();
        Http::fake(['api.resend.com/*' => Http::response(['error' => 'x'], 500)]);

        $this->postJson('/api/presupuesto/enviar', $this->datos())->assertStatus(502)->assertJsonMissingPath('error');
    }
}
