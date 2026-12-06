// Recursos naturales en el pueblo (propuesta de Fable, 04/12/2026). Segunda pieza de la capa del mundo: el mundo marca,
// el pueblo recibe. Lee las series de series-mundo-recursos.json (las calcula mundo-recursos.mjs una sola vez) y cada año
//   1) devuelve piezas que el motor YA entiende (precioFuera y costes): no hay que tocar motor.mjs para los precios;
//   2) devuelve un informe con los indicadores nuevos (energía del mundo, tasa de retorno, minerales, huella de materiales).
// No hay sorteos: la misma partida da siempre lo mismo.
// Claves [M…]: fuentes del dosier (dosier-recursos-medeas-fable-oikos-2026-12-04.md, § Fuentes). [CÁLC], [EST] y
// [VERIFICAR] como en el resto del motor.
import { SERIES_MUNDO } from "./series-mundo-recursos.mjs";

export const P_REC = {
  anioBase: 2025,                 // el año 1 del motor
  // --- Energía en los costes de las empresas: compras de energía por euro vendido (España, 2019, tabla de destino a precios
  // básicos; Eurostat naio_10_cp1610) [M16, CÁLC]. [carburantes y otros derivados del petróleo, electricidad y gas]
  energiaEnCostes: {
    envases: [0.0028, 0.0590],        // C17 papel y cartón
    alimentaria: [0.0019, 0.0183],    // C10-C12
    aluminio: [0.0029, 0.0162],       // C25 productos metálicos
    logistica: [0.0290, 0.0163],      // mitad H49 (transporte por carretera) y mitad H52 (almacén) [EST el reparto]
    citricos: [0.0054, 0.0088],       // G46 comercio al por mayor
    construccion: [0.0036, 0.0031],   // F
    alimentacion: [0.0005, 0.0286], pan: [0.0005, 0.0286], farmacia: [0.0005, 0.0286], comercio: [0.0005, 0.0286], carburante: [0.0005, 0.0286],   // G47
    bares: [0.0008, 0.0269],          // I hostelería
    taller: [0.0005, 0.0286],         // sin dato propio: como el comercio [EST]
    residencia: [0.0017, 0.0252],     // Q87-Q88
    banca: [0, 0.0003],               // K64
    servicios: [0.0006, 0.0091],      // M69-M70
  },
  energiaEnCostesOtros: [0.0076, 0.0208],   // toda la economía
  // --- Huella de materiales de los hogares: kg de materias primas (en equivalentes de materias primas) por euro de 2025
  // gastado, con IVA. UE-27, 2022 (Eurostat env_ac_rmefd) entre el gasto de los hogares por producto (naio_10_cp1610),
  // pasado a precios de comprador con la tabla de España y a euros de 2025 con el IAPC [M17, M16, M13, CÁLC]
  kgPorEuro: { alim: 0.73, energia: 0.80, transporte: 0.37, hosteleria: 0.24, resto: 0.33 },
  // de qué está hecha: biomasa, minerales metálicos, minerales no metálicos, combustibles fósiles [M17, CÁLC]
  composicion: {
    alim: [0.76, 0.03, 0.11, 0.11], energia: [0.09, 0.04, 0.14, 0.73], transporte: [0.05, 0.14, 0.17, 0.65],
    hosteleria: [0.51, 0.06, 0.22, 0.21], resto: [0.15, 0.16, 0.42, 0.28],
  },
  // --- Minerales que pide el pueblo (indicador; no frena nada)
  // kg por kW de placas: silicio fijo sobre cubierta, tabla de materiales de MEDEAS (kg por MW ÷ 1.000) [M3]
  placas: { aluminio: 16, cobre: 2.2, plata: 0.0467, estano: 0.463 },
  // kg por coche eléctrico, solo la batería: MEDEAS usa una batería de litio y manganeso de 80 kW (kg por MW × 0,08) [M3, CÁLC]
  cocheElectrico: { aluminio: 40, cobre: 23.1, litio: 2.75, manganeso: 130.5 },
  cochesPorHabitante: 0.55,       // turismos por habitante en España: 550 por mil en 2025 (Eurostat, road_eqs_carhab, comprobado el 04/12)
  // carpintería de aluminio: parte de las ventas que es aluminio y precio del perfil [EST]; 4 t de bauxita por t de aluminio [M6]
  aluParteVentas: 0.15, aluEurosPorKg: 4, bauxitaPorAluminio: 4,
};

const SERIES = SERIES_MUNDO;

export function crearRecursos({ escenario = "comoHastaAhora", parametros = {}, series = SERIES } = {}) {
  if (!series[escenario]) throw new Error(`Escenario del mundo desconocido: ${escenario}`);
  // (04/12, al meterlo en el motor) la serie no se guarda en el estado del pueblo, que se copia cada año: se lee de SERIES
  return { P: { ...P_REC, ...parametros }, escenario, nombre: series[escenario].nombre, limpioAnt: null, kWpAnt: 0 };
}

const serieDe = rec => SERIES[rec.escenario].serie;
const fila = (rec, anioReal) => { const S = serieDe(rec); return S[Math.min(S.length - 1, Math.max(0, anioReal - S[0].anio))]; };

