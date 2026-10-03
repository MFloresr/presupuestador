<?php

namespace App\Presupuesto;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Envía los correos del presupuesto con la API de Resend. Los textos se arman aquí con el presupuesto
 * que acaba de calcular el servidor: nunca con importes que mande el navegador.
 */
final class Notificador
{
    /** @param array<string, mixed> $correo config('presupuesto.correo') */
    public function __construct(private readonly array $correo)
    {
    }

    public function configurado(): bool
    {
        return ! empty($this->correo['api_key']);
    }

    /**
     * @param array<string, mixed> $p Presupuesto calculado
     * @param array{nombre: string, email: string, telefono?: ?string, mensaje?: ?string} $cliente
     */
    public function avisarAlNegocio(array $p, array $cliente): void
    {
        $this->enviar([
            'to' => [$this->correo['destino']],
            'reply_to' => $cliente['email'],
            'subject' => 'Nueva solicitud de presupuesto '.$p['numero'].': '.$this->unaLinea($cliente['nombre']),
            'text' => $this->textoNegocio($p, $cliente),
            'html' => $this->htmlNegocio($p, $cliente),
        ]);
    }

    /**
     * @param array<string, mixed> $p
     * @param array{nombre: string, email: string} $cliente
     */
    public function copiaAlCliente(array $p, array $cliente, ?string $pdfBase64): void
    {
        $datos = [
            'to' => [$cliente['email']],
            'reply_to' => $this->correo['destino'],
            'subject' => 'Tu presupuesto '.$p['numero'],
            'text' => $this->textoCliente($p, $cliente),
            'html' => $this->htmlCliente($p, $cliente),
        ];
        if ($pdfBase64 && $this->esPdf($pdfBase64)) {
            $datos['attachments'] = [['filename' => 'presupuesto-'.$p['numero'].'.pdf', 'content' => $pdfBase64]];
        }
        $this->enviar($datos);
    }

    /** @param array<string, mixed> $datos */
    private function enviar(array $datos): void
    {
        $respuesta = Http::withToken((string) $this->correo['api_key'])
            ->timeout(15)
            ->acceptJson()
            ->post($this->correo['url'], ['from' => $this->correo['remitente'], ...$datos]);

        if ($respuesta->failed()) {
            // Solo el estado: el cuerpo podría repetir datos personales
            throw new RuntimeException('Resend respondió '.$respuesta->status());
        }
    }

    private function esPdf(string $base64): bool
    {
        $inicio = base64_decode(substr($base64, 0, 16), true);

        return $inicio !== false && str_starts_with($inicio, '%PDF');
    }

    private function unaLinea(string $texto): string
    {
        return trim(preg_replace('/[\r\n]+/', ' ', $texto) ?? '');
    }

    private function eur(int $centimos): string
    {
        return number_format($centimos / 100, 2, ',', '.').' €';
    }

    /** @param array<string, mixed> $p */
    private function lineasTexto(array $p): string
    {
        $texto = '';
        foreach ($p['lineas'] as $l) {
            $cantidad = $l['cantidad'] > 1 ? " ({$l['cantidad']} × ".$this->eur($l['precio_centimos']).')' : '';
            $texto .= '- '.$l['concepto'].$cantidad.': '.$this->eur($l['importe_centimos'])."\n";
        }
        $texto .= "\nSubtotal: ".$this->eur($p['subtotal_centimos'])."\n";
        $texto .= "IVA ({$p['iva_porcentaje']} %): ".$this->eur($p['iva_centimos'])."\n";
        $texto .= 'TOTAL: '.$this->eur($p['total_centimos'])."\n";
        if ($p['mantenimiento']['mensual_centimos'] > 0) {
            $texto .= "\nMantenimiento opcional ({$p['mantenimiento']['nombre']}): ".$this->eur($p['mantenimiento']['mensual_centimos'])."/mes + IVA\n";
        }

        return $texto;
    }

