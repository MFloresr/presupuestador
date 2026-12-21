/**
 * Guía paso a paso del Presupuestador con Driver.js. Se descarga solo al pulsar «Guía».
 * Solo se enseñan los pasos cuyo elemento está en pantalla (antes de cargar el catálogo solo hay cabecera).
 */
type Lado = 'top' | 'bottom' | 'left' | 'right';
interface Paso {
  el: string;
  titulo: string;
  texto: string;
  lado?: Lado;
}

const PASOS: Paso[] = [
  { el: '.portada-texto', titulo: 'Tu presupuesto, al momento', texto: 'Esto es una calculadora: eliges, y el precio se calcula solo, sin registrarte y sin compromiso. Esta guía te lleva por los cuatro pasos.', lado: 'bottom' },
  { el: '#packs .titulo-seccion', titulo: 'Paso 1 · Elige tu pack', texto: 'Cada pack ya incluye un número de páginas pensadas para ese tipo de negocio. Toca el que más se parezca al tuyo.', lado: 'bottom' },
  { el: '#paginas .titulo-seccion', titulo: 'Paso 2 · Así será tu web', texto: 'Aquí ves, página a página, qué vamos a construir con el pack que has elegido. Elige una para ver qué lleva.', lado: 'bottom' },
  { el: '#ajustes .titulo-seccion', titulo: 'Paso 3 · Ajústala a tu medida', texto: 'Añade páginas, idiomas o extras (tienda, reservas, blog…) y elige un plan de mantenimiento si quieres que nos ocupemos de ella.', lado: 'bottom' },
  { el: '#presupuesto .titulo-seccion', titulo: 'Paso 4 · Tu presupuesto', texto: 'El desglose con IVA, que se actualiza con cada cambio. Es orientativo: el definitivo se confirma tras hablar de tu proyecto.', lado: 'bottom' },
  { el: 'app-solicitud h3', titulo: 'Pídeme este presupuesto', texto: 'Déjame tu correo y te envío este presupuesto, o descárgalo en PDF para guardarlo.', lado: 'bottom' },
  { el: '[data-guia="instalar"]', titulo: 'Instálala como app', texto: 'Ábrela desde la pantalla de inicio, a pantalla completa. Este paso solo aparece si tu dispositivo permite instalarla.', lado: 'bottom' },
  { el: '.temas', titulo: 'Elige tus colores', texto: 'Tres paletas: Cobalto, Carbón y Papel (clara). Se recuerda tu elección.', lado: 'bottom' },
];

const visible = (e: Element | null): e is HTMLElement => !!e && (e as HTMLElement).getClientRects().length > 0;

export async function iniciarGuia(): Promise<void> {
  const { driver } = await import('driver.js');
  const pasos = PASOS.map((p) => ({ p, elemento: document.querySelector(p.el) }))
    .filter((x) => visible(x.elemento))
    .map(({ p, elemento }) => ({
      element: elemento as Element,
      popover: { title: p.titulo, description: p.texto, side: p.lado ?? 'bottom', align: 'center' as const },
    }));
  if (pasos.length === 0) return;

  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  driver({
    steps: pasos,
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Entendido',
    closeBtnLabel: 'Cerrar la guía',
    popoverClass: 'guia-presupuestador',
    animate: !sinMovimiento,
    smoothScroll: !sinMovimiento,
    stagePadding: 6,
    stageRadius: 12,
    overlayOpacity: 0.65,
  }).drive();
}
