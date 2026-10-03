/** Tipos que comparten la API (Laravel) y la calculadora. Los importes en euros son del catálogo; los del presupuesto, en céntimos. */

/** Tipo de boceto que se dibuja para enseñar una página. */
export type Plantilla = 'inicio' | 'sobre' | 'servicios' | 'detalle' | 'casos' | 'faq' | 'contacto' | 'blog' | 'panel' | 'admin' | 'legal';

export interface PaginaPack {
  clave: string;
  nombre: string;
  plantilla: Plantilla;
  tipo: 'estatica' | 'dinamica';
  resumen: string;
  incluye: string[];
}

export interface Pack {
  nombre: string;
  precio: number;
  paginas_incluidas: number;
  descripcion: string;
  ideal_para: string;
  incluye: string[];
  /** Las páginas que se hacen (tantas como `paginas_incluidas`). */
  paginas: PaginaPack[];
  /** Lo que añade el pack y no cuenta como página (gestor, blog o panel). */
  funciones: PaginaPack[];
}

export interface ConceptoPrecio {
  nombre: string;
  precio: number;
  descripcion?: string;
  plantilla?: Plantilla;
  ejemplos?: string[];
}

export interface Mantenimiento {
  nombre: string;
  mensual: number;
  incluye: string[];
}

export interface Catalogo {
  moneda: string;
  iva: number;
  validez_dias: number;
  packs: Record<string, Pack>;
  legales: { nombre: string; plantilla: Plantilla; resumen: string; incluye: string[] };
  pagina_extra: { simple: ConceptoPrecio; dinamica: ConceptoPrecio };
  idioma_adicional: ConceptoPrecio & { maximo: number };
  extras: Record<string, ConceptoPrecio>;
  mantenimiento: Record<string, Mantenimiento>;
  limites: { paginas_simples: number; paginas_dinamicas: number };
  condiciones: string[];
}

/** Lo que elige la persona; es lo único que se envía a la API. */
export interface Seleccion {
  pack: string;
  paginas_simples: number;
  paginas_dinamicas: number;
  idiomas_adicionales: number;
  extras: string[];
  mantenimiento: string;
}

export interface Linea {
  concepto: string;
  detalle: string | null;
  cantidad: number;
  precio_centimos: number;
  importe_centimos: number;
}

export interface Presupuesto {
  numero: string;
  fecha: string;
  valido_hasta: string;
  moneda: string;
  pack: { clave: string; nombre: string };
  paginas_totales: number;
  lineas: Linea[];
  subtotal_centimos: number;
  iva_porcentaje: number;
  iva_centimos: number;
  total_centimos: number;
  mantenimiento: { clave: string; nombre: string; mensual_centimos: number; iva_centimos: number; incluye: string[] };
  condiciones: string[];
}
