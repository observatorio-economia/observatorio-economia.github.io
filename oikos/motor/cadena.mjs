// Motor 2 de Oikos · la cadena agroalimentaria (prototipo de Fable, 05/12/2026). Apagada de partida:
// parametros: { cadena: { activa: true } } la enciende. Con ella encendida y sin noticias, el motor da lo mismo que apagada.
//
// Idea. Hoy la comida «sube fuera» con la noticia precioFuera y no se sabe quién sube qué. Esta capa parte el precio de la
// cesta de comida en cuatro eslabones y deja que cada uno traslade a su ritmo lo que le sube al anterior:
//   campo → industria (o central de confección) → central de compras de la cadena → tienda (el súper del pueblo, franquicia)
// Dentro del pueblo están el campo (los socios de la cooperativa), una industria (la bollería) y la tienda. La industria
// grande y la central de la cadena están fuera: marcan el precio de cesión a la tienda y el precio de venta al público.
// La capa no mueve dinero por su cuenta. Traduce sus precios a piezas que el motor ya entiende:
//   precioFuera (alim)  lo que sube el precio de cesión, que es la parte «de fuera» del precio de la comida;
//   naranja             el precio en origen de los cítricos (cooperativa y renta de los socios);
//   costes, precioVenta la bollería: su materia prima y el precio que le pagan las cadenas.
// Por eso la contabilidad stock-flujo no cambia: no hay filas nuevas.
//
// Todos los índices son reales (1 = sube como la inflación de fuera). Fuentes en el dosier (§ 1): [S1]-[S7].
export const P_CADENA = {
  activa: false,
  // reparto del precio de venta sin IVA de la cesta, año 1 = 1 [EST]. Anclas: la distribución entera (central más tienda) se
  // queda el 23,4 % (margen bruto del comercio de alimentación, 2019-2021 [S5]); el súper del motor, el 24,5 %. El campo va del
  // 15 % (naranja [S1]) al 50 % (leche [S3]) y al 70 % (aceite [S2]). Aquí, una cesta media.
  partes: { campo: 0.30, industria: 0.385, central: 0.07, tienda: 0.245 },
  // beneficio neto de partida de cada eslabón, sobre lo que vende [S1-S3, S5]: el campo y la industria, casi nada
  margen: { campo: 0.02, industria: 0.03, central: 0.03, tienda: 0.025 },
  // energía (abonos, gasóleo, riego; hornos, frío) en los costes propios de cada eslabón [EST; VERIFICAR]
  energia: { campo: 0.20, industria: 0.08, central: 0.10 },
  energiaAutomatica: false,  // el motor ya pasa la energía al resto de precios al año siguiente (energiaIndirecta): encenderla contaría dos veces
  // lo que cada eslabón pasa al siguiente de una subida de sus costes, el primer año; el resto, a ese ritmo los años siguientes
  trasladoCampo: 0.5,        // el agricultor no fija el precio: pasa la mitad [EST]. Con la ley de la cadena aplicada, no vende por debajo del coste
  trasladoIndustria: 0.76,   // industria española, 2021-2022: 0,76 el primer año; completo a tres años [S6]
  subida: 0.9, bajada: 0.5,  // la central sube el precio al público deprisa y lo baja despacio [EST; VERIFICAR con la literatura de transmisión asimétrica]
  absorbeTienda: 0.4,        // el año que sube el precio de cesión, la tienda absorbe esta parte y la recupera al año siguiente (Jordi, 05/12: «como en 2023») [EST]
  ley: false,                // Ley 12/2013, art. 9.1.c y 12 ter [S4]: cada eslabón paga al anterior, al menos, su coste
  // el campo del pueblo: la renta del socio = precio − costes. Con la palanca 2 del motor, los costes son la mitad del precio
  palancaCosteAgricultor: 1,
  // la bollería del pueblo es «industria» de la cadena: sus costes y su precio se mueven como los de ese eslabón [EST]
  bolleria: { id: "bolleria" },
};

const clon = x => JSON.parse(JSON.stringify(x));

export function crearCadena(par = {}) {
  const P = { ...clon(P_CADENA), ...clon(par) };
  const p = P.partes, m = P.margen;
  // niveles de partida, en unidades de precio de venta al público sin IVA
  const pCampo = p.campo, pInd = p.campo + p.industria, pCes = pInd + p.central;
  return {
    P, anio: 1,
    // costes propios de cada eslabón (sin lo que compra al anterior)
    coste: { campo: pCampo * (1 - m.campo), industria: p.industria - m.industria * pInd, central: p.central - m.central * pCes },
    precio: { campo: pCampo, industria: pInd, cesion: pCes, pvp: 1 },
    objetivo: { campo: pCampo, industria: pInd, cesion: pCes },
    escasez: 1, escasezFin: [],          // sobreprecio en origen por falta de producto (se deshace cuando acaba)
    aprieta: { campo: 1, industria: 1 }, // poder de compra: lo que el comprador rebaja del precio del eslabón anterior
    extraCentral: 0,                     // margen de más (o de menos) que la central decide, en puntos del precio de cesión
    ley: P.ley, energiaAnt: null, historia: [],
  };
}

