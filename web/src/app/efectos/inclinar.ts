import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** Inclinación 3D suave de una tarjeta según dónde está el puntero (solo con ratón y sin «reducir movimiento»). */
@Directive({ selector: '[inclinar]' })
export class Inclinar {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly activo = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;

  @HostListener('pointermove', ['$event'])
  mover(e: PointerEvent): void {
    if (!this.activo || e.pointerType !== 'mouse') return;
    const r = this.el.nativeElement.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const s = this.el.nativeElement.style;
    s.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    s.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    s.setProperty('--bx', `${((x + 0.5) * 100).toFixed(1)}%`);
    s.setProperty('--by', `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  @HostListener('pointerleave')
  salir(): void {
    const s = this.el.nativeElement.style;
    s.setProperty('--rx', '0deg');
    s.setProperty('--ry', '0deg');
  }
}
