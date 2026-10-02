import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Catalogo, Presupuesto } from './modelos';

const catalogo: Catalogo = {
  moneda: 'EUR',
  iva: 21,
  validez_dias: 30,
  packs: {
    esencial: { nombre: 'Web esencial', precio: 650, paginas_incluidas: 3, descripcion: 'Básica', incluye: ['1 a 3 páginas'] },
    corporativa: { nombre: 'Web corporativa', precio: 1500, paginas_incluidas: 8, descripcion: 'Completa', incluye: ['5 a 8 páginas'] },
  },
  pagina_extra: { simple: { nombre: 'Página adicional', precio: 90 }, dinamica: { nombre: 'Página dinámica', precio: 150 } },
  idioma_adicional: { nombre: 'Idioma adicional', precio: 200, maximo: 3 },
  extras: { asistente_ia: { nombre: 'Asistente IA', precio: 450 } },
  mantenimiento: { ninguno: { nombre: 'Sin mantenimiento', mensual: 0, incluye: [] } },
  limites: { paginas_simples: 40, paginas_dinamicas: 20 },
  condiciones: ['Pago 50 %'],
};

const presupuesto: Presupuesto = {
  numero: 'P-20261002-AAAA',
  fecha: '2026-10-02',
  valido_hasta: '2026-11-01',
  moneda: 'EUR',
  pack: { clave: 'corporativa', nombre: 'Web corporativa' },
  paginas_totales: 8,
  lineas: [{ concepto: 'Web corporativa', detalle: null, cantidad: 1, precio_centimos: 150000, importe_centimos: 150000 }],
  subtotal_centimos: 150000,
  iva_porcentaje: 21,
  iva_centimos: 31500,
  total_centimos: 181500,
  mantenimiento: { clave: 'ninguno', nombre: 'Sin mantenimiento', mensual_centimos: 0, iva_centimos: 0, incluye: [] },
  condiciones: ['Pago 50 %'],
};

/** Deja correr los temporizadores y pinta: whenStable() esperaría también a peticiones que el test no responde. */
async function estabilizar(fixture: ComponentFixture<unknown>) {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
  }
}

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: [provideHttpClient(), provideHttpClientTesting()] }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  it('pide el catálogo y pinta los tipos de web', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/catalogo').flush(catalogo);
    await estabilizar(fixture);
    const raiz = fixture.nativeElement as HTMLElement;
    expect(raiz.querySelector('h1')?.textContent).toContain('¿Cuánto cuesta tu web?');
    expect(raiz.querySelectorAll('input[name="pack"]').length).toBe(2);
  });

  it('envía la selección a la API y muestra el total que devuelve', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/catalogo').flush(catalogo);
    await estabilizar(fixture);
    await new Promise((r) => setTimeout(r, 250)); // espera del debounce
    const peticion = http.expectOne('/api/presupuesto');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body.pack).toBe('corporativa');
    peticion.flush(presupuesto);
    await estabilizar(fixture);
    const total = (fixture.nativeElement as HTMLElement).querySelector('tr.total td')?.textContent?.replace(/ /g, ' ');
    expect(total).toContain('1.815,00 €');
  });

  it('avisa y permite reintentar si falla el catálogo', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/catalogo').flush('error', { status: 500, statusText: 'Error' });
    await estabilizar(fixture);
    const raiz = fixture.nativeElement as HTMLElement;
    expect(raiz.querySelector('[role="alert"]')).not.toBeNull();
    expect(raiz.querySelector('button')?.textContent).toContain('Reintentar');
  });
});
