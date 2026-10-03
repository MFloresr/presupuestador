import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Plantilla } from '../modelos';

/**
 * Boceto (wireframe) de una página: una maqueta sencilla que enseña qué bloques lleva cada tipo de página.
 * Se dibuja con CSS y escala con el tamaño de su contenedor, así sirve igual de miniatura que de vista grande.
 * Con `animar` los bloques se «construyen» uno a uno al aparecer.
 */
@Component({
  selector: 'app-boceto',
  templateUrl: './boceto.html',
  styleUrl: './boceto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.anim]': 'animar()', 'aria-hidden': 'true' },
})
export class Boceto {
  readonly plantilla = input.required<Plantilla>();
  readonly animar = input(true);

  /** Cambia cuando cambia la plantilla: así el bloque se recrea y la animación se repite. */
  protected readonly clave = (p: Plantilla) => [p];
}
