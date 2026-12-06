// Ahorro con riesgo: la bolsa (05/12; SA 10, saberes A17 y A19: planificar el ahorro y la inversión; riesgo y beneficio).
// Los fondos y planes de los hogares (pieza 5 del 03/12: los compran con parte del ahorro que sale de los depósitos) ya dan una
// renta cada año (euríbor + 1 punto). Ahora además suben y bajan de valor con la bolsa: una parte del fondo es de acciones
// (fondos mixtos). La bolsa sube de fondo un 3 % al año [EST], sube y baja con la actividad de la comarca y cae con las noticias
// («la bolsa se hunde»). Lo que gana o pierde de valor no es un pago: en la contabilidad va en la fila «revFondos»
// (revalorización), de capital, entre los hogares y las gestoras de fuera. Interruptor: P.bolsa.activa (la web lo enciende).
// Referencias [VERIFICAR]: el IBEX 35 cayó un 39 % en 2008; la rentabilidad media de los fondos mixtos españoles, de largo plazo,
// del 2-4 % anual (Inverco).
export const P_BOLSA = {
  activa: false,
  tendencia: 0.03,       // subida de fondo del precio de las acciones, al año [EST]
  beta: 3,               // cuánto sube o baja por cada punto que cambia la brecha de actividad de la comarca [EST]
  parteAcciones: 0.5,    // parte de los fondos de los hogares que es de acciones [EST]
};
export const bolsaActiva = est => !!(est.P.bolsa && est.P.bolsa.activa);
export function prepararBolsa(est) { if (bolsaActiva(est)) est.bolsa = { indice: 1, choque: 0, cambio: 0, reval: 0 }; }
export function noticiaBolsa(est, n) { if (est.bolsa && n.tipo === "bolsa") est.bolsa.choque += n.cambio; }
// el año: cambia el índice y, con él, el valor de los fondos de cada hogar
export function pasoBolsa(est) {
  const B = est.bolsa; if (!B) return;
  const P = { ...P_BOLSA, ...est.P.bolsa }, d = est.din;
  const ciclo = d && d.x != null && d.xAnt != null ? d.x - d.xAnt : 0;
  B.cambio = Math.max(-0.6, P.tendencia + P.beta * ciclo + B.choque); B.choque = 0;
  B.indice *= 1 + B.cambio;
  let reval = 0;
  for (const h of est.hogares) if ((h.fondos || 0) > 0) { const x = h.fondos * P.parteAcciones * B.cambio; h.fondos += x; reval += x * (h.factor || 1); }
  B.reval = reval;
}
export const resumenBolsa = est => est.bolsa ? { indice: est.bolsa.indice, cambio: est.bolsa.cambio, revalorizacion: est.bolsa.reval, fondosHogares: est.hogares.reduce((a, h) => a + (h.fondos || 0) * (h.factor || 1), 0) } : null;
