// El juego de las dos gasolineras (SA 4, oligopolio) de Oikos 2. PROPUESTA de Fable, 30/11/2026.
// No forma parte de motor2/ ni lo modifica. No importa nada: se puede copiar tal cual a la maqueta.
//   1) El mercado: cada equipo fija su precio (Bertrand con producto diferenciado), calibrado para dar los mismos
//      números que el Cournot de dos gasolineras de motor2/oligopolio.mjs (nRef: 2).
//   2) La tabla de pagos, la mejor respuesta y el equilibrio.
//   3) La CNMC: detección, multa con el tope del 10 % y clemencia (Ley 15/2007, arts. 63, 65 y 66).
//   4) La «paciencia» mínima con y sin CNMC, con y sin clemencia.
//   5) La ronda completa y el estado de una carretera.
//   6) El paso al motor: las mismas cuatro piezas de piezasGasolinera, más la multa.
// Claves [G…]: fuentes del dosier (dosier-sa-gasolineras-fable-oikos-2026-11-30.md). [EST] estimación. [CÁLC] cuenta propia. [MOTOR] dato del motor.

// ================================================================ 1. EL MERCADO
export const P_JUEGO = {
  precio: 1.60,                     // € por litro cuando las dos compiten sin pactar [MOTOR: oligopolio.mjs]
  cv: 0.91,                         // carburante e impuestos, por euro vendido al precio de referencia [MOTOR]
  litrosEstacion: 3350190 / 1.60,   // litros al año de cada estación en la referencia [MOTOR]
  fijosEstacion: 170016 + 81200,    // personal y otros costes fijos [MOTOR]
  desvioClientes: 0.5,              // de cada 10 clientes que una pierde al subir el precio, 5 se van a la otra y 5 repostan en otra carretera.
                                    // Con 0,5 el pacto, la ruptura y la paciencia son EXACTAMENTE los del Cournot del motor [CÁLC; el valor no tiene fuente: EST]
  menu: [1.58, 1.60, 1.62, 1.64, 1.67],   // precios que puede elegir un equipo [EST: regla de juego]
};
export function demandaJuego(P = P_JUEGO) {
  const c = P.cv * P.precio, margenRef = P.precio - c, beta = P.litrosEstacion / margenRef, gamma = beta * P.desvioClientes;
  const alfa = P.litrosEstacion + (beta - gamma) * P.precio;
  return { c, margenRef, alfa, beta, gamma, elasticidadEstacion: -beta * P.precio / P.litrosEstacion, elasticidadCarretera: -(beta - gamma) * P.precio / P.litrosEstacion,
    precioPacto: (alfa / (beta - gamma) + c) / 2 };
}
// litros que vende la estación que pone el precio «mio» cuando la otra pone «suyo»
export function litros(mio, suyo, P = P_JUEGO) {
  const d = demandaJuego(P);
  return Math.max(0, d.alfa - d.beta * mio + d.gamma * suyo);
}
// resultado de un año para la estación que pone «mio»
export function resultadoEstacion(mio, suyo, P = P_JUEGO) {
  const d = demandaJuego(P), q = litros(mio, suyo, P), margen = mio - d.c;
  return { precio: mio, margen, litros: q, ventas: mio * q, bruto: margen * q, beneficio: margen * q - P.fijosEstacion };
}
// las dos estaciones de una carretera
export function mercado(precios, P = P_JUEGO) {
  const [a, b] = precios, A = resultadoEstacion(a, b, P), B = resultadoEstacion(b, a, P);
  return { estaciones: [A, B], precioMedio: (a * A.litros + b * B.litros) / (A.litros + B.litros || 1), litrosTotal: A.litros + B.litros, litrosMedios: (A.litros + B.litros) / 2 };
}

