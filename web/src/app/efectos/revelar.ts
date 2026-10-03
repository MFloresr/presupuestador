import { afterNextRender, Directive, ElementRef, inject, input } from '@angular/core';

/** Hace que un elemento aparezca (suave, desde abajo) cuando entra en pantalla. Con `retraso` se escalonan los de una fila. */
@Directive({
  selector: '[revelar]',
  host: { class: 'revelar', '[style.--retraso]': 'retraso()' },
})
export class Revelar {
  readonly retraso = input(0, { alias: 'revelar', transform: (v: number | string) => Number(v) || 0 });
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const nodo = this.el.nativeElement;
      if (typeof IntersectionObserver === 'undefined') {
        nodo.classList.add('visto');
        return;
      }
      const io = new IntersectionObserver(
        (entradas) => {
          if (entradas.some((e) => e.isIntersecting)) {
            nodo.classList.add('visto');
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      io.observe(nodo);
    });
  }
}
