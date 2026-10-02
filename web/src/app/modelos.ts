/** Tipos que comparten la API (Laravel) y la calculadora. Los importes en euros son del catálogo; los del presupuesto, en céntimos. */

export interface Pack {
  nombre: string;
  precio: number;
  paginas_incluidas: number;
  descripcion: string;
  incluye: string[];
}

export interface ConceptoPrecio {
  nombre: string;
  precio: number;
  descripcion?: string;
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
