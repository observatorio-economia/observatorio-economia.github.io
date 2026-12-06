// Ampliaciones del motor para las SA (05/12; Jordi: «añade todo y haz que sea coherente con el resto del motor»).
// Cada una con su saber básico. Interruptor común: P.ampliaciones.activa (la web lo enciende). Todo lo que mueve dinero pasa por
// filas de la contabilidad (contabilidad.mjs): «estafas», «criptoCompra», «criptoVenta». Lo demás son indicadores.
//   1. Migración visible (SA 9, E13): de dónde llega cada hogar nuevo y en qué trabaja; los recién llegados de fuera de España
//      entran más en la economía sumergida (sumergida.mjs). Noticias «regularizacion» y «temporeros».
//   2. El pueblo gemelo (SA 9, E1 y E2): un pueblo de la zona de Tánger, donde van los proveedores de la automoción. Cuenta
//      satélite: sueldo, empleo y renta por persona frente al pueblo; converge despacio. No mueve dinero del pueblo.
//   3. Plataformas (SA 4, E5): repartidores que trabajan como autónomos para una plataforma (de fuera); la «ley rider» los pasa a
//      asalariados. Los pisos turísticos ya estaban (fase3.mjs): noticia «plataforma-pisos».
//   4. Bienestar (SA 5, C6): un índice del pueblo además de la renta (renta mediana, paro, pobreza, salud, escuela, vivienda, aire).
//   5. Expectativas y sesgos (SA 2, A11 y A23): «adelantar la compra» si se espera que algo suba (este año se compra más y el que
//      viene menos) y la euforia de la vivienda («todo el mundo compra»: las expectativas de la fase 3 suben un tiempo).
//   6. Criptomonedas y ciberseguridad (SA 10, C17): estafa por internet a algunos hogares; criptomonedas de moda que luego se hunden.
export const P_AMPL = {
  activa: false,
  // Comunitat Valenciana, 2024 (INE, Estadística de Migraciones y Cambios de Residencia): 193.335 llegadas del extranjero (el 92,1 %,
  // extranjeros) y 60.820 de otras comunidades: del extranjero, el 76 %. Por país: Colombia 30.628, Marruecos 13.921, Ucrania 13.688; el
  // resto (119.779) se reparte aquí entre otros países frecuentes [EST: ilustrativo, sin cifra por país comprobada].
  migracion: { deFuera: 0.76, sumergidaLlegados: 0.25, anios: 3,
    paises: [["Colombia", 30628], ["Marruecos", 13921], ["Ucrania", 13688], ["Venezuela", 20000], ["Rumanía", 20000], ["Argentina", 20000], ["Italia", 20000], ["Honduras", 20000], ["Pakistán", 19779]] },
  // Renta por persona en paridad de poder de compra, 2025 (Banco Mundial, dólares internacionales constantes de 2021): Marruecos 9.495,
  // España 49.318: 0,19. Salario mínimo de la industria de Marruecos (SMIG), 2025: 17,10 dírhams la hora (decreto 2.24.1122), unos
  // 3.270 al mes con 191 horas [CÁLC]; a unos 10,8 dírhams por euro [VERIFICAR el cambio], unos 300 € al mes. El sueldo mediano de la
  // fábrica, 1,3 veces el mínimo [EST]: unos 4.800 € al año. Crecimientos [EST].
  gemelo: { nombre: "un pueblo de la zona de Tánger (Marruecos)", sueldo0: 4800, rentaRel0: 0.19, empleoAuto0: 400, crecimientoReal: 0.035, crecimientoRealPueblo: 0.012 },
  plataformas: { sueldoRider: 0.85 },                                     // lo que saca un repartidor, en salarios mínimos [EST]
};
const fijo = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
export const amplActiva = est => !!(est.P.ampliaciones && est.P.ampliaciones.activa);
const PA = est => ({ ...P_AMPL, ...est.P.ampliaciones });
export function prepararAmpliaciones(est) {
  if (!amplActiva(est)) return;
  const G = PA(est).gemelo;
  est.ampl = { gemelo: { sueldo: G.sueldo0, rentaRel: G.rentaRel0, empleoAuto: G.empleoAuto0, deslocalizados: 0 }, adelanto: null, cripto: { moda: null, hundimiento: null },
    estafa: null, regulariza: null, llegadas: [] };
}
// ---------------------------------------------------------------- 1. migración
export function origenLlegada(est, h) {
  if (!est.ampl) return;
  const M = PA(est).migracion, de = fijo(h.id + "|origen") < M.deFuera;
  const tot = M.paises.reduce((a, [, w]) => a + w, 0); let u = fijo(h.id + "|pais") * tot, pais = M.paises[0][0];
  for (const [nombre, w] of M.paises) { if (u < w) { pais = nombre; break; } u -= w; }
  h.origen = de ? pais : "otro pueblo de España";
  // los recién llegados de fuera de España: más trabajo sin contrato los primeros años (sin papeles o sin red)
  if (de && est.sumergida) h.personas.forEach((p, i) => { if (p.situacion === "asalariado" && p.lugar === "fuera" && !p.empresa && fijo(h.id + "|sum|" + i) < M.sumergidaLlegados) p.sumergido = true; });
  est.ampl.llegadas.push({ anio: est.anio, id: h.id, origen: h.origen, personas: h.personas.length, sectores: h.personas.filter(p => p.sector).map(p => p.sector) });
}
function resumenMigracion(est) {
  const nuevos = est.ampl.llegadas.filter(x => x.anio === est.anio), todos = est.hogares.filter(h => h.llegado);
  const pob = est.hogares.reduce((a, h) => a + h.personas.length, 0), deFuera = todos.filter(h => h.origen && h.origen !== "otro pueblo de España");
  const porPais = {}; for (const x of nuevos) porPais[x.origen] = (porPais[x.origen] || 0) + x.personas;
  const sectores = {}; for (const x of nuevos) for (const s of x.sectores) sectores[s] = (sectores[s] || 0) + 1;
  return { llegan: nuevos.length, personasLlegan: nuevos.reduce((a, x) => a + x.personas, 0), porPais, sectores,
    residentesLlegados: todos.reduce((a, h) => a + h.personas.length, 0), parteLlegados: pob ? todos.reduce((a, h) => a + h.personas.length, 0) / pob : 0,
    deFueraDeEspana: deFuera.reduce((a, h) => a + h.personas.length, 0) };
}
// ---------------------------------------------------------------- 2. el pueblo gemelo
function pasoGemelo(est) {
  const g = est.ampl.gemelo, G = PA(est).gemelo, ipc = est.ipc ?? 0.02;
  g.sueldo *= (1 + G.crecimientoReal) * (1 + ipc * 0.8);                     // converge: crece más deprisa en términos reales
  g.rentaRel = Math.min(1, g.rentaRel * (1 + G.crecimientoReal) / (1 + G.crecimientoRealPueblo));
  g.sueldoPueblo = est.historia && est.historia.length ? null : null;
}
// ---------------------------------------------------------------- noticias
export function noticiaAmpl(est, n) {
  const A = est.ampl; if (!A) return false;
  switch (n.tipo) {
    case "regularizacion": { const ll = est.hogares.filter(h => h.llegado && h.origen && h.origen !== "otro pueblo de España"); let k = 0;
      ll.forEach(h => h.personas.forEach(p => { if (p.sumergido) { delete p.sumergido; k++; } })); A.regulariza = { anio: est.anio, personas: k }; return true; }
    case "temporeros": return true;   // la campaña de la naranja: la cooperativa contrata gente de fuera unos meses (lo lleva la noticia de pedidos que la acompañe)
    case "deslocalizacion": { const x = n.empleos ?? 0; A.gemelo.empleoAuto += x; A.gemelo.deslocalizados += x; return true; }
    case "plataformaReparto": { const P = PA(est).plataformas; let k = 0, max = n.personas ?? 10;
      for (const h of est.hogares) for (const p of h.personas) { if (k >= max) break; if (p.situacion === "parado" && p.edad >= 18 && p.edad <= 35) {
        const w = P.sueldoRider * est.idx.smi; Object.assign(p, { situacion: "autonomo", sector: "reparto", lugar: "fuera", alta: est.anio, ingresoBase: w / est.idx.salario, ingreso: w, rider: true }); delete p.paro; k++; } }
      A.riders = (A.riders || 0) + k; return true; }
    case "leyRider": { let k = 0; for (const h of est.hogares) for (const p of h.personas) if (p.rider && p.situacion === "autonomo") {
        Object.assign(p, { situacion: "asalariado", sector: "logistica", lugar: "fuera", contrato: "temporal", alta: est.anio, ingresoBase: p.ingresoBase / 0.85 * 0.95 }); p.ingreso = p.ingresoBase * est.idx.salario; delete p.rider; k++; }
      A.riders = 0; A.leyRider = { anio: est.anio, personas: k }; return true; }
    case "adelantarCompra": A.adelanto = { anio: est.anio, grupo: n.grupo || "resto", parte: n.parte ?? 0.1, devuelve: true }; return true;
    case "euforia": if (est.viv) est.viv.euforia = { hasta: est.anio + (n.anios ?? 2), extra: n.extra ?? 0.03 }; return true;
    case "estafa": A.estafa = { anio: est.anio, parte: n.parte ?? 0.03, importe: n.importe ?? 2500 }; return true;
    case "criptoModa": A.cripto.moda = { anio: est.anio, parte: n.parte ?? 0.06, importe: n.importe ?? 1500 }; return true;
    case "criptoHundimiento": A.cripto.hundimiento = { anio: est.anio, cambio: n.cambio ?? -0.7 }; return true;
    default: return false;
  }
}
// ---------------------------------------------------------------- en cada hogar: gasto adelantado y movimientos de capital
export function gastoAdelantado(est, h, gasto) {
  const A = est.ampl; if (!A || !A.adelanto) return 0;
  const ad = A.adelanto, g = ad.grupo;
  if (gasto[g] == null) return 0;
  if (ad.anio === est.anio) { const x = gasto[g] * ad.parte; gasto[g] += x; return x; }               // se compra antes de que suba
  if (ad.anio === est.anio - 1) { const x = -Math.min(gasto[g] * ad.parte / (1 + ad.parte), gasto[g] * 0.5); gasto[g] += x; return x; }   // y el año siguiente se compra menos
  return 0;
}
export function capitalHogar(est, h) {
  const A = est.ampl, out = { estafa: 0, criptoCompra: 0, criptoVenta: 0 };
  if (!A) return out;
  const k = est.idx.ipcAcum;
  if (A.estafa && A.estafa.anio === est.anio && fijo(h.id + "|estafa|" + est.anio) < A.estafa.parte) out.estafa = Math.min(A.estafa.importe * k, Math.max(0, h.depositos));
  if (A.cripto.moda && A.cripto.moda.anio === est.anio && !h.cripto && h.personas.some(p => p.edad >= 18 && p.edad <= 40) && fijo(h.id + "|cripto") < A.cripto.moda.parte) {
    out.criptoCompra = Math.min(A.cripto.moda.importe * k, Math.max(0, h.depositos)); }
  if (A.cripto.hundimiento && A.cripto.hundimiento.anio === est.anio && h.cripto > 0) out.criptoVenta = h.cripto * (1 + A.cripto.hundimiento.cambio);   // venden lo que queda
  return out;
}
export function anotarCapital(h, c, simular) { if (simular) return; if (c.criptoCompra) h.cripto = (h.cripto || 0) + c.criptoCompra; if (c.criptoVenta) h.cripto = 0; }
// ---------------------------------------------------------------- el año
export function cierreAmpliaciones(est, r) {
  if (!est.ampl) return null;
  pasoGemelo(est);
  const A = est.ampl, g = A.gemelo, S = f => r.hogares.reduce((a, x) => a + (f(x) || 0) * (x.factor || 1), 0);
  const salPueblo = (() => { const xs = est.hogares.flatMap(h => h.personas).filter(p => p.situacion === "asalariado" && p.ingreso > 0).map(p => p.ingreso).sort((a, b) => a - b); return xs.length ? xs[Math.floor(xs.length / 2)] : 0; })();
  // bienestar (C6): cada parte frente al año 1 (100 = como en 2025); la renta, en euros de 2025
  const b0 = est.bienestar0 || (est.bienestar0 = null);
  const partes = { renta: (r.renta.medianaUC || 0) / r.nivel, empleo: 1 - (r.pueblo.tasaParo || 0), sinPobreza: 1 - (r.renta.pobreza || 0),
    salud: r.fiscal && r.fiscal.estadoDe ? r.fiscal.estadoDe.salud ?? 1 : 1, escuela: r.fiscal && r.fiscal.estadoDe ? r.fiscal.estadoDe.escuela ?? 1 : 1,
    vivienda: 1 - Math.min(0.9, r.viv ? r.viv.esfuerzoMedioInquilinos || 0 : 0), aire: r.ambiente && r.ambiente.emisiones ? 1 / Math.max(1e-9, r.ambiente.emisiones / r.pueblo.habitantes) : 1 };
  if (!est.bienestar0) est.bienestar0 = partes;
  const ind = Object.fromEntries(Object.entries(partes).map(([k, v]) => [k, est.bienestar0[k] ? 100 * v / est.bienestar0[k] : 100]));
  const pibPer = r.flujo && r.flujo.pibPueblo ? r.flujo.pibPueblo / r.nivel / r.pueblo.habitantes : null;
  if (est.pib0 == null && pibPer) est.pib0 = pibPer;
  return {
    migracion: resumenMigracion(est),
    gemelo: { nombre: PA(est).gemelo.nombre, sueldo: g.sueldo, sueldoPueblo: salPueblo, sueldoRelativo: salPueblo ? g.sueldo / salPueblo : null, rentaRelativa: g.rentaRel, empleoAutomocion: g.empleoAuto, deslocalizados: g.deslocalizados },
    plataformas: { riders: A.riders || 0, leyRider: A.leyRider || null, pisosTuristicos: r.viv ? r.viv.turisticas : null },
    bienestar: { indice: Object.values(ind).reduce((a, b) => a + b, 0) / Object.keys(ind).length, partes: ind, pibPorPersona: pibPer && est.pib0 ? 100 * pibPer / est.pib0 : null },
    expectativas: { adelanto: A.adelanto && A.adelanto.anio >= est.anio - 1 ? A.adelanto : null, euforia: est.viv && est.viv.euforia && est.viv.euforia.hasta >= est.anio ? est.viv.euforia : null },
    cripto: { estafas: S(x => x.estafa), compran: r.hogares.filter(x => x.criptoCompra > 0).length, compras: S(x => x.criptoCompra), ventas: S(x => x.criptoVenta), enCripto: est.hogares.reduce((a, h) => a + (h.cripto || 0), 0) },
    regularizacion: A.regulariza && A.regulariza.anio === est.anio ? A.regulariza : null,
  };
}
