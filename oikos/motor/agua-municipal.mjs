// Agua municipal de Oikos 2 (Fable, dosier de presupuesto, 30/11/2026; enganchado al motor por Claude el 01/12: acuerdos.aguaMunicipal).
// Sin la tabla del dosier, que necesitaba leer archivos (node agua-municipal.mjs en oikos2-presupuesto-fable/).
// Añade a agua.mjs (dosier micro) lo que pide la propuesta «gestión municipal con un mínimo garantizado»:
//   1) el recibo con el canon de saneamiento oficial de 2026 (ya no hace falta calcularlo «por lo que falta»);
//   2) las cuentas del servicio: lo que se cobra, lo que cuesta y el margen de la concesionaria;
//   3) el paso a gestión directa, con un mínimo de litros por persona y día gratis, y quién lo paga;
//   4) las piezas para el motor: cambio en el recibo de cada hogar y partidas del ayuntamiento.
// Claves [A…]: fuentes del dosier (dosier-presupuesto-municipal-fable-oikos-2026-11-30.md). [EST] estimación. [CÁLC] cuenta propia.
// Uso: node agua-municipal.mjs   (imprime la tabla del dosier)

import { P_AGUA } from "./agua.mjs";

export const P_AGUA_MUNI = {
  ...P_AGUA,
  // canon de saneamiento de la Generalitat, 2026, usos domésticos, municipios de 500 a 3.000 habitantes [A4]
  canonM3: 0.321, canonFijoAnio: 32.43,
  alcantarilladoM3: 0,        // tasa municipal de alcantarillado: muchos municipios no la cobran aparte [A6]; [EST]
  ivaSoloSuministro: true,    // el 10 % se aplica al suministro; el canon es un tributo de la Generalitat [EST: no he abierto la norma del canon]
  margenConcesionaria: 0.07,  // beneficio de la empresa sobre lo que cobra por el suministro [EST: sin fuente abierta]
  difCosteDirecta: 0,         // cambio del coste al pasar a gestión directa: la evidencia no encuentra una diferencia sistemática [A8][A9]
  costeFijoParte: 0.8,        // parte del coste del servicio que no depende de los litros (red, personal, contadores) [EST]
};

// --- recibo de un hogar: suministro por tramos (con un mínimo gratis si lo hay) + canon + IVA
// minimoLitros: litros por persona y día que no pagan cuota de consumo. tramos: sustituye a P.bloques ([[m³ por trimestre, €/m³], …]).
// recargo: multiplica todos los precios de consumo (sirve para que la tarifa pague el mínimo).
export function recibo(personas, P = P_AGUA_MUNI, { minimoLitros = 0, tramos = null, recargo = 1, litros = null, cuotaFija = 1 } = {}) {
  const l = litros ?? P.litrosPersonaDia, m3 = personas * l * 365 / 1000;
  const gratis = Math.min(m3, personas * minimoLitros * 365 / 1000);
  const bloques = tramos || (personas >= 7 ? P.bloques.map(([h, p], k) => [P.bloquesNumerosa[7][k] ?? h, p]) : personas >= 5 ? P.bloques.map(([h, p], k) => [P.bloquesNumerosa[5][k] ?? h, p]) : P.bloques);
  // los m³ gratis se descuentan desde el primer tramo: el hogar paga solo lo que pasa del mínimo, al precio del tramo en que cae
  let resto = m3 / 4, desde = 0, variable = 0, libre = gratis / 4;
  for (const [hasta, precio] of bloques) {
    const m = Math.max(0, Math.min(resto, hasta - desde)), sinPagar = Math.min(m, libre);
    variable += (m - sinPagar) * precio * recargo; libre -= sinPagar; resto -= m; desde = hasta;
  }
  const fijo = 12 * (P.cuotaServicioMes + P.conservacionMes) * cuotaFija, suministro = fijo + 4 * variable;
  const canon = P.canonFijoAnio + P.canonM3 * m3, alcantarillado = P.alcantarilladoM3 * m3;
  const iva = P.iva * (P.ivaSoloSuministro ? suministro : suministro + canon + alcantarillado);
  return { personas, m3, gratisM3: gratis, fijo, variable: 4 * variable, suministro, canon, alcantarillado, iva, total: suministro + canon + alcantarillado + iva };
}

