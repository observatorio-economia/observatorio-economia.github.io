// Agua de Oikos 2 (PROPUESTA de Fable, 30/11/2026). No forma parte de motor2/ ni de ambiente-fable/ y no los modifica.
// Es un satélite del módulo de clima: lee la reserva de agua que ya calcula ambiente.mjs (informe.reserva, 0-1) y añade
//   1) el riego con las cifras de la Real Acequia de Moncada (asignación, tandeo, metros cúbicos por hectárea), y
//   2) el recibo del agua de cada hogar, con tramos, y un episodio de sequía (límite de litros y recargo).
// Claves [M…]: fuentes del dosier (dosier-micro-fable-oikos-2026-11-30.md). [EST] estimación. [CÁLC] cuenta propia.

export const P_AGUA = {
  // --- Riego: unidad de demanda «Regadíos tradicionales del Turia - Real Acequia de Moncada»
  haAcequia: 4407,            // hectáreas regadas (SIGPAC); 5.176 con concesión [M14]
  asignacion: 70,             // hm³ al año: 66,5 del río y 3,5 de agua depurada [M13, art. 20]
  asignacionTandeo: 61,       // hm³ al año cuando se riega por tandas en sequía [M13]
  dotacionNeta: 4310,         // m³ por hectárea y año que necesitan los cultivos (cítricos: 4.050; hortalizas: 4.600) [M14]
  eficiencia: 0.40,           // de cada 100 litros que entran en la acequia, 40 llegan a la planta (riego a manta) [M14]
  huertaHa: 200,              // hectáreas de cítricos de Vilanova [EST: el mismo dato que ambiente.mjs]
  umbralTandeo: 0.5,          // reserva por debajo de la cual empieza el tandeo [EST: lo fija el Plan Especial de Sequías; cifra sin abrir]
  umbralRestriccion: 0.4,     // por debajo, recorte creciente [EST: el de ambiente.mjs]
  cuotaRegantes: null,        // € por hectárea y año que paga el regante a la comunidad [NO COMPROBADO]
  // --- Hogares
  litrosPersonaDia: 151,      // consumo medio de los hogares, Comunitat Valenciana, 2024 [M24]
  costeUnitario: 2.63,        // € por m³, suministro y saneamiento, Comunitat Valenciana, 2024 (España: 2,02) [M24]
  // tarifa de Alfara del Patriarca (l'Horta Nord), 2024, sin IVA: contador de 13 mm [M25]
  cuotaServicioMes: 5.4531, conservacionMes: 1.2047,
  bloques: [[25, 0.6809], [40, 0.8981], [Infinity, 1.1269]],   // m³ por trimestre y € por m³
  bloquesNumerosa: { 5: [50, 75], 7: [75, 105] },              // familias de 5 o 6 y de 7 o más: tramos más anchos, mismos precios [M25]
  saneamientoM3: null,        // alcantarillado y canon de saneamiento: se calcula para que el hogar medio pague el coste unitario del INE [CÁLC]
  iva: 0.10,                  // [SIN ABRIR: tipo reducido del agua]
  elasticidad: -0.2,          // cuánto baja el consumo si sube el precio un 1 % [EST]
  // límites de consumo por persona y día en sequía: no he encontrado norma valenciana; la referencia oficial más cercana es la catalana de 2024 [M27]
  limites: { excepcionalidad: 115, emergencia1: 100, emergencia2: 90, emergencia3: 80 },
};

// ================================================================ RIEGO
// Dotación de riego (1 = completa) según la reserva del sistema. Propuesta para sustituir la regla de ambiente.mjs:
// entre el umbral de restricción y el de tandeo, la dotación baja al 87 % (61/70); por debajo, sigue la regla de antes.
export function dotacionRiego(reserva, P = P_AGUA) {
  const tandeo = P.asignacionTandeo / P.asignacion;
  if (reserva >= P.umbralTandeo) return { dotacion: 1, fase: "normal" };
  if (reserva >= P.umbralRestriccion) return { dotacion: tandeo, fase: "tandeo" };
  return { dotacion: Math.min(tandeo, Math.max(0.3, 0.3 + 0.7 * reserva / P.umbralRestriccion)), fase: "restricción" };
}
// El riego de un año en cifras: lo que recibe la acequia, la huerta del pueblo y cada hectárea
export function riego(reserva, P = P_AGUA) {
  const d = dotacionRiego(reserva, P), hm3 = P.asignacion * d.dotacion, brutoHa = hm3 * 1e6 / P.haAcequia;
  return { ...d, hm3Acequia: hm3, m3BrutoHa: brutoHa, m3NetoHa: brutoHa * P.eficiencia, necesidadHa: P.dotacionNeta,
    cubre: brutoHa * P.eficiencia / P.dotacionNeta, dotacionCultivo: Math.min(1, brutoHa * P.eficiencia / P.dotacionNeta), hm3Pueblo: brutoHa * P.huertaHa / 1e6,
    costeRegantes: P.cuotaRegantes == null ? null : P.cuotaRegantes * P.huertaHa };
}
// El mismo stock de ambiente.mjs con la regla nueva, para comparar (no llama a ambiente.mjs: repite su cuenta del agua)
export function simularReserva(aportaciones, P = P_AGUA, { reserva0 = 0.6, capacidad = 2, conTandeo = true } = {}) {
  let reserva = reserva0; const filas = [];
  for (const ap of aportaciones) {
    const d = conTandeo ? dotacionRiego(reserva, P) : { dotacion: reserva >= P.umbralRestriccion ? 1 : Math.max(0.3, 0.3 + 0.7 * reserva / P.umbralRestriccion) };
    reserva = Math.min(1, Math.max(0, reserva + (ap - d.dotacion) / capacidad));
    filas.push({ aportacion: ap, dotacion: d.dotacion, reserva });
  }
  return filas;
}