// ================================================================ 2. TABLA DE PAGOS, MEJOR RESPUESTA, EQUILIBRIO
// tabla[i][j] = beneficio (€ al año) de quien pone menu[i] cuando la otra pone menu[j]
export function tablaPagos(P = P_JUEGO, menu = P.menu) {
  return menu.map(mio => menu.map(suyo => resultadoEstacion(mio, suyo, P).beneficio));
}
// la tabla en miles de euros, lista para imprimir en la hoja del equipo
export function tablaEnMiles(P = P_JUEGO, menu = P.menu) {
  return tablaPagos(P, menu).map(f => f.map(x => Math.round(x / 1000)));
}
export function mejorRespuesta(suyo, P = P_JUEGO, menu = P.menu) {
  let mejor = menu[0];
  for (const p of menu) if (resultadoEstacion(p, suyo, P).beneficio > resultadoEstacion(mejor, suyo, P).beneficio + 1e-9) mejor = p;
  return mejor;
}
// mejor respuesta sin menú (cualquier precio): fórmula de la demanda lineal
export function mejorRespuestaLibre(suyo, P = P_JUEGO) {
  const d = demandaJuego(P);
  return (d.alfa + d.gamma * suyo + d.beta * d.c) / (2 * d.beta);
}
// parejas de precios del menú en las que a ninguna le conviene cambiar sola (equilibrios de Nash)
export function equilibrios(P = P_JUEGO, menu = P.menu) {
  const r = [];
  for (const a of menu) for (const b of menu) if (mejorRespuesta(b, P, menu) === a && mejorRespuesta(a, P, menu) === b) r.push([a, b]);
  return r;
}
// Las cuatro casillas que importan (el dilema del prisionero), con precio libre o con el menú
export function casillas(P = P_JUEGO, { conMenu = false } = {}) {
  const d = demandaJuego(P), menu = P.menu;
  const pPacto = conMenu ? menu.reduce((m, p) => resultadoEstacion(p, p, P).beneficio > resultadoEstacion(m, m, P).beneficio ? p : m) : d.precioPacto;
  const pComp = conMenu ? equilibrios(P)[0][0] : P.precio;
  const pRompe = conMenu ? mejorRespuesta(pPacto, P) : mejorRespuestaLibre(pPacto, P);
  return { precioCompetencia: pComp, precioPacto: pPacto, precioRompe: pRompe,
    competencia: resultadoEstacion(pComp, pComp, P),      // P: las dos compiten
    pacto: resultadoEstacion(pPacto, pPacto, P),          // R: las dos cumplen
    rompe: resultadoEstacion(pRompe, pPacto, P),          // T: la que rompe
    enganada: resultadoEstacion(pPacto, pRompe, P) };     // S: la que cumple mientras la otra rompe
}
// Los modelos de «Datos y modelo» para dos gasolineras
export function modelos(P = P_JUEGO) {
  const d = demandaJuego(P), k = casillas(P);
  // Bertrand de manual: producto idéntico, el cliente va siempre a la más barata → el precio baja hasta el coste
  const bertrand = { precio: d.c, margen: 0, beneficio: -P.fijosEstacion };
  return { bertrandManual: bertrand, competencia: k.competencia, pacto: k.pacto,
    nota: "«competencia» es a la vez el Cournot del motor y el equilibrio del juego de precios con producto diferenciado" };
}

