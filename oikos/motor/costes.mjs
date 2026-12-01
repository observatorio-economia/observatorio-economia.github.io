// Curvas de costes de Oikos 2 (PROPUESTA de Fable, 30/11/2026). No forma parte de motor2/ ni lo modifica.
// Dos empresas «de verdad» y dos curvas de manual para comparar en «Datos y modelo» (SA 3):
//   1) la fábrica de envases, con turnos (coste casi constante dentro de cada turno y saltos al abrir otro);
//   2) la huerta de cítricos, con rendimientos decrecientes del abono y del agua sobre una tierra fija;
//   3) la curva en U del manual neoclásico y la curva poskeynesiana (coste directo constante hasta la capacidad).
// Claves [M…]: fuentes del dosier (dosier-micro-fable-oikos-2026-11-30.md, § Fuentes). [EST] = estimación de Fable.
// [CÁLC] = cuenta propia con cifras de una fuente abierta o del motor. [MOTOR] = dato de motor2/datos-empresas.mjs.

// ================================================================ 1. LA FÁBRICA DE ENVASES
export const P_FAB = {
  precio: 1207,              // € por millar de m² [MOTOR: TECNICAS.fabrica.precio]
  cantidadHoy: 25518,        // millares de m² al año [MOTOR]
  usoHoy: 0.78,              // capacidad utilizada de partida [MOTOR; industria española 2021-2024: 76,9-78,7 %, M7]
  materias: 844.9,           // € de papel, energía y servicios por millar de m² [MOTOR: cv 0,70; rama 17.2: 70,2 % de la cifra de negocios, M6]
  costeTrabajador: 30715 * 1.32,   // salario bruto más cotizaciones de la empresa [MOTOR]
  otrosFijos: 2600000,       // amortización, alquileres, seguros… [MOTOR: cf]
  directosHoy: 105,          // plantilla que sigue a la producción [MOTOR: 140 − 35 de estructura]
  estructuraGeneral: 25,     // oficina, comercial, dirección: no depende de los turnos [EST: 35 del motor menos 5 por turno abierto]
  estructuraPorTurno: 5,     // encargado, mantenimiento, calidad y almacén de cada turno [EST]
  turnosHoy: 2,              // mañana y tarde [EST: la capacidad del motor (32.715) son dos turnos llenos]
  turnosMax: 3,
  cuadrillaMinima: 0.3,      // parte de la plantilla directa de un turno lleno que hace falta para arrancar la línea, aunque se haga poco [EST]
  nocturnidad: 0.30,         // complemento del turno de 22 a 6 h: 30 % del salario base [M8, art. 7.3.7]
  parteBase: 0.8,            // el salario base, como parte del salario total [EST]
  horasExtraTope: 80 / 1760, // 80 horas al año [Estatuto de los Trabajadores, art. 35: SIN ABRIR] sobre la jornada de 1.760 h [M8, art. 8.1.1]
  horasExtraRecargo: 0.25,   // recargo de la hora extraordinaria [EST: el convenio no fija el importe en el texto abierto]
  // el convenio prohíbe las horas extraordinarias entre las 22 y las 6 h [M8, art. 8.7]: el turno de noche no las tiene
};

const capTurno = P => P.cantidadHoy / P.usoHoy / P.turnosHoy;
// plantilla directa de un turno lleno, calibrada para que hoy salgan los 105 directos del motor
function directosTurnoLleno(P) {
  const K = capTurno(P); let resto = P.cantidadHoy, s = 0;
  for (let t = 0; t < P.turnosHoy; t++) { const q = Math.min(K, resto); resto -= q; if (q > 0) s += P.cuadrillaMinima + (1 - P.cuadrillaMinima) * q / K; }
  return P.directosHoy / s;
}
const primaTurno = (P, t) => t === 2 ? 1 + P.nocturnidad * P.parteBase : 1;     // t = 0 mañana, 1 tarde, 2 noche

