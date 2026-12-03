// Motor 2 de Oikos · MOTOR DINÁMICO, capas 2 y 3: el reloj de fuera y el trabajo (decisiones de Jordi, 02/12, noche).
// Diseño: dosier de Fable del 02/12 y su anexo sobre Shaikh (con las fichas de RealEcon de Jordi). Todo detrás de
// P.din.activa (apagado de partida). Cifras [EST] salvo que se diga otra cosa.
//
// 1. EL RELOJ DE FUERA (la comarca). El circuito clásico de Shaikh (cap. 14) funciona siempre, de forma endógena:
//    - la participación de los salarios cambia con la productividad (lo que no recoge la «fuerza del trabajo») y con la
//      intensidad del paro (tasa × duración): con poco paro sube, con mucho baja (la curva clásica, pp. 913-914);
//    - la ganancia neta (menos salario y menos interés) mueve el ritmo de acumulación y, con él, la brecha de actividad
//      (cap. 13, ec. 13.24: gK = fK(r − i); la forma y los parámetros son nuestros: Shaikh no los da);
//    - la brecha mueve el paro de la comarca (Okun 0,75; sube deprisa y baja despacio).
//    Si el azar lleva a poco paro, los salarios ganan terreno, baja la ganancia y la acumulación se frena: el ciclo sale
//    solo. Las sacudidas de azar (semilla fija) y las noticias lo empujan. Parte de cada sacudida queda para siempre en
//    el nivel (escalón; pp. 893-895). El euríbor resta a la ganancia neta. La Ford tiene su propio reloj, ligado al general.
// 2. EL TRABAJO DE QUIEN TRABAJA FUERA, SIN SORTEO (Jordi: «para cada empleo, el funcionamiento de su sector»). Cada
//    vecino que trabaja fuera está en un sector de la comarca. Cada sector tiene sus puestos, que siguen a la brecha con
//    su propia sensibilidad. Una regla fija decide quién sale y quién entra:
//    - cada año acaban los contratos temporales más antiguos (la rotación normal);
//    - si el sector encoge, salen después los temporales más recientes y luego los fijos con menos antigüedad;
//    - los puestos libres se cubren con vecinos en paro: primero los del mismo sector, y antes quien lleva menos tiempo;
//    - quien encadena tres años de contrato temporal pasa a fijo.
//    El paro de larga duración sale solo: quien lleva más tiempo en paro es el último de la cola.
import { azarHogar } from "./azar.mjs";
import { aParo } from "./fase2.mjs";

