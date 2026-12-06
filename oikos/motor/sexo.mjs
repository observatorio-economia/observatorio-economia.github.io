// Hombres y mujeres en Vilanova (decisiones de Jordi, cuestionario del 03/12): sexo de cada persona, jornada parcial,
// parejas del mismo sexo, nombres de pila y horas de trabajo de casa. Sin sorteos: reglas fijas y reparto por restos.
// La regla del sexo y la tabla de horas son de Fable (dosier «El trabajo de Vilanova», v2, 03/12, partes 2.2 y 2.3;
// prototipo reparto-fable-v2/prueba-sexo.mjs). No cambia ningún euro de pueblo.json: solo añade p.sexo, p.jornada y p.nombre.
// Uso del guion: node poner-sexo.mjs (escribe pueblo.json, con copia en _superadas).

// ---------- 1. Proporción de mujeres en cada casilla
// [A] EPA 3T2025 (informe del Ministerio de Trabajo): agricultura 24,8 %, industria 28,5 %, construcción 10,4 %; parados 54,8 %.
// [EST] de Fable, a comprobar con la EPA por rama: reparto dentro de los servicios, autónomos, inactivos.
export const F = {
  sector: { agricultura: 0.248, industria: 0.285, construccion: 0.104,
            logistica: 0.22, transporte: 0.22, comercio: 0.50, hosteleria: 0.53, publico: 0.57, servicios: 0.58 },
  autonomo: -0.45, parado: 0.548, inactivoAdulto: 0.88, inactivoMayor: 0.85, pensionista: 0.47,
  monoparental: 0.814,      // [A] INE, Encuesta Continua de Hogares 2020 (nota de prensa del 07/04/2021): 81,4 %
  mayorSolo: 0.709,         // [A] ídem: 70,9 % de quienes tienen 65 años o más y viven solos
  soloMenor65: 0.41,        // [VERIFICAR] INE, ECH 2020
  ninas: 0.485,             // [VERIFICAR] proporción de niñas al nacer (INE, Movimiento Natural de la Población)
  // [A] INE, ECH 2020: 115.300 parejas del mismo sexo, el 1,0 % de las parejas (el INE pide tomarlo «con cautela»).
  // Reparto entre parejas de hombres y de mujeres: mitad y mitad [EST: la nota no lo da]
  mismoSexo: 0.010,
  lambda: 5,                // peso del ingreso dentro de la pareja; con 5 la brecha salarial del pueblo es del 13,6 % (INE 2023: 15,7 %)
  parcial: { M: 0.201, H: 0.067 },   // [A] EPA 3T2025: tiempo parcial, 20,1 % de las ocupadas y 6,7 % de los ocupados
  // quien entra a trabajar después: la misma parte, repartida por restos entre quienes entran (dinamica.mjs)
};
const logit = f => Math.log(f / (1 - f));
const sig = x => 1 / (1 + Math.exp(-x));
const casilla = p => (p.situacion === "asalariado" || p.situacion === "autonomo") ? p.sector : p.situacion === "inactivo" ? (p.edad >= 65 ? "inactivoMayor" : "inactivoAdulto") : p.situacion;
const objetivo = c => F.sector[c] ?? F[c] ?? null;
let AJUSTE = {};
function propension(p) {
  const c = casilla(p), f = objetivo(c);
  if (f == null || typeof f !== "number") return 0;
  return logit(f) + (p.situacion === "autonomo" ? F.autonomo : 0) + (AJUSTE[c] || 0);
}
// número fijo entre 0 y 1 para un texto (el mismo siempre)
export function fijo(txt) {
  let s = 2166136261; for (const ch of String(txt)) s = Math.imul(s ^ ch.charCodeAt(0), 16777619);
  s ^= s >>> 13; s = Math.imul(s, 0x5bd1e995); s ^= s >>> 15; return (s >>> 0) / 4294967296;
}

// Las parejas atan las casillas entre sí: se repite la asignación corrigiendo cada casilla hasta que su proporción de
// mujeres se acerca a la de la fuente (ajuste iterativo, sin sorteo). Fable, 03/12.
export function calibrar(hogares, lambda = F.lambda, vueltas = 60) {
  AJUSTE = {}; let H;
  for (let v = 0; v < vueltas; v++) {
    H = asignarSexo(structuredClone(hogares), lambda);
    const n = {}, m = {};
    for (const h of H) for (const p of h.personas) { const c = casilla(p); if (typeof objetivo(c) !== "number") continue; n[c] = (n[c] || 0) + 1; if (p.sexo === "M") m[c] = (m[c] || 0) + 1; }
    for (const c of Object.keys(n)) { const sh = Math.min(0.98, Math.max(0.02, (m[c] || 0) / n[c])); AJUSTE[c] = (AJUSTE[c] || 0) + 0.5 * (logit(objetivo(c)) - logit(sh)); }
  }
  return asignarSexo(structuredClone(hogares), lambda);
}
function cuota(lista, f) { let acum = 0, hechas = 0; for (const p of lista) { acum += f; if (Math.round(acum) > hechas) { p.sexo = "M"; hechas++; } else p.sexo = "H"; } }