// Coste de producir q con n turnos abiertos (null si no cabe). Los turnos se llenan por orden; lo que no cabe
// en la jornada normal de los turnos de día se hace con horas extraordinarias, hasta el tope.
function costeConTurnos(q, n, P) {
  const K = capTurno(P), L = directosTurnoLleno(P), w = P.costeTrabajador;
  const diurnos = Math.min(n, 2), extraMax = P.horasExtraTope * K * diurnos;
  if (q > n * K + extraMax + 1e-9) return null;
  const normal = Math.min(q, n * K), extra = q - normal;
  let resto = normal, personal = P.estructuraGeneral * w, plantilla = P.estructuraGeneral;
  for (let t = 0; t < n; t++) {
    const qt = Math.min(K, resto); resto -= qt;
    const gente = P.estructuraPorTurno + L * (P.cuadrillaMinima + (1 - P.cuadrillaMinima) * qt / K);
    personal += gente * w * primaTurno(P, t); plantilla += gente;
  }
  const costeExtra = extra * (L * w / K) * (1 + P.horasExtraRecargo);
  return { turnos: n, extra, plantilla, personal: personal + costeExtra, total: P.otrosFijos + personal + costeExtra + P.materias * q };
}
// Coste de la fábrica del pueblo: elige el número de turnos más barato para cada cantidad
export function costeFabrica(q, P = P_FAB) {
  let mejor = null;
  for (let n = 1; n <= P.turnosMax; n++) { const c = costeConTurnos(q, n, P); if (c && (!mejor || c.total < mejor.total - 1e-9)) mejor = c; }
  if (!mejor) return null;
  return { ...mejor, q, medio: mejor.total / q, variableMedio: (mejor.total - costeFabrica0(P)) / q };
}
// coste con la fábrica parada: lo que se paga aunque no se haga nada (otros fijos y estructura general)
const costeFabrica0 = P => P.otrosFijos + P.estructuraGeneral * P.costeTrabajador;
export function capacidadFabrica(P = P_FAB) {
  const K = capTurno(P);
  return { porTurno: K, turnos: [1, 2, 3].filter(n => n <= P.turnosMax).map(n => n * K), maxima: P.turnosMax * K + P.horasExtraTope * K * Math.min(P.turnosMax, 2), directosTurnoLleno: directosTurnoLleno(P) };
}
// coste de una unidad más (por diferencias, con un paso de 1 millar de m²)
export function marginalFabrica(q, P = P_FAB, paso = 1) {
  const a = costeFabrica(q, P), b = costeFabrica(q + paso, P);
  return a && b ? (b.total - a.total) / paso : null;
}

// ================================================================ 2. LAS DOS CURVAS DE MANUAL (con los mismos datos de partida)
// Poskeynesiana: coste directo constante hasta la capacidad práctica y coste fijo. Es la función que ya usa el motor
// (TECNICAS.fabrica, técnica A): costeFijo + costeVariable × cantidad.
export function curvaPK(q, P = P_FAB) {
  const F = P.otrosFijos + (P.estructuraGeneral + P.estructuraPorTurno * P.turnosHoy) * P.costeTrabajador;
  const v = P.materias + P.directosHoy * P.costeTrabajador / P.cantidadHoy, cap = P.cantidadHoy / P.usoHoy;
  if (q > cap + 1e-9) return null;
  return { q, total: F + v * q, medio: F / q + v, marginal: v, fijo: F, capacidad: cap };
}
// Neoclásica en U: C = F + c1·q + c2·q². Se calibra con la condición del manual: hoy la empresa produce donde
// el coste marginal iguala al precio, y su coste medio de hoy es el del motor. [CÁLC]
export function parametrosU(P = P_FAB) {
  const pk = curvaPK(P.cantidadHoy, P), q0 = P.cantidadHoy, F = pk.fijo;
  const c2 = (P.precio - pk.medio + F / q0) / q0, c1 = P.precio - 2 * c2 * q0;
  return { F, c1, c2, qMinimo: Math.sqrt(F / c2), medioMinimo: c1 + 2 * Math.sqrt(F * c2) };
}
export function curvaU(q, P = P_FAB) {
  const { F, c1, c2 } = parametrosU(P);
  return { q, total: F + c1 * q + c2 * q * q, medio: F / q + c1 + c2 * q, marginal: c1 + 2 * c2 * q };
}
// Tabla para dibujar en «Datos y modelo»: una fila por cantidad, con las tres curvas
export function curvasFabrica(P = P_FAB, puntos = 60) {
  const max = capacidadFabrica(P).maxima, filas = [];
  for (let i = 1; i <= puntos; i++) {
    const q = max * i / puntos, f = costeFabrica(q, P), pk = curvaPK(q, P), u = curvaU(q, P);
    filas.push({ q, pueblo: f && { medio: f.medio, marginal: marginalFabrica(Math.min(q, max - 1), P), turnos: f.turnos, extra: f.extra > 0 },
      pk: pk && { medio: pk.medio, marginal: pk.marginal }, u: { medio: u.medio, marginal: u.marginal } });
  }
  return filas;
}

