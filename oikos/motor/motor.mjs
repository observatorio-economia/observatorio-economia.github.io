// Motor 2 de Oikos: el pueblo real (Vilanova de l'Horta). FASE 1.
// Fase 1: hogares, flujo circular, mercado de bienes y sector público (Estado y ayuntamiento).
// No incluye todavía: plan de las empresas y empleo (fase 2), mercado de alquiler (fase 3),
// crédito y banco (fase 4), exterior y medio ambiente (fase 5). Mientras, el empleo es fijo,
// el alquiler en vigor sube con el IPC y las hipotecas se amortizan con el euríbor del año anterior.
//
// Uso:
//   const est = crearPueblo({ hogares });           // calcula el año 1
//   const est2 = calcularAnio(est, { noticias, acuerdos });  // año siguiente (no modifica est)
//   est2.historia[est2.historia.length - 1]          // resultado del año
//
// El orden de cálculo sigue el diseño de Fable (§ 4.0): 1 noticias y acuerdos · 2 exterior · 3 precios ·
// 4 salarios, pensiones y prestaciones · 7 vivienda · 8 Estado · 9 hogares · 10 ventas de las empresas ·
// 11 ayuntamiento · 12 cierre. Lo que una cosa provoca «de vuelta» llega al año siguiente.

import { aguaMunicipal } from "./agua-municipal.mjs";
import { epaDelAnio } from "./epa.mjs";
import { abrirEstacion, anotarRegimen, registroGasolineras, empezarMonopolio, P_GAS_PUEBLO } from "./gasolineras-pueblo.mjs";
import { aprobarPoligono, avanzaPoligono } from "./poligono.mjs";
import { abrirEscuela, cuentasEscuela } from "./escuela.mjs";
import { P as P_BASE, GRUPOS, GRUPO_EMPRESAS } from "./parametros.mjs";
import { EMPRESAS, AYTO } from "./datos-partida.mjs";
import { azarHogar } from "./azar.mjs";
import { marcarSumergida, noticiaSumergida, resumenSumergida } from "./sumergida.mjs";
import { prepararSeguros, primaHogar, siniestroHogar, noticiaSeguros, resumenSeguros } from "./seguros.mjs";   // 05/12
import { prepararBolsa, noticiaBolsa, pasoBolsa, resumenBolsa } from "./bolsa.mjs";   // 05/12
import { prepararAmpliaciones, noticiaAmpl, gastoAdelantado, capitalHogar, anotarCapital, cierreAmpliaciones } from "./ampliaciones.mjs";   // 05/12
import { prepararEmpresas, fijarReferencias, planEmpresas, prestacionParo, cuentasEmpresas, cerrarEmpresas, salariosEmpresas, prepararCompetencia, cambiarTecnica, presionPrecios, moverClientes } from "./fase2.mjs";
import { MERCADOS, TECNICAS } from "./datos-partida.mjs";
import { P_REG, TECNICAS_PIEZAS, anadirPiezas, prepararReguladores, referenciasReguladores, pasoReguladores, cierreReguladores } from "./reguladores.mjs";
const TECNICAS_REG = { ...TECNICAS, piezas: TECNICAS_PIEZAS };
import { resumenHoras } from "./sexo.mjs";
import { P_DESIGUALDAD, dispersar, prepararPosiciones, sueldoEntrada } from "./desigualdad.mjs";   // la desigualdad del pueblo, como l'Horta Nord (03/12)
import { P_SUELO, sueloUrbano, pasoHuerta } from "./suelo.mjs";   // el suelo y la renta (pieza 3, 03/12)
import { P_SERVICIOS, serviciosPublicos, relevoPublico } from "./servicios-publicos.mjs";   // sanidad y educación en el pueblo (03/12)
import { P_RAMASN, pasoRamasN } from "./ramas-normal.mjs";   // más ramas con precio normal y productividad (Fable, 03/12; decisión de Jordi, 03/12)
import { P_COM, prepararComercio, noticiaComercio, pasoComercio } from "./comercio.mjs";   // capa de comercio (Fable, 03/12; en el motor desde el 03/12)
import { P_DIN, P_DEMO, P_CUIDADOS, anotarHistorias, iniciarDinamica, pasoReloj, pasoExterior, convenioDinamico, resumenDinamica, pasoDemografia, relevoAutonomos, pasoInactividad, P_INACTIVIDAD } from "./dinamica.mjs";
import { prepararVivienda, mercadoVivienda } from "./fase3.mjs";
import { prepararBanco, interesesDepositos, noticiaCredito, cerrarBanco } from "./fase4.mjs";
import { prepararExterior, noticiaExterior, cuentaExterior } from "./fase5.mjs";
import { P_FISCAL, crearFiscal, decisionesFiscales, atrasosProveedores, limitePolizaCrisis, cierreFiscal } from "./deuda-publica.mjs";   // PROTOTIPO de Fable (05/12): deuda en tres niveles
import { crearAmbiente, pasoAmbiente } from "./fase6.mjs";
import { crearRecursos, piezasRecursos, informeRecursos, piezasHistoria } from "./recursos.mjs";
import { P_CADENA, crearCadena, piezasCadena, informeCadena, aplicarCosteAgricultor } from "./cadena.mjs";   // sectores nuevos (prototipo de Fable, 05/12)
import { P_TURISMO, crearTurismo, pasoTurismo, informeTurismo } from "./turismo-local.mjs";
import { P_SOLAR, crearSolar, pasoSolar, informeSolar } from "./solar.mjs";
import { foto, prepararCuentas, cerrarCajas, construirCuentas, exteriorDesdeCuentas } from "./contabilidad.mjs";

const clon = x => structuredClone(x);
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

// ---------------------------------------------------------------- reglas sueltas
// IRPF por tramos; los límites se multiplican por «escala» (deflactación)
export function irpf(base, tramos, escala = 1) {
  let t = 0, prev = 0;
  for (const [lim, tipo] of tramos) { const L = lim * escala; if (base > prev) t += (Math.min(base, L) - prev) * tipo; prev = L; }
  return t;
}
// cuota anual de un préstamo con cuota constante (pagos mensuales)
export function cuotaAnual(capital, anios, tipo) {
  if (capital <= 0 || anios <= 0) return 0;
  const r = tipo / 12, n = anios * 12;
  return r === 0 ? capital / anios : 12 * capital * r / (1 - Math.pow(1 + r, -n));
}
// unidades de consumo (escala del INE): primer adulto 1; otros de 14 o más, 0,5; menores de 14, 0,3
export function unidadesConsumo(h) {
  let u = 0, ad = 0;
  for (const p of h.personas) { if (p.edad < 14) u += 0.3; else { u += ad === 0 ? 1 : 0.5; ad++; } }
  return u;
}
const propension = (tabla, rentaUC) => tabla.find(([lim]) => rentaUC < lim)[1];

