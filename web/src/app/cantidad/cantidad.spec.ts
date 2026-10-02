import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Cantidad } from './cantidad';

@Component({
  imports: [Cantidad],
  template: `<app-cantidad etiqueta="Páginas" [minimo]="0" [maximo]="3" [(valor)]="valor" />`,
})
class Anfitrion {
  readonly valor = signal(1);
}

describe('Cantidad', () => {
  async function montar() {
    await TestBed.configureTestingModule({ imports: [Anfitrion] }).compileComponents();
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const botones = () => Array.from(raiz.querySelectorAll('button')) as HTMLButtonElement[];
    return { fixture, raiz, botones };
  }

  it('sube y baja con los botones y actualiza el valor del padre', async () => {
    const { fixture, botones } = await montar();
    botones()[1].click(); // +
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe(2);
    botones()[0].click(); // −
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe(1);
  });

  it('no baja del mínimo ni sube del máximo, y deshabilita el botón', async () => {
    const { fixture, botones } = await montar();
    botones()[1].click();
    botones()[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe(3);
    expect(botones()[1].disabled).toBe(true);
    for (let i = 0; i < 5; i++) botones()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe(0);
    expect(botones()[0].disabled).toBe(true);
  });

  it('los botones tienen nombre accesible', async () => {
    const { botones } = await montar();
    expect(botones()[0].getAttribute('aria-label')).toContain('Páginas');
    expect(botones()[1].getAttribute('aria-label')).toContain('Páginas');
  });
});
