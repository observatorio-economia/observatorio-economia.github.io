// Motor 2 de Oikos · capa de comercio internacional (prototipo de Fable, 03/12/2026; en el motor desde el 03/12 por decisión
// de Jordi: «Sí, en el motor»; el foco es el desequilibrio). Encendida de partida (P.comercio.activo). Todas las cifras son
// [EST] salvo que se diga otra cosa. Añadidos de Claude (03/12): el exportador asume una parte del arancel; la naranja se
// mueve por precio y por cantidad; el registro trae las ventas por mercado, el saldo de bienes y el coste laboral relativo.
//
// Idea: ventaja absoluta de costes a escala de empresa, mercado por mercado (la competencia real a otra escala; el
// encargo cita a Shaikh, 2016, cap. 11 [VERIFICAR]). Cada empresa que vende fuera tiene cuatro mercados: España, el
// resto de la UE, Estados Unidos y el resto del mundo. En cada uno compara SU precio puesto allí con el de su competidor:
//   precio relativo = coste propio × tipo de cambio × (1 + arancel de allí)  /  coste del competidor
// - coste propio: la parte de trabajo sigue al salario de la empresa frente al salario de referencia de fuera (que sube
//   con la inflación de fuera más la productividad). El resto del coste (materias, energía) es igual para todos;
// - en España y la UE no hay arancel ni cambio, pero una parte de los competidores es de terceros países: su precio en
//   euros baja si sube el euro, si la UE les baja el arancel o si bajan sus costes;
// - la cuota de cada mercado se mueve despacio hacia su objetivo (objetivo = precio relativo ^ −σ): el primer año se
//   recorre una parte «v». Con σ = 2 y v = 0,38 el efecto del primer año es 0,76 y el de largo plazo 2
//   (Boehm, Levchenko y Pandalai-Nayar, 2023, AER: 0,76 a un año y cerca de 2 a los 7-10 años).
// Nada obliga a que la cuenta del pueblo con el exterior se equilibre: quien produce más caro pierde ventas y no hay
// ningún mecanismo que lo devuelva al punto de partida, salvo que cambien sus costes (salarios, técnica).
// Memoria: cuotas por mercado (q), tipo de cambio, aranceles, coste de los terceros, salario de referencia de fuera.
// De fuera (noticias): «euro», «arancel», «arancelUE», «competidor», «regulador».
import { noticiaExterior } from "./fase5.mjs";

export const P_COM = {
  activo: true,
  sigma: 2.0, v: 0.38,
  // Parte del arancel que asume el exportador bajando su precio (el resto lo paga el comprador de allí). En 2025, en
  // Estados Unidos: el 6 % de enero a agosto, el 8 % en septiembre y octubre y el 14 % en noviembre (Amiti, Flanagan,
  // Heise y Weinstein, Banco de la Reserva Federal de Nueva York, 12/02/2026; en el dosier de Fable). Aquí, el 10 %.
  absorbe: 0.10,
  productividadFuera: 0.009,   // los salarios de los competidores suben como la inflación de fuera más esto (así, sin noticias, no hay deriva)
  restoSigueDolar: 0.5,        // las monedas del «resto» (libra, otras) acompañan al dólar a medias
  // cooperativa (decisión de Jordi, 03/12: la naranja, «por precio y por cantidad»): de lo que pierde (o gana) frente a sus
  // competidores, la mitad le baja el precio y la otra mitad son kilos que las cadenas compran a otro país: menos jornales
  // de campaña en el almacén y fruta que se queda sin recoger (los socios no la cobran) [EST]
  flexPrecioCoop: 0.5,
  empresas: {
    // parteTrabajo: peso del trabajo en el coste. terceros: peso de los competidores de fuera de la UE en su mercado europeo.
    // propio: false = su coste propio ya lo compara la capa 1 (capital regulador); aquí solo cuentan arancel y cambio.
    // terceros (calibrado el 04/12): importaciones de fuera de la UE entre el consumo aparente de la UE (producción vendida
    // − exportaciones fuera + importaciones de fuera), 2023. Prodcom (Eurostat, DS-059358, UE-27) para la industria;
    // para la naranja, producción de la UE (apro_cpsh1) y comercio exterior en toneladas (Comext DS-045409, NC 0805 10).
    //   cajas de cartón ondulado (Prodcom 17211300): 559 M€ / (30.000 − 783 + 559) = 1,9 %
    //   bollería y pastelería (10711200): 337 / (30.600 − 2.194 + 337) = 1,2 %
    //   perfiles de aleación de aluminio (24422250) y puertas y ventanas de aluminio (25121050), juntos: 7,7 %
    //     (14,2 % los perfiles, sobre todo de China y Turquía; 2,0 % la carpintería)
    //   naranjas: 994 kt / (5.721 − 332 + 994) = 15,6 % (Sudáfrica, Egipto, Marruecos: fuera de temporada europea)
    fabrica:  { parteTrabajo: 0.14, terceros: 0.02, propio: false },
    bolleria: { parteTrabajo: 0.16, terceros: 0.01, propio: true },
    alu:      { parteTrabajo: 0.26, terceros: 0.08, propio: true },   // extrusión y carpintería
    logis:    { parteTrabajo: 0.32, terceros: 0.00, propio: true },
    coop:     { parteTrabajo: 0.10, terceros: 0.16, propio: true, modo: "precio" },   // Sudáfrica, Egipto, Marruecos, Turquía
  },
};

