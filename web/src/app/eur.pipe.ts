import { Pipe, PipeTransform } from '@angular/core';

// En español, Intl no pone punto de millar en números de 4 cifras (1500). En un presupuesto
// se espera «1.500 €», así que se fuerza el agrupado ('always'; los tipos de TypeScript aún no lo recogen).
const opciones = { style: 'currency', currency: 'EUR', useGrouping: 'always' } as unknown as Intl.NumberFormatOptions;
const formato = new Intl.NumberFormat('es-ES', opciones);
const formatoEntero = new Intl.NumberFormat('es-ES', { ...opciones, maximumFractionDigits: 0 });

/** Muestra un importe en euros con el formato español. Si recibe céntimos (`centimos`) los convierte. */
@Pipe({ name: 'eur' })
export class EurPipe implements PipeTransform {
  transform(valor: number | null | undefined, unidad: 'euros' | 'centimos' = 'euros', sinDecimales = false): string {
    if (valor == null) return '—';
    const euros = unidad === 'centimos' ? valor / 100 : valor;
    return (sinDecimales && Number.isInteger(euros) ? formatoEntero : formato).format(euros);
  }
}
