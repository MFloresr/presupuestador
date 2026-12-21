import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { afterNextRender, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';
import { Boceto } from './boceto/boceto';
import { Cantidad } from './cantidad/cantidad';
import { Documento } from './documento/documento';
import { Inclinar } from './efectos/inclinar';
import { NumeroAnimado } from './efectos/numero-animado';
import { Revelar } from './efectos/revelar';
import { EurPipe } from './eur.pipe';
import { Explorador } from './explorador/explorador';
import { iniciarGuia } from './guia/guia';
import { ayudaIos, esAndroid, esIos, instalar, puedeInstalar } from './pwa/instalacion';
import { Privacidad } from './privacidad/privacidad';
import { Solicitud } from './solicitud/solicitud';
import { Catalogo, Plantilla, Presupuesto, Seleccion } from './modelos';

type Tema = 'cobalto' | 'carbon' | 'papel';

/**
 * Calculadora de presupuestos de páginas web. La persona elige y la API (Laravel) calcula:
 * el precio siempre lo decide el servidor, aquí solo se muestra (y se anima).
 */
@Component({
  selector: 'app-root',
  imports: [Boceto, Cantidad, Documento, Explorador, EurPipe, Inclinar, NumeroAnimado, Privacidad, Revelar, Solicitud],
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
  protected readonly packElegido = computed(() => this.catalogo.value()?.packs[this.pack()]);

  protected readonly errorCalculo = computed(() => {
    const e = this.presupuesto.error();
    if (!e) return null;
    if (e instanceof HttpErrorResponse && e.status === 422) {
      const errores = (e.error?.errors ?? {}) as Record<string, string[]>;
      return Object.values(errores).flat()[0] ?? 'Revisa lo que has elegido.';
    }
    return 'No se ha podido calcular el presupuesto. Comprueba tu conexión e inténtalo de nuevo.';
  });

  // Tema de color (se recuerda en este navegador)
  protected readonly temas: { clave: Tema; nombre: string; color: string }[] = [
    { clave: 'cobalto', nombre: 'Cobalto', color: '#c6ff3d' },
    { clave: 'carbon', nombre: 'Carbón', color: '#ff7a1a' },
    { clave: 'papel', nombre: 'Papel', color: '#ffc52e' },
  ];
  protected readonly tema = signal<Tema>(this.temaInicial());

  // Maqueta animada de la portada: va pasando por distintos tipos de página
  private readonly secuencia: Plantilla[] = ['inicio', 'servicios', 'casos', 'contacto', 'panel'];
  protected readonly maqueta = signal<Plantilla>('inicio');

  /** El total flotante aparece al pasar la portada, para no tapar el principio de la página. */
  protected readonly verTotal = signal(false);

  protected readonly privacidadAbierta = signal(false);

  // Guía paso a paso e instalación como app
  protected readonly puedeInstalar = puedeInstalar;
  protected readonly ayudaIos = ayudaIos;
  protected readonly esIos = esIos;
  protected readonly esAndroid = esAndroid;
  protected readonly instalar = instalar;
  protected readonly guia = iniciarGuia;

  constructor() {
    effect(() => {
      const p = this.presupuesto.value();
      if (p) this.ultimo.set(p);
    });
    effect(() => {
      const t = this.tema();
      document.documentElement.dataset['tema'] = t;
      try {
        localStorage.setItem('tema', t);
      } catch {
        // Sin almacenamiento el tema dura solo esta visita
      }
    });

    const destruir = inject(DestroyRef);
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const alDesplazar = () => this.verTotal.set(scrollY > innerHeight * 0.55);
      alDesplazar();
      addEventListener('scroll', alDesplazar, { passive: true });
      let i = 0;
      const id = setInterval(() => this.maqueta.set(this.secuencia[++i % this.secuencia.length]), 3200);
      const mover = (e: PointerEvent) => {
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      };
      addEventListener('pointermove', mover, { passive: true });
      destruir.onDestroy(() => {
        clearInterval(id);
        removeEventListener('pointermove', mover);
        removeEventListener('scroll', alDesplazar);
      });
    });
  }

  private temaInicial(): Tema {
    try {
      const guardado = localStorage.getItem('tema');
      if (guardado === 'cobalto' || guardado === 'carbon' || guardado === 'papel') return guardado;
    } catch {
      // Sin almacenamiento: se usa el del sistema
    }
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches ? 'papel' : 'cobalto';
  }

  protected alternarExtra(clave: string, marcado: boolean): void {
    this.extras.update((lista) => (marcado ? [...new Set([...lista, clave])] : lista.filter((c) => c !== clave)));
  }

  protected estaMarcado(clave: string): boolean {
    return this.extras().includes(clave);
  }

  protected ayudaPagina(c: { descripcion?: string; ejemplos?: string[] }): string {
    return [c.descripcion, c.ejemplos?.length ? `Por ejemplo: ${c.ejemplos.join(', ')}.` : ''].filter(Boolean).join(' ');
  }
}