export function asignarSexo(hogares, lambda = F.lambda) {
  const parejas = [], sueltos = { monoparental: [], mayorSolo: [], solo: [], piso: [], hijos: [] }; let ninasFijas = 0;
  for (const h of hogares) {
    const d = h.descripcion || "", P = h.personas;
    if (/^Pareja/.test(d) && P.length >= 2) {
      const [a, b] = P;
      const pi = sig(propension(a) - propension(b) - lambda * Math.log((a.ingreso + 1000) / (b.ingreso + 1000)));
      parejas.push({ a, b, pi, id: h.id, h });
      for (const p of P.slice(2)) {
        if (p.edad >= 60 && /madre|abuela/.test(d)) p.sexo = "M";
        else if (/una hija|una niña/.test(d)) { p.sexo = "M"; ninasFijas++; }
        else sueltos.hijos.push(p);
      }
    } else if (h.estrato === "un-adulto-hijos") {
      sueltos.monoparental.push(P[0]);
      for (const p of P.slice(1)) { if (/una hija/.test(d)) { p.sexo = "M"; ninasFijas++; } else sueltos.hijos.push(p); }
    } else if (h.estrato === "mayor-solo") sueltos.mayorSolo.push(P[0]);
    else if (h.estrato === "persona-sola") sueltos.solo.push(P[0]);
    else for (const p of P) sueltos.piso.push(p);
  }
  parejas.sort((x, y) => x.pi - y.pi || (x.id < y.id ? -1 : 1));
  let acum = 0, hechas = 0;
  for (const c of parejas) { acum += c.pi; const mujerA = Math.round(acum) > hechas; if (mujerA) hechas++; c.a.sexo = mujerA ? "M" : "H"; c.b.sexo = mujerA ? "H" : "M"; }
  // Parejas del mismo sexo (03/12, decisión de Jordi: «en su proporción real»): el 1,0 % de las parejas. Se eligen por un
  // número fijo de cada hogar; de cada una, la persona «b» pasa a tener el sexo de «a», alternando parejas de hombres y de mujeres.
  const nMismo = Math.round(F.mismoSexo * parejas.length);
  const elegidas = [...parejas].sort((x, y) => fijo(x.id + "·ms") - fijo(y.id + "·ms")).slice(0, nMismo);
  elegidas.forEach((c, i) => { const s = i % 2 ? "H" : "M"; c.a.sexo = s; c.b.sexo = s; c.h.mismoSexo = true; });
  const grupo = (l, f) => { if (!l.length) return; const m = l.reduce((s, p) => s + propension(p), 0) / l.length;
    let k = 0; const prob = () => l.map(p => sig(logit(f) + k + propension(p) - m));
    for (let i = 0; i < 60; i++) { const s = prob().reduce((x, y) => x + y, 0) / l.length; k += logit(f) - logit(Math.min(0.999, Math.max(0.001, s))); }
    const pr = prob(); const idx = l.map((p, i) => i).sort((i, j) => pr[i] - pr[j] || l[i].edad - l[j].edad);
    let ac = 0, he = 0; for (const i of idx) { ac += pr[i]; if (Math.round(ac) > he) { l[i].sexo = "M"; he++; } else l[i].sexo = "H"; } };
  grupo(sueltos.monoparental, F.monoparental);
  grupo(sueltos.mayorSolo, F.mayorSolo);
  grupo(sueltos.solo, F.soloMenor65);
  grupo(sueltos.piso, 0.5);
  const totalHijos = sueltos.hijos.length + ninasFijas;
  cuota(sueltos.hijos, Math.max(0, (F.ninas * totalHijos - ninasFijas) / (sueltos.hijos.length || 1)));
  return hogares;
}