// Noticias que entiende (todas con tipo: "cadena"):
//   { eslabon: "campo", precio: 0.30, dura: 1, producto: "todos" | "citricos" | "otros" }   falta producto en origen: el precio en el campo sube un 30 % un año
//   { eslabon: "campo" | "industria" | "central", coste: 0.25 }      suben los costes propios de ese eslabón
//   { eslabon: "central", aprieta: "campo" | "industria", cambio: -0.05 }   la cadena paga un 5 % menos al eslabón anterior
//   { eslabon: "central", margen: 0.01 }                             la cadena sube (o baja) su margen un punto del precio de cesión
//   { ley: true | false }                                            se aplica (o no) la ley de la cadena
// Devuelve las piezas del año para el motor. «energia»: subida real del precio de la energía este año (noticias precioFuera de energía).
export function piezasCadena(est, noticias = []) {
  const C = est.cad; if (!C) return [];
  const P = C.P, piezas = [], ant = clon(C.precio);
  C.anio = est.anio;
  let dCoste = { campo: 0, industria: 0, central: 0 }, citricos = 0;
  // la energía de este año encarece los costes propios de cada eslabón
  const dEnergia = noticias.filter(n => n.tipo === "precioFuera" && n.grupo === "energia").reduce((a, n) => a + n.subida, 0);
  if (P.energiaAutomatica) for (const k of ["campo", "industria", "central"]) dCoste[k] += P.energia[k] * dEnergia;
  // sobreprecios por escasez que acaban este año
  for (const f of C.escasezFin.filter(f => f.anio === C.anio)) { C.escasez /= f.factor; if (f.citricos) citricos += 1 / f.factor - 1; }
  C.escasezFin = C.escasezFin.filter(f => f.anio !== C.anio);
  for (const n of noticias) {
    if (n.tipo !== "cadena") continue;
    if (n.ley != null) C.ley = !!n.ley;
    if (n.coste && dCoste[n.eslabon] != null) dCoste[n.eslabon] += n.coste;
    if (n.eslabon === "campo" && n.precio) {
      const f = 1 + n.precio, conCitricos = (n.producto || "todos") !== "otros", parte = n.producto === "citricos" ? 0.1 : 1;   // los cítricos, una décima parte de la cesta [EST]
      const fCesta = 1 + n.precio * parte;
      C.escasez *= fCesta; if (conCitricos) citricos += n.precio;
      if (n.dura) C.escasezFin.push({ anio: C.anio + n.dura, factor: fCesta, citricos: conCitricos ? f : 0 });
    }
    if (n.eslabon === "central" && n.aprieta && C.aprieta[n.aprieta] != null) { C.aprieta[n.aprieta] *= 1 + n.cambio; if (n.aprieta === "campo") citricos += n.cambio; }
    if (n.eslabon === "central" && n.margen) C.extraCentral += n.margen;
  }
  // ---- 1. campo: el coste sube entero; el precio, solo una parte (no lo fija el agricultor)
  const c0 = C.coste.campo; C.coste.campo *= 1 + dCoste.campo;
  C.objetivo.campo *= 1 + P.trasladoCampo * dCoste.campo;
  const libre = C.objetivo.campo * C.escasez * C.aprieta.campo;
  let pCampo = libre, suelo = false;
  if (C.ley && pCampo < C.coste.campo) { pCampo = C.coste.campo; suelo = true; }       // ley de la cadena: no por debajo del coste
  const sueloAnt = C.sueloFactor ?? 1; C.sueloFactor = pCampo / libre;
  const dCampoPrecio = pCampo / ant.campo - 1;
  C.precio.campo = pCampo;
  const costeIndAnt = ant.campo + C.coste.industria;
  // ---- 2. industria: materias del campo más costes propios más su margen normal; traslada 0,76 del hueco cada año
  C.coste.industria *= 1 + dCoste.industria;
  const m = P.margen;
  const costeInd = C.precio.campo + C.coste.industria;
  C.objetivo.industria = costeInd / (1 - m.industria);
  let pInd = ant.industria + P.trasladoIndustria * (C.objetivo.industria - ant.industria);
  pInd *= C.aprieta.industria / (C.aprietaAnt ?? 1); C.aprietaAnt = C.aprieta.industria;
  if (C.ley && pInd < costeInd) pInd = costeInd;
  C.precio.industria = pInd;
  // ---- 3. central de la cadena: precio de cesión a la tienda. Sube deprisa y baja despacio
  C.coste.central *= 1 + dCoste.central;
  C.objetivo.cesion = (C.precio.industria + C.coste.central) / (1 - m.central - C.extraCentral);
  const hueco = C.objetivo.cesion - ant.cesion;
  C.precio.cesion = ant.cesion + (hueco >= 0 ? P.subida : P.bajada) * hueco;
  // ---- 4. tienda: el contrato de franquicia le deja un porcentaje del precio al público. El precio lo pone la central
  C.precio.pvp = C.precio.cesion / (1 - P.partes.tienda);
  // ---- piezas para el motor
  const dCes = C.precio.cesion / ant.cesion - 1;
  if (Math.abs(dCes) > 1e-12) piezas.push({ tipo: "precioFuera", grupo: "alim", subida: dCes, deLaCadena: true });
  // el campo del pueblo: el precio de los cítricos en origen y los costes del agricultor
  const dCit = (1 + citricos + P.trasladoCampo * dCoste.campo) * C.sueloFactor / sueloAnt - 1;
  if (Math.abs(dCit) > 1e-12) piezas.push({ tipo: "naranja", cambio: dCit, deLaCadena: true });
  if (Math.abs(dCoste.campo) > 1e-12) piezas.push({ tipo: "costeAgricultor", cambio: dCoste.campo, deLaCadena: true });
  // la bollería del pueblo: le sube la materia prima y cobra lo que la industria consigue trasladar
  const B = P.bolleria, e = est.empresas.find(x => x.id === B.id);
  if (e && !e.cerrada) {
    const dInd = C.precio.industria / ant.industria - 1;
    // sus costes que no son sueldos (compras y fijos) suben como los de la industria de la cadena: materias del campo y costes propios
    const dCosteInd = (C.precio.campo + C.coste.industria) / costeIndAnt - 1;
    if (Math.abs(dCosteInd) > 1e-12) piezas.push({ tipo: "costes", empresa: B.id, cv: (e.cv + e.cf / (e.q0 || e.ventas)) * dCosteInd, deLaCadena: true });
    if (Math.abs(dInd) > 1e-12) piezas.push({ tipo: "precioVenta", empresa: B.id, cambio: dInd, deLaCadena: true });
  }
  C.dAnio = { coste: dCoste, campo: dCampoPrecio, industria: C.precio.industria / ant.industria - 1, cesion: dCes, pvp: C.precio.pvp / ant.pvp - 1, suelo };
  return piezas;
}