// ================================================================ 3. LA CNMC
export const P_CNMC = {
  topeLegal: 0.10,           // multa máxima por infracción muy grave: 10 % del volumen de negocios total del año anterior [G1: Ley 15/2007, art. 63.1.c]
  tipoMulta: 0.05,           // tipo que aplica la CNMC del juego, sobre las ventas del año [EST: regla de juego]. En 2023 la CNMC real aplicó el 0,02-0,07 % [G6]
  probDeteccion: 0.107,      // probabilidad anual de que el cártel acabe descubierto: España, 2011-2018, como máximo [G7]
  probDado: 1 / 6,           // la versión en papel: se tira un dado y con un 6 hay inspección [EST]
  rebajaSegundo: 0.40,       // quien confiesa en segundo lugar: rebaja de entre el 30 y el 50 % [G1: art. 66.2.a]. Punto medio [EST]
  prescripcion: 4,           // rondas (años) durante las que se puede multar un pacto que ya no se habla [G1: art. 68.1]
};
export function multa(ventas, C = P_CNMC, tipo = C.tipoMulta) { return Math.min(tipo, C.topeLegal) * ventas; }
// Qué hace la CNMC en una ronda.
//   regimen: "sin" (no hay CNMC), "multa" (hay multa, sin clemencia) o "clemencia"
//   responsable: hay un pacto vivo o sin prescribir
//   confiesa: [bool, bool]; primero: 0 o 1 si las dos confiesan (quién entregó antes el papel); si falta, se sortea con azar()
//   azar: función que devuelve un número entre 0 y 1 (el dado)
export function resolverCNMC({ regimen = "clemencia", responsable, confiesa = [false, false], ventas, primero, prob, tipo }, azar = Math.random, C = P_CNMC) {
  const nada = { descubierto: false, via: null, multas: [0, 0], confiesa };
  if (regimen === "sin" || !responsable) return nada;
  const F = ventas.map(v => multa(v, C, tipo ?? C.tipoMulta)), n = confiesa.filter(Boolean).length;
  if (n === 0) {
    const sale = azar() < (prob ?? C.probDeteccion);
    return sale ? { descubierto: true, via: "inspección", multas: F, confiesa } : nada;
  }
  if (regimen === "multa") return { descubierto: true, via: "confesión", multas: F, confiesa };       // sin clemencia, confesar no libra a nadie
  if (n === 1) return { descubierto: true, via: "confesión", exenta: confiesa.indexOf(true), multas: F.map((f, i) => confiesa[i] ? 0 : f), confiesa };
  const p1 = primero ?? (azar() < 0.5 ? 0 : 1);
  return { descubierto: true, via: "confesión", exenta: p1, multas: F.map((f, i) => i === p1 ? 0 : f * (1 - C.rebajaSegundo)), confiesa };
}
// La tabla «¿confieso?» de una ronda: lo que espera pagar cada una (en €), según lo que hagan las dos
export function tablaConfesar(ventasPacto, { regimen = "clemencia", prob, tipo } = {}, C = P_CNMC) {
  const F = multa(ventasPacto, C, tipo ?? C.tipoMulta), p = prob ?? C.probDeteccion;
  if (regimen === "multa") return { F, callanLasDos: p * F, confiesoSolo: F, confiesaLaOtra: F, confiesanLasDos: F };
  return { F, callanLasDos: p * F, confiesoSolo: 0, confiesaLaOtra: F, confiesanLasDos: 0.5 * 0 + 0.5 * F * (1 - C.rebajaSegundo) };
}