// ---------- 2. Jornada parcial: los salarios anuales más bajos de cada sexo, hasta la proporción de la EPA
export function asignarJornada(hogares, parcial = F.parcial) {
  for (const s of ["M", "H"]) { const l = hogares.flatMap(h => h.personas).filter(p => p.sexo === s && p.situacion === "asalariado").sort((a, b) => a.ingreso - b.ingreso);
    const n = Math.round(parcial[s] * l.length); l.forEach((p, i) => p.jornada = i < n ? "parcial" : "completa"); }
  return hogares;
}

// ---------- 3. Nombres de pila, según el sexo y la década de nacimiento (año 1 del pueblo = 2025)
// [VERIFICAR] Listas hechas a partir de lo que se sabe de la estadística del INE «Nombres y apellidos» (los más frecuentes
// por década de nacimiento y provincia, con el Padrón) y de la del Portal Estadístico de la Generalitat. No se han podido
// abrir las tablas desde aquí (ine.es y pegv.gva.es no dejan leerlas a esta herramienta): hay que cambiarlas por las 10 de
// cada década de la provincia de Valencia cuando Jordi descargue el Excel del INE. El orden es el de la frecuencia.
export const NOMBRES = {
  M: [[1940, ["María", "Carmen", "Josefa", "Amparo", "Dolores", "Vicenta", "Francisca", "Concepción", "Pilar", "Rosario"]],
      [1950, ["María", "Carmen", "Amparo", "Josefa", "Dolores", "Pilar", "Teresa", "Concepción", "Rosa", "Isabel"]],
      [1960, ["María Carmen", "María Dolores", "Amparo", "María José", "Josefa", "Pilar", "Isabel", "Concepción", "Ana María", "Rosa María"]],
      [1970, ["María Carmen", "María José", "María Dolores", "Amparo", "María Ángeles", "Isabel", "Pilar", "Rosa María", "Ana María", "Mercedes"]],
      [1980, ["María José", "María Carmen", "Ana", "Isabel", "Cristina", "Amparo", "Nuria", "Eva", "Raquel", "Silvia"]],
      [1990, ["Laura", "Cristina", "María", "Sara", "Marta", "Ana", "Raquel", "Elena", "Lorena", "Patricia"]],
      [2000, ["Laura", "María", "Marta", "Andrea", "Paula", "Cristina", "Sara", "Ana", "Irene", "Lorena"]],
      [2010, ["Lucía", "Paula", "María", "Laura", "Andrea", "Marta", "Claudia", "Alba", "Sara", "Carla"]],
      [2020, ["Lucía", "Martina", "Sofía", "Paula", "María", "Julia", "Valeria", "Carla", "Daniela", "Alba"]],
      [9999, ["Lucía", "Sofía", "Martina", "Julia", "Vega", "Olivia", "Valeria", "Emma", "Alma", "Carla"]]],
  H: [[1940, ["José", "Vicente", "Antonio", "Francisco", "Manuel", "Juan", "Salvador", "Joaquín", "Enrique", "Miguel"]],
      [1950, ["José", "Vicente", "Antonio", "Francisco", "Manuel", "Juan", "Salvador", "Rafael", "Miguel", "Enrique"]],
      [1960, ["José", "Vicente", "Antonio", "Francisco", "José Luis", "Manuel", "Juan", "Salvador", "José Antonio", "Rafael"]],
      [1970, ["José Luis", "José Antonio", "Vicente", "Francisco", "José", "Juan Carlos", "Antonio", "Manuel", "Javier", "Salvador"]],
      [1980, ["José Luis", "Francisco Javier", "Vicente", "Juan Carlos", "José Manuel", "Carlos", "David", "Javier", "Jorge", "Rafael"]],
      [1990, ["David", "Javier", "Daniel", "Sergio", "Carlos", "Jorge", "Pablo", "Alejandro", "Rubén", "Vicente"]],
      [2000, ["Alejandro", "David", "Pablo", "Javier", "Daniel", "Sergio", "Carlos", "Adrián", "Jorge", "Álvaro"]],
      [2010, ["Alejandro", "Pablo", "Daniel", "Hugo", "Álvaro", "Adrián", "Javier", "David", "Marc", "Sergio"]],
      [2020, ["Hugo", "Lucas", "Martín", "Pablo", "Mateo", "Daniel", "Alejandro", "Leo", "Marc", "Pau"]],
      [9999, ["Hugo", "Mateo", "Martín", "Lucas", "Leo", "Manuel", "Pau", "Marc", "Gael", "Enzo"]]],
};
// pesos por puesto en la lista: el primero es el más frecuente
const PESO = [0.2, 0.15, 0.13, 0.11, 0.1, 0.09, 0.07, 0.06, 0.05, 0.04];
export function nombreDe(sexo, nacido, clave, usados = []) {
  const lista = (NOMBRES[sexo] || NOMBRES.M).find(([hasta]) => nacido < hasta)[1];
  const u = fijo(clave);
  let ac = 0, i = 0; for (; i < lista.length; i++) { ac += PESO[i]; if (u < ac) break; }
  i = Math.min(i, lista.length - 1);
  for (let k = 0; k < lista.length; k++) { const n = lista[(i + k) % lista.length]; if (!usados.includes(n)) return n; }
  return lista[i];
}
export function asignarNombres(hogares, anioBase = 2025) {
  for (const h of hogares) { const usados = []; h.personas.forEach((p, k) => { if (!p.nombre) p.nombre = nombreDe(p.sexo, anioBase - p.edad, `${h.id}·${k}`, usados); usados.push(p.nombre); }); }
  return hogares;
}