// la pieza que deshace al año siguiente una pieza de un acuerdo de un año
function inversaDe(n) {
  if (n.tipo === "costes") return { ...n, cv: n.cv ? -n.cv : undefined, cf: n.cf ? 1 / (1 + n.cf) - 1 : undefined };
  if (n.tipo === "clientes") return { ...n, cambio: 1 / (1 + (n.cambio || 0)) - 1, otros: n.otros ? 1 / (1 + n.otros) - 1 : undefined };
  if (n.tipo === "abono") return { ...n, cambioMensual: -n.cambioMensual };
  if (n.tipo === "pedidos") return { ...n, cambio: 1 / (1 + n.cambio) - 1 };
  return null;
}
// familia numerosa (Ley 40/2003, arts. 2 y 3; dosier de presupuesto de Fable, § 5): tres o más hijos, o una sola persona
// progenitora con dos. Cuentan como hijos quienes tienen menos de 21 años, o hasta 25 si estudian, y no ganan más del salario
// mínimo. pueblo.json no dice quién es hijo de quién: es hijo quien cumple eso y tiene al menos 16 años menos que el adulto
// mayor [APROX]. Quedan fuera los casos de discapacidad (el motor no la tiene) y el título oficial.
export function cumpleBonificacion(h, condicion, smi = Infinity) {
  if (condicion !== "familiaNumerosa") return false;
  const mayor = Math.max(...h.personas.map(p => p.edad));
  const hijos = h.personas.filter(p => (p.edad < 21 || (p.edad <= 25 && p.situacion === "estudiante")) && p.edad <= mayor - 16 && (p.ingreso || 0) <= smi);
  const adultos = h.personas.length - hijos.length;
  return hijos.length >= 3 || (adultos === 1 && hijos.length >= 2);
}
// ---------------------------------------------------------------- crear el pueblo (año 1)
// modo historia (04/12): el pueblo de 2005 era más joven que el de 2025. Cada tramo de edad del pueblo se multiplica por la
// razón 2005 / 2025 de la Comunitat, y hogares sin negocio en el pueblo se cambian por copias de otros hogares hasta
// acercarse a esa pirámide: en cada paso, el cambio que más la acerca. Determinista
function piramide2005(hogares, Pd) {
  const T = Pd.tramos, G = T.length + 1, tramo = e => { let g = 0; while (g < T.length && e >= T[g]) g++; return g; };
  const vec = h => { const v = new Array(G).fill(0); for (const p of h.personas) v[tramo(p.edad)]++; return v; };
  const tot = new Array(G).fill(0); let N = 0;
  for (const h of hogares) vec(h).forEach((c, g) => { tot[g] += c; N += c; });
  const raw = tot.map((c, g) => c / N * Pd.cv2005[g] / Pd.cv2025[g]), sr = raw.reduce((a, b) => a + b, 0), obj = raw.map(x => x / sr);
  const dist = (t, n) => t.reduce((s, c, g) => s + (c / n - obj[g]) ** 2, 0);
  const libre = h => !h.personas.some(p => p.local);
  // un representante por forma de hogar (tipo y edades por tramo): el primero por id
  const firma = h => (h.tipo || "") + "|" + vec(h).join(",");
  const orden = hogares.map((h, i) => [h, i]).filter(([h]) => libre(h)).sort((a, b) => a[0].id.localeCompare(b[0].id));
  const donantes = []; const visto = new Set();
  for (const [h] of orden) { const f = firma(h); if (!visto.has(f)) { visto.add(f); donantes.push({ h, v: vec(h) }); } }
  const cambiado = new Set(); let k = 0, D = dist(tot, N);
  while (k < 400) {
    let mejor = null; const vistas = new Set();
    for (const [h, i] of orden) {
      if (cambiado.has(i)) continue; const f = firma(h); if (vistas.has(f)) continue; vistas.add(f);
      const vv = vec(h);
      for (const d of donantes) {
        const n2 = N - vv.reduce((a, b) => a + b, 0) + d.v.reduce((a, b) => a + b, 0);
        const t2 = tot.map((c, g) => c - vv[g] + d.v[g]); const D2 = dist(t2, n2);
        if (D2 < D - 1e-7 && (!mejor || D2 < mejor.D2)) mejor = { i, d, D2, t2, n2 };
      }
    }
    if (!mejor) break;
    const viejo = hogares[mejor.i], nuevo = clon(mejor.d.h); nuevo.id = viejo.id; nuevo.direccion = viejo.direccion; nuevo.factor = viejo.factor;
    hogares[mejor.i] = nuevo; cambiado.add(mejor.i); tot.splice(0, G, ...mejor.t2); N = mejor.n2; D = mejor.D2; k++;
  }
  return k;
}
export function crearPueblo({ hogares, parametros = {} }) {
  const P = { ...clon(P_BASE), ...clon(parametros) };
  // capa 1 del motor dinámico (capitales reguladores): apagada si no se pide; lo que se pase completa a lo de partida
  P.reguladores = { ...clon(P_REG), ...clon(parametros.reguladores || {}) };
  // capas 2 y 3 del motor dinámico (reloj de fuera y trabajo): apagadas si no se piden
  P.din = { ...clon(P_DIN), ...clon(parametros.din || {}) };
  { const pf = parametros.fiscal || {}; P.fiscal = { ...clon(P_FISCAL), ...clon(pf) }; for (const k of ["estado", "gv", "prima", "pesos", "deterioro", "proveedores"]) P.fiscal[k] = { ...clon(P_FISCAL[k]), ...clon(pf[k] || {}) }; }   // PROTOTIPO fiscal
  P.din.demo = { ...clon(P_DEMO), ...clon((parametros.din && parametros.din.demo) || {}) };
  P.comercio = { ...clon(P_COM), ...clon(parametros.comercio || {}) };
  P.ramasN = { ...clon(P_RAMASN), ...clon(parametros.ramasN || {}) };
  P.servicios = { ...clon(P_SERVICIOS), ...clon(parametros.servicios || {}) };
  P.suelo = { ...clon(P_SUELO), ...clon(parametros.suelo || {}) };
  P.desigualdad = { ...clon(P_DESIGUALDAD), ...clon(parametros.desigualdad || {}) };
  P.inactividad = { ...clon(P_INACTIVIDAD), ...clon(parametros.inactividad || {}) };
  P.gasPueblo = { ...clon(P_GAS_PUEBLO), ...clon(parametros.gasPueblo || {}) };   // una gasolinera hasta que abra la segunda (gasolineras-pueblo.mjs, 07/12)   // salir del mercado de trabajo antes de los 66 (dinamica.mjs, 04/12)
  const hogaresPartida = clon(hogares);
  if (P.din.activa && P.din.reloj?.modo === "historia" && P.din.reloj.historia?.piramide2005) piramide2005(hogaresPartida, P.din.reloj.historia.piramide2005);
  dispersar(hogaresPartida, P);
  P.din.cuidados = { ...clon(P_CUIDADOS), ...clon((parametros.din && parametros.din.cuidados) || {}) };
  const est = {
    anio: 1, P,
    hogares: hogaresPartida.map(h => {
      h.personas.forEach(p => { p.ingresoBase = p.ingreso; });
      h.base = { otrasPrestaciones: h.otrasPrestaciones || 0, rentasCapital: h.rentasCapital || 0, alquilerCobrado: h.alquilerCobrado || 0 };
      h.depositos = h.depositos || 0;
      const v = h.vivienda;
      if (v.tenencia === "alquiler") v.alquilerActual = v.alquiler;
      if (v.tenencia === "hipoteca") v.hipoteca.tipoContrato = P.euribor + P.diferencialHipoteca; // las fijas conservan este tipo
      return h;
    }),
    empresas: clon(EMPRESAS).map(e => ({ ...e, ventasFuera0: e.ventas * (1 - e.loc), pedidos: 1 })),
    ayto: { ...clon(AYTO), ibiTipo: P.ibiTipo, extra: { ingresos: {}, gastos: {} } },
    precios: Object.fromEntries(GRUPOS.map(g => [g, 1])),
    preciosFuera: Object.fromEntries(GRUPOS.map(g => [g, 1])),
    nivel: 1,                   // nivel general de precios del pueblo (IPC, año 1 = 1)
    ipc: P.inflacionPrevia,     // inflación del año (en el año 1, la del «año 0»)
    crecSalario: P.inflacionPrevia,
    idx: { salario: 1, ipcAcum: 1, tramos: 1, smi: P.smi, fuera: 1, catastro: 1, alquiler: 1 },
    euribor: P.euribor, euriborAnterior: P.euribor, euriborDic: P.euribor, euriborDicAnterior: P.euribor,
    inflacionFuera: P.inflacionFuera,
    noticiasEnVigor: [],
    subidaEnergiaAnt: 0,        // subida de la energía de fuera el año anterior, por encima de la inflación (efecto indirecto)
    edadPrecioRel: Object.fromEntries(GRUPOS.map(g => [g, 0])),   // años que lleva un grupo con su precio relativo cambiado
    pagoExtra: 0,
    historia: [],
  };
  prepararPosiciones(est);   // cada persona, su sitio fijo en la escala de sueldos (desigualdad.mjs, 03/12)
  if (P.reguladores.activo) anadirPiezas(est);   // el proveedor de la Ford solo existe con la capa de capitales reguladores
  prepararEmpresas(est);
  if (P.viv && P.viv.activa) prepararVivienda(est);
  if (P.banco && P.banco.activa) prepararBanco(est);
  if (P.exterior && P.exterior.activa) prepararExterior(est);
  prepararCuentas(est);   // contabilidad: caja y deuda de cada empresa, tesorería municipal
  if (P.amb && P.amb.activa) { est.amb = crearAmbiente({ escenario: P.amb.escenario, parametros: P.amb.parametros || {} }); est.ambPendientes = []; }
  // calibración: pesos del IPC y «otros clientes del pueblo» de cada empresa, con el gasto de los hogares del año 1
  const prueba = est.hogares.map(h => calcularHogar(h, est, { simular: true }));
  const gastoG = Object.fromEntries(GRUPOS.map(g => [g, suma(prueba, r => r.gasto[g] * r.factor)]));
  const total = suma(GRUPOS, g => gastoG[g]);
  est.pesosIPC = Object.fromEntries(GRUPOS.map(g => [g, gastoG[g] / total]));
  calibrarEmpresas(est, prueba);
  // los dueños vecinos cobran lo que gana su local (auditoría de Fable y decisión de Jordi, 30/11): se recalibra y se vuelve a calibrar
  if (P.duenos && P.duenos.deSuLocal) {
    ajustarDuenos(est, prueba);
    const prueba2 = est.hogares.map(h => calcularHogar(h, est, { simular: true }));
    const gastoG2 = Object.fromEntries(GRUPOS.map(g => [g, suma(prueba2, r => r.gasto[g] * r.factor)])), total2 = suma(GRUPOS, g => gastoG2[g]);
    est.pesosIPC = Object.fromEntries(GRUPOS.map(g => [g, gastoG2[g] / total2]));
    calibrarEmpresas(est, prueba2);
  }
  // la gasolinera, sola en el pueblo hasta que abra la segunda: precio y litros de monopolio (gasolineras-pueblo.mjs, 07/12)
  empezarMonopolio(est, moverClientes);
  // IAE: lo pagan las empresas que facturan más de un millón (TRLRHL, art. 82.1.c), según lo que venden [SIMPLIFICADO].
  // Si una cierra, el ayuntamiento deja de cobrarlo (decisión de Jordi, 01/12). El IBI de su nave o local lo sigue pagando el dueño del inmueble.
  // (el reparto se hace con las ventas del año 1, en el ayuntamiento del primer año: ver apartado 11)
  // «año 0»: lo que gastaba cada hogar antes de empezar (con los ingresos irregulares de ese año), para el colchón
  est.anio = 0;
  est.hogares.forEach(h => { const r = calcularHogar(h, est, { simular: true }); h.extraAnterior = r.extra; h.nivelAnterior = nivelExtra(est); });
  est.anio = 1;
  est.fotoAntes = foto(est);   // contabilidad: los saldos antes de empezar el año
  cerrarAnio(est, [], {});
  fijarReferencias(est);
  est.mercados = structuredClone(MERCADOS);
  prepararCompetencia(est);
  if (P.reguladores.activo) { referenciasReguladores(est); prepararReguladores(est); }
  if (P.din.activa) iniciarDinamica(est);
  crearFiscal(est);   // PROTOTIPO fiscal: la cuenta satélite del Estado y de la Generalitat
  marcarSumergida(est);   // economía sumergida (05/12): quién trabaja sin contrato
  prepararSeguros(est); prepararBolsa(est);   // seguros y bolsa (05/12)
  prepararAmpliaciones(est);   // migración visible, pueblo gemelo, plataformas, bienestar, expectativas, cripto (05/12)
  if (P.comercio.activo && est.aranceles) prepararComercio(est);
  if (P.cadena && P.cadena.activa) est.cad = crearCadena(P.cadena);            // sectores nuevos (prototipo de Fable, 05/12)
  if (P.turismoLocal && P.turismoLocal.activa) est.tur = crearTurismo(P.turismoLocal);
  if (P.solar && P.solar.activa) est.sol = crearSolar(P.solar);
  if (P.rec && P.rec.activa) est.rec = crearRecursos({ escenario: P.rec.escenario || "comoHastaAhora" });   // recursos naturales (MEDEAS; 04/12)
  return est;
}

// El dueño vecino de un local cobra lo que gana su local (decisión de Jordi, 30/11, tras la auditoría de Fable). Antes cobraba
// unos 33.400 € aunque su local ganara 8.500 €, y la diferencia no salía de ninguna parte. Ahora su sueldo de dueño sale de
// los costes fijos de partida, que se habían subido para que ningún local naciera con beneficios fuera de lo normal: hasta el
// 75 % de ellos (el resto es alquiler, suministros y reposición), y como mucho lo que cobraba. Cada año cobra ese sueldo más
// lo que su local ganó o perdió por encima el año anterior, sin bajar de cero.
function ajustarDuenos(est, res) {
  const dueños = {}, localNeto = localPorGrupo(est, res);
  for (const h of est.hogares) for (const p of h.personas) if (p.local) (dueños[p.local] ||= []).push([h, p]);
  for (const e of est.empresas) {
    const os = dueños[e.id]; if (!os) continue;
    const S0 = suma(os, ([h, p]) => p.ingresoBase * h.factor), pago = Math.min(est.P.duenos.parteMaxCf * e.cf, S0);
    e.cf -= pago; e.pagoDueno = pago;
    // lo que el local gana además el año 1, con las ventas de la calibración: el dueño lo cobra desde el principio
    const deHogares = suma(Object.entries(est.cuotaGrupo[e.id] || {}), ([g, c]) => c * localNeto[g]), ventas = (e.otrosClientes0 || 0) + deHogares + (e.ventasFuera0 || 0);
    const resto = Math.max(0, ventas * (1 - e.cv) - e.empleo * e.salario * (1 + est.P.cotEmp) - e.cf - pago);
    for (const [, p] of os) { p.ingresoAntesDeSuLocal = p.ingresoBase; p.ingresoBase *= pago / S0; p.ingreso = p.ingresoBase + resto * (p.ingresoBase / pago); }
  }
}
// reparte el gasto local de los hogares entre las empresas y deja el resto como «otros clientes del pueblo»
// (trabajadores de fuera, ayuntamiento, otras empresas), que crecen con los precios
function calibrarEmpresas(est, res) {
  const localNeto = localPorGrupo(est, res);
  est.cuotaGrupo = {};
  for (const [g, ids] of Object.entries(GRUPO_EMPRESAS)) {
    const es = est.empresas.filter(e => ids.includes(e.id)), base = suma(es, e => e.ventas * e.loc);
    // la cuota de cada empresa en el gasto de los hogares de su grupo: la del censo, o según sus ventas en el pueblo
    es.forEach(e => { (est.cuotaGrupo[e.id] ||= {})[g] = e.cuotaHogares ?? (e.ventas * e.loc) / base; });
  }
  est.avisosCalibracion = [];
  for (const e of est.empresas) {
    const deHogares = suma(Object.entries(est.cuotaGrupo[e.id] || {}), ([g, c]) => c * localNeto[g]);
    e.otrosClientes0 = e.ventas * e.loc - deHogares;
    if (e.otrosClientes0 < 0) {
      est.avisosCalibracion.push(`${e.nombre}: los hogares le compran ${Math.round(deHogares)} € y la tabla dice ${Math.round(e.ventas * e.loc)} € de ventas en el pueblo. Se suben sus ventas en el pueblo.`);
      e.otrosClientes0 = 0;
    }
    // Margen de partida: si con lo que compran los hogares una empresa ganara más del margen máximo, se suben sus
    // costes fijos (alquiler del local, amortización, gerencia) hasta ese margen. Así ninguna empresa nace con beneficios
    // fuera de lo normal en su sector (diseño, § 6.2, prueba 11).
    const ventas = e.otrosClientes0 + deHogares + e.ventasFuera0;
    // (04/12) el coste de personal de las empresas sale de los datos con el tipo legal de cotización (32 %); el motor cotiza
    // al tipo efectivo (26 %: Eurostat, D611 / D11). La diferencia se queda en sus costes fijos: lo que cuesta cada empresa
    // el año 1 no cambia, cambia lo que llega a la Seguridad Social
    if (est.P.cotEmpDatos && est.P.cotEmpDatos > est.P.cotEmp && !e.cfCotizacion) { e.cfCotizacion = e.empleo * e.salario * (est.P.cotEmpDatos - est.P.cotEmp); e.cf += e.cfCotizacion; }   // una sola vez (la calibración corre dos)
    const margen = (ventas * (1 - e.cv) - e.empleo * e.salario * (1 + est.P.cotEmp) - e.cf - (e.pagoDueno || 0)) / ventas;
    if (margen > est.P.margenMaximo) {
      const nuevo = ventas * (1 - e.cv) - e.empleo * e.salario * (1 + est.P.cotEmp) - (e.pagoDueno || 0) - est.P.margenMaximo * ventas;
      est.avisosCalibracion.push(`${e.nombre}: ganaría el ${(100 * margen).toFixed(1)} % de sus ventas; sus costes fijos pasan de ${Math.round(e.cf)} a ${Math.round(nuevo)} €.`);
      e.cf = nuevo;
    }
  }
}
function localPorGrupo(est, res) {
  const out = {};
  for (const g of GRUPOS) out[g] = suma(res, r => r.local[g] * r.factor) / (1 + est.P.iva[g]); // sin IVA: lo que cobra la empresa
  return out;
}

