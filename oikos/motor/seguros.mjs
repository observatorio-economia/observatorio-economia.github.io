// Seguros (05/12; SA 10, saber A22: «los seguros»). Cada hogar tiene o no seguro de hogar, de salud y de vida (sorteo fijo por
// hogar, según su vivienda y su renta). La prima sale de lo que el hogar ya gastaba en «resto» (los seguros ya estaban dentro del
// gasto calibrado): no cambia lo que gasta, solo a quién va (a las aseguradoras, de fuera: fila «primas»).
// Siniestro: la noticia { tipo: "inundacion", parte, coste } daña esa parte de las viviendas del pueblo. Quien tiene seguro de
// hogar cobra la reparación (en España, los daños por inundación los paga el Consorcio de Compensación de Seguros, pero solo a
// quien tiene seguro: Estatuto Legal del Consorcio, RDL 7/2004); quien no, la paga con sus ahorros o se queda en
// descubierto. Filas «reparaciones» (hogares → fuera) e «indemnizaciones» (fuera → hogares), de capital.
// Cifras: viviendas con seguro de hogar, el 76,3 % en la Comunitat Valenciana y el 75,4 % en España (Unespa, informe «Estamos
// Seguros», datos de 2017); con hipoteca, todas (lo pide el banco). Seguro de salud privado: 12,8 millones de personas, un 26 % de la
// población (Unespa, Memoria Social del Seguro 2025), más arriba en la renta [el reparto por renta, EST]. Seguro de vida: la mayoría de
// las hipotecas [EST]. Consorcio de Compensación de Seguros: Real Decreto Legislativo 7/2004, de 29 de octubre (Estatuto Legal); cubre los
// riesgos extraordinarios, como las inundaciones, de los bienes que tienen seguro.
export const P_SEGUROS = {
  activa: false,
  hogar: { hipoteca: 1, propiedad: 0.78, alquiler: 0.45, cedida: 0.5, prima: 300 },   // probabilidad por tenencia [CÁLC: da el 76 % de las viviendas]; prima anual en euros de 2025 [EST]
  salud: { abajo: 0.08, arriba: 0.45, primaPersona: 600 },                // probabilidad del hogar más pobre y del más rico [CÁLC: da el 26 % de las personas]; prima por persona [EST]
  vida: { hipoteca: 0.7, prima: 250 },
  cobertura: 1.0,                                                        // parte de la reparación que paga el seguro
};
const fijo = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
export const segurosActivos = est => !!(est.P.seguros && est.P.seguros.activa);
export function prepararSeguros(est) {
  if (!segurosActivos(est)) return;
  const S = { ...P_SEGUROS, ...est.P.seguros };
  // el lugar de cada hogar en la renta (por sus ingresos de partida)
  const orden = est.hogares.map(h => [h.id, h.personas.reduce((a, p) => a + (p.ingreso || 0), 0) / Math.max(1, h.personas.length)]).sort((a, b) => a[1] - b[1]);
  const lugar = new Map(orden.map(([id], i) => [id, orden.length > 1 ? i / (orden.length - 1) : 0.5]));
  est.seguros = { siniestro: null };
  for (const h of est.hogares) asignar(est, S, h, lugar.get(h.id) ?? 0.5);
}
function asignar(est, S, h, q) {
  const t = h.vivienda ? h.vivienda.tenencia : "alquiler";
  h.seguros = {
    hogar: fijo(h.id + "|hogar") < (S.hogar[t] ?? 0.5),
    salud: fijo(h.id + "|salud") < S.salud.abajo + (S.salud.arriba - S.salud.abajo) * q,
    vida: t === "hipoteca" && fijo(h.id + "|vida") < S.vida.hipoteca,
  };
}
// hogares que llegan después: el sorteo con el lugar medio
export function segurosDe(est, h) {
  if (!est.seguros) return null;
  if (!h.seguros) asignar(est, { ...P_SEGUROS, ...est.P.seguros }, h, 0.5);
  return h.seguros;
}
export function primaHogar(est, h) {
  const s = segurosDe(est, h); if (!s) return 0;
  const S = { ...P_SEGUROS, ...est.P.seguros }, k = est.idx.ipcAcum;
  return k * ((s.hogar ? S.hogar.prima : 0) + (s.salud ? S.salud.primaPersona * h.personas.length : 0) + (s.vida ? S.vida.prima : 0));
}
export function noticiaSeguros(est, n) {
  if (!est.seguros) return;
  if (n.tipo === "inundacion") est.seguros.siniestro = { anio: est.anio, parte: n.parte ?? 0.08, coste: n.coste ?? 18000 };
}
// el siniestro del año en este hogar: lo que cuesta reparar y lo que paga el seguro
export function siniestroHogar(est, h) {
  const sn = est.seguros && est.seguros.siniestro;
  if (!sn || sn.anio !== est.anio || !h.vivienda) return { reparacion: 0, indemnizacion: 0, afectado: false };
  if (fijo(h.id + "|inundacion|" + sn.anio) >= sn.parte) return { reparacion: 0, indemnizacion: 0, afectado: false };
  const S = { ...P_SEGUROS, ...est.P.seguros }, reparacion = sn.coste * est.idx.ipcAcum, s = segurosDe(est, h);
  return { reparacion, indemnizacion: s && s.hogar ? reparacion * S.cobertura : 0, afectado: true };
}
export function resumenSeguros(est, res) {
  if (!est.seguros) return null;
  const F = r => r.factor || 1, H = est.hogares;
  const cuenta = k => H.filter(h => h.seguros && h.seguros[k]).length;
  const af = res.filter(r => r.siniestro && r.siniestro.afectado);
  return { conHogar: cuenta("hogar"), conSalud: cuenta("salud"), conVida: cuenta("vida"), hogares: H.length,
    primas: res.reduce((a, r) => a + (r.prima || 0) * F(r), 0), reparaciones: res.reduce((a, r) => a + (r.reparacion || 0) * F(r), 0),
    indemnizaciones: res.reduce((a, r) => a + (r.indemnizacion || 0) * F(r), 0), afectados: af.length, afectadosSinSeguro: af.filter(r => !r.indemnizacion).length };
}