// Piezas para el año «anioReal» (el que el motor va a calcular): lo que cambian los precios reales de la energía entre el
// año anterior y este. carburanteEnTransporte es P.carburanteEnTransporte del motor (0,25).
// «empresas» es la lista del año anterior (r.empresas): id y mercado.
export function piezasRecursos(rec, anioReal, { empresas = [], carburanteEnTransporte = 0.25 } = {}) {
  const a = fila(rec, anioReal - 1).pueblo, b = fila(rec, anioReal).pueblo;
  const dCarb = b.carburante / a.carburante - 1, dEner = b.energia / a.energia - 1, piezas = [];
  if (Math.abs(dEner) > 1e-9) piezas.push({ tipo: "precioFuera", grupo: "energia", subida: dEner, sinCarburante: true });
  if (Math.abs(dCarb) > 1e-9) piezas.push({ tipo: "precioFuera", grupo: "transporte", subida: carburanteEnTransporte * dCarb });
  for (const e of empresas) {
    if (e.cerrada) continue;
    const [carb, luz] = rec.P.energiaEnCostes[e.mercado] || rec.P.energiaEnCostesOtros;
    const cv = carb * dCarb + luz * dEner;                                    // € de más por € vendido
    if (Math.abs(cv) > 1e-9) piezas.push({ tipo: "costes", empresa: e.id, cv, energia: true });
  }
  return piezas;
}

// Informe del año: lo que ve el alumnado. r = est.historia[i] del motor (año ya calculado).
export function informeRecursos(rec, r, anioReal) {
  const P = rec.P, f = fila(rec, anioReal), hab = r.pueblo.habitantes;
  // huella de materiales: gasto real de cada grupo × kg por euro
  const porGrupo = {}; let kg = 0; const clases = [0, 0, 0, 0];
  for (const g of Object.keys(P.kgPorEuro)) {
    const k = r.gasto.porGrupo[g] / r.precios[g] * P.kgPorEuro[g]; porGrupo[g] = k / 1e3; kg += k;
    P.composicion[g].forEach((p, i) => { clases[i] += k * p; });
  }
  // minerales que pide el pueblo este año
  const amb = r.ambiente || {}, limpio = amb.limpio ?? 0, kWp = (amb.kWp || 0);
  const coches = rec.limpioAnt == null ? 0 : Math.max(0, limpio - rec.limpioAnt) * P.cochesPorHabitante * hab;
  const kWnuevos = Math.max(0, kWp - rec.kWpAnt * (1 - 1 / 25));
  rec.limpioAnt = limpio; rec.kWpAnt = kWp;
  const alu = r.empresas.find(e => e.id === "alu");
  const aluKg = alu && !alu.cerrada ? alu.ventas / r.nivel * P.aluParteVentas / P.aluEurosPorKg : 0;
  const pide = {
    aluminio: aluKg + kWnuevos * P.placas.aluminio + coches * P.cocheElectrico.aluminio,
    cobre: kWnuevos * P.placas.cobre + coches * P.cocheElectrico.cobre,
    litio: coches * P.cocheElectrico.litio,
    plata: kWnuevos * P.placas.plata,
    manganeso: coches * P.cocheElectrico.manganeso,
  };
  const informe = {
    anio: anioReal, escenario: rec.nombre,
    mundo: {
      petroleo: f.petroleo, gas: f.gas, carbon: f.carbon, uranio: f.uranio, tre: f.tre, sobrecosteTRE: f.sobrecosteTRE,
      minerales: f.minerales,
    },
    precios: { carburante: f.pueblo.carburante, energia: f.pueblo.energia },   // precio real, 2025 = 1
    huellaMateriales: {
      toneladas: kg / 1e3, porHabitante: kg / 1e3 / hab, porGrupo,
      porClase: { biomasa: clases[0] / 1e3, metales: clases[1] / 1e3, noMetalicos: clases[2] / 1e3, fosiles: clases[3] / 1e3 },
    },
    mineralesPueblo: { kg: pide, cochesElectricosNuevos: coches, kWpNuevos: kWnuevos, bauxita: pide.aluminio * P.bauxitaPorAluminio },
  };
  return informe;
}

// Modo historia (2006-2025): no se usa el mecanismo. Precio real de la energía de esos años en España:
// IAPC de «electricidad, gas y otros combustibles» (CP045) y de «carburantes y lubricantes» (CP0722) entre el IAPC
// general; variación anual, en tanto por uno (Eurostat, prc_hicp_aind) [M13, CÁLC]
export const ENERGIA_HIST = {
  //      luz y gas, carburantes
  2006: [0.061, 0.029], 2007: [-0.009, -0.014], 2008: [0.060, 0.085], 2009: [-0.016, -0.150], 2010: [0.042, 0.145],
  2011: [0.123, 0.122], 2012: [0.072, 0.055], 2013: [-0.019, -0.013], 2014: [0.026, -0.029], 2015: [-0.045, -0.116],
  2016: [-0.102, -0.068], 2017: [0.071, 0.052], 2018: [0.025, 0.059], 2019: [-0.057, 0.006], 2020: [-0.094, -0.097],
  2021: [0.226, 0.126], 2022: [0.213, 0.130], 2023: [-0.298, -0.069], 2024: [0.017, -0.057], 2025: [0.078, -0.069],
};
export function piezasHistoria(anioReal, { carburanteEnTransporte = 0.25 } = {}) {
  const h = ENERGIA_HIST[anioReal]; if (!h) return [];
  return [{ tipo: "precioFuera", grupo: "energia", subida: h[0], sinCarburante: true }, { tipo: "precioFuera", grupo: "transporte", subida: carburanteEnTransporte * h[1] }];
}