// ================================================================ HOGARES
function bloquesDe(personas, P) {
  const t = personas >= 7 ? P.bloquesNumerosa?.[7] : personas >= 5 ? P.bloquesNumerosa?.[5] : null;
  return t ? P.bloques.map(([h, precio], k) => [t[k] ?? h, precio]) : P.bloques;
}
function suministro(m3Anio, P, recargo = {}, personas = 0) {
  const tr = m3Anio / 4; let resto = tr, desde = 0, variable = 0;
  bloquesDe(personas, P).forEach(([hasta, precio], k) => { const m = Math.max(0, Math.min(resto, hasta - desde)); variable += m * precio * (1 + (recargo[k] || 0)); resto -= m; desde = hasta; });
  return 12 * (P.cuotaServicioMes + P.conservacionMes) + 4 * variable;
}
// saneamiento por m³: lo que falta para que el hogar medio (personas del pueblo / hogares) pague el coste unitario del INE
export function saneamientoM3(personasPorHogar, P = P_AGUA) {
  if (P.saneamientoM3 != null) return P.saneamientoM3;
  const m3 = personasPorHogar * P.litrosPersonaDia * 365 / 1000;
  return P.costeUnitario - suministro(m3, P) / m3;
}
// Recibo anual de un hogar. sequia = { limite (litros por persona y día), recargo: { 2: 1 } (el tercer tramo cuesta el doble) }
export function reciboHogar(personas, P = P_AGUA, { sequia = null, personasPorHogar = 2.361 } = {}) {
  const san = saneamientoM3(personasPorHogar, P), base = personas * P.litrosPersonaDia * 365 / 1000;
  let m3 = base;
  if (sequia?.recargo) {       // primero reacciona al precio: el recibo medio por m³ sube y el consumo baja un poco
    const antes = (suministro(base, P, {}, personas) + san * base) / base, despues = (suministro(base, P, sequia.recargo, personas) + san * base) / base;
    m3 = base * Math.pow(despues / antes, P.elasticidad);
  }
  if (sequia?.limite) m3 = Math.min(m3, personas * sequia.limite * 365 / 1000);   // y después manda el límite
  const sum = suministro(m3, P, sequia?.recargo || {}, personas), sanea = san * m3;
  return { personas, m3, litrosPersonaDia: m3 * 1000 / 365 / personas, suministro: sum, saneamiento: sanea, sinIva: sum + sanea, total: (sum + sanea) * (1 + P.iva),
    porM3: (sum + sanea) / m3, aguaQueFalta: base - m3 };
}
// Recibo de todo el pueblo. hogares = pueblo.json del motor (solo se lee personas.length y factor)
export function reciboPueblo(hogares, P = P_AGUA, { sequia = null } = {}) {
  const n = hogares.reduce((s, h) => s + (h.factor || 1), 0), pers = hogares.reduce((s, h) => s + h.personas.length * (h.factor || 1), 0);
  const porTamano = {}; let total = 0, m3 = 0, falta = 0;
  for (const h of hogares) {
    const r = reciboHogar(h.personas.length, P, { sequia, personasPorHogar: pers / n }), f = h.factor || 1, k = Math.min(h.personas.length, 5);
    total += r.total * f; m3 += r.m3 * f; falta += r.aguaQueFalta * f;
    (porTamano[k] ||= { hogares: 0, total: 0 }); porTamano[k].hogares += f; porTamano[k].total += r.total * f;
  }
  for (const k in porTamano) porTamano[k].medio = porTamano[k].total / porTamano[k].hogares;
  return { hogares: n, personas: pers, total, medio: total / n, m3, porM3: total / m3, aguaQueFalta: falta, porTamano };
}
// Episodio de sequía en los hogares: compara los recibos y devuelve la pieza de precio para el motor (grupo «energía y suministros»).
// r = resumen del año del motor. Si solo hay límite (sin recargo), el recibo baja y no hay pieza de precio: el coste es agua que falta.
export function sequiaHogares(r, hogares, sequia, P = P_AGUA) {
  const antes = reciboPueblo(hogares, P), despues = reciboPueblo(hogares, P, { sequia });
  const parteAgua = antes.total / r.gasto.porGrupo.energia, dPrecio = despues.porM3 / antes.porM3 - 1;
  const piezas = sequia.recargo ? [{ tipo: "precioFuera", grupo: "energia", subida: dPrecio * parteAgua, sinCarburante: true }] : [];
  return { antes, despues, parteAgua, cambioRecibo: despues.medio - antes.medio, cambioConsumo: despues.m3 / antes.m3 - 1, cambioPrecioM3: dPrecio, piezas };
}
