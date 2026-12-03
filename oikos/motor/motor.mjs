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
import { aprobarPoligono, avanzaPoligono } from "./poligono.mjs";
import { abrirEscuela, cuentasEscuela } from "./escuela.mjs";
import { P as P_BASE, GRUPOS, GRUPO_EMPRESAS } from "./parametros.mjs";
import { EMPRESAS, AYTO } from "./datos-partida.mjs";
import { azarHogar } from "./azar.mjs";
import { prepararEmpresas, fijarReferencias, planEmpresas, prestacionParo, cuentasEmpresas, cerrarEmpresas, salariosEmpresas, prepararCompetencia, cambiarTecnica, presionPrecios, moverClientes } from "./fase2.mjs";
import { MERCADOS, TECNICAS } from "./datos-partida.mjs";
import { P_REG, TECNICAS_PIEZAS, anadirPiezas, prepararReguladores, referenciasReguladores, pasoReguladores, cierreReguladores } from "./reguladores.mjs";
const TECNICAS_REG = { ...TECNICAS, piezas: TECNICAS_PIEZAS };
import { P_DIN, P_DEMO, iniciarDinamica, pasoReloj, convenioDinamico, resumenDinamica, pasoDemografia } from "./dinamica.mjs";
import { prepararVivienda, mercadoVivienda } from "./fase3.mjs";
import { prepararBanco, interesesDepositos, noticiaCredito, cerrarBanco } from "./fase4.mjs";
import { prepararExterior, noticiaExterior, cuentaExterior } from "./fase5.mjs";
import { crearAmbiente, pasoAmbiente } from "./fase6.mjs";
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
export function crearPueblo({ hogares, parametros = {} }) {
  const P = { ...clon(P_BASE), ...clon(parametros) };
  // capa 1 del motor dinámico (capitales reguladores): apagada si no se pide; lo que se pase completa a lo de partida
  P.reguladores = { ...clon(P_REG), ...clon(parametros.reguladores || {}) };
  // capas 2 y 3 del motor dinámico (reloj de fuera y trabajo): apagadas si no se piden
  P.din = { ...clon(P_DIN), ...clon(parametros.din || {}) };
  P.din.demo = { ...clon(P_DEMO), ...clon((parametros.din && parametros.din.demo) || {}) };
  const est = {
    anio: 1, P,
    hogares: clon(hogares).map(h => {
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

  // 1. Noticias y acuerdos del pleno
  const shockPrecio = Object.fromEntries(GRUPOS.map(g => [g, 0]));
  est.euriborAnterior = est.euribor; est.euriborDicAnterior = est.euriborDic ?? est.euribor; est.despidosComarca = 0;
  // fase 6: lo que el clima del año pasado trae este año (cosecha, precio del CO2, ahorro de las placas) y lo que se deshace
  const delClima = est.amb ? [...(est.amb.siguientes || []), ...(est.ambPendientes || [])] : []; if (est.amb) { est.amb.siguientes = []; est.ambPendientes = []; }
  // acuerdos del pleno que mueven piezas de empresa o de transporte (tasas de los bares, bonos de comercio, abono): duran
  // un año y se deshacen al siguiente (dosier de partidos de Fable, decisión 7)
  const revertir = est.revertir || []; est.revertir = [];
  for (const n of acuerdos.noticias || []) { const inv = inversaDe(n); if (inv) est.revertir.push(inv); }
  for (const n of [...delClima, ...revertir, ...noticias, ...(acuerdos.noticias || [])]) {
    if (n.tipo === "precioFuera") {                                           // salto de una vez en el precio de fuera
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
    else if (n.tipo === "costes") { const e = est.empresas.find(x => x.id === n.empresa); if (n.cv) e.cv += n.cv; if (n.cf) e.cf *= 1 + n.cf; }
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
    else if (P.din && P.din.activa && ["ciclo", "ford", "empleoComarca"].includes(n.tipo)) { }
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
    else if (n.tipo === "ahorroLuzAyto") est.ahorroLuzAyto = n.euros;
    else if (n.tipo === "ahorroLuzHogares") est.ahorroLuzHogares = { hogares: n.hogares, euros: n.euros };
    else if (n.tipo === "aguaHogares") shockPrecio.energia += n.subida * P.parteAguaEnSuministros;   // sequía: restricciones y recargo en la factura del agua
    else if (n.tipo === "dana") {   // DANA en l'Horta Sud: sus empresas compran menos un año; la constructora repara (decisión de Jordi, 30/11)
      for (const [id, parte] of Object.entries(n.clientes || {})) { const e = est.empresas.find(x => x.id === id); if (!e || e.cerrada) continue; e.pedidos *= 1 - parte; est.ambPendientes = [...(est.ambPendientes || []), { tipo: "pedidos", empresa: id, cambio: 1 / (1 - parte) - 1 }]; }
      if (n.obra) { const e = est.empresas.find(x => x.id === "constr"); if (e) { e.pedidos *= 1 + n.obra; est.ambPendientes = [...(est.ambPendientes || []), { tipo: "pedidos", empresa: "constr", cambio: 1 / (1 + n.obra) - 1 }]; } }
    }                    // fase 4: facilidad de crédito de los bancos
    else if (est.aranceles && noticiaExterior(est, n)) { /* fase 5: arancel, empleo de la comarca */ }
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
  // comunidad energética (fase 6): entran los hogares con menos renta por unidad de consumo del año pasado
  if (acuerdos.comunidadEnergetica) {
    const prev = est.historia[est.historia.length - 1].hogares, orden = est.hogares.map((h, i) => [h, prev[i] ? prev[i].rentaUC : 1e9]).sort((a, b) => a[1] - b[1]);
    orden.slice(0, acuerdos.comunidadEnergetica.hogares).forEach(([h]) => { h.comunidadEnergetica = true; });
  }

  // motor dinámico: el reloj de fuera (brecha, paro de la comarca, Ford, pedidos de fuera)
  if (P.din && P.din.activa && est.din) pasoReloj(est, [...noticias, ...(acuerdos.noticias || [])]);
  // 2. Exterior
  for (const g of GRUPOS) est.preciosFuera[g] *= 1 + est.inflacionFuera + shockPrecio[g];
  est.idx.fuera *= 1 + est.inflacionFuera;

  // 3. Precios en el pueblo: parte de fuera + parte local (salarios del año anterior)
  const nivelAnt = est.nivel;
  const presion = est.mercados ? presionPrecios(est, GRUPO_EMPRESAS) : {};
  for (const g of GRUPOS) {
    const subidaFuera = est.inflacionFuera + shockPrecio[g];
    // efecto indirecto: la energía del año pasado encarece este año el resto (expediente de evidencia, R2)
    const indirecto = g === "energia" ? 0 : P.energiaIndirecta * est.subidaEnergiaAnt;
    // la parte local sigue a los salarios, pero de lo que suban por encima de lo normal solo pasa a precios el 75 %:
    // el resto lo absorbe el margen de las empresas (expediente de evidencia, ficha 8: «el margen cede»)
    const local = est.inflacionFuera + (P.modo === "perfecta" ? 1 : P.trasladoCostes) * (crecSalAnt - est.inflacionFuera);
    // y lo que sube el precio del comercio del pueblo (salario mínimo, márgenes que se recuperan), en la parte que se compra aquí
    est.precios[g] *= 1 + P.partePreciosFuera[g] * subidaFuera + (1 - P.partePreciosFuera[g]) * local + indirecto + P.local[g] * (presion[g] || 0);
  }
  if (est.ivaSalto) { for (const [g, d] of Object.entries(est.ivaSalto)) est.precios[g] *= 1 + d; delete est.ivaSalto; }   // pieza «iva»: el precio con IVA cambia de una vez
  est.subidaEnergiaAnt = shockPrecio.energia;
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
  if (P.din && P.din.activa && est.din && P.modo !== "perfecta") convenio = convenioDinamico(est, convenio);
  est.idx.salario *= 1 + convenio;
  est.crecSalario = convenio;
  salariosEmpresas(est, convenio);
  const empresaDe = Object.fromEntries(est.empresas.map(e => [e.id, e]));
  if (!noticias.some(n => n.tipo === "smi")) est.idx.smi *= 1 + ipcAnt;
  est.idx.ipcAcum *= 1 + ipcAnt;
  est.idx.pensiones = (est.idx.pensiones ?? 1) * (est.subidaPensiones != null ? (1 + est.subidaPensiones) / (1 + ipcAnt) : 1); delete est.subidaPensiones;   // pieza «pensiones»: lo que se separan del IPC
  if (P.deflactarIrpf) est.idx.tramos *= 1 + ipcAnt;   // si un año no se deflacta, los tramos se quedan donde estaban
  est.idx.catastro *= 1 + ipcAnt;
  est.idx.alquiler *= 1 + Math.min(ipcAnt, P.topeSubidaAlquiler);
  for (const h of est.hogares) {
    for (const p of h.personas) {
      if (p.situacion === "asalariado") {
        p.ingreso = p.ingresoBase * (p.empresa && empresaDe[p.empresa] ? empresaDe[p.empresa].salIdx : est.idx.salario);
        if (p.ingresoBase >= P.smi) p.ingreso = Math.max(p.ingreso, est.idx.smi); // suelo: salario mínimo (jornada completa)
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
    h.rentasCapital = h.base.rentasCapital * est.idx.ipcAcum;
    h.alquilerCobrado = h.base.alquilerCobrado * est.idx.alquiler;
  }
  interesesDepositos(est);   // fase 4: el tipo de los depósitos a plazo sigue (poco) al euríbor
  // 7a. Mercado de la vivienda (fase 3): turismo, alquiler de referencia, renovaciones, salidas, compra y obra nueva
  mercadoVivienda(est, noticias, acuerdos, ipcAnt, est.historia[est.historia.length - 1].hogares);
  // capa 1 del motor dinámico: ciclo, precio natural y de mercado de cada rama, técnica de cada empresa
  if (P.reguladores && P.reguladores.activo && est.reg) pasoReguladores(est, TECNICAS_REG);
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
  for (const h of est.hogares) {                        // amortizar después de pagar
    const hip = h.vivienda.hipoteca;
    if (h.vivienda.tenencia !== "hipoteca") continue;
    if (P.hipotecasEstacionarias) {
      // cada hogar de la muestra representa a muchos hogares, en momentos distintos de su hipoteca: las que se acaban
      // se compensan con las nuevas. El capital vivo y el plazo medios se mantienen; el capital sigue a los precios.
      hip.capital *= 1 + est.ipc;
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
  const cajasAnio = cerrarCajas(est, emp);   // contabilidad: caja y deuda de cada empresa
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
  const ing = {
    ibi: ibiTotal, vehiculos: I.vehiculos * k, iae: I.iae * k * (1 - suma(est.empresas.filter(e => e.cerrada), e => e.parteIAE || 0)), plusvalia: I.plusvalia * k, icio: ay.tipoIcio * (ay.obraAnual * est.nivel + obraEmpresas),
    tasas: I.tasas * k, pie: I.pie * k, gv: I.gv * k, patrimoniales: I.patrimoniales * k, capital: I.capital * k,
  };
  if (est.aguaMuni) ing.agua = est.aguaMuni.ingresos * k;   // el suministro de agua, si lo gestiona el ayuntamiento
  for (const [c, v] of Object.entries(ay.extra.ingresos)) ing[c] = (ing[c] || 0) + v;
  const amort = Math.min(G.amortizacion, ay.deuda);
  const gas = {
    personal: G.personal * est.idx.salario, bienes: Math.max(0, G.bienes * est.nivel - (est.ahorroLuzAyto || 0) * est.precios.energia), transferencias: G.transferencias * k,
    intereses: ay.deuda * (G.intereses / AYTO.deuda), inversiones: G.inversiones * est.nivel, amortizacion: amort,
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
  const corrientes = ingresos - ing.capital;
  // avisos de las reglas fiscales: se enseñan, no bloquean nada (decisión de Jordi, 30/11). TRLRHL, art. 49 y 53;
  // Ley 17/2012, DF 31.ª; LOEPSF, art. 12 (regla de gasto)
  const L = AYTO.limites || {}, avisos = [], computable = gastos - (gas.intereses || 0) - (gas.amortizacion || 0);
  const mv = ay.movimientos || {}, prestamo = mv.prestamoNuevo != null ? mv.prestamoNuevo : Math.max(0, -saldo);
  if (saldo < 0) avisos.push({ tipo: "deficit", texto: prestamo > 0 ? `Déficit de ${Math.round(-saldo).toLocaleString("es-ES")} €: se acaban los ahorros y se pide un préstamo de ${Math.round(prestamo).toLocaleString("es-ES")} €.` : `Déficit de ${Math.round(-saldo).toLocaleString("es-ES")} €: se paga con los ahorros del ayuntamiento.` });
  if (prestamo > (gas.inversiones || 0) + 1) avisos.push({ tipo: "prestamoCorriente", texto: "La ley solo deja pedir préstamos a largo plazo para inversiones: este préstamo paga gasto corriente." });
  if (ay.computableAnt && L.reglaGasto != null && computable / ay.computableAnt - 1 > L.reglaGasto) avisos.push({ tipo: "reglaGasto", texto: `El gasto crece un ${((computable / ay.computableAnt - 1) * 100).toFixed(1).replace(".", ",")} %: pasa del ${(L.reglaGasto * 100).toFixed(1).replace(".", ",")} % que permite la regla de gasto.` });
  if (L.deudaSinPermiso != null && ay.deuda / corrientes > L.deudaSinPermiso) avisos.push({ tipo: "deuda", texto: ay.deuda / corrientes > L.deudaMaxima ? "La deuda pasa del 110 % de los ingresos corrientes: la ley ya no le dejaría pedir más préstamos." : "La deuda pasa del 75 % de los ingresos corrientes: para pedir más préstamos necesitaría permiso de la Generalitat." });
  ay.computableAnt = computable;

  // 12. Cierre: indicadores y comprobaciones
  const r = indicadores(est, res, emp, { ing, gas, ingresos, gastos, saldo, deuda: ay.deuda, deudaAnt, ibiHogares, ibiResto: ibiTotal - ibiHogares, corrientes, avisos, escuela });
  r.noticias = clon(noticias); r.acuerdos = clon(acuerdos);
  if (regAnio) r.reguladores = regAnio;
  if (est.din) r.dinamica = resumenDinamica(est);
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
  est.historia.push(r);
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
  return { ingresoMinimo, infancia, garantia };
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
  let bruta = 0, cot = 0, impuesto = 0;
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
    if (p.situacion === "asalariado") { c = ing * P.cotTrab; origen.salarios += ing; }
    else if (p.situacion === "autonomo") { c = P.cuotaAutonomo * est.idx.ipcAcum; origen.autonomos += ing; }
    else if (p.situacion === "pensionista") origen.pensiones += ing;
    else if (p.situacion === "parado") origen.desempleo += ing;
    bruta += ing; cot += c; impuesto += irpf(ing - c, P.irpf, escala);
  }
  origen.otrasPrestaciones = (h.otrasPrestaciones || 0) + (est.pagoExtra && h.netaAnterior ? est.pagoExtra * h.netaAnterior / 12 : 0);
  origen.otros = (h.rentasCapital || 0) + (h.alquilerCobrado || 0);
  bruta += origen.otrasPrestaciones + origen.otros;
  impuesto += (h.rentasCapital || 0) * P.tipoCapital + (h.alquilerCobrado || 0) * P.alquilerTributa;
  // Prestaciones del Estado que dependen de la renta del hogar (se calculan cada año: suben si el hogar pierde ingresos)
  const imv = prestacionesRenta(h, bruta - cot - impuesto, est);
  origen.otrasPrestaciones += imv.ingresoMinimo + imv.infancia;
  bruta += imv.ingresoMinimo + imv.infancia;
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
  const libre = neta - vivienda - ibi - basico;
  // lo que el hogar gastaría de lo que le queda si no tuviera en cuenta el año pasado
  let objetivo = libre > 0 ? libre * propension(P.propension.map(([l, c]) => [l * est.idx.ipcAcum, c]), neta / u) : 0;
  // norma stock-flujo (apagada de partida: alfa = 0): quien tiene ahorrado más de «objetivo» años de renta gasta cada año
  // una parte «alfa» de lo que le sobra. Sin ella, los depósitos crecen sin fin frente a la renta (auditoría de Fable, fallo 3)
  if (P.riqueza && P.riqueza.alfa > 0) objetivo += P.riqueza.alfa * Math.max(0, h.depositos - P.riqueza.objetivo * Math.max(0, neta));
  let extra = objetivo;
  // Colchón (expediente de evidencia, cambio 1): el hogar solo ajusta este año una parte de la diferencia con lo que
  // gastaba el año pasado (en términos reales). Si gasta más de lo que entra, lo paga con sus ahorros; si no tiene, ajusta del todo.
  if (P.colchon != null && h.extraAnterior != null) {
    const ref = h.extraAnterior * nivelExtra(est) / h.nivelAnterior;   // lo mismo que el año pasado, a precios de este año
    extra = Math.max(0, ref + P.colchon * (objetivo - ref));
    const saldo = libre - extra;                                   // ahorro del año con ese gasto
    if (extra > objetivo && h.depositos + saldo < 0) extra = Math.max(objetivo, libre + h.depositos);
  }
  // gasto imprevisto del año, que va al grupo «resto» y se paga con ahorros (hasta donde lleguen)
  const imp = P.imprevistos && (azarHogar(h.id, 99, est.anio) + 1) / 2 < P.imprevistos.probabilidad
    ? Math.min(P.imprevistos.parteRenta * Math.max(0, neta), Math.max(0, h.depositos + libre - extra)) : 0;
  gasto.resto += imp;
  if (extra > 0) {
    const w = Object.fromEntries(GRUPOS.map(g => [g, P.reparto[g] * Math.pow(rel(g), 1 + sensDe(est, g))]));
    const W = suma(GRUPOS, g => w[g]);
    for (const g of GRUPOS) gasto[g] += extra * w[g] / W;
  }
  const consumo = basico + extra + imp;
  const ahorro = neta - vivienda - ibi - consumo;
  const local = Object.fromEntries(GRUPOS.map(g => [g, (gasto[g] - (g === "transporte" ? tren : 0)) * P.local[g]]));   // el abono se paga a Renfe: nada se queda en el pueblo
  const iva = suma(GRUPOS, g => gasto[g] * P.iva[g] / (1 + P.iva[g]));
  const depositos = h.depositos + ahorro;
  if (!simular) { h.depositos = depositos; h.extraAnterior = extra; h.nivelAnterior = nivelExtra(est); h.netaAnterior = neta; }
  return {
    id: h.id, nombre: h.nombre, factor: h.factor, personas: h.personas.length, u,
    bruta, cot, irpf: impuesto, neta, ayudaMunicipal, extra, imv: imv.ingresoMinimo, infancia: imv.infancia, vivienda, ibi, ibiBonificado, basico, gasto, consumo, ahorro, local, iva, origen, irregular, abonoAyto,
    hipVariable: v.tenencia === "hipoteca" && v.hipoteca.tipo === "variable",
    rentaUC: neta / u, esfuerzo: neta > 0 ? vivienda / neta : 1,
    apuro: libre < 0, dificultades: libre < 0 && depositos < 0, recorteComida,
    cuadre: bruta - (cot + impuesto + vivienda + ibi + consumo + ahorro),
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
  const pibPublico = ayto.gas.personal + suma(Object.entries(est.P.empleoPublico).filter(([id]) => id === "publico-gv"), ([, x]) => x.empleo * x.salario * est.idx.salario * (1 + est.P.cotEmp));
  const ventasAHogares = suma(emp, e => e.deHogares), localNeto = suma(GRUPOS, g => S(r => r.local[g]) / (1 + est.P.iva[g]));
  return {
    anio: est.anio,
    pueblo: {
      habitantes: personas, hogares: suma(H, F), menores: cuenta(p => p.edad < 18) / personas, mayores: cuenta(p => p.edad >= 65) / personas,
      unipersonales: suma(H.filter(h => h.personas.length === 1), F) / suma(H, F),
      ocupados, parados, tasaParo: parados / (ocupados + parados), trabajanPueblo: cuenta(p => p.lugar === "pueblo"), trabajanFuera: cuenta(p => p.lugar === "fuera"),
    },
    precios: { ...est.precios }, nivel: est.nivel, ipc: est.ipc, euribor: est.euribor, smi: est.idx.smi, salarioIdx: est.idx.salario,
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