// ================================================================ 4. LA PACIENCIA
// paciencia = probabilidad de que haya otra ronda (o, en el pueblo: probabilidad de que el negocio siga igual ÷ (1 + tipo de interés)).
// El pacto aguanta si cumplir siempre vale más que romper una vez y competir después para siempre.
//   sin CNMC:        paciencia ≥ (T − R) / (T − P)
//   con multa:       la multa esperada m = prob × multa la pagan igual la que cumple y la que rompe ese año → (T − R) / (T − P − m)
//   con clemencia:   la que rompe confiesa y no paga → (T − R + m) / (T − P)      (es la fórmula de pacienciaMinima del motor)
// Simplificación: tras una multa las estaciones pueden volver a pactar, y la que rompe no arrastra multas de años anteriores.
export function pacienciaMinima({ regimen = "sin", prob, tipo } = {}, P = P_JUEGO, C = P_CNMC) {
  const k = casillas(P), T = k.rompe.bruto, R = k.pacto.bruto, N = k.competencia.bruto;
  const m = regimen === "sin" ? 0 : (prob ?? C.probDeteccion) * multa(k.pacto.ventas, C, tipo ?? C.tipoMulta);
  if (R - m <= N) return { minima: Infinity, multaEsperada: m, motivo: "el pacto no compensa la multa esperada" };
  const minima = regimen === "clemencia" ? (T - R + m) / (T - N) : (T - R) / (T - N - m);
  return { minima, multaEsperada: m, gananciaPacto: R - N, tentacion: T - R };
}
// Paciencia «prudente» (Dal Bó y Fréchette [G10]): a partir de aquí cumplir es la mejor apuesta aunque no sepas si la otra cumplirá
export function pacienciaPrudente(P = P_JUEGO) {
  const k = casillas(P), T = k.rompe.bruto, R = k.pacto.bruto, N = k.competencia.bruto, S = k.enganada.bruto;
  return (T - R + N - S) / (T - S);
}
// Multa que quita las ganas de pactar: la ganancia anual del pacto dividida entre la probabilidad anual de detección [G7]
export function multaDisuasoria(prob = P_CNMC.probDeteccion, P = P_JUEGO, C = P_CNMC) {
  const k = casillas(P), ganancia = k.pacto.bruto - k.competencia.bruto, F = ganancia / prob;
  return { ganancia, multa: F, sobreVentasPacto: F / k.pacto.ventas, sobreVentasCompetencia: F / k.competencia.ventas, tope: C.topeLegal * k.pacto.ventas, elTopeBasta: C.topeLegal * k.pacto.ventas >= F };
}

