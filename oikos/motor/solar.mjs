// Motor 2 de Oikos · la energía renovable como sector (prototipo de Fable, 05/12/2026). Apagado de partida:
// parametros: { solar: { activa: true } } lo enciende. Con él encendido y sin acuerdos ni noticias, el motor da lo mismo.
//
// Lo que ya hay: las placas del ayuntamiento y la comunidad energética (fase6.mjs), que ahorran luz; y la senda del precio
// de la energía (recursos.mjs). Lo que falta, y pone esta capa, es la planta que vende la luz: quién pone el suelo, quién
// pone el capital y quién se queda la renta.
//   Acuerdo o noticia: { plantaSolar: { hectareas, suelo: "secano" | "huerta" | "cubiertas", promotor: "fuera" | "vecinos" } }
//   - «huerta»: campos de cítricos. La cooperativa confecciona menos. En la Huerta de València protegida la ley no lo permite
//     (Ley 5/2018, art. 24.3 [S11]): sirve como «¿y si…?» o para un pueblo fuera de ese ámbito.
//   - «secano»: suelo rústico sin cultivo de regadío. No toca a la cooperativa.
//   - «cubiertas»: naves del polígono. No ocupa suelo; no hay renta del suelo.
//   - promotor «fuera»: el beneficio sale del pueblo. «vecinos»: una cooperativa de vecinos pone el capital y cobra el beneficio.
// La capa no añade filas a la contabilidad. Usa lo que hay: la renta del suelo y el beneficio de los vecinos entran como
// rentas de capital de fuera (h.base.rentasCapital; fila «rentasCap»), la obra va a la constructora (est.obraEmpresas, con
// su ICIO) y el valor catastral sube (IBI). [PROTOTIPO: al integrarlo conviene una fila propia, «renta del suelo».]
export const P_SOLAR = {
  activa: false,
  haPorMW: 2,                 // hectáreas por megavatio de pico [EST; VERIFICAR con IDAE]
  m2CubiertaPorKWp: 6,        // [EST]
  horas: 1592,                // kWh al año por kWp en l'Horta Nord (el dato de fase6.mjs, PVGIS)
  inversionMW: 650000,        // € por MW en suelo [EST; VERIFICAR]; en cubierta, más
  inversionMWCubierta: 900000,
  autoconsumo: 0.6,           // cubiertas: parte de lo producido que se consume en el sitio [EST]
  precioMinoristaMWh: 150,    // lo que ahorra cada MWh autoconsumido: el precio que paga el consumidor (0,15 €/kWh, el de fase6.mjs) [EST]
  precioMWh: 63,              // precio medio del mercado diario en 2024 (CNMC) [S14]
  apuntamiento: 0.75,         // lo que cobra la solar frente al precio medio: produce cuando hay más sol y el precio es más bajo [EST; VERIFICAR con OMIE]
  canibalizacion: 0.02,       // el apuntamiento baja dos puntos al año mientras se instala más solar [EST]
  apuntamientoMin: 0.45,
  rentaSueloHa: 1800,         // € por hectárea y año que paga el promotor [EST; VERIFICAR: no hay estadística oficial]
  canonAgrarioHa: 1353,       // canon de arrendamiento de cítricos, España, 2024 (Ministerio de Agricultura) [S13]
  parteSueloVecinos: 0.5,     // el suelo, mitad de vecinos y mitad de gente de fuera (como en suelo.mjs, decisión de Jordi)
  oymMW: 9000,                // operación y mantenimiento, € por MW y año [EST]
  empleoMW: 0.1,              // empleos permanentes por MW [EST]: una planta de 10 MW, una persona
  parteObraLocal: 0.15,       // de la inversión, la obra civil que hace la constructora del pueblo [EST]
  valorCatastral: 0.5,        // valor catastral sobre la inversión [EST]
  canonObra: 0.02,            // canon municipal de una vez: 2 % del coste de la obra (Decreto-ley 14/2020 de la Generalitat, art. 38) [S12]. [PROTOTIPO: se enseña, no se cobra]
  costeCapital: 0.06,         // lo que pide el capital al año (interés y beneficio normal) [EST]
  interesPrestamo: 0.04,      // promotor «vecinos»: la cooperativa pide prestada toda la inversión fuera del pueblo, a este tipo [EST; SIMPLIFICADO]
  vida: 30,
  huertaHa: 200,
};