const acotar = (x, a, b) => Math.min(b, Math.max(a, x));
function normal(semilla, anio) {
  const u1 = Math.max(1e-9, (azarHogar(semilla, 1, anio) + 1) / 2), u2 = (azarHogar(semilla, 2, anio) + 1) / 2;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// Tasa de paro de la Comunitat Valenciana, media anual (%). 2006-2023: INE, EPA, tabla 4966, serie EPA153528 (consultada
// el 02/12/2026). 2024 y 2025: Generalitat Valenciana, «EPA anual 2025» (resumen de la EPA del INE). El INE no da 2005.
export const PARO_CV = { 2006: 8.33, 2007: 8.74, 2008: 11.99, 2009: 20.76, 2010: 22.86, 2011: 23.99, 2012: 27.19, 2013: 28.05, 2014: 25.82,
  2015: 22.78, 2016: 20.61, 2017: 18.17, 2018: 15.59, 2019: 14.11, 2020: 16.19, 2021: 15.92, 2022: 13.18, 2023: 12.6, 2024: 12.6, 2025: 11.6 };

export const P_DIN = {
  activa: false,
  reloj: {
    rho: 0.7,                // inercia de la brecha de actividad [EST]
    kappa: 0.5,              // cuánto mueve la ganancia neta (desviación) a la brecha del año siguiente [EST]
    sigma: 0.012,            // sacudidas de cada año (dosier de Fable, § 2.6)
    semilla: "ciclo-general",
    // puntos de paro por punto de brecha. España tiene el coeficiente de Okun más alto de 20 economías avanzadas: −0,85
    // (Ball, Leigh y Loungani, 2017, «Okun's Law: Fit at 50?», Journal of Money, Credit and Banking; NBER WP 18668, tabla 5,
    // datos anuales 1980-2011, en niveles); −0,89 con la serie de España (Cutanda, 2018, Dirección General de Presupuestos,
    // documento de trabajo D-2018-01, tabla 3), que en el panel de comunidades autónomas lo encuentra mayor en las recesiones.
    okun: 0.85,
    paroNormal: 0.11,        // paro de la comarca de partida [EST]
    subePronto: 0.9, bajaDespacio: 0.5,   // el paro sube deprisa y baja despacio (asimetría de Cutanda, 2018); la velocidad, [EST]
    durInercia: 0.6,         // duración media del paro: 0,6 de la del año anterior y 0,4 del paro del año (anexo de Fable)
    tipos: 0.5,              // la ganancia neta baja medio punto por cada punto que sube el euríbor (cap. 13: r − i) [EST]
    queda: 0.3,              // parte de cada sacudida que queda para siempre en el nivel (escalón) [EST]
    ford: { beta: 2.5, rho: 0.6, sigma: 0.06, semilla: "ford-almussafes", enComarca: 0.15 },
    modo: "semilla",         // «semilla» (azar fijo, circuito endógeno) o «historia» (el paro real de la Comunitat, 2006-2025)
    // modo «historia»: el año 1 del juego es 2006. La brecha sale del paro real: brecha = (paro normal − paro) / coeficiente.
    // En España el paro se mueve más que la producción: 2,5 puntos de paro por punto de brecha y un paro normal del 15 %
    // dan una brecha de +2,7 % en 2006 y de −5,2 % en 2013 [EST]
    historia: { primerAnio: 2006, paroNormal: 0.15, coeficiente: 2.5 },
  },
  // el convenio (Shaikh, cap. 14; anexo de Fable, § 1.4): inflación con suelo + fuerza · productividad + respuesta · ln(intensidad)
  salario: { fuerza: 0.7, respuesta: -0.007, productividad: 0.008, suelo: 0.015 },
  // Cuánto se separa el empleo de cada sector del empleo total cuando cambia la brecha (peso relativo = e^(s · brecha)).
  // Calibrado con la EPA de la Comunitat Valenciana (INE, tabla 4228, ocupados por sector; medias anuales), 2008 → 2013:
  // construcción −64 %, industria −28 %, servicios −9 %, total −20 %, con la brecha del modo «historia» de +1,2 % a −5,2 %.
  // Elasticidades de cada sector: construcción 16, industria 5,2, servicios 1,5 y total 3,5; aquí, menos la del total.
  // Dentro de los servicios la EPA de esa tabla no separa: público, comercio, hostelería y logística son [EST].
  sectores: { construccion: 12.5, industria: 1.7, logistica: 0, comercio: -1.5, hosteleria: -1.5, servicios: -2.0, publico: -3.5 },
  // pedidos de fuera de las empresas del pueblo que no tienen rama propia (capa 1): siguen a la brecha (dosier de Fable)
  pedidos: { alu: 2.0, logis: 1.5, bolleria: 0.5, constr: 2.0 },
  // pesoDuracion: cuánto pesa en el reparto de los puestos quien lleva 0, 1 y 2 o más años en paro. La probabilidad mensual
  // de encontrar empleo cae un 53 % en los doce primeros meses (del 16,3 al 7,7 %) y otra vez a la mitad en los doce
  // siguientes (al 3,8 %): 1 / 0,47 / 0,23 (Bentolila, García-Pérez y Jansen, 2017, «Are the Spanish long-term unemployed
  // unemployable?», SERIEs 8; IZA DP 10580, § 4.4.1 y conclusiones; MCVL, recesión)
  demo: null,               // se rellena con P_DEMO al crear el pueblo (más abajo)
  protegidos: [],           // hogares que sigue el alumnado: nadie muere en ellos (decisión de Jordi)
  trabajo: { finTemporal: 0.30, aniosHastaFijo: 3, edadMaxContrata: 64, pesoDuracion: [1, 0.5, 0.25] },
};

// ---------------------------------------------------------------- al acabar de crear el pueblo
export function iniciarDinamica(est) {
  const D = est.P.din, R = D.reloj;
  est.din = { x: 0, xAnt: 0, sh: 0, u: R.paroNormal, uAnt: R.paroNormal, dur: 1, L: 1, LAnt: 1, z: 0, a: 0, aAnt: 0,
      euribor0: est.euribor, puestos0: {}, temporales0: {}, flujos: {}, historia: [] };
  const anio = est.anio;
  est.hogares.forEach(h => h.personas.forEach((p, i) => {
    // antigüedad de partida (fija, sale del hogar y la persona, no cambia de un año a otro)
    if (p.situacion === "asalariado" && p.lugar === "fuera") {
      const t = (azarHogar(h.id, 900 + i, 0) + 1) / 2;
      p.alta = p.contrato === "temporal" ? anio - Math.floor(t * 3) : anio - Math.max(1, Math.min(p.edad - 18, Math.round(2 + t * 25)));
      est.din.puestos0[p.sector] = (est.din.puestos0[p.sector] || 0) + 1;
      if (p.contrato === "temporal") est.din.temporales0[p.sector] = (est.din.temporales0[p.sector] || 0) + 1;
    }
    // los parados de partida entran en la cola: casi la mitad lleva más de un año (EPA) [EST]
    if (p.situacion === "parado" && !p.paro) {
      const t = (azarHogar(h.id, 950 + i, 0) + 1) / 2;
      p.paro = { desde: anio - (t < 0.55 ? 0 : t < 0.75 ? 1 : 2), salario: (p.ingresoBase || 0) > 0 ? p.ingresoBase * 1.6 : est.P.smi * 1.1, empresa: null, sector: null, inicial: true };
    }
  }));
  // el pueblo es una muestra de la comarca: los que buscan empleo fuera (ocupados fuera y parados) de partida
  est.din.disponibles0 = disponiblesFuera(est); est.din.empleoFuera0 = Object.values(est.din.puestos0).reduce((a, b) => a + b, 0);
  if (D.demo && D.demo.activa) iniciarDemografia(est);
}

// ---------------------------------------------------------------- 1. el reloj de fuera (al empezar el año, tras las noticias)
export function pasoReloj(est, noticias) {
  const D = est.P.din, R = D.reloj, S = D.salario, d = est.din, anio = est.anio;
  // participación de los salarios de la comarca (desviación): lo que la fuerza del trabajo no recoge de la productividad,
  // y la curva clásica con la intensidad del paro del año pasado
  const intensidad = d.u * d.dur / (R.modo === "historia" ? R.historia.paroNormal : R.paroNormal);
  d.sh += (S.fuerza - 1) * S.productividad + S.respuesta * Math.log(intensidad);
  // ganancia neta (desviación): menos salario y menos interés
  const neta = -d.sh - R.tipos * (est.euribor - d.euribor0);
  // sacudida del año: azar fijo y noticias
  let sacudida = R.sigma * normal(R.semilla, anio), choqueFord = 0;
  for (const n of noticias) {
    if (n.tipo === "ciclo") sacudida += n.choque;
    if (n.tipo === "empleoComarca") sacudida += n.cambio / R.okun * 0.75;        // −5 % de empleo en la comarca ≈ −5 puntos de brecha
    if (n.tipo === "ford") { choqueFord += n.cambio; sacudida += R.ford.enComarca * n.cambio; }   // «la Ford cierra una línea» arrastra a la comarca
  }
  const Hh = R.historia, anioReal = Hh.primerAnio + anio - 2, real = R.modo === "historia" ? PARO_CV[anioReal] : null;
  d.xAnt = d.x; d.uAnt = d.u; d.LAnt = d.L;
  if (real != null) {
    // la historia real: el paro de la Comunitat de ese año; la brecha sale de él; las noticias empujan además
    d.anioReal = anioReal;
    d.u = acotar(real / 100 - R.okun * sacudida * 0, 0.04, 0.35);
    d.x = (Hh.paroNormal - d.u) / Hh.coeficiente + (sacudida - R.sigma * normal(R.semilla, anio));
    d.L *= 1 + R.queda * (d.x - d.xAnt);
    d.dur = R.durInercia * d.dur + (1 - R.durInercia) * d.uAnt / Hh.paroNormal;
  } else {
    d.x = R.rho * d.x + R.kappa * neta + sacudida;
    d.L *= 1 + R.queda * sacudida;
    // el paro de la comarca: sube deprisa y baja despacio
    const objetivo = R.paroNormal - R.okun * d.x;
    d.u = acotar(d.u + (objetivo > d.u ? R.subePronto : R.bajaDespacio) * (objetivo - d.u), 0.04, 0.35);
    d.dur = R.durInercia * d.dur + (1 - R.durInercia) * d.uAnt / R.paroNormal;
  }
  // la Ford: su propio reloj, ligado a la brecha
  // (en el modo «historia», sin sacudidas propias: no hay serie oficial de la producción de Almussafes)
  d.z = R.ford.rho * d.z + (real != null ? 0 : R.ford.sigma * normal(R.ford.semilla, anio)) + choqueFord;
  d.aAnt = d.a; d.a = acotar(R.ford.beta * d.x + d.z, -1.2, 0.6);
  est.cicloGeneral = Math.exp(d.x); est.produccionFord = Math.exp(d.a);
  // pedidos de fuera de las empresas del pueblo sin rama propia
  for (const [id, s] of Object.entries(D.pedidos)) {
    const e = est.empresas.find(k => k.id === id); if (!e || e.cerrada || e.regulado) continue;
    e.pedidos *= Math.max(0.2, (1 + s * d.x) * d.L) / Math.max(0.2, (1 + s * d.xAnt) * d.LAnt);
  }
  d.intensidad = intensidad;
}

// vecinos que trabajan fuera o buscan empleo (los que viven del mercado de trabajo de la comarca)
function disponiblesFuera(est) {
  let n = 0;
  for (const h of est.hogares) for (const p of h.personas) if ((p.situacion === "asalariado" && p.lugar === "fuera") || (p.situacion === "parado" && p.edad < est.P.din.trabajo.edadMaxContrata)) n++;
  return n;
}
// ---------------------------------------------------------------- 2. el trabajo de quien trabaja fuera (en el plan de las empresas)
export function trabajoFuera(est, flujos) {
  const D = est.P.din, T = D.trabajo, d = est.din, anio = est.anio;
  const f = { finContrato: 0, despidosSector: 0, contratadosFuera: 0, aFijo: 0 };
  const porSector = {};
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.situacion === "asalariado" && p.lugar === "fuera") (porSector[p.sector] ||= []).push(p); }));
  const cola = [];
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.situacion === "parado" && p.paro && p.paro.desde < anio && p.edad < T.edadMaxContrata && p.edad >= 16) cola.push(p); }));
  // Puestos de la comarca para los vecinos: el pueblo es una muestra de la comarca. El empleo de fuera crece con los
  // vecinos que lo buscan (jóvenes que acaban de estudiar, gente que llega) y sigue a la tasa de paro de la comarca; se
  // reparte entre los sectores según su peso de partida y su sensibilidad a la brecha.
  const R = D.reloj, total = d.empleoFuera0 * (disponiblesFuera(est) / d.disponibles0) * ((1 - d.u) / (1 - (d.u0 ?? R.paroNormal)));
  const pesos = Object.fromEntries(Object.entries(d.puestos0).map(([s, n0]) => [s, n0 * Math.exp((D.sectores[s] ?? 0) * d.x)]));
  const sumaPesos = Object.values(pesos).reduce((a, b) => a + b, 0);
  const vacantes = {};
  for (const [s, n0] of Object.entries(d.puestos0)) {
    const objetivo = Math.max(0, Math.round(total * pesos[s] / sumaPesos));
    const ps = porSector[s] || [];
    // quien encadena tres años de temporal pasa a fijo, pero el sector conserva su parte de temporales de partida
    // (en España la temporalidad es de cada sector: la hostelería y el comercio la mantienen)
    { const parte0 = (d.temporales0[s] || 0) / n0, nTemp = ps.filter(p => p.contrato === "temporal").length;
      let pueden = Math.max(0, nTemp - Math.round(parte0 * ps.length));
      for (const p of ps.filter(p => p.contrato === "temporal").sort((a, b) => (a.alta ?? 0) - (b.alta ?? 0))) {
        if (pueden <= 0) break;
        if (anio - (p.alta ?? anio) >= T.aniosHastaFijo) { p.contrato = "indefinido"; f.aFijo++; pueden--; }
      } }
    let temp = ps.filter(p => p.contrato === "temporal").sort((a, b) => (a.alta ?? 0) - (b.alta ?? 0));
    let fijos = ps.filter(p => p.contrato !== "temporal");
    // rotación normal: acaban los contratos temporales más antiguos
    const acaban = temp.slice(0, Math.round(T.finTemporal * temp.length));
    for (const p of acaban) { aParo(p, anio); f.finContrato++; }
    temp = temp.slice(acaban.length);
    let quedan = temp.length + fijos.length;
    // si el sector encoge: salen los temporales más recientes y después los fijos con menos antigüedad
    if (quedan > objetivo) {
      let sobra = quedan - objetivo;
      const orden = [...temp.slice().reverse(), ...fijos.slice().sort((a, b) => (b.alta ?? 0) - (a.alta ?? 0))];
      for (const p of orden) { if (sobra <= 0) break; aParo(p, anio); f.despidosSector++; sobra--; quedan--; }
    }
    vacantes[s] = Math.max(0, objetivo - quedan);
  }
  // los puestos libres se reparten entre los grupos de duración del paro (0, 1, 2 o más años), cada uno según cuántos
  // son y su peso (quien lleva más tiempo pesa menos), por restos mayores: sin sorteo. Dentro de cada grupo, primero quien
  // viene del mismo sector y después el más joven.
  const usado = new Set();
  const grupoDe = p => Math.min(2, anio - 1 - p.paro.desde);
  const tomar = (s, n) => {
    const libres = cola.filter(p => !usado.has(p));
    const W = T.pesoDuracion, cuenta = [0, 1, 2].map(g => libres.filter(p => grupoDe(p) === g).length);
    const tot = cuenta.reduce((a, c, g) => a + c * W[g], 0); if (!tot) return;
    const exacto = cuenta.map((c, g) => Math.min(c, n * c * W[g] / tot)), cupo = exacto.map(Math.floor);
    let resto = Math.min(n, libres.length) - cupo.reduce((a, b) => a + b, 0);
    for (const g of [0, 1, 2].sort((a, b) => (exacto[b] - cupo[b]) - (exacto[a] - cupo[a]))) { if (resto <= 0) break; if (cupo[g] < cuenta[g]) { cupo[g]++; resto--; } }
    const elegidos = [];
    for (const g of [0, 1, 2]) elegidos.push(...libres.filter(p => grupoDe(p) === g).sort((a, b) => ((b.paro.sector === s) - (a.paro.sector === s)) || (a.edad - b.edad)).slice(0, cupo[g]));
    for (const p of elegidos) {
      usado.add(p);
      const salario = p.paro.salario * (p.paro.inicial ? 1 : est.P.salarioRecolocacion);
      Object.assign(p, { situacion: "asalariado", lugar: "fuera", sector: s, contrato: "temporal", alta: anio, ingresoBase: salario / est.idx.salario, ingreso: salario });
      delete p.paro; f.contratadosFuera++;
    }
  };
  for (const [s, n] of Object.entries(vacantes)) if (n > 0) tomar(s, n);
  flujos.recolocados = (flujos.recolocados || 0) + f.contratadosFuera;
  flujos.despidosComarca = (flujos.despidosComarca || 0) + f.despidosSector;
  d.flujos = f;
}

