// Motor 2 de Oikos: datos de partida del pueblo (año 1 = 2025).
// Empresas y ayuntamiento: diseño de Fable, § 2.5 y 2.6. Las empresas, con salarios de 2025 (× 0,972).
// Hogares: la muestra de 25 del diseño (§ 3.1), convertida al formato de FORMATO-HOGAR.md, con factor 40.
// Es provisional: la sustituye la muestra que genere el catálogo de Fable según el número de alumnos.

const S25 = 0.972, PEN25 = 0.956; // anexo § A.2: salarios −2,8 % y pensiones −4,4 % respecto a 2026

// Empresas: el censo de Fable (20 empresas, 48 locales). Cada empresa trae su mercado, su cuota del gasto de los
// hogares, sus temporales, su capital, su margen normal y su capacidad utilizada de partida.
import { CENSO } from "./datos-empresas.mjs";
export const EMPRESAS = CENSO.empresas.map(e => ({ ...e }));
export const MERCADOS = CENSO.mercados, TECNICAS = CENSO.tecnicas, REPARTO_VECINOS = CENSO.repartoVecinos;

// Presupuesto del ayuntamiento, € al año. Liquidaciones de 2024 de cinco municipios de l'Horta Nord de 2.000 a 5.000
// habitantes (Albalat dels Sorells, Albuixech, Bonrepòs i Mirambell, Massalfassar y Vinalesa), por habitante y llevadas a los
// 2.361 de Vilanova (Ministerio de Hacienda, CONPREL; dosier de presupuesto de Fable, 30/11/2026; decisión de Jordi, 30/11).
// «gv» incluye la Diputación; «tasas», la de basura. Deuda e interés, [EST]: no se pudo abrir la deuda viva de Hacienda.
export const AYTO = {
  ingresos: { ibi: 666000, vehiculos: 130000, iae: 116000, plusvalia: 78000, icio: 80000, tasas: 298000, pie: 558000, gv: 561000, patrimoniales: 47000, capital: 240000 },
  gastos: { personal: 977000, bienes: 959000, transferencias: 351000, intereses: 5000, inversiones: 465000, amortizacion: 17000 },
  deuda: 165000,
  remanente: 775000,
  tasaBasuraHab: 24,         // la tasa de la basura, dentro de «tasas»: 24 € por habitante (CONPREL 2024; dosier de presupuesto)         // ahorros de partida (remanente de tesorería para gastos generales, 328 € por habitante)
  valorCatastral: 111e6,     // 666.000 € de IBI / 0,6 %
  obraAnual: 2.67e6,         // obra sujeta a ICIO: 80.000 € / 3 %
  tipoIcio: 0.03,
  // límites legales: solo avisan, no bloquean (decisión de Jordi, 30/11)
  limites: { reglaGasto: 0.032, deudaSinPermiso: 0.75, deudaMaxima: 1.1 },
};

