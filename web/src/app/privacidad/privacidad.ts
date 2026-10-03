import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';

/** Política de privacidad en un diálogo nativo (cierra con Esc y devuelve el foco solo). */
@Component({
  selector: 'app-privacidad',
  templateUrl: './privacidad.html',
  styleUrl: './privacidad.css',
})
export class Privacidad {
  readonly abierto = input(false);
  readonly cerrar = output<void>();
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  constructor() {
    effect(() => {
      const d = this.dialogo().nativeElement;
      if (this.abierto() && !d.open) d.showModal();
      else if (!this.abierto() && d.open) d.close();
    });
  }
}
