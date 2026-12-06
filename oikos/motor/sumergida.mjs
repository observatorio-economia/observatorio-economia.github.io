// Economía sumergida (05/12; SA 7, saber D8: «la economía sumergida y la pérdida de ingresos del Estado»).
// Una parte de quien trabaja fuera del pueblo como asalariado en servicios, hostelería, comercio, construcción o el campo lo hace
// sin contrato: cobra lo mismo en mano, pero ni él ni la empresa cotizan y no paga IRPF. No suma años para la pensión y, si pierde
// el trabajo, no cobra paro. Solo fuera del pueblo: la empresa que paga está fuera, y la contabilidad del pueblo no cambia en nada
// más que en lo que los hogares dejan de pagar al Estado (filas «cotiz» e «irpf», que salen de cada hogar).
// Cifras: no hay una sola; las estimaciones varían mucho (ficha de España de la Comisión Europea sobre el trabajo no declarado, 2017).
// El INE estimó 561.400 personas sin declarar en el segundo trimestre de 2014, el 3,2 % del empleo (diferencia entre la EPA y la
// afiliación, ajustada; recogido en esa ficha). Partida: el 8 % de quien puede estar sin contrato [EST], unas 35 personas, alrededor del
// 3 % del empleo del pueblo, como la cifra del INE. Interruptor: P.sumergida.activa (la web lo enciende).
export const P_SUMERGIDA = {
  activa: false,
  sectores: ["servicios", "hosteleria", "comercio", "construccion", "agricultura"],
  parte: 0.08,            // de quien trabaja fuera en esos sectores, sin contrato [EST]
  parteCrisis: 0.5,       // cuánto sube la parte de los contratos nuevos por cada punto de paro de la comarca por encima del 11 % (×100) [EST]
};
// un número fijo entre 0 y 1 para cada persona (no depende del azar del año: la misma persona, la misma suerte)
const fijo = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const puede = (S, p) => p.situacion === "asalariado" && p.lugar === "fuera" && !p.empresa && S.sectores.includes(p.sector);
export function sumergidaActiva(est) { return !!(est.P.sumergida && est.P.sumergida.activa); }
// al crear el pueblo: quién trabaja sin contrato
export function marcarSumergida(est) {
  if (!sumergidaActiva(est)) return;
  const S = { ...P_SUMERGIDA, ...est.P.sumergida };
  est.sumergida = { parte: S.parte };
  est.hogares.forEach(h => h.personas.forEach((p, i) => { if (puede(S, p) && fijo(h.id + "|" + i) < S.parte) p.sumergido = true; }));
}
// un contrato nuevo fuera: sin contrato con la probabilidad del año (sube con el paro de la comarca)
export function contratoNuevo(est, p, clave) {
  if (!sumergidaActiva(est) || !est.sumergida) return;
  const S = { ...P_SUMERGIDA, ...est.P.sumergida }, u = est.din ? est.din.u : 0.11;
  const parte = Math.min(0.5, est.sumergida.parte * (1 + S.parteCrisis * Math.max(0, (u - 0.11) * 100) / 10));
  if (puede(S, p) && fijo(clave + "|" + est.anio) < parte) p.sumergido = true; else delete p.sumergido;
}
// noticias: { tipo: "sumergida", parte } (cambia la parte de los contratos nuevos) · { tipo: "inspeccion", aflora } (esa parte pasa a tener contrato)
export function noticiaSumergida(est, n) {
  if (!est.sumergida) return;
  if (n.tipo === "sumergida") est.sumergida.parte = Math.max(0, Math.min(0.5, n.parte));
  if (n.tipo === "inspeccion") { const todos = est.hogares.flatMap(h => h.personas.filter(p => p.sumergido)); const k = Math.round(todos.length * (n.aflora ?? 0.5));
    todos.slice(0, k).forEach(p => delete p.sumergido); est.sumergida.aflorados = k; }
}
// lo que el Estado deja de ingresar este año (para el indicador): cotización del trabajador y de la empresa, e IRPF
export function resumenSumergida(est, porHogar) {
  if (!est.sumergida) return null;
  const pers = est.hogares.flatMap(h => h.personas.filter(p => p.sumergido && p.situacion === "asalariado"));
  const sueldos = pers.reduce((a, p) => a + (p.ingreso || 0), 0), P = est.P;
  const posibles = est.hogares.flatMap(h => h.personas.filter(p => puede({ ...P_SUMERGIDA, ...P.sumergida }, p))).length;
  return { personas: pers.length, parte: posibles ? pers.length / posibles : 0, sueldos, cotPerdidas: sueldos * (P.cotTrab + P.cotEmp), irpfPerdido: porHogar || 0, aflorados: est.sumergida.aflorados || 0 };
}
