import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { generarPdf, pdfEnBase64 } from '../pdf/generar-pdf';
import { presupuesto } from '../pruebas/datos';
import { Solicitud } from './solicitud';

const seleccion = { pack: 'corporativa', paginas_simples: 0, paginas_dinamicas: 0, idiomas_adicionales: 0, extras: [], mantenimiento: 'ninguno' };

function montar() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(Solicitud);
  fixture.componentRef.setInput('presupuesto', presupuesto);
  fixture.componentRef.setInput('seleccion', seleccion);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement, http: TestBed.inject(HttpTestingController) };
}

describe('Solicitud', () => {
  it('no envía y avisa si faltan datos o el consentimiento', async () => {
    const { fixture, el, http } = montar();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).toContain('Escribe tu nombre.');
    expect(el.textContent).toContain('Escribe un email válido');
    expect(el.textContent).toContain('acepta la política de privacidad');
    http.expectNone('/api/presupuesto/enviar');
  });

  it('genera un PDF válido con el presupuesto', async () => {
    const doc = await generarPdf(presupuesto, { nombre: 'Ana', email: 'ana@example.com' });
    expect(atob(pdfEnBase64(doc).slice(0, 12))).toContain('%PDF');
  });
});