// --- La muestra de 25 hogares del diseño (§ 3.1) en forma compacta ---
// persona: [edad, situación (A asalariado, U autónomo, P parado, J pensionista, I inactivo o estudiante, M menor), sector, lugar, ingreso 2026, contrato, empresa]
const H = [
  [1, "Los Ferrer", { otras: 1500, t: "hipoteca", hip: [95000, 18, "variable"] }, [[41, "A", "industria", "pueblo", 33500, "indefinido", "fabrica"], [39, "A", "comercio", "pueblo", 18500, "indefinido", "comercio"], [13, "M"], [9, "M"]]],
  [2, "Los Navarro", { otras: 2500, t: "hipoteca", hip: [120000, 24, "variable"] }, [[38, "A", "servicios", "fuera", 28500, "indefinido"], [40, "A", "transporte", "fuera", 30500, "indefinido"], [7, "M"], [4, "M"]]],
  [3, "Los Martí", { capital: 1800, t: "hipoteca", hip: [110000, 15, "fija"] }, [[47, "A", "sanidad", "fuera", 36500, "indefinido"], [49, "A", "servicios", "fuera", 46000, "indefinido"], [20, "I"], [16, "M"]]],
  [4, "Los Ortega", { otras: 1200, t: "alquiler" }, [[36, "A", "construccion", "pueblo", 25500, "temporal", "constr"], [34, "A", "hogar", "fuera", 13500, "temporal"], [8, "M"], [3, "M"]]],
  [5, "Los Soler", { otras: 1500, t: "propiedad" }, [[44, "U", "autonomos", "pueblo", 34000], [42, "P", null, null, 5760], [19, "I"], [10, "M"], [6, "M"]]],
  [6, "Casa de Lucía", { otras: 2400, t: "alquiler" }, [[37, "A", "hosteleria", "pueblo", 17100, "temporal", "bar"], [12, "M"], [5, "M"]]],
  [7, "Los Puig", { capital: 1500, t: "propiedad" }, [[51, "A", "educacion", "fuera", 37000, "indefinido"], [53, "A", "servicios", "fuera", 44000, "indefinido"], [21, "I"]]],
  [8, "Los Romero", { otras: 3000, capital: 800, t: "propiedad" }, [[58, "A", "industria", "fuera", 33000, "indefinido"], [56, "A", "hogar", "fuera", 11000, "temporal"], [23, "I"]]],
  [9, "Los Llopis", { otras: 3000, t: "propiedad" }, [[60, "U", "agricultura", "pueblo", 21000, null, "coop"], [59, "A", "agroalmacen", "pueblo", 14500, "fijo-discontinuo", "coop"], [27, "P", null, null, 0]]],
  [10, "Los Gil", { otras: 2000, t: "hipoteca", hip: [60000, 10, "fija"] }, [[50, "A", "ayuntamiento", "pueblo", 33000, "indefinido", "publico-ayto"], [48, "A", "sanidad", "fuera", 21500, "indefinido"], [19, "I"]]],
  [11, "Los Sanchis", { otras: 3900, capital: 1000, t: "propiedad" }, [[52, "A", "servicios", "fuera", 39000, "indefinido"], [50, "I"], [84, "J", null, null, 13700]]],
  [12, "Casa de Toni", { otras: 1500, t: "alquiler" }, [[34, "A", "transporte", "fuera", 24500, "temporal"]]],
  [13, "Marta y Pau", { capital: 500, t: "hipoteca", hip: [165000, 29, "variable"] }, [[31, "A", "servicios", "fuera", 40000, "indefinido"], [32, "U", "servicios", "fuera", 26000]]],
  [14, "Los Vidal", { otras: 2500, t: "hipoteca", hip: [80000, 14, "variable"] }, [[45, "A", "industria", "fuera", 32500, "indefinido"], [44, "A", "comercio", "fuera", 17500, "indefinido"]]],
  [15, "Los Moreno", { capital: 1000, otras: 2000, t: "propiedad" }, [[62, "J", null, null, 15400], [60, "A", "servicios", "fuera", 17500, "indefinido"]]],
  [16, "Los Pastor", { capital: 1200, t: "propiedad" }, [[72, "J", null, null, 23800], [70, "I"]]],
  [17, "Los Domènech", { capital: 1500, alquilerCobrado: 8160, t: "propiedad" }, [[75, "J", null, null, 21000], [73, "J", null, null, 11500]]],
  [18, "Los Bosch", { t: "propiedad" }, [[67, "J", null, null, 14000], [63, "I"]]],
  [19, "Piso compartido", { otras: 1500, t: "alquiler" }, [[26, "A", "hosteleria", "fuera", 17100, "temporal"], [25, "A", "comercio", "fuera", 19500, "temporal"]]],
  [20, "Casa de Amparo", { t: "propiedad" }, [[78, "J", null, null, 13700]]],
  [21, "Casa de Vicent", { capital: 800, t: "propiedad" }, [[81, "J", null, null, 18200]]],
  [22, "Casa de Pilar", { capital: 2500, t: "propiedad" }, [[70, "J", null, null, 24500]]],
  [23, "Casa de Rosa", { t: "cedida" }, [[67, "J", null, null, 8800]]],
  [24, "Casa de Xavi", { otras: 1500, t: "hipoteca", hip: [105000, 22, "variable"] }, [[41, "A", "industria", "pueblo", 36000, "indefinido", "fabrica"]]],
  [25, "Casa de Iván", { t: "cedida" }, [[29, "P", null, null, 9800]]],
];
const SIT = { A: "asalariado", U: "autonomo", P: "parado", J: "pensionista", M: "menor" };

export const HOGARES_DISENO = H.map(([n, nombre, o, ps]) => ({
  id: "H" + String(n).padStart(2, "0"), nombre, factor: 40, estrato: null,
  personas: ps.map(([edad, s, sector, lugar, ingreso = 0, contrato, empresa]) => {
    const situacion = s === "I" ? (edad < 25 ? "estudiante" : "inactivo") : SIT[s];
    const k = situacion === "pensionista" ? PEN25 : situacion === "parado" ? 1 : S25;
    const p = { edad, situacion, ingreso: Math.round(ingreso * k) };
    if (sector) Object.assign(p, { sector, lugar });
    if (contrato) p.contrato = contrato;
    if (empresa) p.empresa = empresa;
    return p;
  }),
  vivienda: o.t === "hipoteca" ? { tenencia: "hipoteca", hipoteca: { capital: o.hip[0], plazo: o.hip[1], tipo: o.hip[2] } }
    : o.t === "alquiler" ? { tenencia: "alquiler", alquiler: 7800 } : { tenencia: o.t },
  otrasPrestaciones: o.otras || 0, rentasCapital: o.capital || 0, alquilerCobrado: o.alquilerCobrado ? 7800 : 0, depositos: 0,
}));