// ================================================================ 5. LA RONDA Y LA CARRETERA
export function nuevaCarretera(nombre = "Carretera", equipos = ["A", "B"]) {
  return { nombre, equipos, ronda: 0, pactoVivo: false, rondasSinHablar: null, acumulado: [0, 0], multas: [0, 0], historial: [], terminada: false };
}
// decisiones = { hablan: [bool, bool], precioAcordado, precios: [pA, pB], confiesa: [bool, bool], primero }
// reglas  = { regimen, prob, tipo, probSeguir, rondasFijas }   (probSeguir es la «paciencia»: 5/6 con un dado, 1/2 con una moneda)
// azar    = { cnmc: () => número, seguir: () => número }   o una sola función para todo
export function jugarRonda(est, decisiones, reglas = {}, azar = Math.random, P = P_JUEGO, C = P_CNMC) {
  if (est.terminada) throw new Error("la carretera ya ha terminado");
  const az = typeof azar === "function" ? { cnmc: azar, seguir: azar } : azar;
  const { hablan = [false, false], precios, confiesa = [false, false] } = decisiones, regimen = reglas.regimen || "sin";
  for (const p of precios) if (reglas.soloMenu !== false && !P.menu.includes(p)) throw new Error(`precio ${p} fuera del menú`);
  // 1) ¿se han sentado a hablar? Solo si quieren las dos. Hablar de precios ya es la infracción, se cumpla o no [G1: art. 1.1.a]
  const hablado = hablan[0] && hablan[1];
  let pactoVivo = est.pactoVivo, rondasSinHablar = est.rondasSinHablar;
  if (hablado) { pactoVivo = true; rondasSinHablar = 0; } else if (rondasSinHablar != null) rondasSinHablar++;
  const responsable = regimen !== "sin" && rondasSinHablar != null && rondasSinHablar < C.prescripcion;
  // 2) precios y litros
  const m = mercado(precios, P), acordado = hablado ? decisiones.precioAcordado : (pactoVivo ? est.precioAcordado : undefined);
  const rompe = precios.map(p => acordado != null && p < acordado - 1e-9);
  // 3) la CNMC
  const cn = resolverCNMC({ regimen, responsable, confiesa: confiesa.map(x => x && responsable), ventas: m.estaciones.map(e => e.ventas), primero: decisiones.primero, prob: reglas.prob, tipo: reglas.tipo }, az.cnmc, C);
  if (cn.descubierto) { pactoVivo = false; rondasSinHablar = null; }
  if (rompe.some(Boolean)) pactoVivo = false;      // el pacto se ha roto, pero se puede multar hasta que prescriba
  const beneficios = m.estaciones.map((e, i) => e.beneficio - cn.multas[i]);
  // 4) ¿hay otra ronda?
  const ronda = est.ronda + 1;
  const terminada = reglas.rondasFijas ? ronda >= reglas.rondasFijas : (ronda >= (reglas.rondasMinimas || 0) && az.seguir() >= (reglas.probSeguir ?? 1));
  const linea = { ronda, hablado, precioAcordado: acordado, precios, rompe, litros: m.estaciones.map(e => e.litros), ventas: m.estaciones.map(e => e.ventas), bruto: m.estaciones.map(e => e.bruto),
    beneficioAntesDeMulta: m.estaciones.map(e => e.beneficio), cnmc: cn, multas: cn.multas, beneficios, precioMedio: m.precioMedio, litrosMedios: m.litrosMedios, responsable };
  return { ...est, ronda, pactoVivo, rondasSinHablar, precioAcordado: pactoVivo ? acordado : undefined, terminada,
    acumulado: est.acumulado.map((x, i) => x + beneficios[i]), multas: est.multas.map((x, i) => x + cn.multas[i]), historial: [...est.historial, linea] };
}
// Lo que ve cada equipo en su hoja o en su dispositivo tras la ronda (no ve los litros ni el beneficio de la otra, ni si ha confesado hasta que actúa la CNMC)
export function vistaEquipo(est, i) {
  const l = est.historial.at(-1), j = 1 - i;
  return { ronda: l.ronda, miPrecio: l.precios[i], suPrecio: l.precios[j], misLitros: l.litros[i], miBeneficio: l.beneficios[i], miMulta: l.multas[i], acumulado: est.acumulado[i],
    cnmc: l.cnmc.descubierto ? { via: l.cnmc.via, yoExenta: l.cnmc.exenta === i } : null };
}
// Lo que ve el proyector de una o de varias carreteras: precios, sin beneficios por equipo
export function vistaProyector(carreteras) {
  const ult = carreteras.map(c => c.historial.at(-1)).filter(Boolean);
  const litros = ult.reduce((s, l) => s + l.litros[0] + l.litros[1], 0);
  return { carreteras: carreteras.map(c => ({ nombre: c.nombre, precios: c.historial.at(-1)?.precios, cnmc: c.historial.at(-1)?.cnmc.via || null })),
    precioMedio: ult.reduce((s, l) => s + l.precios[0] * l.litros[0] + l.precios[1] * l.litros[1], 0) / (litros || 1),
    litrosPorEstacion: litros / (2 * ult.length || 1), multas: ult.reduce((s, l) => s + l.multas[0] + l.multas[1], 0) };
}

