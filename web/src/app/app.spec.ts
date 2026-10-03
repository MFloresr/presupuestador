import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { catalogo, presupuesto } from './pruebas/datos';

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

  it('pide el catálogo y pinta los packs con sus páginas', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/catalogo').flush(catalogo);
    await estabilizar(fixture);
    const raiz = fixture.nativeElement as HTMLElement;
    expect(raiz.querySelector('h1')?.textContent).toContain('tu web');
    expect(raiz.querySelectorAll('input[name="pack"]').length).toBe(2);
    // El pack elegido por defecto (corporativa) enseña sus 3 páginas, su función y los textos legales
    const nombres = Array.from(raiz.querySelectorAll('app-explorador .ficha .nombre')).map((e) => e.textContent?.trim());
    expect(nombres).toEqual(['Inicio', 'Servicios', 'Contacto', 'Gestor de contenidos', 'Textos legales']);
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
    expect(raiz.querySelector('[role="alert"] button')?.textContent).toContain('Reintentar');
  });
});