// ---------------------------------------------------------------- un año más
export function calcularAnio(estAnterior, { noticias = [], acuerdos = {} } = {}) {
  const est = clon(estAnterior);
  const P = est.P;
  est.anio += 1;
  est.fotoAntes = foto(est);   // contabilidad: los saldos antes de empezar el año
  const ipcAnt = est.ipc, crecSalAnt = est.crecSalario;
  est.smiAnterior = est.idx.smi;
  // motor dinámico, capa 4: la gente cumple años, se jubila, acaba de estudiar, nace, muere, se emancipa y llega de fuera
  if (P.din && P.din.activa && est.din) pasoDemografia(est);
  if (P.din && P.din.activa && est.din && P.inactividad?.activa) est.inactividadAnio = pasoInactividad(est);   // salir del mercado de trabajo antes de los 66 (EPA; 04/12)
  if (P.din && P.din.activa && est.din) est.relevoPublico = relevoPublico(est);
  if (P.din && P.din.activa && est.din && P.desigualdad?.activa) est.relevoAutonomos = relevoAutonomos(est, sueldoEntrada);   // los autónomos que se jubilan tienen relevo (03/12)
  for (const h of est.hogares) delete h.ventaSueloAnio;   // la venta de suelo de cada año (suelo.mjs) se apunta una vez
  est.huertaAnio = pasoHuerta(est);                      // abandono de campos si la renta de los socios sigue baja   // las plazas públicas de vecinos que se jubilan las cubren otros vecinos

  // 1. Noticias y acuerdos del pleno
  const shockPrecio = Object.fromEntries(GRUPOS.map(g => [g, 0]));
  est.euriborAnterior = est.euribor; est.euriborDicAnterior = est.euriborDic ?? est.euribor; est.despidosComarca = 0;
  // fase 6: lo que el clima del año pasado trae este año (cosecha, precio del CO2, ahorro de las placas) y lo que se deshace
  const delClima = est.amb ? [...(est.amb.siguientes || []), ...(est.ambPendientes || [])] : []; if (est.amb) { est.amb.siguientes = []; est.ambPendientes = []; }
  // acuerdos del pleno que mueven piezas de empresa o de transporte (tasas de los bares, bonos de comercio, abono): duran
  // un año y se deshacen al siguiente (dosier de partidos de Fable, decisión 7)
  const revertir = est.revertir || []; est.revertir = [];
  // recursos naturales (04/12): lo que cambia este año el precio real de la energía que llega de fuera. En el modo historia,
  // el precio real de esos años; si no, la senda del escenario del mundo (recursos.mjs). Las empresas compran esa energía.
  const anioMundo = anioDelMundo(est), delMundo = !est.rec ? [] : enHistoria(est)
    ? piezasHistoria(anioMundo, { carburanteEnTransporte: P.carburanteEnTransporte })
    : piezasRecursos(est.rec, anioMundo, { empresas: est.historia[est.historia.length - 1].empresas, carburanteEnTransporte: P.carburanteEnTransporte });
  for (const n of acuerdos.noticias || []) { const inv = inversaDe(n); if (inv) est.revertir.push(inv); }
  // sectores nuevos (prototipo de Fable, 05/12): la cadena agroalimentaria traduce sus precios a piezas; el turismo y las
  // plantas solares ajustan clientes, costes y rentas antes de las noticias
  const delSector = [...(est.cad ? piezasCadena(est, [...delMundo, ...noticias, ...(acuerdos.noticias || [])]) : []), ...(est.tur ? pasoTurismo(est, noticias) : []), ...(est.sol ? pasoSolar(est, noticias, acuerdos) : [])];
  const delFisco = decisionesFiscales(est, [...noticias, ...(acuerdos.noticias || [])], acuerdos);   // PROTOTIPO fiscal: las decisiones de política fiscal, convertidas en piezas
  for (const n of [...delMundo, ...delClima, ...revertir, ...delSector, ...delFisco, ...noticias, ...(acuerdos.noticias || [])]) {
    if (n.tipo === "precioFuera") {                                           // salto de una vez en el precio de fuera
      if (n.grupo === "alim" && !n.deLaCadena && est.cad) est.alimFueraAnio = (est.alimFueraAnio || 0) + n.subida;   // con la cadena encendida, la comida que sube fuera llega por el precio de cesión (ramas-normal.mjs)
      shockPrecio[n.grupo] += n.subida;
      // la energía arrastra al carburante, que es parte del transporte (expediente de evidencia, cambio 4) [EST]
      if (n.grupo === "energia" && !n.sinCarburante) shockPrecio.transporte += P.carburanteEnTransporte * n.subida;
    }
    else if (n.tipo === "pagoExtra") est.pagoExtra = n.meses;                 // un pago extraordinario a cada hogar, de una vez
    else if (n.tipo === "tecnica") cambiarTecnica(est, n.empresa, n.tecnica, TECNICAS);   // la empresa cambia de técnica (SA 3)
    else if (n.tipo === "cierre") { /* lo aplica el plan de las empresas */ }
    // --- piezas nuevas del censo de 48 (las cinco noticias) ---
    else if (n.tipo === "clientes") {                                          // una o varias empresas ganan o pierden clientela
      for (const id of n.empresas || [n.empresa]) {
        const e = est.empresas.find(x => x.id === id);
        if (!e || e.cerrada) continue;
        moverClientes(est, e, n.cambio || 0, n.destino || "fuera");
        if (n.otros) e.otrosClientes0 *= 1 + n.otros;
      }
    }
    else if (n.tipo === "costes") { const e = est.empresas.find(x => x.id === n.empresa); if (n.cv) e.cv += n.cv; if (n.cf) e.cf *= 1 + n.cf; if (n.energia && n.cv) e.cvEnergia = (e.cvEnergia || 0) + n.cv; }
    else if (n.tipo === "precioVenta") {
      const e = est.empresas.find(x => x.id === n.empresa);
      // «congelar»: esa parte de lo que vende no sube este año aunque suban los precios (se aplica abajo, con el IPC del año)
      if (n.congelar) e.congelarPrecio = n.parte ?? 1;
      else e.precioPropio = (e.precioPropio ?? 1) * (1 + n.cambio * (n.parte ?? 1));
    }
    // «pagaAyto»: esa rebaja la paga el ayuntamiento, cada año que dure, por cada usuario (Q6, 02/12); si no, la paga otra administración
    else if (n.tipo === "abono") est.abono = { extra: (est.abono?.extra || 0) + 12 * n.cambioMensual, ayto: (est.abono?.ayto || 0) + (n.pagaAyto ? 12 * n.cambioMensual : 0), parte: n.parteUsuarios ?? P.usuariosTren };
    else if (n.tipo === "euribor") { est.euribor = n.valor; est.euriborDic = n.diciembre ?? n.valor; }   // media del año y euríbor de diciembre: con este se revisan las cuotas en enero (decisión de Jordi, 30/11)
    else if (n.tipo === "pedidos") {                                           // dura
      const e = est.empresas.find(x => x.id === n.empresa);
      if (P.modo === "perfecta") {
        // competencia perfecta: el mercado se vacía con el precio. Con demanda −0,5 y oferta 2 (expediente, § 6.1),
        // una caída de la demanda del 20 % baja el precio un 8 % y la cantidad un 16 %
        const dp = n.cambio / (P.ofertaElasticidad - P.demandaElasticidad);
        e.precioFuera = (e.precioFuera ?? 1) * (1 + dp); e.pedidos *= 1 + P.ofertaElasticidad * dp;
      } else e.pedidos *= 1 + n.cambio;
    }
    else if (n.tipo === "smi") est.idx.smi = n.valor;
    // motor dinámico: estas noticias las lee el reloj de fuera (dinamica.mjs)
    else if (P.din && P.din.activa && ["ciclo", "ford", "empleoComarca", "demandaRama", "zonaEuro"].includes(n.tipo)) { }
    else if (n.tipo === "zonaEuro") { }   // sin el motor dinámico, la zona del euro no existe (07/12, noche)
    else if (n.tipo === "inflacionFuera") est.inflacionFuera = n.valor;
    else if (n.tipo === "deflactarIrpf") P.deflactarIrpf = n.valor;
    // --- IVA y pensiones como políticas de redistribución, en versión ligera (pieza propuesta por Fable, 01/12; decisión de Jordi) ---
    // { tipo: "iva", grupo, valor, traslado }: el tipo de IVA de un grupo pasa a «valor»; «traslado» (1 si no se dice) es la parte que llega al precio
    else if (n.tipo === "iva") { est.ivaSalto = est.ivaSalto || {}; est.ivaSalto[n.grupo] = (n.traslado ?? 1) * ((1 + n.valor) / (1 + P.iva[n.grupo]) - 1); P.iva[n.grupo] = n.valor; }
    // { tipo: "pensiones", subida }: este año las pensiones suben «subida» en vez del IPC del año anterior (la diferencia queda para siempre)
    else if (n.tipo === "pensiones") est.subidaPensiones = n.subida;
    else if (["turismo", "llegadas", "zonaTensionada", "granTenedorCompra"].includes(n.tipo)) { /* las aplica la fase 3 (vivienda) */ }
    else if (n.tipo === "credito") noticiaCredito(est, n);
    // --- fase 6: medio ambiente ---
    else if (["sequia", "olaCalor", "precioCO2", "acuerdo"].includes(n.tipo)) { /* las lee el módulo de clima al acabar el año */ }
    else if (n.tipo === "cosecha") { const e = est.empresas.find(x => x.id === "coop"); if (e && !e.cerrada) e.pedidos *= 1 + n.cambio; est.agroCosecha = Math.max(0.2, 1 + P.exterior.palancaAgricultor * (n.nivel - 1)); }
    else if (n.tipo === "costeAgricultor") aplicarCosteAgricultor(est, n);   // cadena.mjs: suben los costes del campo y baja la renta de los socios
    else if (["cadena", "visitantes", "alojamiento", "plantaSolar"].includes(n.tipo)) { /* las leen las capas de sectores */ }
    else if (n.tipo === "ahorroLuzAyto") est.ahorroLuzAyto = n.euros;
    else if (n.tipo === "ahorroLuzHogares") est.ahorroLuzHogares = { hogares: n.hogares, euros: n.euros };
    else if (n.tipo === "aguaHogares") shockPrecio.energia += n.subida * P.parteAguaEnSuministros;   // sequía: restricciones y recargo en la factura del agua
    else if (n.tipo === "dana") {   // DANA en l'Horta Sud: sus empresas compran menos un año; la constructora repara (decisión de Jordi, 30/11)
      for (const [id, parte] of Object.entries(n.clientes || {})) { const e = est.empresas.find(x => x.id === id); if (!e || e.cerrada) continue; e.pedidos *= 1 - parte; est.ambPendientes = [...(est.ambPendientes || []), { tipo: "pedidos", empresa: id, cambio: 1 / (1 - parte) - 1 }]; }
      if (n.obra) { const e = est.empresas.find(x => x.id === "constr"); if (e) { e.pedidos *= 1 + n.obra; est.ambPendientes = [...(est.ambPendientes || []), { tipo: "pedidos", empresa: "constr", cambio: 1 / (1 + n.obra) - 1 }]; } }
    }                    // fase 4: facilidad de crédito de los bancos
    else if (n.tipo === "reguladorRama" || n.tipo === "productividadEmpresa") { /* las lee pasoRamasN (ramas-normal.mjs) */ }
    else if (est.com && noticiaComercio(est, n)) { /* capa de comercio: euro, arancelUE, competidor, regulador */ }
    else if (est.aranceles && noticiaExterior(est, n)) { /* fase 5: arancel, empleo de la comarca */ }
    // { tipo: "salarios", cambio, empresas: [ids] | todas: true, comarca }: unas empresas (o todas) bajan o suben sus sueldos ese año,
    // además del convenio. «comarca»: también los empleadores de fuera donde trabajan los vecinos. Los sueldos públicos no cambian.
    // Sirve para la paradoja de los costes (Kalecki): lo que conviene a una empresa sola, ¿conviene si lo hacen todas? (Jordi, 05/12)
    else if (n.tipo === "salarios") est.cambioSalarios = [...(est.cambioSalarios || []), n];
    else if (n.tipo === "fiscal") { /* la lee decisionesFiscales (deuda-publica.mjs) */ }
    // temporalización (Fable, 05/12). { tipo: "calma" }: año sin sacudidas del azar (dinamica.mjs)
    else if (n.tipo === "calma") { }
    // economía sumergida (sumergida.mjs): { tipo: "sumergida", parte } · { tipo: "inspeccion", aflora }
    else if (n.tipo === "sumergida" || n.tipo === "inspeccion") noticiaSumergida(est, n);
    else if (n.tipo === "inundacion") noticiaSeguros(est, n);   // seguros.mjs
    else if (n.tipo === "bolsa") noticiaBolsa(est, n);          // bolsa.mjs: { tipo: "bolsa", cambio }
    else if (["regularizacion", "temporeros", "deslocalizacion", "plataformaReparto", "leyRider", "adelantarCompra", "euforia", "estafa", "criptoModa", "criptoHundimiento"].includes(n.tipo)) noticiaAmpl(est, n);   // ampliaciones.mjs
    // ERTE y avales por un año, como noticia (se guardan con la partida). { tipo: "erte", parte }: esa parte de quien iba a perder el
    // empleo (en el pueblo y en la comarca) queda en suspensión y cobra el 70 %. { tipo: "avalIco" }: ese año el banco no retira la póliza
    else if (n.tipo === "erte") est.erteNoticia = { anio: est.anio, parte: n.parte ?? 0.75 };
    else if (n.tipo === "avalIco") est.avalIco = est.anio;
    // { tipo: "ahorroForzoso", parte }: ese año los hogares gastan esa parte menos de lo que gastarían (no pueden salir a gastar) y lo guardan
    else if (n.tipo === "ahorroForzoso") est.ahorroForzoso = { anio: est.anio, parte: n.parte };
    // gasolineras del pueblo (gasolineras-pueblo.mjs, 07/12): abre otra estación; lo que hizo la clase en el juego (solo se anota)
    else if (n.tipo === "estacion") shockPrecio.transporte += abrirEstacion(est, n, moverClientes);
    else if (n.tipo === "gasRegimen") anotarRegimen(est, n);
    else throw new Error("Noticia desconocida: " + n.tipo);
  }
  if (acuerdos.ibiTipo != null) est.ayto.ibiTipo = acuerdos.ibiTipo;
  // bonificación del IBI de la vivienda habitual (TRLRHL, art. 74.4: familias numerosas, hasta el 90 %). Dura hasta que se quite
  // agua de gestión municipal con un mínimo garantizado (dosier de presupuesto de Fable, § 4.5): permanente hasta que se cambie.
  // El recibo de cada hogar cambia dentro de su gasto en «energía y suministros»; el ayuntamiento ingresa el suministro y paga el coste.
  if (acuerdos.aguaMunicipal !== undefined) {
    if (!acuerdos.aguaMunicipal) est.aguaMuni = null;
    else { const a = aguaMunicipal(est.hogares, acuerdos.aguaMunicipal);
      est.aguaMuni = { ...acuerdos.aguaMunicipal, cambio: Object.fromEntries(a.piezas.hogares.map(c => [c.id, c.cambio])), ingresos: a.piezas.ayto.ingresos.agua, gastos: a.piezas.ayto.gastos.agua,
        reciboAntes: a.antes.reciboMedio, reciboDespues: a.despues.reciboMedio, beneficioEmpresa: a.antes.beneficioEmpresa }; }
  }
  if (acuerdos.poligono) aprobarPoligono(est, acuerdos.poligono);   // ampliar el polígono (poligono.mjs)
  if (acuerdos.escuelaInfantil) abrirEscuela(est);                   // escuela infantil municipal (escuela.mjs): dura hasta que se cambie
  if (acuerdos.ibiBonificacion !== undefined) est.ayto.ibiBonificacion = acuerdos.ibiBonificacion ? { ...acuerdos.ibiBonificacion } : null;
  if (acuerdos.gastos) Object.assign(est.ayto.extra.gastos, acuerdos.gastos);     // € de este año, a precios corrientes
  if (acuerdos.ingresos) Object.assign(est.ayto.extra.ingresos, acuerdos.ingresos);
  // Ayuda municipal del año a los hogares con poca renta: { importe: € por hogar, umbralUC: € de renta neta por unidad de consumo }
  est.ayto.ayuda = acuerdos.ayuda ? { ...acuerdos.ayuda } : null;
  // (08/12, Jordi: «más agencia a los jugadores») lo que decide cada alumno para su hogar este año: { id: { gasto, donde, ahorro } }.
  // Solo cambia ese hogar (y, sumado, un poco el pueblo). Lo reparte calcularHogar; se lee de nuevo cada año
  est.decisiones = acuerdos.hogares && typeof acuerdos.hogares === "object" ? acuerdos.hogares : {};
  // comunidad energética (fase 6): entran los hogares con menos renta por unidad de consumo del año pasado
  if (acuerdos.comunidadEnergetica) {
    const prev = est.historia[est.historia.length - 1].hogares, orden = est.hogares.map((h, i) => [h, prev[i] ? prev[i].rentaUC : 1e9]).sort((a, b) => a[1] - b[1]);
    orden.slice(0, acuerdos.comunidadEnergetica.hogares).forEach(([h]) => { h.comunidadEnergetica = true; });
  }

  // motor dinámico: el reloj de fuera (brecha, paro de la comarca, Ford, pedidos de fuera)
  if (P.din && P.din.activa && est.din) pasoReloj(est, [...delFisco, ...noticias, ...(acuerdos.noticias || [])]);
  if (est.com) pasoComercio(est);   // capa de comercio: cuotas por mercado según el precio relativo (comercio.mjs)
  // lo que se vende fuera crece con la renta real de la Unión Europea (decisión de Jordi, 03/12, 22:55; parametros.mjs)
  const DF = P.demandaFuera;
  // (07/12, noche) y con el ciclo de la zona del euro: lo que cambian sus compras este año (dinamica.mjs › exportUE; barrido T3, M4)
  if (DF && DF.activa && P.din && P.din.activa) { const cUE = (est.din && est.din.exportUE) || 0;
    for (const e of est.empresas) if (!e.cerrada && e.ventasFuera0 > 0) { const el = DF.elasticidad[e.id] ?? DF.elasticidadOtras; e.pedidos *= Math.pow(1 + DF.crecimiento, el) * Math.max(0.5, 1 + el * cUE); } }
  // 2. Exterior. Los precios siguen a la demanda: con la brecha de la comarca negativa suben menos (o bajan); ver P_DIN.precios (07/12)
  const PD = P.din && P.din.activa && est.din && P.din.precios && P.din.precios.activa ? P.din.precios : null;
  // (08/12) escala: con «espana», lo que viene de fuera sigue a la demanda de España y la parte local, a la de la comarca (una empresa
  // de la comarca que cierra no baja los precios de lo que se hace en otra parte); con «comarca», todo sigue a la comarca (antes)
  const xFuera = PD && PD.escala === "espana" ? (est.din.xES ?? est.din.x ?? 0) : (est.din?.x || 0);
  const brechaPrecios = PD ? PD.curva * Math.min(0, xFuera) : 0;   // solo cuando la demanda está por debajo de lo normal
  const brechaLocal = PD ? PD.curva * Math.min(0, est.din.x || 0) : 0;
  est.brechaPrecios = brechaPrecios;
  for (const g of GRUPOS) est.preciosFuera[g] *= 1 + est.inflacionFuera + brechaPrecios + shockPrecio[g];
  est.idx.fuera *= 1 + est.inflacionFuera + brechaPrecios;

  // 3. Precios en el pueblo: parte de fuera + parte local (salarios del año anterior)
  const nivelAnt = est.nivel;
  const presion = est.mercados ? presionPrecios(est, GRUPO_EMPRESAS) : {};
  for (const g of GRUPOS) {
    const subidaFuera = est.inflacionFuera + brechaPrecios + shockPrecio[g];
    // efecto indirecto: la energía del año pasado encarece este año el resto (expediente de evidencia, R2)
    const indirecto = g === "energia" ? 0 : P.energiaIndirecta * est.subidaEnergiaAnt;
    // la parte local sigue a los salarios, pero de lo que suban por encima de lo normal solo pasa a precios el 75 %:
    // el resto lo absorbe el margen de las empresas (expediente de evidencia, ficha 8: «el margen cede»)
    const local = est.inflacionFuera + brechaLocal + (P.modo === "perfecta" ? 1 : P.trasladoCostes) * (crecSalAnt - est.inflacionFuera);
    // y lo que sube el precio del comercio del pueblo (salario mínimo, márgenes que se recuperan), en la parte que se compra aquí
    est.precios[g] *= 1 + P.partePreciosFuera[g] * subidaFuera + (1 - P.partePreciosFuera[g]) * local + indirecto + P.local[g] * (presion[g] || 0) + ((est.rn && est.rn.extraPrecio[g]) || 0);
  }
  if (est.ivaSalto) { for (const [g, d] of Object.entries(est.ivaSalto)) est.precios[g] *= 1 + d; delete est.ivaSalto; }   // pieza «iva»: el precio con IVA cambia de una vez
  est.subidaEnergiaAnt = shockPrecio.energia;
  if (P.din && P.din.activa && est.din) pasoExterior(est);   // (08/12) el saldo exterior de España, con los precios del año
  est.nivel = suma(GRUPOS, g => est.pesosIPC[g] * est.precios[g]);
  est.ipc = est.nivel / nivelAnt - 1;
  // precio congelado (noticia «precioVenta» con «congelar»): la parte congelada se queda en el precio del año pasado
  for (const e of est.empresas) if (e.congelarPrecio) { e.precioPropio = (e.precioPropio ?? 1) * ((1 - e.congelarPrecio) + e.congelarPrecio / (1 + est.ipc)); delete e.congelarPrecio; }
  // cuántos años lleva cada grupo con su precio relativo movido (la energía se ajusta más a largo plazo)
  for (const g of GRUPOS) est.edadPrecioRel[g] = Math.abs(est.precios[g] / est.nivel - 1) > 0.03 ? est.edadPrecioRel[g] + 1 : 0;

  // 4. Salarios (convenio con el IPC del año anterior), pensiones y prestaciones
  // Convenio (expediente de evidencia, ficha 5): el IPC del año pasado hasta el 3 %, una décima parte de lo que pase,
  // y medio punto más cada año mientras los salarios no hayan recuperado lo que subieron los precios.
  const subidaBase = Math.min(ipcAnt, P.topeConvenio) + P.convenioExceso * Math.max(0, ipcAnt - P.topeConvenio);
  const perdida = est.idx.ipcAcum * (1 + ipcAnt) / (est.idx.salario * (1 + subidaBase)) - 1;   // poder de compra aún por recuperar
  // en «competencia perfecta» no hay convenio: los salarios siguen a los precios y se mueven con el mercado de trabajo (abajo)
  let convenio = P.modo === "perfecta" ? ipcAnt : subidaBase + (perdida > 0.005 ? P.convenioRecuperacion : 0);
  // motor dinámico: el convenio sigue también a la productividad (fuerza del trabajo) y al paro de la comarca (curva clásica)
  const deflAntes = est.deflAnios || 0;   // años seguidos con el IPC negativo hasta el año pasado (07/12)
  if (P.din && P.din.activa && est.din && P.modo !== "perfecta") convenio = convenioDinamico(est, convenio, deflAntes);
  est.deflAnios = est.ipc < 0 ? deflAntes + 1 : 0;
  // la deflación (07/12, opción A): con los precios bajando, las empresas recortan horas según la brecha de la comarca; el recorte no
  // se deshace mientras los precios bajan y se recupera a medias cada año cuando dejan de bajar. Cobra menos quien trabaja en lo privado
  const DFL = P.din && P.din.activa && est.din && P.din.deflacion && P.din.deflacion.activa && P.modo !== "perfecta" ? P.din.deflacion : null;
  if (DFL) {
    const antes = 1 - (est.idx.horas ?? 1);
    const corte = est.ipc < 0 ? Math.max(antes, Math.min(DFL.horasMax, DFL.horasPorBrecha * Math.max(0, -(est.din.x || 0)))) : antes * (1 - DFL.recuperaHoras);
    est.idx.horas = corte < 0.001 ? 1 : 1 - corte;
  }
  if (est.convenioHist != null && P.modo !== "perfecta") { convenio = est.convenioHist; est.convenioHist = null; }   // modo historia, desde 2014: la subida real de los convenios
  est.idx.salario *= 1 + convenio;
  est.crecSalario = convenio;
  // modo historia: los sueldos públicos siguen las leyes de presupuestos, no el convenio (recorte de 2010; 04/12)
  if (est.subidaPublicaHist != null) { est.idx.salPub = (est.idx.salPub ?? 1) * (1 + est.subidaPublicaHist) / (1 + convenio); est.subidaPublicaHist = null; }
  if (est.recortePublico) { est.idx.salPub = (est.idx.salPub ?? 1) * (1 - est.recortePublico); est.recortePublico = 0; }   // PROTOTIPO fiscal: recorte (o subida) de los sueldos públicos
  salariosEmpresas(est, convenio);
  // noticia «salarios»: el cambio de sueldos de unas empresas o de todas, encima del convenio (no toca a los sueldos públicos)
  for (const n of est.cambioSalarios || []) {
    for (const e of est.empresas) if (!e.cerrada && e.sector !== "publico" && (n.todas || (n.empresas || [n.empresa]).includes(e.id))) e.salIdx *= 1 + n.cambio;
    if (n.comarca) { est.idx.salario *= 1 + n.cambio; est.idx.salPub = (est.idx.salPub ?? 1) / (1 + n.cambio); }
  }
  delete est.cambioSalarios;
  const empresaDe = Object.fromEntries(est.empresas.map(e => [e.id, e]));
  // modo historia (05/12): el mínimo de ese año, en la proporción del sueldo medio de entonces (dinamica.mjs › SMI_RATIO); antes
  // empezaba en el de 2025 y subía con el IPC, y en 2025 el 23 % de los asalariados a jornada completa estaba en el suelo
  if (est.smiHist != null) {
    // el sueldo medio de los asalariados a jornada completa (el del año pasado, con la subida del convenio); el del año 1 es la base
    const ft = est.hogares.flatMap(h => h.personas).filter(p => p.situacion === "asalariado" && p.jornada !== "parcial" && p.ingreso > 0);
    const medio = ft.length ? ft.reduce((a, p) => a + p.ingreso, 0) / ft.length : 0;
    if (est.salMedio0 == null) est.salMedio0 = medio;
    if (medio > 0 && est.salMedio0 > 0) est.idx.smi = P.smi * est.smiHist * medio * (1 + convenio) / est.salMedio0;
    est.smiHist = null; }
  else if (!noticias.some(n => n.tipo === "smi")) est.idx.smi *= 1 + ipcAnt;
  est.idx.ipcAcum *= 1 + ipcAnt;
  est.idx.pensiones = (est.idx.pensiones ?? 1) * (est.subidaPensiones != null ? (1 + est.subidaPensiones) / (1 + ipcAnt) : 1); delete est.subidaPensiones;   // pieza «pensiones»: lo que se separan del IPC
  if (P.deflactarIrpf) est.idx.tramos *= 1 + ipcAnt;   // si un año no se deflacta, los tramos se quedan donde estaban
  est.idx.catastro *= 1 + ipcAnt;
  est.idx.alquiler *= 1 + Math.min(ipcAnt, P.topeSubidaAlquiler);
  pasoBolsa(est);   // la bolsa del año: cambia el valor de los fondos de los hogares (bolsa.mjs, 05/12)
  for (const h of est.hogares) {
    for (const p of h.personas) {
      if (p.situacion === "asalariado") {
        p.ingreso = p.ingresoBase * (p.empresa && empresaDe[p.empresa] ? empresaDe[p.empresa].salIdx : est.idx.salario);
        // sueldos públicos: el ayuntamiento y la Generalitat del pueblo y también quien trabaja en lo público fuera (05/12: antes
        // el recorte no llegaba a los 136 empleados públicos que trabajan fuera del pueblo, 5 de los 7 hogares de la clase con empleo público)
        if (est.idx.salPub != null && (p.empresa === "publico-ayto" || p.empresa === "publico-gv" || (!p.empresa && p.sector === "publico"))) p.ingreso *= est.idx.salPub;
        if (p.ingresoBase >= P.smi) p.ingreso = Math.max(p.ingreso, est.idx.smi); // suelo: salario mínimo (jornada completa)
        if (p.cuida) p.ingreso *= p.cuida.factor;            // reducción de jornada por cuidado de un menor (dinamica.mjs, 5)
        if (p.jornadaFactor) p.ingreso *= p.jornadaFactor;   // jornada parcial de quien entró a trabajar durante la partida (dinamica.mjs, 07/12)
        if (est.idx.horas != null && est.idx.horas < 1 && !(p.empresa === "publico-ayto" || p.empresa === "publico-gv" || (!p.empresa && p.sector === "publico"))) p.ingreso *= est.idx.horas;   // horas recortadas en la deflación (07/12)
      } else if (p.situacion === "autonomo") {
        p.ingreso = p.ingresoBase * est.idx.salario;
        if (p.sector === "agricultura" && !p.empresa) p.ingreso *= (est.idx.agro ?? 1) * (est.agroCosecha ?? 1);   // fase 5: los socios de la cooperativa cobran según el precio de la naranja
        const e = p.local && empresaDe[p.local];
        if (e && !e.cerrada && e.ventasAnt > 0 && e.beneficioAnt != null) {
          if (P.duenos.deSuLocal) {
            // lo que gana su local: su sueldo de dueño más su parte de lo que el local ganó o perdió el año anterior, sin bajar de cero
            const parte = e.pagoDueno ? (p.ingresoBase / e.pagoDueno) : 1;
            p.ingreso = Math.max(0, p.ingreso + parte * e.beneficioAnt);
          } else {
            // regla anterior: lo de partida más lo que el local ganó por encima de su margen normal, con suelo
            const extra = e.beneficioAnt - (e.margenNormal ?? 0) * e.ventasAnt;
            p.ingreso = Math.max(P.duenos.suelo * p.ingreso, p.ingreso + extra);
          }
        }
      }
      else if (p.situacion === "parado" && p.paro) p.ingreso = 0;     // se calcula después del plan de las empresas
      else if (p.situacion === "pensionista" || p.situacion === "parado") p.ingreso = p.ingresoBase * est.idx.ipcAcum * (p.situacion === "pensionista" ? (est.idx.pensiones ?? 1) : 1);
    }
    h.otrasPrestaciones = h.base.otrasPrestaciones * est.idx.ipcAcum;
    h.rentasCapital = h.base.rentasCapital * est.idx.ipcAcum + (h.fondos || 0) * Math.max(0, est.euribor + (P.consumo5?.destinoRelevo?.primaFondos ?? 0));   // lo que dan los fondos comprados con el ahorro (pieza 5, 03/12)
    h.alquilerCobrado = h.base.alquilerCobrado * est.idx.alquiler;
  }
  interesesDepositos(est);   // fase 4: el tipo de los depósitos a plazo sigue (poco) al euríbor
  // 7a. Mercado de la vivienda (fase 3): turismo, alquiler de referencia, renovaciones, salidas, compra y obra nueva
  mercadoVivienda(est, noticias, acuerdos, ipcAnt, est.historia[est.historia.length - 1].hogares);
  // capa 1 del motor dinámico: ciclo, precio natural y de mercado de cada rama, técnica de cada empresa
  if (P.reguladores && P.reguladores.activo && est.reg) pasoReguladores(est, TECNICAS_REG);
  if (P.ramasN && P.ramasN.activo) pasoRamasN(est, noticias);   // precio normal y productividad en diez ramas más
  // 5-6. Plan de las empresas y mercado de trabajo (fase 2)
  planEmpresas(est, noticias);
  // Competencia perfecta: el salario se mueve hasta que no queda paro involuntario. Con oferta de trabajo 0,2 y demanda
  // −0,5, si la demanda de trabajo del pueblo cae un x %, el salario baja x / 0,7 (expediente, § 6.1) [EST]
  if (P.modo === "perfecta" && est.flujos) {
    const ocupados = est.hogares.reduce((s, h) => s + h.personas.filter(p => p.situacion === "asalariado").length, 0);
    const neto = (est.flujos.reubicados || 0) - est.flujos.contratadosVecinos;
    const w = Math.max(-0.10, -(neto / Math.max(1, ocupados)) / (P.ofertaTrabajo - P.demandaTrabajo));
    if (Math.abs(w) > 1e-6) {
      est.idx.salario *= 1 + w; est.crecSalario += w;
      for (const e of est.empresas) e.salIdx *= 1 + w;
      for (const h of est.hogares) for (const p of h.personas) if (p.situacion === "asalariado") p.ingreso *= 1 + w;
    }
    est.flujos.cambioSalarioMercado = w;
  }
  for (const h of est.hogares) for (const p of h.personas) {
    if (p.situacion === "parado" && p.paro) p.ingreso = prestacionParo(est, h, p);
    if (p.erte) { if (p.erte.anio === est.anio) p.ingreso *= P.erteSalario; else delete p.erte; }
  }

  cerrarAnio(est, noticias, acuerdos);
  return est;
}

