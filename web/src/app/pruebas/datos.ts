import { Catalogo, PaginaPack, Presupuesto } from '../modelos';

/** Datos de ejemplo para las pruebas (un catálogo pequeño y un presupuesto). */
const pagina = (clave: string, nombre: string, plantilla: PaginaPack['plantilla'] = 'inicio'): PaginaPack => ({ clave, nombre, plantilla, tipo: 'estatica', resumen: `Resumen de ${nombre}`, incluye: ['Punto uno', 'Punto dos'] });

export const catalogo: Catalogo = {
  moneda: 'EUR',
  iva: 21,
  validez_dias: 30,
  packs: {
    esencial: { nombre: 'Web esencial', precio: 650, paginas_incluidas: 2, descripcion: 'Básica', ideal_para: 'Autónomos', incluye: ['SEO básico'], paginas: [pagina('inicio', 'Inicio'), pagina('contacto', 'Contacto', 'contacto')], funciones: [] },
    corporativa: { nombre: 'Web corporativa', precio: 1500, paginas_incluidas: 3, descripcion: 'Completa', ideal_para: 'Pymes', incluye: ['Formulario'], paginas: [pagina('inicio', 'Inicio'), pagina('servicios', 'Servicios', 'servicios'), pagina('contacto', 'Contacto', 'contacto')], funciones: [pagina('gestor', 'Gestor de contenidos', 'admin')] },
  },
  legales: { nombre: 'Textos legales', plantilla: 'legal', resumen: 'Aviso legal, privacidad y cookies', incluye: ['Aviso legal'] },
  pagina_extra: { simple: { nombre: 'Página adicional', precio: 90, plantilla: 'detalle', ejemplos: ['Equipo'] }, dinamica: { nombre: 'Página dinámica', precio: 150, plantilla: 'blog' } },
  idioma_adicional: { nombre: 'Idioma adicional', precio: 200, maximo: 3 },
  extras: { asistente_ia: { nombre: 'Asistente IA', precio: 450 } },
  mantenimiento: { ninguno: { nombre: 'Sin mantenimiento', mensual: 0, incluye: [] } },
  limites: { paginas_simples: 40, paginas_dinamicas: 20 },
  condiciones: ['Pago 50 %'],
};

export const presupuesto: Presupuesto = {
  numero: 'P-20261002-AAAA',
  fecha: '2026-10-02',
  valido_hasta: '2026-11-01',
  moneda: 'EUR',
  pack: { clave: 'corporativa', nombre: 'Web corporativa' },
  paginas_totales: 3,
  lineas: [{ concepto: 'Web corporativa', detalle: null, cantidad: 1, precio_centimos: 150000, importe_centimos: 150000 }],
  subtotal_centimos: 150000,
  iva_porcentaje: 21,
  iva_centimos: 31500,
  total_centimos: 181500,
  mantenimiento: { clave: 'ninguno', nombre: 'Sin mantenimiento', mensual_centimos: 0, iva_centimos: 0, incluye: [] },
  condiciones: ['Pago 50 %'],
};