// ================================================================ 3. LA HUERTA DE CÍTRICOS (por hectárea)
export const P_HUERTA = {
  rendimientoMax: 29860,     // kg de naranja por hectárea con abono y agua completos [M10: muestra de la Vega Baja, 2009/10]
  // --- abono: respuesta cuadrática con meseta. La forma (cada kilo de más rinde menos) es del IVIA [M12]; las cifras, [EST]
  nOptima: 200,              // kg de N por hectárea a partir de los cuales la cosecha no sube [EST: la tabla del IVIA está en imagen, SIN ABRIR]
  sinAbono: 0.6,             // cosecha sin abonar, como parte de la máxima [EST]
  excesoHabitual: 57,        // kg de N por hectárea que se aplican de más: 153,6 − 96,3 en los regadíos de la Acequia de Moncada [M14, CÁLC]
  // --- agua: cuadrática ajustada al ensayo de Moncada: con el 45 % del agua, el 80 % de la cosecha [A21 del dosier de medio ambiente, CÁLC]
  sensAgua: 0.2 / (0.55 * 0.55),
  // --- costes por hectárea, naranjo, en euros de 2009/10 [M10, cuadro I]. La recolección no está incluida
  abono: 599.85, agua: 1166.34,
  otrosVariables: 569.69 + 63.96 + 116.5 + 1373.91 + 155.61,   // fitosanitarios, otras materias, maquinaria, mano de obra y alquiler de maquinaria
  fijos: 1296.9, oportunidad: 557.18,
  actualizacion: 1,          // para pasar a euros de hoy [sin fuente abierta: decisión de Jordi]
  escalaMecanizada: 5386.23 / 5899.94,   // explotaciones de más de 8 ha con maquinaria propia: un 8,7 % menos de coste [M10; muestra pequeña]
};
// cosecha por hectárea (kg) según el nitrógeno (kg/ha) y el agua (1 = dotación completa)
export function rendimiento(N, agua = 1, P = P_HUERTA) {
  const x = Math.min(1, Math.max(0, N / P.nOptima)), fN = P.sinAbono + (1 - P.sinAbono) * (1 - (1 - x) * (1 - x));
  const w = Math.min(1, Math.max(0, agua)), fA = Math.max(0, 1 - P.sensAgua * (1 - w) * (1 - w));
  return P.rendimientoMax * fN * fA;
}
export const dosisHabitual = (P = P_HUERTA) => P.nOptima + P.excesoHabitual;
export function costeHuerta(N, agua = 1, P = P_HUERTA, { grande = false } = {}) {
  const k = P.actualizacion * (grande ? P.escalaMecanizada : 1), precioN = P.abono / dosisHabitual(P);
  const total = k * (precioN * N + P.agua * agua + P.otrosVariables + P.fijos + P.oportunidad), kg = rendimiento(N, agua, P);
  return { N, agua, kg, total, porKilo: total / kg, precioN: k * precioN };
}
// kilos que da el último kilo de abono, y lo que cuesta sacar un kilo más de fruta abonando más
export function marginalAbono(N, agua = 1, P = P_HUERTA) {
  const d = 0.01, kgPorKgN = (rendimiento(N + d, agua, P) - rendimiento(N, agua, P)) / d, precioN = costeHuerta(N, agua, P).precioN;
  return { kgPorKgN, costeKiloMas: kgPorKgN > 1e-9 ? precioN / kgPorKgN : Infinity };
}
// dosis que deja más dinero con un precio de la fruta en el árbol (€/kg): donde el último kilo de abono paga lo que cuesta
export function dosisRentable(precioFruta, agua = 1, P = P_HUERTA) {
  let mejor = 0, bMejor = -Infinity;
  for (let N = 0; N <= P.nOptima * 1.5; N += 0.5) { const c = costeHuerta(N, agua, P), b = precioFruta * c.kg - c.total; if (b > bMejor + 1e-9) { bMejor = b; mejor = N; } }
  return { N: mejor, beneficio: bMejor, kg: rendimiento(mejor, agua, P) };
}
// Tabla para «Datos y modelo»: coste por kilo y coste del kilo de más al ir subiendo el abono (la U de la huerta)
export function curvasHuerta(P = P_HUERTA, puntos = 40) {
  const filas = [];
  for (let i = 0; i <= puntos; i++) {
    const N = P.nOptima * 1.3 * i / puntos, c = costeHuerta(N, 1, P), m = marginalAbono(N, 1, P);
    filas.push({ N, kg: c.kg, porKilo: c.porKilo, kiloMas: m.costeKiloMas, kgPorKgN: m.kgPorKgN });
  }
  return filas;
}