const clon = x => JSON.parse(JSON.stringify(x));
export function crearSolar(par = {}) { return { P: { ...clon(P_SOLAR), ...clon(par) }, plantas: [], apuntamiento: (par.apuntamiento ?? P_SOLAR.apuntamiento), historia: [] }; }

const agricultores = est => {
  const a = est.hogares.filter(h => h.personas.some(p => p.sector === "agricultura" && (p.situacion === "autonomo" || p.situacion === "pensionista" || p.edad >= 50)));
  return a.length ? a : est.hogares.filter(h => h.personas.some(p => p.sector === "agricultura"));
};

// una renta que llega de fuera a un hogar, en euros del año 1. El banco (fase4.mjs) separa las rentas de fuera («otrasRentas»)
// del interés de los depósitos: hay que sumarla en los dos sitios
function sumaRenta(h, d) {
  h.base = h.base || { otrasPrestaciones: 0, rentasCapital: 0, alquilerCobrado: 0 };
  h.base.rentasCapital = Math.max(0, h.base.rentasCapital + d);
  if (h.base.otrasRentas != null) h.base.otrasRentas = Math.max(0, h.base.otrasRentas + d);
}

// antes de las noticias del año. Devuelve piezas (ninguna hoy) y deja la planta en marcha
export function pasoSolar(est, noticias = [], acuerdos = {}) {
  const S = est.sol; if (!S) return [];
  const P = S.P;
  const pedidos = [...noticias.filter(n => n.tipo === "plantaSolar"), ...(acuerdos.plantaSolar ? [acuerdos.plantaSolar] : [])];
  for (const a of pedidos) {
    const cub = a.suelo === "cubiertas";
    const mw = a.mw ?? (cub ? (a.m2 || 0) / P.m2CubiertaPorKWp / 1000 : (a.hectareas || 0) / P.haPorMW);
    if (!(mw > 0)) continue;
    const ha = cub ? 0 : (a.hectareas ?? mw * P.haPorMW);
    const inversion = mw * (cub ? P.inversionMWCubierta : P.inversionMW);
    const pl = { anio: est.anio, mw, ha, suelo: a.suelo || "secano", promotor: a.promotor || "fuera", inversion, ilegalEnHuertaProtegida: a.suelo === "huerta" };
    // la obra: la parte civil la hace la constructora del pueblo el año que viene; paga ICIO
    est.obraEmpresas = (est.obraEmpresas || 0) + inversion * P.parteObraLocal * est.nivel;
    est.ayto.valorCatastral += inversion * P.valorCatastral;
    // el suelo: si es huerta, la cooperativa pierde esa fruta
    if (pl.suelo === "huerta") {
      const coop = est.empresas.find(e => e.id === "coop");
      const quedan = est.suelo && est.suelo.ha != null ? est.suelo.ha : P.huertaHa;
      if (coop && !coop.cerrada) coop.pedidos *= 1 - Math.min(0.95, ha / Math.max(1, quedan));
      if (est.suelo && est.suelo.ha != null) est.suelo.ha = Math.max(0, est.suelo.ha - ha);
    }
    // la renta del suelo (euros del año 1): a los hogares de agricultores, a partes iguales
    if (ha > 0) {
      const lista = agricultores(est), aVecinos = P.rentaSueloHa * ha * P.parteSueloVecinos;
      const n = lista.reduce((s, h) => s + (h.factor || 1), 0);
      pl.rentaVecinos = aVecinos; pl.hogaresSuelo = lista.length;
      for (const h of lista) { sumaRenta(h, aVecinos / n); h.rentaSolar = (h.rentaSolar || 0) + aVecinos / n; }
    }
    S.plantas.push(pl);
  }
  // el precio que cobra la solar: el de la energía (senda del mundo, real) por el apuntamiento, que baja con los años
  if (S.plantas.length) S.apuntamiento = Math.max(P.apuntamientoMin, S.apuntamiento - P.canibalizacion);
  // el beneficio de la planta de los vecinos: se reparte entre todos los hogares del pueblo a partes iguales el año siguiente
  const benVec = S.beneficioVecinosAnt || 0, benAnt = S.repartidoAnt || 0;
  if (benVec !== benAnt) {
    const n = est.hogares.reduce((s, h) => s + (h.factor || 1), 0), d = (benVec - benAnt) / n;
    for (const h of est.hogares) sumaRenta(h, d);
    S.repartidoAnt = benVec;
  }
  return [];
}

