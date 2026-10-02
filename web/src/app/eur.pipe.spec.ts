import { EurPipe } from './eur.pipe';

describe('EurPipe', () => {
  const pipe = new EurPipe();
  // El separador entre número y símbolo es un espacio sin ruptura (U+00A0)
  const sinRuptura = (t: string) => t.replace(/ /g, ' ');

  it('formatea euros con coma decimal y puntos de millar', () => {
    expect(sinRuptura(pipe.transform(1500))).toBe('1.500,00 €');
  });

  it('convierte céntimos a euros', () => {
    expect(sinRuptura(pipe.transform(181500, 'centimos'))).toBe('1.815,00 €');
    expect(sinRuptura(pipe.transform(5, 'centimos'))).toBe('0,05 €');
  });

  it('puede ocultar los decimales cuando el importe es entero', () => {
    expect(sinRuptura(pipe.transform(650, 'euros', true))).toBe('650 €');
    expect(sinRuptura(pipe.transform(90.5, 'euros', true))).toBe('90,50 €');
  });

  it('muestra una raya si no hay valor', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
