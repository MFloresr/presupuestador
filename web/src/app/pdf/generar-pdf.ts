import { Presupuesto } from '../modelos';

/** Datos de quien emite el presupuesto. El NIF se añadirá aquí cuando se facture a clientes. */
const EMISOR = { nombre: 'Mario Flores', oficio: 'Desarrollador Full-Stack', lugar: 'Barcelona', web: 'mfloresr-portfolio.vercel.app' };

const eur = (centimos: number) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' as unknown as boolean }).format(centimos / 100);

const fecha = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));

/** Genera el PDF en el navegador. jsPDF se descarga solo cuando se pide el PDF (no pesa en la carga inicial). */
export async function generarPdf(p: Presupuesto, cliente?: { nombre: string; email: string }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ancho = 210;
  const margen = 20;
  const derecha = ancho - margen;
  let y = 24;

  const salto = (alto: number) => {
    if (y + alto > 275) {
      doc.addPage();
      y = 24;
    }
  };

  doc.setProperties({ title: `Presupuesto ${p.numero}`, author: EMISOR.nombre, subject: 'Presupuesto de página web' });

  // Cabecera
  doc.setFont('helvetica', 'bold').setFontSize(22).setTextColor(20, 30, 70);
  doc.text('Presupuesto', margen, y);
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(90);
  doc.text(p.numero, derecha, y - 6, { align: 'right' });
  doc.text(`Fecha: ${fecha(p.fecha)}`, derecha, y, { align: 'right' });
  doc.text(`Válido hasta: ${fecha(p.valido_hasta)}`, derecha, y + 5, { align: 'right' });
  y += 12;

  doc.setTextColor(30).setFontSize(10);
  doc.setFont('helvetica', 'bold').text(EMISOR.nombre, margen, y);
  doc.setFont('helvetica', 'normal').text(`${EMISOR.oficio} · ${EMISOR.lugar} · ${EMISOR.web}`, margen, y + 5);
  y += 12;
  if (cliente) {
    doc.setFont('helvetica', 'bold').text('Para', margen, y);
    doc.setFont('helvetica', 'normal').text(`${cliente.nombre} · ${cliente.email}`, margen + 10, y);
    y += 8;
  }
  doc.setDrawColor(190).line(margen, y, derecha, y);
  y += 8;

  doc.setFont('helvetica', 'bold').setFontSize(13).setTextColor(20, 30, 70);
  doc.text(`${p.pack.nombre} · ${p.paginas_totales} páginas`, margen, y);
  y += 9;

  // Líneas
  doc.setFontSize(10).setTextColor(30);
  for (const l of p.lineas) {
    const concepto = doc.splitTextToSize(l.concepto, 120) as string[];
    const detalle = l.cantidad > 1 ? `${l.cantidad} × ${eur(l.precio_centimos)}` : '';
    salto(concepto.length * 5 + (detalle ? 5 : 0) + 3);
    doc.setFont('helvetica', 'normal').text(concepto, margen, y);
    doc.text(eur(l.importe_centimos), derecha, y, { align: 'right' });
    y += concepto.length * 5;
    if (detalle) {
      doc.setFontSize(9).setTextColor(110).text(detalle, margen, y).setFontSize(10).setTextColor(30);
      y += 5;
    }
    doc.setDrawColor(225).line(margen, y - 2, derecha, y - 2);
    y += 2;
  }

  // Totales
  salto(30);
  y += 3;
  doc.setFont('helvetica', 'normal').text('Subtotal', margen, y);
  doc.text(eur(p.subtotal_centimos), derecha, y, { align: 'right' });
  y += 6;
  doc.text(`IVA (${p.iva_porcentaje} %)`, margen, y);
  doc.text(eur(p.iva_centimos), derecha, y, { align: 'right' });
  y += 8;
  doc.setFillColor(20, 30, 70).rect(margen, y - 6, derecha - margen, 11, 'F');
  doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(255);
  doc.text('Total', margen + 3, y + 1);
  doc.text(eur(p.total_centimos), derecha - 3, y + 1, { align: 'right' });
  y += 13;

  if (p.mantenimiento.mensual_centimos > 0) {
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(30);
    const texto = `Mantenimiento opcional (${p.mantenimiento.nombre}): ${eur(p.mantenimiento.mensual_centimos)}/mes + IVA`;
    doc.text(doc.splitTextToSize(texto, derecha - margen) as string[], margen, y);
    y += 8;
  }

  // Condiciones
  salto(20);
  y += 4;
  doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(20, 30, 70).text('Condiciones', margen, y);
  y += 6;
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(60);
  for (const c of p.condiciones) {
    const lineas = doc.splitTextToSize(`• ${c}`, derecha - margen) as string[];
    salto(lineas.length * 4.2 + 1);
    doc.text(lineas, margen, y);
    y += lineas.length * 4.2 + 1;
  }
  y += 4;
  salto(10);
  doc.setFontSize(8.5).setTextColor(120).text('Presupuesto orientativo: se confirma tras hablar del proyecto.', margen, y);

  return doc;
}

/** El PDF como texto base64 (sin el prefijo «data:»), para adjuntarlo al correo. */
export function pdfEnBase64(doc: Awaited<ReturnType<typeof generarPdf>>): string {
  const uri = doc.output('datauristring');
  return uri.slice(uri.indexOf('base64,') + 7);
}