// ---------------------------------------------------------------- pasos 7 a 12
function cerrarAnio(est, noticias, acuerdos) {
  const P = est.P;
  // 7. Vivienda: cuota de las hipotecas (variables, con el euríbor del año anterior) y amortización
  for (const h of est.hogares) {
    const hip = h.vivienda.hipoteca;
    if (h.vivienda.tenencia !== "hipoteca") continue;
    const tipo = hip.tipo === "variable" ? (est.euriborDicAnterior ?? est.euriborAnterior) + P.diferencialHipoteca : hip.tipoContrato;
    hip.cuota = cuotaAnual(hip.capital, hip.plazo, tipo);
    hip.intereses = hip.capital * tipo;
    hip.tipoAplicado = tipo;
  }
  // 8-9. Estado (cotizaciones, IRPF) y hogares (renta, vivienda, gasto, ahorro)
  const res = est.hogares.map(h => calcularHogar(h, est));
  est.reformasHogares = suma(res, r => (r.reformas || 0) * r.factor) * (P.consumo5?.destinoRelevo?.reformasLocal ?? 0);   // la constructora del pueblo las hace el año que viene
  for (const h of est.hogares) {                        // amortizar después de pagar
    const hip = h.vivienda.hipoteca;
    if (h.vivienda.tenencia !== "hipoteca") continue;
    if (P.hipotecasEstacionarias) {
      // cada hogar de la muestra representa a muchos hogares, en momentos distintos de su hipoteca: las que se acaban
      // se compensan con las nuevas. El capital vivo y el plazo medios se mantienen; el capital sigue a los precios.
      // Desde el 04/12, lo que se firma para relevar sigue al crédito: con el crédito cerrado se firma menos y el saldo baja.
      const RC = P.relevoCredito;
      if (RC && RC.activa) {
        const f = est.relevoHipHist != null ? est.relevoHipHist / RC.refHistoria : (RC.factor[String(est.banco ? est.banco.facilidad : 0)] ?? 1);
        // las deudas en euros no bajan con los precios (Fisher, 1933): con el IPC negativo, el saldo no se ajusta a la baja (07/12)
        const ajusteP = P.din && P.din.deflacion && P.din.deflacion.activa && est.ipc < 0 ? 0 : est.ipc;
        const amortH = Math.max(0, hip.cuota - hip.intereses), relevoLleno = hip.capital * ajusteP + amortH;
        hip.capital = Math.max(0, hip.capital - amortH + f * relevoLleno);
      } else hip.capital *= 1 + est.ipc;
    } else {
      // modo «ciclo de vida» (para seguir a una familia concreta en la SA 10): la hipoteca se amortiza y se acaba
      hip.capital = Math.max(0, hip.capital - (hip.cuota - hip.intereses)); hip.plazo -= 1;
      if (hip.plazo <= 0 || hip.capital < 1) { h.vivienda = { tenencia: "propiedad" }; }
    }
  }
  // 10. Ventas y cuentas de las empresas
  const localNeto = localPorGrupo(est, res);
  const obraEmpresas = est.obraEmpresas || 0;
  const emp = cuentasEmpresas(est, localNeto);
  cerrarEmpresas(est, emp);
  const regAnio = est.reg && est.regAnio ? cierreReguladores(est, emp) : null;   // capa 1: inversión de las ramas
  avanzaPoligono(est, est.flujos);
  if (est.escuela && est.escuela.desde === est.anio && est.flujos) est.flujos.escuela = est.escuela.aviso;
  atrasosProveedores(est, emp);              // PROTOTIPO fiscal: facturas de la Generalitat que no se cobran a tiempo
  const cajasAnio = cerrarCajas(est, emp);   // contabilidad: caja y deuda de cada empresa
  limitePolizaCrisis(est, emp);   // PROTOTIPO fiscal
  est.cuentasEmpresasAnio = cajasAnio;       // el banco lee lo que ha prestado este año a las empresas (pieza 2)
  // 11. Ayuntamiento
  const ay = est.ayto, I = ay.ingresos, G = ay.gastos, k = est.idx.ipcAcum;
  const ibiTotal = ay.ibiTipo * ay.valorCatastral * est.idx.catastro - suma(res, r => (r.ibiBonificado || 0) * r.factor);   // lo bonificado deja de ingresarse
  if (!est.repartoIAE) { const vt = Object.fromEntries(emp.map(x => [x.id, x.ventas])), grandes = est.empresas.filter(e => (vt[e.id] || 0) >= 1e6), tot = suma(grandes, e => vt[e.id]);
    for (const e of grandes) e.parteIAE = vt[e.id] / tot; est.repartoIAE = true; }
  const ibiHogares = suma(res, r => r.ibi * r.factor);
  // lo que cada hogar paga al ayuntamiento además del IBI, para su ficha (ya va dentro de su gasto; ver P.cuentas.pagadores):
  // la tasa de la basura, igual para cada vivienda, y el impuesto del coche, según lo que gasta en transporte [APROX]
  { const viviendas = suma(res, r => r.factor), transp = suma(res, r => (r.gasto.transporte || 0) * r.factor) || 1, habitantes = suma(est.hogares, h => h.personas.length * h.factor);
    const basura = (AYTO.tasaBasuraHab || 0) * habitantes * k / viviendas, coches = I.vehiculos * k * ((est.P.cuentas && est.P.cuentas.pagadores && est.P.cuentas.pagadores.vehiculos && est.P.cuentas.pagadores.vehiculos.hogares) ?? 0.85);
    for (const r of res) { r.tasaBasura = basura; r.impuestoCoche = coches * (r.gasto.transporte || 0) / transp; } }
  // (08/12, tarea 21) la participación en los ingresos del Estado (PIE) sigue a los ingresos del Estado, que crecen con la renta
  // en euros (precios y productividad), no solo con los precios: en los municipios de menos de 75.000 habitantes («modelo de
  // variables»), la del año anterior se multiplica por el índice de evolución de los ingresos tributarios del Estado (TRLRHL, RDL
  // 2/2004, arts. 121 y 123; Ministerio de Hacienda, «Participación del resto de municipios en los tributos del Estado»). Aquí, con el índice de los sueldos (est.idx.salario), el mismo
  // que mueve el personal. Antes, con los precios: el personal crecía con los sueldos y los ingresos con los precios, y el
  // ayuntamiento entraba en déficit solo (revisión del 05/12). P.pieConSueldos = false vuelve a lo de antes
  const ing = {
    ibi: ibiTotal, vehiculos: I.vehiculos * k, iae: I.iae * k * (1 - suma(est.empresas.filter(e => e.cerrada), e => e.parteIAE || 0)), plusvalia: I.plusvalia * k, icio: ay.tipoIcio * (ay.obraAnual * est.nivel + obraEmpresas),
    tasas: I.tasas * k, pie: I.pie * (P.pieConSueldos === false ? k : est.idx.salario) * (est.fiscal ? est.fiscal.transf.pie : 1), gv: I.gv * k * (est.fiscal ? est.fiscal.transf.gv : 1), patrimoniales: I.patrimoniales * k, capital: I.capital * k * (est.fiscal ? est.fiscal.transf.gv : 1),   // PROTOTIPO fiscal: transferencias que bajan
  };
  if (est.aguaMuni) ing.agua = est.aguaMuni.ingresos * k;   // el suministro de agua, si lo gestiona el ayuntamiento
  for (const [c, v] of Object.entries(ay.extra.ingresos)) ing[c] = (ing[c] || 0) + v;
  const amort = Math.min(G.amortizacion, ay.deuda);
  const gas = {
    personal: G.personal * est.idx.salario * (est.idx.salPub ?? 1), bienes: Math.max(0, G.bienes * est.nivel - (est.ahorroLuzAyto || 0) * est.precios.energia - (ay.ajuste ? ay.ajuste.bienes : 0)), transferencias: G.transferencias * k,
    // la deuda municipal paga el euríbor del año más un diferencial (Jordi, 05/12: «que siga al euríbor»). El diferencial se
    // calibra para que el año 1 dé los intereses de la liquidación de 2024 (5.000 € sobre 165.000 €: 3,03 %; 3,03 − 2,19 = 0,84 puntos) [CÁLC]
    intereses: ay.deuda * Math.max(0, (est.euribor ?? P.euribor) + (G.intereses / AYTO.deuda - P.euribor)),
    inversiones: Math.max(0, G.inversiones * est.nivel - (ay.ajuste ? ay.ajuste.inversiones : 0)), amortizacion: amort,
  };
  if (est.aguaMuni) gas.agua = est.aguaMuni.gastos * k;      // y el coste del servicio
  for (const [c, v] of Object.entries(ay.extra.gastos)) gas[c] = (gas[c] || 0) + v;
  // escuela infantil: su personal va con el del ayuntamiento; lo demás, aparte; la Generalitat paga cada aula (escuela.mjs)
  const escuela = cuentasEscuela(est);
  if (escuela) { gas.personal += escuela.personal; gas.escuelaInfantil = (gas.escuelaInfantil || 0) + escuela.otros; ing.escuelaGV = (ing.escuelaGV || 0) + escuela.modulo; }
  // abono de tren pagado por el ayuntamiento: lo que se ahorran sus usuarios, cada año
  const abonoAyto = suma(res, r => (r.abonoAyto || 0) * r.factor);
  if (abonoAyto > 0) gas.abonoTransporte = (gas.abonoTransporte || 0) + abonoAyto;
  const ayudas = suma(res, r => r.ayudaMunicipal * r.factor);
  if (ayudas > 0) gas.ayudas = ayudas;
  ay.extra = { ingresos: {}, gastos: {} }; ay.ayuda = null; est.pagoExtra = 0;              // los acuerdos de gasto valen para el año en que se votan
  const ingresos = suma(Object.values(ing), x => x), gastos = suma(Object.values(gas), x => x);
  est.inversionAytoRel = G.inversiones > 0 ? (gas.inversiones || 0) / (G.inversiones * est.nivel) : 1;   // lo lee el deterioro del polígono (deuda-publica.mjs)
  const saldo = ingresos - gastos;
  const deudaAnt = ay.deuda, CU = P.cuentas && P.cuentas.activa ? P.cuentas : null;
  if (!CU) ay.deuda = Math.max(0, ay.deuda - amort + Math.max(0, -saldo)); // [SIMPLIFICADO] un déficit se cubre con préstamo
  else {
    // contabilidad: el saldo del año no se pierde. Superávit: amortiza deuda antes de tiempo (LOEPSF, art. 32) y el resto
    // se guarda en tesorería. Déficit: primero la tesorería (remanente); lo que falte, con préstamo.
    const tes = ay.tesoreria || 0, sobra = Math.max(0, saldo), falta = Math.max(0, -saldo);
    const amortExtra = CU.superavitAmortiza ? Math.min(sobra, ay.deuda - amort) : 0;
    const deRemanente = CU.usarRemanente ? Math.min(falta, tes) : 0;
    ay.tesoreria = tes + sobra - amortExtra - deRemanente;
    ay.deuda = ay.deuda - amort - amortExtra + (falta - deRemanente);
    ay.movimientos = { amortizacion: amort, amortExtra, deRemanente, prestamoNuevo: falta - deRemanente };
  }
  // regla automática (Jordi, 05/12): si el déficit ya no lo cubren los ahorros, el año siguiente el ayuntamiento recorta
  // inversiones y, si no basta, compras de bienes y servicios, por lo que pidió prestado (plan económico-financiero; LOEPSF,
  // art. 21). Los sueldos no se tocan. Decidir la política fiscal queda para la SA de política económica, a escala mayor.
  { const mv0 = ay.movimientos || {}, porCubrir = mv0.prestamoNuevo != null ? mv0.prestamoNuevo : Math.max(0, -saldo);
    const invAnt = (gas.inversiones || 0), aInv = Math.min(porCubrir, invAnt * 0.8), aBie = Math.min(porCubrir - aInv, (gas.bienes || 0) * 0.2);
    ay.ajuste = porCubrir > 1000 ? { inversiones: aInv, bienes: aBie, total: aInv + aBie } : null; }
  const corrientes = ingresos - ing.capital;
  // avisos de las reglas fiscales: se enseñan, no bloquean nada (decisión de Jordi, 30/11). TRLRHL, art. 49 y 53;
  // Ley 17/2012, DF 31.ª; LOEPSF, art. 12 (regla de gasto)
  const L = AYTO.limites || {}, avisos = [], computable = gastos - (gas.intereses || 0) - (gas.amortizacion || 0);
  const mv = ay.movimientos || {}, prestamo = mv.prestamoNuevo != null ? mv.prestamoNuevo : Math.max(0, -saldo);
  if (saldo < 0) avisos.push({ tipo: "deficit", texto: prestamo > 0 ? `Déficit de ${Math.round(-saldo).toLocaleString("es-ES")} €: se acaban los ahorros y se pide un préstamo de ${Math.round(prestamo).toLocaleString("es-ES")} €.` : `Déficit de ${Math.round(-saldo).toLocaleString("es-ES")} €: se paga con los ahorros del ayuntamiento.` });
  if (ay.ajuste) avisos.push({ tipo: "ajuste", texto: `Plan de ajuste automático: el año que viene recorta ${Math.round(ay.ajuste.inversiones).toLocaleString("es-ES")} € de inversiones y ${Math.round(ay.ajuste.bienes).toLocaleString("es-ES")} € de compras de bienes y servicios.` });
  if (prestamo > (gas.inversiones || 0) + 1) avisos.push({ tipo: "prestamoCorriente", texto: "La ley solo deja pedir préstamos a largo plazo para inversiones: este préstamo paga gasto corriente." });
  if (ay.computableAnt && L.reglaGasto != null && computable / ay.computableAnt - 1 > L.reglaGasto) avisos.push({ tipo: "reglaGasto", texto: `El gasto crece un ${((computable / ay.computableAnt - 1) * 100).toFixed(1).replace(".", ",")} %: pasa del ${(L.reglaGasto * 100).toFixed(1).replace(".", ",")} % que permite la regla de gasto.` });
  if (L.deudaSinPermiso != null && ay.deuda / corrientes > L.deudaSinPermiso) avisos.push({ tipo: "deuda", texto: ay.deuda / corrientes > L.deudaMaxima ? "La deuda pasa del 110 % de los ingresos corrientes: la ley ya no le dejaría pedir más préstamos." : "La deuda pasa del 75 % de los ingresos corrientes: para pedir más préstamos necesitaría permiso de la Generalitat." });
  ay.computableAnt = computable;

  // 12. Cierre: indicadores y comprobaciones
  const r = indicadores(est, res, emp, { ing, gas, ingresos, gastos, saldo, deuda: ay.deuda, deudaAnt, ibiHogares, ibiResto: ibiTotal - ibiHogares, corrientes, avisos, escuela });
  r.noticias = clon(noticias); r.acuerdos = clon(acuerdos);
  if (regAnio) r.reguladores = regAnio;
  if (est.din) r.dinamica = resumenDinamica(est);
  if (est.com) r.comercio = clon(est.com.registro);
  r.horas = resumenHoras(est.hogares);
  r.servicios = serviciosPublicos(est);
  r.seguros = resumenSeguros(est, r.hogares); r.bolsa = resumenBolsa(est);   // 05/12
  r.sumergida = resumenSumergida(est, r.hogares.reduce((a, h) => a + (h.irpfSumergido || 0) * (h.factor || 1), 0));   // 05/12
  r.fiscal = cierreFiscal(est, r);   // PROTOTIPO fiscal: deuda, prima, plazo de pago y deterioro del año
  r.suelo = P.suelo && P.suelo.activo ? { urbano: sueloUrbano(est), huerta: est.huertaAnio || null, recalificacion: est.suelo?.recalificacion?.anio === est.anio ? clon(est.suelo.recalificacion) : null } : null;   // colegio, instituto compartido, consultorio y escuela infantil, con su gasto
  r.trasvase = anotarHistorias(est);   // pieza C de las ramas: qué hace cada persona cada año y quién cambia de rama   // hombres y mujeres: horas de trabajo de casa y pagado (sexo.mjs)
  r.epa = epaDelAnio(est);   // la EPA del pueblo: solo cuenta (epa.mjs, 06/12/2026)
  r.gasolineras = registroGasolineras(est, r);   // monopolio y oligopolio del carburante: solo cuenta (gasolineras-pueblo.mjs, 07/12/2026)
  // contabilidad stock-flujo: las dos matrices del año y la cuenta con el exterior, que sale de ellas y cuadra al euro
  if (P.cuentas && P.cuentas.activa) {
    r.obraLocal = obraEmpresas; r.cuentasEmpresas = cajasAnio;
    r.ayuntamiento.tesoreria = ay.tesoreria; r.ayuntamiento.movimientos = ay.movimientos;
    r.cuentas = construirCuentas(est.fotoAntes, est, r);
    if (r.exterior) r.exterior = { ...exteriorDesdeCuentas(r.cuentas), aranceles: r.exterior.aranceles, despidosComarca: r.exterior.despidosComarca };
  }
  delete est.fotoAntes;
  // fase 6: el clima del año (emisiones y stocks) y lo que traerá el año que viene
  if (est.amb) { const { informe, piezas } = pasoAmbiente(est.amb, r, { noticias, acuerdos }); r.ambiente = informe; est.amb.siguientes = piezas; }
  // recursos naturales: lo que ve el alumnado (energía del mundo, tasa de retorno, minerales, huella de materiales). Desde 2025
  if (est.rec && anioDelMundo(est) >= 2025) r.recursos = informeRecursos(est.rec, r, anioDelMundo(est));
  r.ampl = cierreAmpliaciones(est, r);   // migración, pueblo gemelo, plataformas, bienestar, expectativas, cripto (ampliaciones.mjs, 05/12)
  if (est.cad) r.cadena = informeCadena(est, r);
  if (est.tur) r.turismoLocal = informeTurismo(est, r);
  if (est.sol) r.solar = informeSolar(est, r);
  est.historia.push(r);
}