    /**
     * @param array<string, mixed> $p
     * @param array{nombre: string, email: string, telefono?: ?string, mensaje?: ?string} $c
     */
    private function textoNegocio(array $p, array $c): string
    {
        return "Nueva solicitud de presupuesto {$p['numero']}\n\n"
            ."Nombre: {$this->unaLinea($c['nombre'])}\nEmail: {$c['email']}\n"
            .'Teléfono: '.($c['telefono'] ?: '—')."\n"
            .'Mensaje: '.($c['mensaje'] ?: '—')."\n\n"
            ."Pack: {$p['pack']['nombre']} ({$p['paginas_totales']} páginas)\n"
            .$this->lineasTexto($p)
            ."\nResponder a este correo contesta directamente al cliente.\n";
    }

    /**
     * @param array<string, mixed> $p
     * @param array{nombre: string, email: string} $c
     */
    private function textoCliente(array $p, array $c): string
    {
        return "Hola {$this->unaLinea($c['nombre'])},\n\nGracias por pedir tu presupuesto. Este es el resumen (número {$p['numero']}, válido hasta {$p['valido_hasta']}):\n\n"
            ."{$p['pack']['nombre']} ({$p['paginas_totales']} páginas)\n"
            .$this->lineasTexto($p)
            ."\nEs un presupuesto orientativo: lo confirmaremos tras hablar de tu proyecto. Te responderé lo antes posible.\n\nMario Flores\n";
    }

    /** @param array<string, mixed> $p */
    private function tablaHtml(array $p): string
    {
        $filas = '';
        foreach ($p['lineas'] as $l) {
            $filas .= '<tr><td style="padding:6px 0">'.e($l['concepto']).($l['cantidad'] > 1 ? ' <span style="color:#667">('.$l['cantidad'].' × '.e($this->eur($l['precio_centimos'])).')</span>' : '').'</td>'
                .'<td style="padding:6px 0;text-align:right">'.e($this->eur($l['importe_centimos'])).'</td></tr>';
        }
        $filas .= '<tr><td style="padding:6px 0;border-top:1px solid #ccd">Subtotal</td><td style="text-align:right;border-top:1px solid #ccd">'.e($this->eur($p['subtotal_centimos'])).'</td></tr>'
            .'<tr><td style="padding:6px 0">IVA ('.$p['iva_porcentaje'].' %)</td><td style="text-align:right">'.e($this->eur($p['iva_centimos'])).'</td></tr>'
            .'<tr><td style="padding:8px 0;font-weight:bold;font-size:18px">Total</td><td style="text-align:right;font-weight:bold;font-size:18px">'.e($this->eur($p['total_centimos'])).'</td></tr>';

        return '<table style="border-collapse:collapse;width:100%;max-width:520px;font-family:Arial,sans-serif;font-size:15px">'.$filas.'</table>';
    }

    /**
     * @param array<string, mixed> $p
     * @param array{nombre: string, email: string, telefono?: ?string, mensaje?: ?string} $c
     */
    private function htmlNegocio(array $p, array $c): string
    {
        return '<div style="font-family:Arial,sans-serif;font-size:15px"><h2>Nueva solicitud '.e($p['numero']).'</h2>'
            .'<p><b>Nombre:</b> '.e($this->unaLinea($c['nombre'])).'<br><b>Email:</b> '.e($c['email']).'<br><b>Teléfono:</b> '.e($c['telefono'] ?: '—')
            .'<br><b>Mensaje:</b> '.nl2br(e($c['mensaje'] ?: '—')).'</p>'
            .'<p><b>'.e($p['pack']['nombre']).'</b> ('.$p['paginas_totales'].' páginas)</p>'.$this->tablaHtml($p)
            .'<p style="color:#667">Responder a este correo contesta directamente al cliente.</p></div>';
    }

    /**
     * @param array<string, mixed> $p
     * @param array{nombre: string, email: string} $c
     */
    private function htmlCliente(array $p, array $c): string
    {
        return '<div style="font-family:Arial,sans-serif;font-size:15px"><p>Hola '.e($this->unaLinea($c['nombre'])).',</p>'
            .'<p>Gracias por pedir tu presupuesto. Este es el resumen (número <b>'.e($p['numero']).'</b>, válido hasta '.e($p['valido_hasta']).'):</p>'
            .'<p><b>'.e($p['pack']['nombre']).'</b> ('.$p['paginas_totales'].' páginas)</p>'.$this->tablaHtml($p)
            .'<p>Es un presupuesto orientativo: lo confirmaremos tras hablar de tu proyecto. Te responderé lo antes posible.</p><p>Mario Flores</p></div>';
    }
}
