import { DatePipe, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Component, input } from '@angular/core';
import { EurPipe } from '../eur.pipe';
import { MapaPaginas } from '../mapa-paginas/mapa-paginas';
import { Presupuesto } from '../modelos';

// Las fechas del documento se muestran en español
registerLocaleData(localeEs);

/** El presupuesto como un documento: esquema de páginas, líneas, totales y condiciones. */
@Component({
  selector: 'app-documento',
  imports: [EurPipe, DatePipe, MapaPaginas],
  templateUrl: './documento.html',
  styleUrl: './documento.css',
})
export class Documento {
  readonly presupuesto = input.required<Presupuesto>();
  readonly incluidas = input.required<number>();
  readonly simples = input(0);
  readonly dinamicas = input(0);
  readonly actualizando = input(false);
}