// ---------------------------------------------------------------- 3. el convenio con la curva clásica (Shaikh, cap. 14)
export function convenioDinamico(est, convenioBase) {
  const S = est.P.din.salario, d = est.din;
  const c = Math.max(S.suelo, convenioBase) + S.fuerza * S.productividad + S.respuesta * Math.log(Math.max(0.2, d.intensidad ?? 1));
  return Math.max(0, c);   // el salario nominal no baja
}

// ---------------------------------------------------------------- lo que se enseña
export function resumenDinamica(est) {
  const d = est.din; if (!d) return null;
  return { anioReal: d.anioReal ?? null, brecha: d.x, nivel: d.L, paroComarca: d.u, duracion: d.dur, participacionSalarial: d.sh, ford: Math.exp(d.a), ...d.flujos, demo: d.demoAnio || null };
}

// ================================================================ 4. LA DEMOGRAFÍA (capa 4; decisiones de Jordi, 02/12)
// Sin sorteo cada año: cada persona tiene fijada desde el principio la edad a la que morirá (según la tabla de mortalidad)
// y la edad a la que acaba de estudiar; los nacimientos se acumulan hogar a hogar. Los hogares que sigue el alumnado no
// pierden a nadie por muerte (P.din.protegidos). Población real con inmigración: el pueblo sigue la proyección del INE
// para la Comunitat Valenciana (+19,0 % de 2024 a 2039; INE, Proyecciones de Población 2024-2074, nota de prensa), más
// en los años buenos de la comarca. Quien llega necesita un piso libre de alquiler; si no lo hay, presiona el alquiler.
// Cuando una casa se queda vacía: entra un joven del pueblo que se emancipa o, si no lo hay, un hogar que llega de fuera,
// con la casa y los ahorros que había (herencia; decisión de Jordi).
export const P_DEMO = {
  activa: true,
  // probabilidad de morir en un año, por edad (ambos sexos). INE, Tablas de mortalidad por comunidad autónoma, Comunitat
  // Valenciana, 2025: «riesgo de muerte» de cada tramo de cinco años (series TM6910 a TM37478), pasado a un año con
  // 1 − (1 − q5)^(1/5). Los tramos de 45-49 y 55-59 están interpolados; menos de 40 años y 95 o más, [EST]
  mortalidad: [[40, 0.0005], [45, 0.0009], [50, 0.0015], [55, 0.0024], [60, 0.0040], [65, 0.0064], [70, 0.0095], [75, 0.0151],
    [80, 0.0255], [85, 0.0452], [90, 0.0890], [95, 0.1630], [200, 0.30]],
  // acabar de estudiar: probabilidad por año según la edad (se convierte en una edad fija para cada estudiante) [EST]
  finEstudios: [[18, 0], [22, 0.12], [26, 0.35], [200, 0.6]],
  // Edad de jubilación: la legal es de 66 años y 10 meses en 2026 y de 67 desde 2027, o 65 con una carrera larga (38 años
  // y 3 meses cotizados en 2026; 38 y 6 meses desde 2027) (Ley 27/2011, hoy disposición transitoria 7.ª de la LGSS)
  // [VERIFICAR en el BOE: no se pudo abrir el texto consolidado el 03/12]. En el pueblo, 66 años: un punto medio entre
  // quienes se jubilan a los 65 con carrera larga y a la edad legal [EST]
  edadJubilacion: 66,
  // Pensiones del año 1 (2025), que suben con el IPC. Real Decreto 35/2025 (BOE, 22/01/2025), art. 3.1 y anexo I: máxima,
  // 45.746,40 € al año; mínima de jubilación con 65 años y cónyuge no a cargo, 11.620,00 € (sin cónyuge, 12.241,60; con
  // cónyuge a cargo, 15.786,40). Para 2026, Real Decreto 39/2026: 47.034,40; 12.441,80; 13.106,80 y 17.592,40.
  // Tasa de sustitución: la pensión mediana de 65 a 74 años es 0,75 o más del salario mediano de 50 a 59 en España (0,58 en
  // la UE), 2022 (Comisión Europea y Comité de Protección Social, Pension Adequacy Report 2024, vol. I, p. 43).
  // Viudedad: el 52 % de la base reguladora, con carácter general (La Moncloa, «Pensión de viudedad», 2026); aquí, de la
  // pensión o el salario de quien muere [EST]
  tasaSustitucion: 0.75, pensionMin: 11620, pensionMax: 45746.4, viudedad: 0.52,
  // hijos por año en un hogar con dos adultos, alguno de 25 a 39 años, y menos de 3 menores. Ajustado para que el pueblo
  // tenga la natalidad de la Comunitat Valenciana: 6,61 nacimientos por 1.000 habitantes en 2024 (6,72 en 2023) (INE, en
  // CES de la Comunitat Valenciana, Memoria 2025, cuadro 13.12). Mortalidad de la Comunitat en 2024: 8,6 a 8,9 por 1.000.
  nacimiento: 0.065,
  crecimientoINE: 0.0117,             // (1,19)^(1/15) − 1: población de la Comunitat Valenciana, 2024-2039
  sensCiclo: 3,                       // la inmigración sigue al empleo: un 3 % más por cada punto de brecha [EST]
};
const tabla = (t, edad) => t.find(([lim]) => edad < lim)[1];
const u0 = (id, k) => (azarHogar(id, k, 0) + 1) / 2;          // número fijo de cada hogar y persona, del año 0
function edadDeMorir(edad, u, M) { let S = 1; for (let a = edad; a < 125; a++) { S *= 1 - tabla(M.mortalidad, a); if (S < u) return a + 1; } return 125; }
function edadDeAcabar(edad, u, M) { let S = 1; for (let a = edad; a < 40; a++) { S *= 1 - tabla(M.finEstudios, a); if (S < u) return a + 1; } return 40; }
function destinos(est, h, p, k) {
  const M = est.P.din.demo;
  if (p.vida == null) p.vida = edadDeMorir(p.edad, u0(h.id, 1000 + k), M);
  if (p.finEstudios == null && (p.situacion === "estudiante" || p.situacion === "menor")) p.finEstudios = Math.max(16, edadDeAcabar(Math.max(16, p.edad), u0(h.id, 1100 + k), M));
}
export function iniciarDemografia(est) {
  est.hogares.forEach(h => { h.personas.forEach((p, k) => destinos(est, h, p, k)); h.fert = u0(h.id, 1200); });
  est.din.demo = { nuevos: 0, acumLlegadas: 0, poblacion0: est.hogares.reduce((s, h) => s + h.personas.length, 0) };
}