// ---------- 4. Horas al día de trabajo de casa y de cuidados (media por persona, todos los días del año). Fable, 03/12.
// Base: INE, Encuesta de Empleo del Tiempo 2009-2010 (ocupados 2 h 21 y 3 h 47; INE, Mujeres y hombres en España 2011);
// la forma por situación, de la explotación del Ayuntamiento de Madrid (2015). Todo [EST] hasta abrir las tablas del INE.
// [VERIFICAR] si el INE ya ha publicado la encuesta nueva (recogida 2024-2025; entregas previstas en 2026).
export const HORAS = {
  H: { completa: 1.9, parcial: 2.3, autonomo: 1.7, parado: 3.0, pensionista: 2.2, inactivo: 2.2, joven: 0.75, cuida: 3.4 },
  M: { completa: 3.4, parcial: 4.2, autonomo: 3.3, parado: 5.2, pensionista: 4.1, inactivo: 5.7, joven: 1.2, cuida: 5.4 },
  factorMenor0a5: { H: 1.45, M: 1.6 }, factorMenor6a12: { H: 1.15, M: 1.25 }, sinMenores: { H: 0.92, M: 0.9 },
  mayor85: { H: 0.4, M: 1.0 },
  desde: 10,
};
export function horasCasa(p, h) {
  if (p.edad < HORAS.desde) return 0;
  const s = p.sexo === "H" ? "H" : "M", T = HORAS[s];
  if (p.edad < 25 && (p.situacion === "menor" || p.situacion === "estudiante")) return T.joven;
  let base;
  if (p.situacion === "asalariado") base = T[p.cuida ? "cuida" : (p.jornada || "completa")];
  else if (p.situacion === "autonomo") base = T.autonomo;
  else base = T[p.situacion] ?? T.inactivo;
  if (p.edad >= 80) base *= 0.7;
  const edades = h.personas.filter(q => q !== p).map(q => q.edad);
  if (p.edad >= 18 && p.edad < 75) {
    if (edades.some(e => e <= 5)) base *= HORAS.factorMenor0a5[s];
    else if (edades.some(e => e <= 12)) base *= HORAS.factorMenor6a12[s];
    else base *= HORAS.sinMenores[s];
    if (edades.some(e => e >= 85)) base += HORAS.mayor85[s];
  }
  return base;
}
// horas de trabajo pagado al año [SUPUESTO de Fable: 1.760 h la jornada completa y 1.000 h la parcial]
export const horasPagadas = p => (p.situacion === "asalariado" || p.situacion === "autonomo") ? ((p.jornada === "parcial" || p.cuida) ? 1000 : 1760) : 0;

// resumen del año: horas de casa y pagadas por sexo, y lo de cada hogar
export function resumenHoras(hogares) {
  const r = { casa: { M: 0, H: 0 }, pagado: { M: 0, H: 0 }, personas10: { M: 0, H: 0 }, ocupados: { M: 0, H: 0 }, parcial: { M: 0, H: 0 }, cuidan: { M: 0, H: 0 }, personas: { M: 0, H: 0 } };
  for (const h of hogares) for (const p of h.personas) {
    const s = p.sexo === "H" ? "H" : "M", f = h.factor || 1;
    r.personas[s] += f;
    const hc = horasCasa(p, h);
    if (p.edad >= HORAS.desde) { r.casa[s] += hc * 365 * f; r.personas10[s] += f; }
    r.pagado[s] += horasPagadas(p) * f;
    if (p.situacion === "asalariado" || p.situacion === "autonomo") { r.ocupados[s] += f; if (p.jornada === "parcial" || p.cuida) r.parcial[s] += f; }
    if (p.cuida) r.cuidan[s] += f;
  }
  return r;
}