// año del calendario real que calcula el motor: en el modo historia, el de la historia (el año 1 es 2005); si no, 2025 es el año 1
const enHistoria = est => !!(est.P.din && est.P.din.activa && est.din && est.P.din.reloj?.modo === "historia");
function anioDelMundo(est) {
  if (enHistoria(est)) return est.P.din.reloj.historia.primerAnio + est.anio - 2;
  return (est.rec?.P?.anioBase ?? 2025) + est.anio - 1;
}

// ---------------------------------------------------------------- ingreso mínimo vital y complemento de infancia
// IMV 2025: 7.905,72 €/año para un adulto, +30 % por cada miembro más, hasta el 220 %. Cubre la diferencia entre
// esa renta garantizada y lo que entra en el hogar. Complemento de ayuda para la infancia: 115 €/mes por hijo de
// menos de 3 años, 80,50 € de 3 a 5 y 57,50 € de 6 a 17, en hogares con ingresos por debajo del 300 % de la renta
// garantizada [VERIFICAR el umbral]. Fuente de las cuantías: BBVA Mi Jubilación, «Ingreso Mínimo Vital en 2025».
// [SIMPLIFICADO]: no hay requisitos de patrimonio ni de residencia, y se cuenta la renta del mismo año.
export function prestacionesRenta(h, ingresos, est) {
  const P = est.P, k = est.idx.ipcAcum;
  // Solo lo cobran los hogares que lo piden: en 2023, el 36 % de los posibles beneficiarios (AIReF, julio de 2024)
  if (!P.imv.activo) return { ingresoMinimo: 0, infancia: 0 };
  const pideIMV = h.pideIMV ?? h.pidePrestaciones ?? true, pideInfancia = h.pideInfancia ?? h.pidePrestaciones ?? true;
  const m = h.personas.length;
  const garantia = P.imv.adulto * Math.min(P.imv.tope, 1 + P.imv.porMiembro * (m - 1)) * k;
  const ingresoMinimo = pideIMV ? Math.max(0, garantia - ingresos) : 0;
  let infancia = 0;
  if (pideInfancia && ingresos < P.imv.umbralInfancia * garantia)
    for (const p of h.personas) if (p.edad < 18) infancia += 12 * (p.edad < 3 ? 115 : p.edad < 6 ? 80.5 : 57.5) * k;
  // renta valenciana de inclusión (parametros.mjs, P.rvi): completa lo que el IMV no cubre
  let rvi = 0; const R = P.rvi;
  if (R && R.activo && pideIMV) {
    const base = R.mensual[Math.min(R.mensual.length, m) - 1] * R.pagas * k, paga = ["alquiler", "hipoteca"].includes(h.vivienda.tenencia);
    const menores = h.personas.filter(p => p.edad < 18).length;
    const reconocida = Math.max(0, base - ingresos);
    if (reconocida > 0) rvi = Math.max(0, reconocida + (paga ? R.vivienda * base : 0) + (infancia > 0 ? 0 : Math.min(R.infanciaMax, R.infancia * menores) * 12 * k) - ingresoMinimo);
  }
  return { ingresoMinimo, infancia, garantia, rvi };
}

