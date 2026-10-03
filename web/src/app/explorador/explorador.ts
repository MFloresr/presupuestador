import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { Boceto } from '../boceto/boceto';
import { Catalogo, PaginaPack, Plantilla } from '../modelos';

interface Ficha {
  id: string;
  nombre: string;
  plantilla: Plantilla;
  etiqueta: 'incluida' | 'extra' | 'dinamica' | 'funcion' | 'legal';
  resumen: string;
  incluye: string[];
  ejemplos?: string[];
}

/**
 * «Así será tu web»: una ficha por cada página que se hace, con su boceto. Al elegir una se ve en grande
 * qué lleva. Con «Ver recorrido» las páginas se enseñan una tras otra. Las páginas adicionales que añade
 * la persona aparecen con trazo discontinuo.
 */
@Component({
  selector: 'app-explorador',
  imports: [Boceto],
  templateUrl: './explorador.html',
  styleUrl: './explorador.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Explorador {
  readonly catalogo = input.required<Catalogo>();
  readonly pack = input.required<string>();
  readonly simples = input(0);
  readonly dinamicas = input(0);

  protected readonly elegida = signal<string | null>(null);
  protected readonly recorrido = signal(false);
  private intervalo: ReturnType<typeof setInterval> | undefined;
  protected readonly reducir = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  private readonly packActual = computed(() => this.catalogo().packs[this.pack()]);

  protected readonly fichas = computed<Ficha[]>(() => {
    const c = this.catalogo();
    const p = this.packActual();
    if (!p) return [];
    const base = (x: PaginaPack, etiqueta: Ficha['etiqueta']): Ficha => ({ id: `${etiqueta}-${x.clave}`, nombre: x.nombre, plantilla: x.plantilla, etiqueta, resumen: x.resumen, incluye: x.incluye });
    const lista: Ficha[] = p.paginas.map((x) => base(x, 'incluida'));
    for (let i = 0; i < Math.min(this.simples(), 12); i++) {
      lista.push({ id: `extra-${i}`, nombre: `Página adicional ${i + 1}`, plantilla: c.pagina_extra.simple.plantilla ?? 'detalle', etiqueta: 'extra', resumen: c.pagina_extra.simple.descripcion ?? '', incluye: ['Diseño a juego con el resto de la web', 'Contenido que tú nos pasas'], ejemplos: c.pagina_extra.simple.ejemplos });
    }
    for (let i = 0; i < Math.min(this.dinamicas(), 12); i++) {
      lista.push({ id: `dinamica-${i}`, nombre: `Página dinámica ${i + 1}`, plantilla: c.pagina_extra.dinamica.plantilla ?? 'blog', etiqueta: 'dinamica', resumen: c.pagina_extra.dinamica.descripcion ?? '', incluye: ['Se alimenta de datos', 'La actualizas desde el gestor'], ejemplos: c.pagina_extra.dinamica.ejemplos });
    }
    for (const f of p.funciones) lista.push(base(f, 'funcion'));
    lista.push({ id: 'legal', nombre: c.legales.nombre, plantilla: c.legales.plantilla, etiqueta: 'legal', resumen: c.legales.resumen, incluye: c.legales.incluye });
    return lista;
  });

  /** Páginas que no se dibujan una a una (más de 12 de cada tipo). */
  protected readonly ocultas = computed(() => Math.max(0, this.simples() - 12) + Math.max(0, this.dinamicas() - 12));

  protected readonly seleccionada = computed(() => this.fichas().find((f) => f.id === this.elegida()) ?? this.fichas()[0]);
  protected readonly totalPaginas = computed(() => (this.packActual()?.paginas_incluidas ?? 0) + this.simples() + this.dinamicas());

  constructor() {
    const destruir = inject(DestroyRef);
    destruir.onDestroy(() => this.parar());
    afterNextRender(() => {
      // Si cambia el pack y la ficha elegida ya no existe, se vuelve a la primera
      // (se comprueba al usarla en `seleccionada`)
    });
  }

  protected elegir(id: string): void {
    this.parar();
    this.elegida.set(id);
  }

  protected alternarRecorrido(): void {
    if (this.recorrido()) {
      this.parar();
      return;
    }
    this.recorrido.set(true);
    const lista = () => this.fichas();
    let i = Math.max(0, lista().findIndex((f) => f.id === this.seleccionada()?.id));
    this.intervalo = setInterval(() => {
      i = (i + 1) % lista().length;
      this.elegida.set(lista()[i].id);
    }, 2600);
  }

  protected teclado(e: KeyboardEvent, id: string): void {
    const lista = this.fichas();
    const i = lista.findIndex((f) => f.id === id);
    const paso = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const siguiente = lista[(i + paso + lista.length) % lista.length];
    this.elegir(siguiente.id);
    queueMicrotask(() => document.getElementById('ficha-' + siguiente.id)?.focus());
  }

  private parar(): void {
    clearInterval(this.intervalo);
    this.recorrido.set(false);
  }

  protected etiquetaTexto(e: Ficha['etiqueta']): string {
    return { incluida: 'Incluida', extra: 'Adicional', dinamica: 'Con datos', funcion: 'Incluido en el pack', legal: 'Siempre incluido' }[e];
  }
}
