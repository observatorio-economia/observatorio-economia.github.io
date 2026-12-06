// Ampliar el polígono (propuesta de Vilanova Abierta; decisión de Jordi, 01/12: «Programarla»).
// El pleno recalifica unas hectáreas de huerta junto al polígono. Lo que pasa después, año a año:
//   1. Al cerrar el año en que se aprueba: la huerta deja de cultivarse (la cooperativa vende menos) y se encarga la
//      urbanización, que la constructora hace en parte el año siguiente. La pagan los dueños del suelo a través del
//      programa de actuación (PAI), no el ayuntamiento; el dinero viene de fuera del pueblo.
//   2. Al cerrar el año de la obra: las parcelas quedan listas.
//   3. Desde entonces, cada año puede llegar una empresa o no (sin garantía). Si llega, abre al año siguiente con una
//      plantilla como la de la carpintería de aluminio del pueblo, vende fuera, y paga IBI e IAE.
// Fuentes:
//   [A1] Ayuntamiento de Aldaia, «Parque Comarcal de Innovación Pont dels Cavalls. Viabilidad económica», diciembre de 2023
//        (transparencia.aldaia.es): cargas de urbanización de 58.976.154 € para 999.964 m² de sector industrial y terciario,
//        unos 59 € por m²; el 10 % del aprovechamiento es para el ayuntamiento; el solar edificable es el 59 % del sector.
//   [L1] Decreto Legislativo 1/2021, texto refundido de la Ley de ordenación del territorio, urbanismo y paisaje (Comunitat
//        Valenciana): los propietarios pagan las cargas de urbanización del programa de actuación integrada.
//   [E1] Hectáreas de cítricos del pueblo: las de agua.mjs (200 ha) [EST].
//   [S1] Probabilidad de que llegue una empresa cada año: 50 % [SUPUESTO del motor; no hay dato oficial para un pueblo así].
import { azarHogar } from "./azar.mjs";
import { recalificar } from "./suelo.mjs";

export const P_POLIGONO = {
  costeUrbanizacionM2: 59,     // € por m² de sector [A1]
  huertaHa: 200,               // hectáreas de cítricos del pueblo [E1]
  probAnual: 0.5,              // [S1]
  plantilla: "alu",            // la empresa que llega se parece a la carpintería de aluminio: 45 empleos, vende casi todo fuera
  rampa: [0.5, 0.75, 1],       // parte de sus ventas el primer, el segundo y el tercer año (como un local nuevo)
};

// el acuerdo del pleno: { hectareas }
export function aprobarPoligono(est, a) {
  if (est.poligono || !a || !(a.hectareas > 0)) return;
  est.poligono = { hectareas: a.hectareas, aprobado: est.anio, fase: "aprobado", empresa: null };
}

// al cerrar el año, después de las cuentas de las empresas
export function avanzaPoligono(est, flujos) {
  const p = est.poligono; if (!p) return;
  const Q = P_POLIGONO, P = est.P, f = flujos || {};
  if (p.fase === "aprobado") {
    const coste = Q.costeUrbanizacionM2 * p.hectareas * 10000;
    est.obraEmpresas = (est.obraEmpresas || 0) + coste * P.parteObraLocal * est.nivel;   // la obra, el año que viene
    const coop = est.empresas.find(e => e.id === "coop");
    if (coop && !coop.cerrada) coop.pedidos *= 1 - p.hectareas / Q.huertaHa;               // menos huerta, menos naranja
    p.fase = "obras"; p.costeUrbanizacion = coste;
    p.recalificacion = recalificar(est, p.hectareas);   // la plusvalía del suelo: mitad a vecinos, mitad fuera (suelo.mjs)
    f.poligono = `Polígono: ${p.hectareas} ha de huerta dejan de cultivarse y empieza la urbanización (${Math.round(coste / 1000)} mil €, la pagan los dueños del suelo).`;
    return;
  }
  if (p.fase === "obras") { p.fase = "listo"; f.poligono = "Polígono: la urbanización ha acabado; las parcelas esperan empresa."; }
  if (p.fase === "listo") {
    const tirada = (azarHogar("poligono", p.hectareas, est.anio) + 1) / 2;
    if (tirada >= Q.probAnual) { f.poligono = f.poligono || "Polígono: este año no ha llegado ninguna empresa a las parcelas nuevas."; return; }
    abrirEmpresa(est, p); f.poligono = `Polígono: una empresa compra parcela y abrirá el año ${est.anio + 1}.`;
    f.aperturas = (f.aperturas || []).concat(p.empresa.nombre);
    return;
  }
  if (p.fase === "ocupado") {   // las ventas de la empresa nueva crecen el segundo y el tercer año
    const e = est.empresas.find(x => x.id === p.empresa.id);
    if (!e || e.cerrada) return;
    const k = est.anio + 1 - e.anioApertura;
    if (k > 0 && k < Q.rampa.length) e.ventasFuera0 *= Q.rampa[k] / Q.rampa[k - 1];
  }
}

function abrirEmpresa(est, p) {
  const Q = P_POLIGONO, P = est.P, b = est.empresas.find(x => x.id === Q.plantilla), r0 = Q.rampa[0], id = `poligono_${est.anio + 1}`;
  const e = { id, nombre: "Industria nueva del polígono", sector: "industria", mercado: null, grupo: null, precio: "coste+margen", locales: 1,
    empleo: 0, empleo0: b.empleo0, temporales: 0, salario: b.salario, salIdx: est.idx.salario, cv: b.cv, cf: b.cf, capital: b.capital, ventas: b.q0, loc: b.loc,
    q0: b.q0, capacidad: b.capacidad, ventasFuera0: b.ventasFuera0 * r0, pedidos: 1, otrosClientes0: 0, ventasPuebloAnt: 0, nivelAnt: est.nivel, beneficioAnt: 0,
    margenAnt: b.margenNormal, margenNormal: b.margenNormal, aniosPerdidas: 0, cerrada: false, congeladoAnt: false, parteSMI: 0, precioRel: 1,
    anioApertura: est.anio + 1, antiguedad: -est.anio, valorCatastral: b.valorCatastral, localPropio: true, calle: "Polígon nou" };
  e.costeNormal0 = (e.empleo0 * e.salario * e.salIdx * (1 + P.cotEmp) + e.cf * est.nivel) / (e.q0 * est.nivel);
  e.parteNoMaterial = (e.empleo0 * e.salario * (1 + P.cotEmp) + e.cf) / e.ventas;
  est.empresas.push(e);
  // paga IBI (su nave y su parcela) y, si vende más de un millón, IAE: como la carpintería de aluminio
  est.ayto.valorCatastral += b.valorCatastral;
  if (b.parteIAE) { const s = b.parteIAE; est.ayto.ingresos.iae *= 1 + s; for (const x of est.empresas) if (x.parteIAE) x.parteIAE /= 1 + s; e.parteIAE = s / (1 + s); }
  p.fase = "ocupado"; p.empresa = { id, nombre: e.nombre, anio: est.anio + 1 };
}