// precio de lo que se compra con «lo que queda» (sobre todo ocio, transporte y resto: la energía pesa poco)
const nivelExtra = est => suma(GRUPOS, g => est.P.reparto[g] * est.precios[g]);
// sensibilidad de la cantidad al precio: la de la energía crece con los años (−0,2 el primero, −0,6 desde el tercero)
function sensDe(est, g) {
  if (g !== "energia") return est.P.sens[g];
  const e = est.edadPrecioRel.energia;
  return e >= 3 ? est.P.sensEnergiaLargo : e === 2 ? (est.P.sens.energia + est.P.sensEnergiaLargo) / 2 : est.P.sens.energia;
}
// ---------------------------------------------------------------- un hogar en un año
function calcularHogar(h, est, { simular = false } = {}) {
  // los tramos del IRPF y los umbrales de gasto se actualizan con la inflación ya conocida (la de años anteriores)
  const P = est.P, escala = P.deflactarIrpf ? est.idx.tramos : 1;
  let bruta = 0, cot = 0, impuesto = 0, irpfSumergido = 0;
  const irregular = {};   // ingresos irregulares por situación: solo se informan (para separarlos en pantalla); no cambian ningún cálculo
  const origen = { salarios: 0, autonomos: 0, pensiones: 0, desempleo: 0, otrasPrestaciones: 0, otros: 0 };
  for (const [i, p] of h.personas.entries()) {
    // ingresos irregulares del año (horas extra, bajas, meses sin trabajo, un mal año del negocio): suben o bajan un poco,
    // y de media se compensan. Con el colchón, hacen que unos años se ahorre y otros se tire de ahorros.
    const amp = P.choqueTransitorio[p.situacion] || 0;
    const ing = (p.ingreso || 0) * (1 + amp * azarHogar(h.id, i, est.anio));
    if (!ing) continue;
    if (amp) irregular[p.situacion] = (irregular[p.situacion] || 0) + ing - (p.ingreso || 0);
    let c = 0;
    if (p.situacion === "asalariado") { c = p.sumergido ? 0 : ing * P.cotTrab; origen.salarios += ing; }   // sin contrato: ni cotiza ni paga IRPF (sumergida.mjs)
    else if (p.situacion === "autonomo") { c = P.cuotaAutonomo * est.idx.ipcAcum; origen.autonomos += ing; }
    else if (p.situacion === "pensionista") origen.pensiones += ing;
    else if (p.situacion === "parado") origen.desempleo += ing;
    const ir = irpf(ing - c, P.irpf, escala);
    if (p.sumergido && p.situacion === "asalariado") { irpfSumergido += irpf(ing - ing * P.cotTrab, P.irpf, escala); }
    bruta += ing; cot += c; impuesto += p.sumergido && p.situacion === "asalariado" ? 0 : ir;
  }
  origen.otrasPrestaciones = (h.otrasPrestaciones || 0) + (est.pagoExtra && h.netaAnterior ? est.pagoExtra * h.netaAnterior / 12 : 0);
  origen.otros = (h.rentasCapital || 0) + (h.alquilerCobrado || 0);
  bruta += origen.otrasPrestaciones + origen.otros;
  impuesto += (h.rentasCapital || 0) * P.tipoCapital + (h.alquilerCobrado || 0) * P.alquilerTributa;
  // Prestaciones del Estado que dependen de la renta del hogar (se calculan cada año: suben si el hogar pierde ingresos)
  const imv = prestacionesRenta(h, bruta - cot - impuesto, est);
  origen.otrasPrestaciones += imv.ingresoMinimo + imv.infancia + (imv.rvi || 0);
  bruta += imv.ingresoMinimo + imv.infancia + (imv.rvi || 0);
  // ayuda municipal acordada por el pleno (si la hay este año)
  const ay = est.ayto.ayuda, ucH = unidadesConsumo(h);
  const ayudaMunicipal = ay && (bruta - cot - impuesto) / ucH < ay.umbralUC * est.idx.ipcAcum ? ay.importe : 0;
  origen.otrasPrestaciones += ayudaMunicipal; bruta += ayudaMunicipal;
  const neta = bruta - cot - impuesto;

  const v = h.vivienda;
  const vivienda = v.tenencia === "alquiler" ? v.alquilerActual : v.tenencia === "hipoteca" ? (v.hipoteca.cuota ?? cuotaAnual(v.hipoteca.capital, v.hipoteca.plazo, v.hipoteca.tipoContrato)) : 0;
  const ibiPleno = v.tenencia === "propiedad" || v.tenencia === "hipoteca" ? P.vcVivienda * est.idx.catastro * est.ayto.ibiTipo : 0;
  const bon = est.ayto.ibiBonificacion, ibiBonificado = bon && cumpleBonificacion(h, bon.condicion, est.idx.smi) ? ibiPleno * Math.min(0.9, bon.parte) : 0;
  const ibi = ibiPleno - ibiBonificado;

  // gasto: primero lo básico (con la mitad de la reacción al precio), después se reparte una parte de lo que queda
  const u = unidadesConsumo(h), gasto = {}, rel = g => est.precios[g] / est.nivel;
  let basico = 0;
  for (const g of GRUPOS) {
    gasto[g] = P.basico[g] ? P.basico[g] * u * est.precios[g] * Math.pow(rel(g), sensDe(est, g) / 2) : 0;
    basico += gasto[g];
  }
  // comunidad energética (fase 6): los hogares que participan pagan menos luz
  if (est.aguaMuni && est.aguaMuni.cambio[h.id]) { const c = Math.max(-gasto.energia * 0.5, est.aguaMuni.cambio[h.id] * est.idx.ipcAcum); gasto.energia += c; basico += c; }   // agua municipal
  if (h.comunidadEnergetica && est.ahorroLuzHogares) { const a = Math.min(est.ahorroLuzHogares.euros * est.precios.energia, 0.5 * gasto.energia); gasto.energia -= a; basico -= a; }
  // abono de Cercanías (noticia «abono»): lo pagan quienes trabajan o estudian fuera y van en tren (sorteo fijo por persona)
  let tren = 0, abonoAyto = 0;
  if (est.abono) h.personas.forEach((p, i) => { if (((p.lugar === "fuera" && (p.situacion === "asalariado" || p.situacion === "autonomo")) || (p.situacion === "estudiante" && p.edad >= 16)) && (azarHogar(h.id, 500 + i, 0) + 1) / 2 < est.abono.parte) { tren += est.abono.extra; abonoAyto -= est.abono.ayto || 0; } });
  gasto.transporte += tren; basico += tren;
  // Recorte de comida (Jordi, 02/12: «que la escasez se vea como algo social y no físico»). Si lo básico no cabe en la
  // renta y los ahorros no cubren lo que falta, el hogar compra menos comida: lo que le falta, hasta un tope
  // (P.recorteComidaMax de su comida básica) [EST]. Referencia para contrastar: IDRA (2026), encuesta de julio de 2026,
  // pregunta G6b: entre los hogares que no viven con comodidad, recorta en «comida en general» el 24,6 % de los de renta
  // más baja y el 6,7 % de los de renta más alta.
  let recorteComida = 0;
  { const falta = -(neta - vivienda - ibi - basico) - Math.max(0, h.depositos);
    if (P.recorteComidaMax > 0 && falta > 0) { recorteComida = Math.min(falta, P.recorteComidaMax * gasto.alim); gasto.alim -= recorteComida; basico -= recorteComida; } }
  // descubierto (decisión de Jordi, 04/12): paga intereses sobre lo que debía al empezar el año, y tiene un límite
  const DB = P.banco?.descubierto?.activo ? P.banco.descubierto : null;
  const intDesc = DB ? Math.max(0, -h.depositos) * Math.max(0, (est.euriborAnterior ?? est.euribor) + DB.diferencial) : 0;
  const limiteDesc = DB ? DB.mesesRenta / 12 * Math.max(neta, DB.rentaMinima * est.idx.ipcAcum) : Infinity;
  const libre = neta - vivienda - ibi - basico - intDesc;
  // lo que el hogar gastaría de lo que le queda si no tuviera en cuenta el año pasado
  const C5 = P.consumo5 && P.consumo5.activa ? P.consumo5 : null;   // pieza 5 del consumo (Fable, 03/12; encendida por Jordi el 03/12)
  let objetivo = libre > 0 ? libre * Math.min(0.99, propension(P.propension.map(([l, c]) => [l * est.idx.ipcAcum, c]), neta / u) + (C5 ? C5.propensionMas : 0)) : 0;
  // norma stock-flujo (apagada de partida: alfa = 0): quien tiene ahorrado más de «objetivo» años de renta gasta cada año
  // una parte «alfa» de lo que le sobra. Sin ella, los depósitos crecen sin fin frente a la renta (auditoría de Fable, fallo 3)
  if (!C5 && P.riqueza && P.riqueza.alfa > 0) objetivo += P.riqueza.alfa * Math.max(0, h.depositos - P.riqueza.objetivo * Math.max(0, neta));
  let precaucion = 0;
  if (C5) {
    // (a) riqueza: cada hogar tiene su propio colchón deseado (el de partida, que viene de la EFF, con un mínimo); de lo que
    //     pasa de ahí gasta una parte pequeña cada año
    if (h.objDep == null) h.objDep = Math.max(C5.objetivoMin, Math.max(0, h.depositos) / Math.max(1, neta));
    objetivo += C5.alfa * Math.max(0, h.depositos - h.objDep * Math.max(0, neta));
    // (b) precaución: con más paro en la comarca que el normal, los hogares cuya renta depende de un empleo privado guardan
    //     más; con menos, guardan menos. Sin sorteo: depende del paro de la comarca y de la composición de la renta del hogar
    const uN = est.din ? (est.P.din.reloj.modo === "historia" ? est.P.din.reloj.historia.paroNormal : est.P.din.reloj.paroNormal) : null;
    const u = est.din ? (est.din.uAnt ?? est.din.u) * (1 - C5.pesoAnioEnCurso) + est.din.u * C5.pesoAnioEnCurso : null;
    if (u != null && bruta > 0) {
      let expuesta = 0;
      for (const p of h.personas) if ((p.situacion === "asalariado" && p.sector !== "publico") || p.situacion === "autonomo") expuesta += (p.ingreso || 0) * (p.contrato === "temporal" ? C5.pesoTemporal : 1);
      const riesgo = Math.min(1, expuesta / bruta);
      // (07/12, barrido de evidencia P12) forma «subida»: el ahorro por precaución sigue al miedo a perder el empleo (la subida del paro,
      // que se apaga si deja de subir: dinamica.mjs › d.miedo) más una parte pequeña del nivel; forma «nivel»: la de antes
      const pr = C5.precaucionForma === "subida"
        ? (C5.lambdaSubida * (est.din.miedo || 0) + C5.lambdaNivel * (u - uN)) * riesgo
        : C5.lambda * (u - uN) * riesgo;
      precaucion = Math.max(-C5.topePrecaucion, Math.min(C5.topePrecaucion, pr));
      objetivo *= 1 - precaucion;
    }
    if (est.ahorroForzoso && est.ahorroForzoso.anio === est.anio) objetivo *= 1 - est.ahorroForzoso.parte;   // pieza «ahorroForzoso» (Fable, 05/12)
  }
  let extra = objetivo;
  // Colchón (expediente de evidencia, cambio 1): el hogar solo ajusta este año una parte de la diferencia con lo que
  // gastaba el año pasado (en términos reales). Si gasta más de lo que entra, lo paga con sus ahorros; si no tiene, ajusta del todo.
  if (P.colchon != null && h.extraAnterior != null) {
    const ref = h.extraAnterior * nivelExtra(est) / h.nivelAnterior;   // lo mismo que el año pasado, a precios de este año
    extra = Math.max(0, ref + P.colchon * (objetivo - ref));
    const saldo = libre - extra;                                   // ahorro del año con ese gasto
    if (extra > objetivo && h.depositos + saldo < 0) extra = Math.max(objetivo, libre + h.depositos);
  }
  // (08/12) la decisión del alumno sobre el gasto que no es básico: apretarse (−15 %), como siempre o darse un gusto (+10 %)
  const D = (!simular && est.decisiones && est.decisiones[h.id]) || null;
  if (D && D.gasto === "menos") extra *= 0.85; else if (D && D.gasto === "mas") extra *= 1.10;
  // pasado el límite del descubierto, el hogar recorta lo que gasta además de lo básico
  let recorteLimite = 0;
  if (DB) { const prov = h.depositos + libre - extra; if (prov < -limiteDesc) { recorteLimite = Math.min(extra, -limiteDesc - prov); extra -= recorteLimite; } }
  // gasto imprevisto del año, que va al grupo «resto» y se paga con ahorros (hasta donde lleguen)
  const imp = P.imprevistos && (azarHogar(h.id, 99, est.anio) + 1) / 2 < P.imprevistos.probabilidad
    ? Math.min(P.imprevistos.parteRenta * Math.max(0, neta), Math.max(0, h.depositos + libre - extra)) : 0;
  gasto.resto += imp;
  if (extra > 0) {
    const w = Object.fromEntries(GRUPOS.map(g => [g, P.reparto[g] * Math.pow(rel(g), 1 + sensDe(est, g))]));
    const W = suma(GRUPOS, g => w[g]);
    for (const g of GRUPOS) gasto[g] += extra * w[g] / W;
  }
  // seguros (seguros.mjs, 05/12): la prima sale del gasto «resto» (ya estaba dentro) y va a las aseguradoras de fuera
  const prima = Math.min(primaHogar(est, h), Math.max(0, gasto.resto)); gasto.resto -= prima;
  const adelanto = gastoAdelantado(est, h, gasto);   // expectativas (ampliaciones.mjs): compra antes de que suba, y menos al año siguiente
  const consumo = basico + extra + imp - prima + adelanto;
  const ahorro = neta - vivienda - ibi - consumo - intDesc - prima;
  const siniestro = siniestroHogar(est, h);   // una inundación: reparar la casa (lo paga el seguro, si hay)
  const kLocal = D && D.donde === "pueblo" ? 1.2 : D && D.donde === "fuera" ? 0.7 : 1;   // (08/12) comprar en el pueblo o fuera
  const local = Object.fromEntries(GRUPOS.map(g => [g, (gasto[g] - (g === "transporte" ? tren : 0)) * (kLocal === 1 ? P.local[g] : Math.min(0.98, P.local[g] * kLocal))]));   // el abono se paga a Renfe: nada se queda en el pueblo
  const iva = suma(GRUPOS, g => gasto[g] * P.iva[g] / (1 + P.iva[g]));
  const cap = capitalHogar(est, h); anotarCapital(h, cap, simular);   // estafas y criptomonedas (ampliaciones.mjs)
  let depositos = h.depositos + ahorro + siniestro.indemnizacion - siniestro.reparacion - cap.estafa - cap.criptoCompra + cap.criptoVenta, relevoAhorro = 0;
  // (c) el ahorro que sale de los depósitos (la misma lógica que las hipotecas estacionarias): entradas y gastos de compra de
  //     las familias que relevan, reformas, fondos y planes, herencias y ayudas a hijos que viven fuera. Sale la parte
  //     «relevo» de lo que pasa del colchón deseado. Va a la cuenta de capital (hogares → resto) y cuadra.
  if (C5 && C5.relevo > 0) { relevoAhorro = C5.relevo * Math.max(0, depositos - h.objDep * Math.max(0, neta)); depositos -= relevoAhorro; }
  // (d) parte de ese ahorro vuelve (decisión de Jordi, 03/12, 22:55): una parte compra fondos y planes, que dan una renta cada
  //     año (fila «dFondos» de la contabilidad: es un activo de los hogares, no un gasto); otra son reformas, que la
  //     constructora del pueblo hace en parte al año siguiente. Si el hogar se queda en descubierto, vende fondos.
  let fondosCompra = 0, reformas = 0, rescate = 0;
  const DR = C5 && C5.destinoRelevo;
  if (DR && relevoAhorro > 0) { fondosCompra = relevoAhorro * DR.fondos; reformas = relevoAhorro * DR.reformas; relevoAhorro -= fondosCompra; }
  if (DR && depositos < 0 && (h.fondos || 0) > 0) { rescate = Math.min(h.fondos, -depositos); depositos += rescate; }
  // (08/12) la decisión del alumno sobre el ahorro: pasar una quinta parte de los depósitos a fondos (bolsa), o sacar los fondos al banco
  if (DR && D && D.ahorro === "fondos" && depositos > 0) { const x = 0.2 * depositos; fondosCompra += x; depositos -= x; }
  else if (DR && D && D.ahorro === "banco" && (h.fondos || 0) - rescate > 0) { const x = h.fondos - rescate; rescate += x; depositos += x; }
  if (!simular && DR) h.fondos = (h.fondos || 0) + fondosCompra - rescate;
  // pasado el límite: la fase 3 del año que viene lo muda o lo saca del pueblo. Si aún no pedía las prestaciones, antes llega a
  // los servicios sociales: desde ahora pide el IMV y la renta valenciana, y tiene un año de margen (04/12)
  if (!simular && DB) {
    const pasa = depositos < -limiteDesc;
    if (pasa && P.rvi?.activo && h.pideIMV === false) { h.pideIMV = true; h.sobreLimite = null; h.serviciosSociales = est.anio; }
    else h.sobreLimite = pasa ? est.anio : null;
  }
  if (!simular) { h.depositos = depositos; h.extraAnterior = extra; h.nivelAnterior = nivelExtra(est); h.netaAnterior = neta; }
  return {
    id: h.id, nombre: h.nombre, factor: h.factor, personas: h.personas.length, u,
    bruta, cot, irpf: impuesto, irpfSumergido, neta, ayudaMunicipal, extra, imv: imv.ingresoMinimo, infancia: imv.infancia, rvi: imv.rvi || 0, vivienda, ibi, ibiBonificado, basico, gasto, consumo, ahorro, local, iva, origen, irregular, abonoAyto,
    hipVariable: v.tenencia === "hipoteca" && v.hipoteca.tipo === "variable",
    rentaUC: neta / u, esfuerzo: neta > 0 ? vivienda / neta : 1,
    apuro: libre < 0, dificultades: libre < 0 && depositos < 0, recorteComida, intDesc, recorteLimite, sobreLimite: DB ? depositos < -limiteDesc : false, relevoAhorro, fondosCompra, rescate, reformas, precaucion,
    prima, siniestro, reparacion: siniestro.reparacion, indemnizacion: siniestro.indemnizacion, adelanto, estafa: cap.estafa, criptoCompra: cap.criptoCompra, criptoVenta: cap.criptoVenta,
    cuadre: bruta - (cot + impuesto + vivienda + ibi + consumo + ahorro + intDesc + prima),
  };
}