// --- todo el pueblo. hogares = pueblo.json (solo se usan personas.length y factor)
export function servicio(hogares, P = P_AGUA_MUNI, opciones = {}) {
  let n = 0, pers = 0, m3 = 0, suministro = 0, canon = 0, iva = 0, total = 0, gratis = 0; const filas = [];
  for (const h of hogares) {
    const f = h.factor || 1, r = recibo(h.personas.length, P, opciones);
    n += f; pers += h.personas.length * f; m3 += r.m3 * f; suministro += r.suministro * f; canon += r.canon * f; iva += r.iva * f; total += r.total * f; gratis += r.gratisM3 * f;
    filas.push({ id: h.id, personas: h.personas.length, total: r.total });
  }
  return { hogares: n, personas: pers, m3, gratisM3: gratis, suministro, canon, iva, total, medio: total / n, filas };
}

// --- las cuentas del servicio con concesión: lo que cobra la empresa por el suministro, su coste y su margen
export function cuentasConcesion(hogares, P = P_AGUA_MUNI) {
  const s = servicio(hogares, P);
  const beneficio = s.suministro * P.margenConcesionaria, coste = s.suministro - beneficio;
  return { ...s, coste, beneficio };
}

// --- gestión directa con mínimo garantizado.
// acuerdo = { minimoLitros, tramos, pagaElMinimo: "tarifa" | "presupuesto" }
//   "tarifa": los precios de consumo suben lo justo para que el servicio cubra su coste (la tasa no puede pasar del coste, art. 24.2 TRLRHL [A1]);
//   "presupuesto": los precios no cambian y lo que falta lo pone la caja común del ayuntamiento.
export function aguaMunicipal(hogares, acuerdo = {}, P = P_AGUA_MUNI) {
  const { minimoLitros = 0, tramos = null, pagaElMinimo = "tarifa" } = acuerdo;
  const antes = cuentasConcesion(hogares, P);
  // coste con gestión directa: el mismo coste técnico (más o menos difCosteDirecta) y sin el beneficio de la empresa
  const coste = antes.coste * (1 + P.difCosteDirecta);
  let recargo = 1, despues = servicio(hogares, P, { minimoLitros, tramos });
  if (pagaElMinimo === "tarifa") {
    // se busca el recargo de los precios de consumo que deja ingresos = coste (bisección; si ni con precio 0 sobra, se queda en 0)
    let lo = 0, hi = 5;
    for (let k = 0; k < 60; k++) { recargo = (lo + hi) / 2; despues = servicio(hogares, P, { minimoLitros, tramos, recargo }); if (despues.suministro > coste) hi = recargo; else lo = recargo; }
  }
  const resultado = despues.suministro - coste;     // > 0: el servicio deja dinero en la caja común; < 0: la caja común pone la diferencia
  const antesPorId = new Map(antes.filas.map(f => [f.id, f.total]));
  const cambios = despues.filas.map(f => ({ id: f.id, personas: f.personas, cambio: f.total - antesPorId.get(f.id) }));
  const porTamano = {};
  for (const c of cambios) { const k = Math.min(c.personas, 5); (porTamano[k] ||= { hogares: 0, suma: 0 }); porTamano[k].hogares += 1; porTamano[k].suma += c.cambio; }
  for (const k in porTamano) porTamano[k] = porTamano[k].suma / porTamano[k].hogares;
  return {
    antes: { reciboMedio: antes.medio, suministro: antes.suministro, coste: antes.coste, beneficioEmpresa: antes.beneficio },
    despues: { reciboMedio: despues.medio, suministro: despues.suministro, coste, recargoConsumo: recargo, gratisM3: despues.gratisM3, parteGratis: despues.gratisM3 / despues.m3 },
    cambioReciboMedio: despues.medio - antes.medio, cambioPorTamano: porTamano,
    // piezas para el motor
    piezas: {
      ayto: { ingresos: { agua: despues.suministro }, gastos: { agua: coste } },   // en gestión directa las dos cifras entran enteras en el presupuesto
      saldoAyto: resultado,
      hogares: cambios,                                                          // € al año que cambia el recibo de cada hogar (negativo: paga menos)
      empresaFuera: -antes.beneficio,                                            // el beneficio que deja de salir del pueblo
    },
  };
}