const SECTORES_LLEGAN = ["hosteleria", "construccion", "servicios", "logistica", "comercio", "servicios"];   // [EST]
const FORMAS = [[30, 28, 3], [27], [36, 34, 7, 10], [26, 25], [41, 38, 12], [33]];   // edades de los hogares que llegan [EST]

export function pasoDemografia(est) {
  const D = est.P.din, M = D.demo, d = est.din, anio = est.anio, k = est.idx.ipcAcum;
  if (!M || !M.activa) return;
  const protegidos = new Set(D.protegidos || []);
  const fl = { muertes: 0, jubilados: 0, nuevosActivos: 0, nacimientos: 0, emancipados: 0, llegan: 0, sinPiso: 0, personasLlegan: 0 };
  const dejaPuesto = p => { const e = p.empresa && est.empresas.find(x => x.id === p.empresa); if (e && !e.cerrada) { e.empleo = Math.max(0, e.empleo - 1); if (p.contrato === "temporal") e.temporales = Math.max(0, e.temporales - 1); } };
  const vacias = [];
  for (const h of est.hogares) {
    const quedan = []; let viudedad = 0;
    h.personas.forEach((p, i) => {
      p.edad += 1;
      if (p.edad >= p.vida && !protegidos.has(h.id) && !p.local) {          // muere (los dueños de un local, [SIMPLIFICADO], siguen)
        fl.muertes++; dejaPuesto(p);
        viudedad = Math.max(viudedad, M.viudedad * (p.situacion === "pensionista" ? (p.ingreso || 0) : 0.6 * (p.ingreso || 0)));
        return;
      }
      if (p.situacion === "menor" && p.edad >= 16) p.situacion = "estudiante";
      if (p.situacion === "estudiante" && p.edad >= (p.finEstudios ?? 22)) {    // acaba de estudiar y busca su primer empleo
        Object.assign(p, { situacion: "parado", ingreso: 0, ingresoBase: 0, paro: { desde: anio - 1, salario: 1.15 * est.idx.smi, empresa: null, sector: null, sinPrestacion: true } });
        fl.nuevosActivos++;
      }
      if (p.edad >= M.edadJubilacion && !p.local && ["asalariado", "autonomo", "parado"].includes(p.situacion)) {   // se jubila
        const ultimo = p.situacion === "parado" ? (p.paro ? p.paro.salario : 0) : (p.ingreso || 0);
        dejaPuesto(p);
        const pension = Math.min(M.pensionMax * k, Math.max(M.pensionMin * k, M.tasaSustitucion * ultimo));
        for (const c of ["empresa", "lugar", "contrato", "sector", "paro", "erte", "alta"]) delete p[c];
        Object.assign(p, { situacion: "pensionista", ingresoBase: pension / (k * (est.idx.pensiones ?? 1)), ingreso: pension });
        fl.jubilados++;
      }
      quedan.push(p);
    });
    // pensión de viudedad: la cobra quien queda con 60 años o más, si es pensionista o inactivo [SIMPLIFICADO]
    if (viudedad > 0 && quedan.length) {
      const v = quedan.filter(p => p.edad >= 60 && ["pensionista", "inactivo"].includes(p.situacion))[0];
      if (v) { const extra = viudedad / (k * (est.idx.pensiones ?? 1)); v.ingresoBase = (v.situacion === "pensionista" ? (v.ingresoBase || 0) : 0) + extra; v.ingreso = v.ingresoBase * k * (est.idx.pensiones ?? 1); v.situacion = "pensionista"; }
    }
    h.personas = quedan;
    // nacimientos: cada hogar que puede tenerlos los acumula; cuando llega a uno, nace un niño
    const adultos = quedan.filter(p => p.edad >= 18), menores = quedan.filter(p => p.edad < 18).length;
    if (adultos.length >= 2 && menores < 3 && adultos.some(p => p.edad >= 25 && p.edad <= 39)) {
      h.fert = (h.fert ?? 0) + M.nacimiento;
      if (h.fert >= 1) { h.fert -= 1; const p = { edad: 0, situacion: "menor", ingreso: 0, ingresoBase: 0 }; destinos(est, h, p, 5000 + anio); h.personas.push(p); fl.nacimientos++; }
    }
    if (!h.personas.length) vacias.push(h);
  }
  // casas vacías: primero se emancipa un joven del pueblo que vive con sus padres; si no lo hay, llega un hogar de fuera
  for (const h of vacias) {
    let joven = null;
    for (const o of est.hogares) { if (joven || o === h || o.personas.length < 3) continue; const mayor = Math.max(...o.personas.map(p => p.edad));
      const c = o.personas.find(p => p.edad >= 25 && p.edad <= 38 && p.edad <= mayor - 16 && (p.situacion === "asalariado" || p.situacion === "autonomo") && !p.local); if (c) joven = { o, c }; }
    if (joven) { joven.o.personas = joven.o.personas.filter(p => p !== joven.c); h.personas = [joven.c]; h.antes = { nombre: h.nombre, anio, motivo: "la casa queda vacía y se emancipa un joven del pueblo" }; h.nombre = "Casa de " + (joven.o.nombre || "una familia del pueblo").replace(/^(Los |Casa )/, ""); fl.emancipados++; }
    else { llenarConLlegada(est, h, fl, true); }
  }
  // inmigración: lo que haga falta para seguir la proyección del INE, más con la comarca en auge
  const pob = est.hogares.reduce((s, h) => s + h.personas.length, 0);
  const objetivo = d.demo.poblacion0 * Math.pow(1 + M.crecimientoINE, anio - 1);
  const ritmo = Math.max(0, 1 + M.sensCiclo * d.x);
  // personas que hacen falta este año (no se arrastra lo de años anteriores: quien no encontró piso se fue a otro pueblo)
  let falta = Math.max(0, (objetivo * (1 + M.crecimientoINE) - pob) * ritmo) + (d.demo.resto || 0);
  const V = est.viv;
  let n = 0;
  while (falta >= 2.5 && n < 30) {
    // un piso: de alquiler libre, o de obra nueva en venta que su dueño alquila
    const hayAlquiler = !V || V.vacantes > 0, hayNueva = V && V.enVenta > 0;
    if (!hayAlquiler && !hayNueva) {          // no hay piso: presiona el alquiler (como mucho, 6 hogares al año: el rango de «llegadas»)
      fl.sinPiso++; falta -= 2.5; n++; continue;
    }
    const forma = FORMAS[d.demo.nuevos % FORMAS.length];
    const plantilla = est.hogares.find(x => x.vivienda.tenencia === "alquiler" && x.vivienda.contrato && x.personas.length === forma.length) || est.hogares.find(x => x.vivienda.tenencia === "alquiler" && x.vivienda.contrato);
    if (!plantilla) break;
    const h = structuredClone(plantilla);
    h.id = `L${anio}-${d.demo.nuevos + 1}`; h.direccion = "Vivienda de alquiler del ensanche"; delete h.alquilaA; delete h.antes;
    est.hogares.push(h);
    if (V) { if (V.vacantes > 0) V.vacantes--; else { V.enVenta--; V.parque++; } }
    llenarConLlegada(est, h, fl, false);
    falta -= h.personas.length; n++;
  }
  d.demo.resto = Math.min(2.5, Math.max(0, falta));
  if (V && fl.sinPiso) V.llegadasExtra = (V.llegadasExtra || 0) + Math.min(6, fl.sinPiso);
  Object.assign(d.flujos, { demo: fl });
  d.demoAnio = fl;
}
// un hogar que llega de fuera a la casa h: viene a trabajar en la comarca (los puestos crecen con él: es inmigración que
// sigue al empleo); si el paro de la comarca está alto, alguien llega sin empleo
function llenarConLlegada(est, h, fl, herencia) {
  const d = est.din, anio = est.anio, V = est.viv;
  const forma = FORMAS[d.demo.nuevos % FORMAS.length]; d.demo.nuevos++;
  const salarioDe = s => { const xs = est.hogares.flatMap(o => o.personas).filter(p => p.situacion === "asalariado" && p.lugar === "fuera" && p.sector === s).map(p => p.ingreso).sort((a, b) => a - b); return xs.length ? xs[Math.floor(xs.length / 2)] * 0.9 : 1.2 * est.idx.smi; };
  h.personas = forma.map((edad, j) => {
    if (edad < 18) return { edad, situacion: edad >= 16 ? "estudiante" : "menor", ingreso: 0, ingresoBase: 0 };
    const s = SECTORES_LLEGAN[(d.demo.nuevos + j) % SECTORES_LLEGAN.length];
    d.demo.parados = (d.demo.parados || 0) + d.u;          // la parte que llega sin empleo es la tasa de paro de la comarca
    if (d.demo.parados >= 1) { d.demo.parados -= 1; return { edad, situacion: "parado", ingreso: 0, ingresoBase: 0, paro: { desde: anio - 1, salario: salarioDe(s), empresa: null, sector: s, sinPrestacion: true } }; }
    const w = salarioDe(s);
    return { edad, situacion: "asalariado", sector: s, lugar: "fuera", contrato: "temporal", alta: anio, ingreso: w, ingresoBase: w / est.idx.salario };
  });
  h.personas.forEach((p, k) => destinos(est, h, p, 7000 + k));
  h.nombre = herencia ? "Casa nueva (llegan el año " + anio + ")" : "Hogar llegado el año " + anio;
  h.descripcion = forma.length === 1 ? `Persona sola (${forma[0]}) llegada de fuera` : `Hogar de ${forma.length} llegado de fuera (${forma.join(", ")} años)`;
  h.llegoEn = anio; h.llegado = true; h.roles = []; h.factor = 1;
  h.pideIMV = true; h.pideInfancia = forma.some(e => e < 18);
  h.otrasPrestaciones = 0; h.rentasCapital = 0; h.alquilerCobrado = 0; h.base = { otrasPrestaciones: 0, rentasCapital: 0, alquilerCobrado: 0 };
  if (!herencia) {
    const mercado = V ? (est.hogares.filter(x => x.vivienda.contrato).map(x => x.vivienda.contrato.valor0).sort((a, b) => a - b)[Math.floor(est.hogares.filter(x => x.vivienda.contrato).length / 2)] || 7000) * V.refIdx : 7000 * est.idx.alquiler;
    h.vivienda = { tenencia: "alquiler", alquiler: mercado, alquilerActual: mercado, contrato: { anios: 0, valor0: mercado / (V ? V.refIdx : 1), esfuerzo0: null, cercaEstacion: false, casero: "particular" } };
    h.depositos = 1000 * est.nivel;                         // los ahorros con los que llegan (cuentan como «migración»)
  }
  fl.llegan++; fl.personasLlegan += h.personas.length;
}