// al cerrar el año: la cuenta de las plantas. Todo en euros del año, por partes
export function informeSolar(est, r) {
  const S = est.sol; if (!S) return null;
  const P = S.P, energiaReal = r.precios.energia / r.nivel, k = est.idx.ipcAcum ?? r.nivel;
  let tot = { mw: 0, ha: 0, mwh: 0, ingresos: 0, rentaSuelo: 0, rentaSueloVecinos: 0, oym: 0, impuestos: 0, capital: 0, renta: 0, alPueblo: 0, empleo: 0 };
  let benVecinos = 0;
  for (const pl of S.plantas) {
    if (pl.anio > r.anio) continue;                              // el primer año es de obra
    const enMarcha = pl.anio < r.anio;
    const mwh = enMarcha ? pl.mw * P.horas : 0;
    const precio = P.precioMWh * energiaReal * S.apuntamiento * r.nivel;
    // en cubierta, lo que se consume en el sitio vale lo que ahorra (el precio al consumidor); el resto se vende
    const cub = pl.suelo === "cubiertas";
    const ingresos = cub ? mwh * (P.autoconsumo * P.precioMinoristaMWh * energiaReal * r.nivel + (1 - P.autoconsumo) * precio) : mwh * precio;
    const rentaSuelo = P.rentaSueloHa * pl.ha * k, oym = enMarcha ? P.oymMW * pl.mw * r.nivel : 0;
    const ibi = est.ayto.ibiTipo * pl.inversion * P.valorCatastral * (est.idx.catastro ?? 1);
    const capital = pl.inversion * (P.costeCapital + 1 / P.vida) * (enMarcha ? 1 : 0);      // interés, beneficio normal y reposición, a precios del año de la obra
    const renta = ingresos - rentaSuelo - oym - ibi - capital;                              // lo que queda por encima de lo normal: la renta
    const vec = pl.promotor === "vecinos";
    if (vec && enMarcha) benVecinos += Math.max(0, ingresos - rentaSuelo - oym - ibi - pl.inversion * (P.interesPrestamo + 1 / P.vida));   // lo que queda después de pagar el préstamo
    const alPueblo = rentaSuelo * P.parteSueloVecinos + ibi + (vec && enMarcha ? Math.max(0, ingresos - rentaSuelo - oym - ibi - pl.inversion * (P.interesPrestamo + 1 / P.vida)) : 0) + oym * 0.5;
    tot.mw += pl.mw; tot.ha += pl.ha; tot.mwh += mwh; tot.ingresos += ingresos; tot.rentaSuelo += rentaSuelo; tot.rentaSueloVecinos += rentaSuelo * P.parteSueloVecinos;
    tot.oym += oym; tot.impuestos += ibi; tot.capital += capital; tot.renta += renta; tot.alPueblo += alPueblo; tot.empleo += enMarcha ? pl.mw * P.empleoMW : 0;
  }
  S.beneficioVecinosAnt = benVecinos / (k || 1);                 // en euros del año 1: el motor lo pone al día con el IPC
  const inf = { anio: r.anio, apuntamiento: S.apuntamiento, precioMWh: P.precioMWh * energiaReal * S.apuntamiento * r.nivel, ...tot,
    quedaEnElPueblo: tot.ingresos > 0 ? tot.alPueblo / tot.ingresos : null,
    // comparación por hectárea: lo que vende una hectárea de placas y lo que paga de renta, frente al arrendamiento agrario
    porHa: tot.ha > 0 ? { ventas: tot.ingresos / tot.ha, rentaSuelo: tot.rentaSuelo / tot.ha, canonAgrario: P.canonAgrarioHa * k, empleo: tot.empleo / tot.ha } : null,
    plantas: S.plantas.map(p => ({ ...p })) };
  S.historia.push({ anio: r.anio, ingresos: tot.ingresos, renta: tot.renta });
  return inf;
}
