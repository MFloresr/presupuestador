import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Presupuesto, Seleccion } from '../modelos';
import { generarPdf, pdfEnBase64 } from '../pdf/generar-pdf';

type Estado = 'reposo' | 'enviando' | 'enviado';

/** Descargar el PDF del presupuesto y pedirlo por correo. */
@Component({
  selector: 'app-solicitud',
  imports: [FormsModule],
  templateUrl: './solicitud.html',
  styleUrl: './solicitud.css',
})
export class Solicitud {
  readonly presupuesto = input.required<Presupuesto>();
  readonly seleccion = input.required<Seleccion>();
  readonly verPrivacidad = output<void>();

  private readonly http = inject(HttpClient);

  protected readonly nombre = signal('');
  protected readonly email = signal('');
  protected readonly telefono = signal('');
  protected readonly mensaje = signal('');
  protected readonly acepto = signal(false);
  protected readonly web = signal(''); // campo trampa: las personas no lo ven
  protected readonly estado = signal<Estado>('reposo');
  protected readonly error = signal<string | null>(null);
  protected readonly erroresCampo = signal<Record<string, string>>({});
  protected readonly descargando = signal(false);
  protected readonly copiaAlCliente = signal(false);

  protected async descargar(): Promise<void> {
    this.descargando.set(true);
    try {
      const p = this.presupuesto();
      const doc = await generarPdf(p);
      doc.save(`presupuesto-${p.numero}.pdf`);
    } finally {
      this.descargando.set(false);
    }
  }

  protected async enviar(): Promise<void> {
    if (this.estado() === 'enviando') return;
    this.error.set(null);
    this.erroresCampo.set({});

    // Validación en el navegador para avisar al momento; la API vuelve a validar todo
    const errores: Record<string, string> = {};
    if (this.nombre().trim().length < 2) errores['nombre'] = 'Escribe tu nombre.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim())) errores['email'] = 'Escribe un email válido, por ejemplo nombre@dominio.com.';
    if (!this.acepto()) errores['acepto'] = 'Para enviar el presupuesto, acepta la política de privacidad.';
    if (Object.keys(errores).length) {
      this.erroresCampo.set(errores);
      return;
    }

    this.estado.set('enviando');
    try {
      const doc = await generarPdf(this.presupuesto(), { nombre: this.nombre().trim(), email: this.email().trim() });
      const respuesta = await firstValueFrom(
        this.http.post<{ copia_al_cliente: boolean }>('/api/presupuesto/enviar', {
          ...this.seleccion(),
          nombre: this.nombre().trim(),
          email: this.email().trim(),
          telefono: this.telefono().trim() || null,
          mensaje: this.mensaje().trim() || null,
          acepto: this.acepto(),
          web: this.web(),
          pdf: pdfEnBase64(doc),
        }),
      );
      this.copiaAlCliente.set(respuesta.copia_al_cliente);
      this.estado.set('enviado');
    } catch (e) {
      this.estado.set('reposo');
      if (e instanceof HttpErrorResponse && e.status === 422) {
        const errs = (e.error?.errors ?? {}) as Record<string, string[]>;
        this.erroresCampo.set(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v[0]])));
        this.error.set('Revisa los datos marcados.');
      } else if (e instanceof HttpErrorResponse && e.status === 429) {
        this.error.set('Has enviado varias solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.');
      } else if (e instanceof HttpErrorResponse && typeof e.error?.message === 'string') {
        this.error.set(e.error.message);
      } else {
        this.error.set('No se ha podido enviar. Comprueba tu conexión e inténtalo de nuevo.');
      }
    }
  }

  /** Al corregir un campo se quita su aviso. */
  protected limpiar(campo: string): void {
    if (this.erroresCampo()[campo]) this.erroresCampo.update(({ [campo]: _, ...resto }) => resto);
  }

  protected nuevo(): void {
    this.estado.set('reposo');
    this.acepto.set(false);
  }
}
