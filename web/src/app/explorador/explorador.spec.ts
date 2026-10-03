import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { catalogo } from '../pruebas/datos';
import { Explorador } from './explorador';

@Component({
  imports: [Explorador],
  template: `<app-explorador [catalogo]="catalogo" [pack]="pack()" [simples]="simples()" [dinamicas]="dinamicas()" />`,
})
class Anfitrion {
  readonly catalogo = catalogo;
  readonly pack = signal('esencial');
  readonly simples = signal(0);
  readonly dinamicas = signal(0);
}

describe('Explorador', () => {
  async function montar() {
    await TestBed.configureTestingModule({ imports: [Anfitrion] }).compileComponents();
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const nombres = () => Array.from(raiz.querySelectorAll('.ficha .nombre')).map((e) => e.textContent?.trim());
    return { fixture, raiz, nombres };
  }

  it('enseña una ficha por página del pack más los textos legales', async () => {
    const { nombres } = await montar();
    expect(nombres()).toEqual(['Inicio', 'Contacto', 'Textos legales']);
  });

  it('al cambiar de pack cambian las páginas', async () => {
    const { fixture, nombres } = await montar();
    fixture.componentInstance.pack.set('corporativa');
    await fixture.whenStable();
    expect(nombres()).toEqual(['Inicio', 'Servicios', 'Contacto', 'Gestor de contenidos', 'Textos legales']);
  });

  it('las páginas adicionales aparecen como fichas nuevas', async () => {
    const { fixture, nombres } = await montar();
    fixture.componentInstance.simples.set(2);
    fixture.componentInstance.dinamicas.set(1);
    await fixture.whenStable();
    expect(nombres()).toContain('Página adicional 2');
    expect(nombres()).toContain('Página dinámica 1');
  });

  it('elegir una ficha muestra qué lleva esa página', async () => {
    const { fixture, raiz } = await montar();
    (raiz.querySelectorAll('.ficha')[1] as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(raiz.querySelector('.detalle h3')?.textContent).toContain('Contacto');
    expect(raiz.querySelector('.detalle .resumen')?.textContent).toContain('Resumen de Contacto');
    expect(raiz.querySelectorAll('.detalle li').length).toBe(2);
  });
});