// la pieza propia: los costes del agricultor suben y su renta baja (el motor la aplica a idx.agro)
export function aplicarCosteAgricultor(est, n) {
  const P = est.cad ? est.cad.P : P_CADENA;
  est.idx.agro = (est.idx.agro ?? 1) * Math.max(0.2, 1 - P.palancaCosteAgricultor * n.cambio);
}

// al cerrar el año: lo que se enseña. Reparto de cada 100 € de comida (sin IVA) y margen de cada eslabón
export function informeCadena(est, r) {
  const C = est.cad; if (!C) return null;
  const p = C.precio, c = C.coste, P = C.P;
  const ben = { campo: p.campo - c.campo, industria: p.industria - p.campo - c.industria, central: p.cesion - p.industria - c.central };
  const tiendas = r.empresas.filter(e => e.mercado === "alimentacion" && !e.cerrada);
  const sup = r.empresas.find(e => e.id === "super");
  const de100 = { campo: 100 * p.campo / p.pvp, industria: 100 * (p.industria - p.campo) / p.pvp, central: 100 * (p.cesion - p.industria) / p.pvp, tienda: 100 * (p.pvp - p.cesion) / p.pvp };
  // el súper del pueblo, por cada 100 € que vende: lo que paga a la cadena, lo que se queda en sueldos, en costes fijos y en beneficio
  const s100 = sup && sup.ventas > 0 ? { aLaCadena: 100 * sup.compras / sup.ventas, sueldos: 100 * sup.personal / sup.ventas, fijos: 100 * sup.fijos / sup.ventas, beneficio: 100 * sup.beneficio / sup.ventas } : null;
  const inf = {
    anio: r.anio, ley: C.ley,
    precio: { ...p }, cambio: C.dAnio || null,
    margen: { campo: ben.campo / p.campo, industria: ben.industria / p.industria, central: ben.central / p.cesion, tienda: sup ? sup.margen : null },
    beneficioPor100: { campo: 100 * ben.campo / p.pvp, industria: 100 * ben.industria / p.pvp, central: 100 * ben.central / p.pvp, tienda: sup ? (p.pvp - p.cesion) / p.pvp * 100 * (sup.beneficio / Math.max(1, sup.ventas - sup.compras)) : null },
    de100, super100: s100,
    rentaSocios: est.idx.agro ?? 1,
    ventasTiendasPueblo: tiendas.reduce((a, e) => a + e.ventas, 0),
  };
  C.historia.push({ anio: r.anio, precio: { ...p }, margen: inf.margen });
  return inf;
}
