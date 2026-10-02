import { HttpErrorResponse } from '@angular/common/http';
import { httpResource } from '@angular/common/http';
import { Component, computed, effect, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';
import { Cantidad } from './cantidad/cantidad';
import { Documento } from './documento/documento';
import { EurPipe } from './eur.pipe';
import { Catalogo, Presupuesto, Seleccion } from './modelos';

/**
 * Calculadora de presupuestos de páginas web. La persona elige y la API (Laravel) calcula:
 * el precio siempre lo decide el servidor, aquí solo se muestra.
 */
@Component({
  selector: 'app-root',
  imports: [Cantidad, Documento, EurPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly catalogo = httpResource<Catalogo>(() => '/api/catalogo');

  // Lo que elige la persona
  protected readonly pack = signal('corporativa');
  protected readonly paginasSimples = signal(0);
  protected readonly paginasDinamicas = signal(0);
  protected readonly idiomas = signal(0);
  protected readonly extras = signal<string[]>([]);
  protected readonly mantenimiento = signal('ninguno');

  protected readonly seleccion = computed<Seleccion>(() => ({
    pack: this.pack(),
    paginas_simples: this.paginasSimples(),
    paginas_dinamicas: this.paginasDinamicas(),
    idiomas_adicionales: this.idiomas(),
    extras: this.extras(),
    mantenimiento: this.mantenimiento(),
  }));

  // Se espera un momento tras el último cambio para no llamar a la API en cada pulsación
  private readonly seleccionEstable = toSignal(toObservable(this.seleccion).pipe(debounceTime(150)), { initialValue: this.seleccion() });

  protected readonly presupuesto = httpResource<Presupuesto>(() =>
    this.catalogo.hasValue() ? { url: '/api/presupuesto', method: 'POST', body: this.seleccionEstable() } : undefined,
  );

  /** Último presupuesto recibido: se sigue mostrando mientras se calcula el siguiente. */
  protected readonly ultimo = signal<Presupuesto | null>(null);

  protected readonly packs = computed(() => Object.entries(this.catalogo.value()?.packs ?? {}).map(([clave, p]) => ({ clave, ...p })));
  protected readonly listaExtras = computed(() => Object.entries(this.catalogo.value()?.extras ?? {}).map(([clave, e]) => ({ clave, ...e })));
  protected readonly listaMantenimiento = computed(() =>
    Object.entries(this.catalogo.value()?.mantenimiento ?? {}).map(([clave, m]) => ({ clave, ...m })),
  );
  protected readonly incluidas = computed(() => this.catalogo.value()?.packs[this.pack()]?.paginas_incluidas ?? 0);

  protected readonly errorCalculo = computed(() => {
    const e = this.presupuesto.error();
    if (!e) return null;
    if (e instanceof HttpErrorResponse && e.status === 422) {
      const errores = (e.error?.errors ?? {}) as Record<string, string[]>;
      return Object.values(errores).flat()[0] ?? 'Revisa lo que has elegido.';
    }
    return 'No se ha podido calcular el presupuesto. Comprueba tu conexión e inténtalo de nuevo.';
  });

  constructor() {
    effect(() => {
      const p = this.presupuesto.value();
      if (p) this.ultimo.set(p);
    });
  }

  protected alternarExtra(clave: string, marcado: boolean): void {
    this.extras.update((lista) => (marcado ? [...new Set([...lista, clave])] : lista.filter((c) => c !== clave)));
  }

  protected estaMarcado(clave: string): boolean {
    return this.extras().includes(clave);
  }
}