// ---------------------------------------------------------------- indicadores del año
function indicadores(est, res, emp, ayto) {
  const H = est.hogares, F = h => h.factor;
  const personas = suma(H, h => h.personas.length * F(h));
  const cuenta = f => suma(H, h => h.personas.filter(f).length * F(h));
  const ocupados = cuenta(p => p.situacion === "asalariado" || p.situacion === "autonomo");
  const parados = cuenta(p => p.situacion === "parado");
  const S = f => suma(res, r => f(r) * r.factor);
  const neta = S(r => r.neta), bruta = S(r => r.bruta), consumo = S(r => r.consumo);
  const gasto = Object.fromEntries(GRUPOS.map(g => [g, S(r => r.gasto[g])]));
  const local = S(r => suma(GRUPOS, g => r.local[g]));
  const origen = Object.fromEntries(Object.keys(res[0].origen).map(k => [k, S(r => r.origen[k])]));
  // pobreza: personas con renta por unidad de consumo por debajo del 60 % de la mediana (ponderada por personas)
  const filas = res.map(r => ({ x: r.rentaUC, w: r.personas * r.factor })).sort((a, b) => a.x - b.x);
  let acum = 0, mediana = filas[filas.length - 1].x; const mitad = suma(filas, f => f.w) / 2;
  for (const f of filas) { acum += f.w; if (acum >= mitad) { mediana = f.x; break; } }
  const pobres = suma(filas.filter(f => f.x < 0.6 * mediana), f => f.w);
  const pibEmpresas = suma(emp, e => e.va);
  const pibPublico = ayto.gas.personal + suma(Object.entries(est.P.empleoPublico).filter(([id]) => id === "publico-gv"), ([, x]) => x.empleo * x.salario * est.idx.salario * (est.idx.salPub ?? 1) * (1 + est.P.cotEmp));
  const ventasAHogares = suma(emp, e => e.deHogares), localNeto = suma(GRUPOS, g => S(r => r.local[g]) / (1 + est.P.iva[g]));
  return {
    anio: est.anio,
    pueblo: {
      habitantes: personas, hogares: suma(H, F), menores: cuenta(p => p.edad < 18) / personas, mayores: cuenta(p => p.edad >= 65) / personas,
      unipersonales: suma(H.filter(h => h.personas.length === 1), F) / suma(H, F),
      ocupados, parados, tasaParo: parados / (ocupados + parados), trabajanPueblo: cuenta(p => p.lugar === "pueblo"), trabajanFuera: cuenta(p => p.lugar === "fuera"),
    },
    precios: { ...est.precios }, nivel: est.nivel, ipc: est.ipc, euribor: est.euribor, smi: est.idx.smi, salarioIdx: est.idx.salario, horasDeflacion: est.idx.horas ?? 1, convenio: est.crecSalario,
    renta: {
      bruta, neta, porPersona: neta / personas, porHogar: neta / suma(H, F), brutaPorPersona: bruta / personas,
      origen: Object.fromEntries(Object.entries(origen).map(([k, v]) => [k, v / bruta])),
      impuestosSobreBruta: S(r => r.cot + r.irpf) / bruta,
      pobreza: pobres / personas, medianaUC: mediana,
    },
    gasto: { consumo, porGrupo: gasto, reparto: Object.fromEntries(GRUPOS.map(g => [g, gasto[g] / consumo])), enElPueblo: local / consumo, ahorro: S(r => r.ahorro), tasaAhorro: S(r => r.ahorro) / neta, vivienda: S(r => r.vivienda), iva: S(r => r.iva) },
    viv: est.viv ? resumenVivienda(est, res) : null,
    banco: est.banco ? cerrarBanco(est, res) : null,
    exterior: est.aranceles ? cuentaExterior(est, res, emp, ayto) : null,
    vivienda: { esfuerzoMas30: suma(res.filter(r => r.esfuerzo > 0.30 && r.vivienda > 0), r => r.factor) / suma(H, F), cuotaMediaVariable: media(res.filter(r => r.hipVariable).map(r => r.vivienda)) },
    hogaresConApuro: suma(res.filter(r => r.apuro), r => r.factor),
    flujos: est.flujos ? { ...est.flujos } : null,
    poligono: est.poligono ? JSON.parse(JSON.stringify(est.poligono)) : null,
    empleoEnElPueblo: suma(emp, e => e.empleo),
    // pobreza energética (indicador del gasto desproporcionado, simplificado): energía por encima del 10 % de la renta neta
    hogaresEnergiaMas10: suma(res.filter(r => r.gasto.energia > 0.10 * r.neta), r => r.factor),
    hogaresQueNoLlegan: suma(res.filter(r => r.ahorro < 0), r => r.factor),   // gastan más de lo que ingresan: tiran de ahorros
    hogaresConDificultades: suma(res.filter(r => r.dificultades), r => r.factor),   // no llegan y ya no tienen ahorros
    hogaresRecortanComida: suma(res.filter(r => r.recorteComida > 0), r => r.factor),   // compran menos comida de la básica
    comidaNoComprada: suma(res, r => r.recorteComida * r.factor),                        // € de comida básica que no se compran
    empresas: emp,
    ayuntamiento: { ...ayto, porHabitante: ayto.gastos / personas, pesoIBI: ayto.ing.ibi / ayto.ingresos, deudaSobreCorrientes: ayto.deuda / ayto.corrientes, reciboIBI: est.P.vcVivienda * est.idx.catastro * est.ayto.ibiTipo },
    flujo: {
      rentaVecinos: bruta, pibPueblo: pibEmpresas + pibPublico,
      hogaresAEmpresasPueblo: localNeto, empresasVentasAHogares: ventasAHogares,
      hogaresAEstado: S(r => r.cot + r.irpf) + S(r => r.iva), hogaresAAyto: ayto.ibiHogares,
      cuadreHogaresMax: Math.max(...res.map(r => Math.abs(r.cuadre))),
      cuadreVentas: Math.abs(localNeto - ventasAHogares),
      cuadreAyto: Math.abs(ayto.ingresos - ayto.gastos - ayto.saldo),
    },
    hogares: res,
  };
}
const media = xs => xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 0;
// cifras de la vivienda del año (fase 3)
function resumenVivienda(est, res) {
  const V = est.viv, inq = res.map((r, i) => [r, est.hogares[i]]).filter(([, h]) => h.vivienda.tenencia === "alquiler");
  const nuevos = est.hogares.filter(h => h.vivienda.tenencia === "alquiler" && h.vivienda.contrato).map(h => h.vivienda.contrato.valor0 * V.refIdx);
  return {
    turismo: V.turismo, crecTurismo: V.crecTurismo, refIdx: V.refIdx, alquilerMercado: media(nuevos), alquilerMedio: media(inq.map(([r]) => r.vivienda)),
    precio: V.precio, turisticas: V.turisticas, vacantes: V.vacantes, vacias: est.P.viv.viviendasVacias, enVenta: V.enVenta, enObra: V.obras.reduce((s, o) => s + o.viviendas, 0), protegidas: V.protegidas,
    zonaTensionada: V.zonaTensionada, tension: V.tension || 0, ratioSuelo: V.ratioSuelo ?? V.ratioSuelo0,
    inquilinos: inq.length, esfuerzoMedioInquilinos: media(inq.map(([r]) => r.esfuerzo)), inquilinosMas40: inq.filter(([r]) => r.esfuerzo > 0.40).length,
    flujos: { ...V.flujos }, salidas: V.salidas.filter(s => s.anio === est.anio),
  };
}
