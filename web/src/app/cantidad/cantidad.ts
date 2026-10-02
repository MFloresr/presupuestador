import { Component, computed, input, model } from '@angular/core';
import { EurPipe } from '../eur.pipe';

/** Selector de cantidad con botones − y +, accesible con teclado y con lector de pantalla. */
@Component({
  selector: 'app-cantidad',
  imports: [EurPipe],
  templateUrl: './cantidad.html',
  styleUrl: './cantidad.css',
})
export class Cantidad {
  readonly etiqueta = input.required<string>();
  readonly ayuda = input<string>('');
  readonly precio = input<number | null>(null);
  readonly minimo = input(0);
  readonly maximo = input(99);
  readonly valor = model(0);

  protected readonly puedeBajar = computed(() => this.valor() > this.minimo());
  protected readonly puedeSubir = computed(() => this.valor() < this.maximo());

  protected cambiar(paso: number): void {
    this.valor.update((v) => Math.min(this.maximo(), Math.max(this.minimo(), v + paso)));
  }
}