export function prepararComercio(est) {
  const C = est.P.comercio, q = {};
  for (const id of Object.keys(C.empresas)) q[id] = { esp: 1, ue: 1, eeuu: 1, resto: 1, idx: 1 };
  est.com = { E: 1, wFuera: 1, arancelUE: {}, costeTerceros: {}, q, registro: {}, absorbido: {}, sinVender: 0 };
}
// noticias propias. Devuelve true si la entiende.
//   { tipo: "euro", cambio }                 el euro sube (0,10) o baja frente al dólar
//   { tipo: "arancelUE", empresa, cambio }   la UE sube (o baja, negativo) el arancel a los competidores de terceros países de esa empresa
//   { tipo: "competidor", empresa, cambio }  los costes de esos competidores cambian (−0,10 = un 10 % más baratos)
//   { tipo: "regulador", rama, cambio }      el coste del capital regulador de una rama de la capa 1 cambia
export function noticiaComercio(est, n) {
  const c = est.com; if (!c) return false;
  if (n.tipo === "euro") { c.E *= 1 + n.cambio; return true; }
  if (n.tipo === "arancelUE") { c.arancelUE[n.empresa] = (c.arancelUE[n.empresa] ?? 1) * (1 + n.cambio); return true; }
  if (n.tipo === "competidor") { c.costeTerceros[n.empresa] = (c.costeTerceros[n.empresa] ?? 1) * (1 + n.cambio); return true; }
  if (n.tipo === "regulador") { const s = est.reg && est.reg.sectores[n.rama]; if (s && s.coste0) s.coste0 *= 1 + n.cambio; return true; }
  return false;
}
// cada año, después de las noticias y antes del plan de las empresas
export function pasoComercio(est) {
  const C = est.P.comercio, c = est.com, X = est.P.exterior;
  c.wFuera *= (1 + est.inflacionFuera) * (1 + C.productividadFuera);
  const reg = {};
  for (const [id, cfg] of Object.entries(C.empresas)) {
    const e = est.empresas.find(x => x.id === id), d = X.destinos[id]; if (!e || e.cerrada || !d) continue;
    const q = c.q[id];
    const lnc = cfg.propio ? cfg.parteTrabajo * Math.log((e.salIdx ?? est.idx.salario) / c.wFuera) : 0;
    const ar = dest => { const pe = (est.arancelesEmpresa || {})[dest] || {}; return pe[id] ?? (est.aranceles[dest] || 0); };
    const lnTerceros = cfg.terceros * (Math.log(c.E) - Math.log(c.arancelUE[id] ?? 1) - Math.log(c.costeTerceros[id] ?? 1));
    const rel = {
      esp: lnc + lnTerceros, ue: lnc + lnTerceros + Math.log(1 + ar("ue")),
      eeuu: lnc + Math.log(c.E) + Math.log(1 + ar("eeuu")),
      resto: lnc + C.restoSigueDolar * Math.log(c.E) + Math.log(1 + ar("resto")),
    };
    for (const m of Object.keys(rel)) q[m] += C.v * (Math.exp(-C.sigma * rel[m]) - q[m]);
    const w = { esp: 1 - d.exporta, ue: d.exporta * d.ue, eeuu: d.exporta * d.eeuu, resto: d.exporta * d.resto };
    const idx = w.esp * q.esp + w.ue * q.ue + w.eeuu * q.eeuu + w.resto * q.resto, f = idx / q.idx;
    if (cfg.modo === "precio") {
      if (Math.abs(f - 1) > 1e-9) {
        noticiaExterior(est, { tipo: "naranja", cambio: C.flexPrecioCoop * (f - 1) / X.parteCitricos });   // precio
        const fq = 1 + (1 - C.flexPrecioCoop) * (f - 1);                                                     // cantidad
        e.pedidos *= fq; est.idx.agro = (est.idx.agro ?? 1) * fq;
        c.sinVender = 1 - (1 - (c.sinVender ?? 0)) * fq;
      }
    } else e.pedidos *= f;
    q.idx = idx;
    // la parte del arancel que asume el exportador: baja el precio de lo que vende fuera (y su margen), no la cantidad
    const absorbe = C.absorbe * (w.ue * ar("ue") / (1 + ar("ue")) + w.eeuu * ar("eeuu") / (1 + ar("eeuu")) + w.resto * ar("resto") / (1 + ar("resto"))) / Math.max(1e-9, d.exporta);
    const antes = c.absorbido[id] ?? 0;
    if (Math.abs(absorbe - antes) > 1e-12) { e.precioFuera = (e.precioFuera ?? 1) * (1 - d.exporta * absorbe) / (1 - d.exporta * antes); c.absorbido[id] = absorbe; }
    const ventasMercado = Object.fromEntries(Object.keys(w).map(m => [m, (e.ventasFuera0 || 0) * w[m] / Math.max(1e-9, d.exporta) * q[m] / (q.idx || 1)]));
    reg[id] = { indice: idx, precioRelativo: Object.fromEntries(Object.entries(rel).map(([m, x]) => [m, Math.exp(x)])), cuotas: { esp: q.esp, ue: q.ue, eeuu: q.eeuu, resto: q.resto },
      peso: w, absorbe: d.exporta * absorbe, costeRelativo: Math.exp(cfg.propio ? cfg.parteTrabajo * Math.log((e.salIdx ?? est.idx.salario) / c.wFuera) : 0) };
  }
  // coste laboral unitario del pueblo frente al de fuera (índice, año 1 = 1): salarios del pueblo frente a los de fuera,
  // con la productividad de fuera ya dentro de wFuera. Es el indicador de la devaluación interna (dosier de Fable, parte 6)
  c.registro = { euro: c.E, salarioFuera: c.wFuera, empresas: reg, cluRelativo: est.idx.salario / c.wFuera, sinVender: c.sinVender ?? 0,
    aranceles: { ...(est.aranceles || {}) }, arancelesEmpresa: JSON.parse(JSON.stringify(est.arancelesEmpresa || {})) };
}