// ================================================================ 6. EL PASO AL MOTOR
// Resumen de una sesión para el pueblo: la estación «representativa» es la media de todas las estaciones de todas las carreteras
// en las rondas que se indiquen (por defecto, todas).
export function resumenSesion(carreteras, { desde = 1, hasta = Infinity } = {}) {
  let litros = 0, ventas = 0, multas = 0, n = 0;
  for (const c of carreteras) for (const l of c.historial) if (l.ronda >= desde && l.ronda <= hasta) { litros += l.litros[0] + l.litros[1]; ventas += l.ventas[0] + l.ventas[1]; multas += l.multas[0] + l.multas[1]; n += 2; }
  return { precio: ventas / litros, litros: litros / n, multaPorEstacionYRonda: multas / n, estacionesRonda: n };
}
// Las mismas cuatro piezas que piezasGasolinera de oligopolio.mjs. r = resumen del año del motor; antes y despues = { precio, litros }.
export function piezasMotor(r, antes, despues, id = "gasolinera") {
  const e = r.empresas.find(x => x.id === id), dp = despues.precio / antes.precio - 1, dq = despues.litros / antes.litros - 1;
  const parteHogares = e.deHogares / r.gasto.porGrupo.transporte;
  return [
    { tipo: "precioVenta", empresa: id, cambio: dp },
    { tipo: "pedidos", empresa: id, cambio: dq },
    { tipo: "clientes", empresas: [id], cambio: dq, otros: dq, destino: "fuera" },
    { tipo: "precioFuera", grupo: "transporte", subida: dp * parteHogares },
  ];
}
// La situación de partida del motor (las dos compiten sin pactar)
export function referencia(P = P_JUEGO) { return { precio: P.precio, litros: P.litrosEstacion }; }
// La multa, con una pieza que el motor ya entiende: sube los otros costes fijos de la gasolinera ese año. Al año siguiente hay que mandar «deshacer».
// fijosMotor = otros costes fijos de la gasolinera en el motor (empresa.fijos del resumen del año).
export function piezasMulta(importe, fijosMotor, id = "gasolinera") {
  const cf = importe / fijosMotor;
  return { poner: [{ tipo: "costes", empresa: id, cf }], deshacer: [{ tipo: "costes", empresa: id, cf: 1 / (1 + cf) - 1 }] };
}
// Lo que paga de más un hogar medio del pueblo en un año por la subida del precio (en €)
export function loQueNotanLosHogares(r, antes, despues, nHogares, id = "gasolinera") {
  const e = r.empresas.find(x => x.id === id), dp = despues.precio / antes.precio - 1;
  return { subidaPrecio: dp, totalHogares: e.deHogares * dp, porHogar: e.deHogares * dp / nHogares, parteDelTransporte: e.deHogares / r.gasto.porGrupo.transporte,
    reparto: { hogares: e.deHogares / e.ventas, empresasDelPueblo: (e.ventasPueblo - e.deHogares) / e.ventas, dePaso: e.ventasFuera / e.ventas } };
}

// ================================================================ 7. EQUIPOS DE PRUEBA (para ensayar la sesión sin alumnos)
// Cada estrategia recibe (historial, yo, reglas, P) y devuelve { hablar, precio, confesar }
export const ESTRATEGIAS = {
  compite: () => ({ hablar: false, precio: 1.60, confesar: false }),
  cumple: (h, yo, reglas, P) => ({ hablar: true, precio: casillas(P, { conMenu: true }).precioPacto, confesar: false }),
  // cumple mientras la otra cumpla; si la otra rompe una vez, compite siempre («gatillo»)
  gatillo: (h, yo, reglas, P) => { const k = casillas(P, { conMenu: true }), rota = h.some(l => l.rompe[1 - yo]); return { hablar: !rota, precio: rota ? k.precioCompetencia : k.precioPacto, confesar: false }; },
  // habla, promete y rompe a la primera; con clemencia, además confiesa. Después compite
  tramposa: (h, yo, reglas, P) => { const k = casillas(P, { conMenu: true }), ya = h.some(l => l.rompe[yo]); return ya ? { hablar: false, precio: k.precioCompetencia, confesar: false } : { hablar: true, precio: k.precioRompe, confesar: reglas.regimen === "clemencia" }; },
};
export function ensayarCarretera(estrategias, reglas, azar = Math.random, P = P_JUEGO, C = P_CNMC, maxRondas = 60) {
  let est = nuevaCarretera("ensayo"); const k = casillas(P, { conMenu: true });
  while (!est.terminada && est.ronda < maxRondas) {
    const d = estrategias.map((s, i) => ESTRATEGIAS[s](est.historial, i, reglas, P));
    est = jugarRonda(est, { hablan: d.map(x => x.hablar), precioAcordado: k.precioPacto, precios: d.map(x => x.precio), confiesa: d.map(x => x.confesar) }, reglas, azar, P, C);
  }
  return est;
}
// generador de azar con semilla, para que las pruebas den siempre lo mismo
export function azarConSemilla(semilla = 1) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
