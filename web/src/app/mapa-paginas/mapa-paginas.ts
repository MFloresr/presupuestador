import { Component, computed, input } from '@angular/core';

type TipoPagina = 'incluida' | 'simple' | 'dinamica';

/**
 * Esquema de la web: una ficha por página. Se llena a medida que se añaden páginas,
 * así se ve de un vistazo qué es lo que se está presupuestando.
 */
@Component({
  selector: 'app-mapa-paginas',
  templateUrl: './mapa-paginas.html',
  styleUrl: './mapa-paginas.css',
})
export class MapaPaginas {
  readonly incluidas = input.required<number>();
  readonly simples = input(0);
  readonly dinamicas = input(0);

  protected readonly fichas = computed<TipoPagina[]>(() => [
    ...Array<TipoPagina>(this.incluidas()).fill('incluida'),
    ...Array<TipoPagina>(this.simples()).fill('simple'),
    ...Array<TipoPagina>(this.dinamicas()).fill('dinamica'),
  ]);

  protected readonly total = computed(() => this.fichas().length);

  protected readonly resumen = computed(() => {
    const partes = [`${this.incluidas()} incluidas`];
    if (this.simples()) partes.push(`${this.simples()} adicionales`);
    if (this.dinamicas()) partes.push(`${this.dinamicas()} dinámicas`);
    return `${this.total()} páginas: ${partes.join(', ')}`;
  });
}
