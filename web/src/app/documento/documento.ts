import { DatePipe, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Component, input } from '@angular/core';
import { EurPipe } from '../eur.pipe';
import { Presupuesto } from '../modelos';

// Las fechas del documento se muestran en español
registerLocaleData(localeEs);

/** El presupuesto como un documento: esquema de páginas, líneas, totales y condiciones. */
@Component({
  selector: 'app-documento',
  imports: [EurPipe, DatePipe],
  templateUrl: './documento.html',
  styleUrl: './documento.css',
})
export class Documento {
  readonly presupuesto = input.required<Presupuesto>();
  readonly actualizando = input(false);
}
