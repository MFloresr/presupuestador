import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { EurPipe } from '../eur.pipe';

/** Importe en euros que «cuenta» hasta su nuevo valor cuando cambia (sin movimiento si se pide reducirlo). */
@Component({
  selector: 'app-numero-animado',
  imports: [EurPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ mostrado() | eur: 'centimos' }}`,
})
export class NumeroAnimado {
  readonly centimos = input.required<number>();
  protected readonly mostrado = signal(0);
  private marco = 0;

  constructor() {
    const reducir = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.marco));
    effect(() => {
      const destino = this.centimos();
      cancelAnimationFrame(this.marco);
      // Se lee sin suscribirse: si no, cada fotograma de la animación la reiniciaría
      const origen = untracked(() => this.mostrado());
      if (reducir || typeof requestAnimationFrame === 'undefined' || origen === destino) {
        this.mostrado.set(destino);
        return;
      }
      const inicio = performance.now();
      const duracion = 650;
      const paso = (ahora: number) => {
        const k = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - k, 3);
        this.mostrado.set(Math.round(origen + (destino - origen) * suave));
        if (k < 1) this.marco = requestAnimationFrame(paso);
      };
      this.marco = requestAnimationFrame(paso);
    });
  }
}
