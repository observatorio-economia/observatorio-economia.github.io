// Motor 2 de Oikos · fase 3: vivienda (decisiones de Jordi, 30/11, por voz; sección «Fase 3» del documento de decisiones).
// La vivienda es un bien doble: una necesidad y un activo financiero. Cuatro piezas:
//   1. la presión de València (demanda externa, la causa principal): cada año llegan hogares que no encuentran alquiler
//      en la ciudad (llegadasBase, noticia «llegadas»); el turismo es una pieza más, con su peso real según los estudios
//      (noticia «turismo»); y alguna vivienda del pueblo, cerca de la estación, pasa a turística;
//   2. alquiler: un precio de referencia que marca el alquiler de València y su entorno (decisión de Jordi, 30/11: el
//      contagio está documentado; que lo marque el gran tenedor, no); los caseros se acercan a él al renovar, unos más
//      deprisa que otros; la zona tensionada limita la renovación (palanca);
//   3. compra: el precio lo mueven el crédito (euríbor) y las expectativas que extrapolan; la hipoteca pide entrada y
//      que la cuota no pase de un tercio de la renta;
//   4. oferta nueva: la constructora construye si el valor residual del suelo (precio esperado − obra − beneficio) sube;
//      tarda dos años. El pleno puede ceder suelo para vivienda protegida (palanca).
// Un hogar que no puede pagar al renovar: 1) se muda a un piso más barato del pueblo, si queda; 2) se va del pueblo y
// llega en su lugar un hogar desplazado de València; 3) se queda y se aprieta.
// Valores [PROV]: provisionales hasta el dosier de Fable (encargo-fable-oikos-vivienda-2026-11-30.md).
import { azarHogar } from "./azar.mjs";
import { cuotaAnual } from "./motor.mjs";

const u = (id, k, anio) => (azarHogar(id, 7000 + k, anio) + 1) / 2;   // número entre 0 y 1, siempre el mismo
const APELLIDOS = ["Calatayud", "Requena", "Albiol", "Mompó", "Cuenca", "Beltrán", "Soriano", "Hurtado", "Medina", "Rovira", "Sáez", "Belda", "Lacomba", "Pons", "Ferri", "Andrés"];

// ---------------------------------------------------------------- año 1: contratos, caseros y mercado
import { nivelCredito } from "./fase4.mjs";
// Modo «historia»: tipo de interés medio de las hipotecas sobre viviendas que se firmaron cada año (INE, Estadística de
// Hipotecas, tabla 24457, media de los doce meses, bajada el 04/12/2026). De 2005 a 2008 la tabla no lo da: el euríbor del
// año más 0,8 puntos [EST]. Desde 2016 la mayoría de las hipotecas nuevas son a tipo fijo, y por eso el tipo no siguió al
// euríbor cuando este fue negativo.
export const TIPO_HIPOTECA_HIST = { 2005: 3.1, 2006: 4.2, 2007: 5.3, 2008: 5.6, 2009: 4.34, 2010: 3.59, 2011: 3.81, 2012: 4.13, 2013: 4.22, 2014: 3.84,
  2015: 3.31, 2016: 3.21, 2017: 2.90, 2018: 2.63, 2019: 2.57, 2020: 2.18, 2021: 1.92, 2022: 2.00, 2023: 3.13, 2024: 3.27, 2025: 2.93 };
export function prepararVivienda(est) {
  const Pv = est.P.viv, H = est.hogares;
  const inquilinos = H.filter(h => h.vivienda.tenencia === "alquiler"), caseros = H.filter(h => (h.alquilerCobrado || 0) > 0);
  // los caseros del pueblo (un solo piso cada uno) alquilan a vecinos; el gran tenedor tiene pisos en el ensanche;
  // el resto son multipropietarios y particulares de fuera
  const calleDe = h => (h.direccion || "").split(",")[0];
  const enGT = new Set(Pv.callesGranTenedor);
  const nGT = Math.round(Pv.reparto.granTenedor * inquilinos.length), nMulti = Math.round(Pv.reparto.multipropietario * inquilinos.length);
  const orden = inquilinos.slice().sort((a, b) => u(a.id, 1, 0) - u(b.id, 1, 0));
  const deGT = orden.filter(h => enGT.has(calleDe(h))).slice(0, nGT), resto = orden.filter(h => !deGT.includes(h));
  let k = 0;
  for (const h of inquilinos) {
    const v = h.vivienda;
    v.contrato = { anios: Math.floor(u(h.id, 2, 0) * Pv.duracionContrato), valor0: v.alquiler, esfuerzo0: null, cercaEstacion: u(h.id, 3, 0) < Pv.zonaEstacion, casero: "particular" };
    if (deGT.includes(h)) v.contrato.casero = "granTenedor";
  }
  // a los caseros del pueblo les toca un inquilino del pueblo cada uno; el resto, multipropietarios y particulares de fuera
  const libres = resto.slice();
  for (const c of caseros) { const h = libres.shift(); if (!h) break; h.vivienda.contrato.casero = "vecino"; h.vivienda.contrato.dueno = c.id; c.alquilaA = h.id;
    c.alquilerCobrado = h.vivienda.alquiler; c.base.alquilerCobrado = h.vivienda.alquiler; }   // contabilidad: lo que cobra el casero es lo que paga su inquilino, también el año 1
  for (const h of libres) { if (k++ < nMulti) h.vivienda.contrato.casero = "multipropietario"; }
  const parque = inquilinos.length;
  est.viv = {
    turismo: 1, crecTurismo: 0, refIdx: 1, precio: Pv.precioVivienda, crecPrecios: [0, 0],
    parque, vacantes: Math.round(Pv.vacantesIniciales * parque), turisticas: Pv.turisticasIniciales, enVenta: Pv.enVentaInicial,
    obras: [], protegidas: 0, ratioSuelo0: null, zonaTensionada: !!Pv.zonaTensionada,
    salidas: [], flujos: {},
  };
  est.viv.ratioSuelo0 = ratioSuelo(est, 0);
}

// valor residual del suelo sobre el precio esperado al acabar la obra (Orden ECO/805/2003: suelo = precio − obra − beneficio)
function ratioSuelo(est, expect) {
  const Pv = est.P.viv, V = est.viv;
  const nueva = Pv.primaObraNueva || 1;   // la vivienda nueva se vende más cara que la usada
  const esperado = V.precio * nueva * (1 + expect + (est.ipc || 0)) ** Pv.aniosObra;
  const obra = Pv.costeObra * Pv.precioVivienda * nueva * est.nivel;   // la obra sigue a los precios, no al precio de la vivienda
  return (esperado - obra - Pv.margenPromotor * esperado) / esperado;
}

// ---------------------------------------------------------------- un año más
export function mercadoVivienda(est, noticias, acuerdos, ipcAnt, resAnt) {
  const P = est.P, Pv = P.viv, V = est.viv, anio = est.anio;
  if (!Pv.activa || !V) {   // sin la fase 3: el alquiler en vigor sube con el IPC, con tope
    for (const h of est.hogares) if (h.vivienda.tenencia === "alquiler") h.vivienda.alquilerActual *= 1 + Math.min(ipcAnt, P.topeSubidaAlquiler);
    return;
  }
  const fl = V.flujos = { mudanzas: 0, seVan: 0, aprietan: 0, compras: 0, convertidas: 0, renovaciones: 0, subidaMediaRenovacion: 0, desplazados: 0, entregadas: 0, protegidasEntregadas: 0 };
  // 1. noticias y acuerdos
  let crecTurismo = est.turismoHist != null ? est.turismoHist : Pv.turismoCrecimientoBase;   // modo historia: el turismo real (dinamica.mjs)
  for (const n of noticias) {
    if (n.tipo === "turismo") crecTurismo += n.crecimiento;                    // crece el turismo en València (real)
    else if (n.tipo === "llegadas") V.llegadasExtra = (V.llegadasExtra || 0) + (n.hogares || 0);   // más hogares que llegan de València este año
    else if (n.tipo === "zonaTensionada") V.zonaTensionada = n.activa !== false;
    else if (n.tipo === "granTenedorCompra") {                                // un fondo compra pisos a particulares de fuera
      let x = n.viviendas || 10;
      for (const h of est.hogares) { const c = h.vivienda.contrato; if (x > 0 && c && (c.casero === "particular" || c.casero === "multipropietario")) { c.casero = "granTenedor"; x--; } }
    }
  }
  if (acuerdos.zonaTensionada != null) V.zonaTensionada = !!acuerdos.zonaTensionada;
  // (08/12) en el modo libre, el turismo sigue a la renta de quien viaja (España y la zona del euro), si no hay noticia de turismo
  { const R = est.P.din?.activa ? est.P.din.reloj : null, TC = R?.turismoCiclo, d = est.din;
    if (TC && TC.activa && d && est.turismoHist == null && !noticias.some(n => n.tipo === "turismo")) {
      const ciclo = TC.elasticidad * (TC.parteEspana * ((d.xES ?? d.x) - (d.xESPrev ?? 0)) + (1 - TC.parteEspana) * ((d.ue ?? 0) - (d.ueAnt ?? 0)));
      crecTurismo += ciclo; V.turismoCiclo = ciclo; } }
  V.crecTurismo = crecTurismo; V.turismo *= 1 + crecTurismo;
  // 2. la alternativa turística en el pueblo: ingreso de un piso turístico frente al alquiler a una familia
  const ratioTuristico = Pv.rentabilidadTuristica0 * V.turismo ** Pv.elasticidadTuristica;
  const compensa = ratioTuristico > 1 + Pv.primaConversion;
  // 3. viviendas nuevas que se acaban este año (promociones y vivienda protegida)
  for (const o of V.obras.filter(o => o.fin === anio)) { if (o.protegida) { V.protegidas += o.viviendas; fl.protegidasEntregadas += o.viviendas; } else { V.enVenta += o.viviendas; V.vacantes += Math.round(o.viviendas * Pv.parteNuevaAlquiler); fl.entregadas += o.viviendas; } }
  V.obras = V.obras.filter(o => o.fin > anio);
  // 4. tensión del alquiler: hogares desplazados de València que buscan aquí, más pisos que pasan a turísticos, menos los nuevos
  const extraTurismo = Math.max(0, crecTurismo - Pv.turismoCrecimientoBase);
  fl.desplazados = (Pv.llegadasBase || 0) + (V.llegadasExtra || 0) + Math.round(Pv.desplazadosPorTurismo * extraTurismo * 100 * V.parque); V.llegadasExtra = 0;
  // 4b. ejecuciones hipotecarias y ventas forzosas (decisión de Jordi, 04/12)
  ejecuciones(est, fl);
  // 5. contratos: los que vencen se renuevan (o no); los demás suben con el IPC, con tope
  const tope = 1 + Math.min(ipcAnt, P.topeSubidaAlquiler);
  const inquilinos = est.hogares.map((h, i) => [h, i]).filter(([h]) => h.vivienda.tenencia === "alquiler");
  const resDe = i => resAnt && resAnt[i];
  for (const [h, i] of inquilinos) {           // pisos que pasan a turísticos al acabar el contrato (cerca de la estación)
    const c = h.vivienda.contrato; if (!c || !compensa || !c.cercaEstacion || c.casero === "vecino" || c.anios + 1 < Pv.duracionContrato) continue;
    // sin sorteo (como el empleo con el motor dinámico): la probabilidad de cada piso que puede pasar a turístico se acumula
    // y, cuando llega a uno, pasa el primero de la lista. Mismo ritmo medio que antes; empieza en 0,5 (redondeo de lo esperado)
    V.acumConversion = (V.acumConversion ?? 0.5) + Pv.ritmoConversion * (ratioTuristico - 1 - Pv.primaConversion) / Pv.primaConversion * 5;
    if (V.acumConversion >= 1) { V.acumConversion -= 1; c.convertir = true; fl.convertidas++; V.turisticas++; }
  }
  const tension0 = (fl.desplazados + fl.convertidas - fl.entregadas * Pv.parteNuevaAlquiler) / V.parque;
  const tension = tension0 >= 0 ? tension0 : tension0 * Pv.bajadaRigida;   // los alquileres bajan mucho menos de lo que suben [PROV]
  V.tension = tension;
  // ancla del alquiler (auditoría monetaria, 04/12): la tensión sola hacía subir el alquiler más que los sueldos sin freno
  // (un 66 % más en 40 años) y también en la crisis. Ahora cada año se cierra una parte de la distancia a lo que pueden pagar
  // los inquilinos: sigue a los sueldos, baja cuando hay paro y sube con el turismo, como el precio de la vivienda [EST].
  const AA = Pv.anclaAlquiler; let cierreAlq = 0;
  if (AA && AA.activa) {
    const u = est.din ? est.din.u : null;
    if (!V.anclaAlq0) V.anclaAlq0 = { sal: est.idx.salario, emp: u != null ? 1 - u : 1 };
    const emp = u != null ? (1 - u) / V.anclaAlq0.emp : 1;
    V.anclaAlq = est.idx.salario / V.anclaAlq0.sal * Math.pow(emp, AA.empleo) * Math.pow(V.turismo, AA.turismo);
    cierreAlq = AA.cierre * Math.log(V.anclaAlq / V.refIdx);
  }
  V.refIdx *= Math.max(1 - (AA?.bajadaMax ?? 0.1), 1 + ipcAnt + Pv.sensibilidadTension * tension + Pv.arrastreValencia * extraTurismo + cierreAlq);
  let subidas = 0;
  const conContrato = inquilinos.filter(([h]) => h.vivienda.contrato), valor0Medio = conContrato.length ? conContrato.reduce((a, [h]) => a + h.vivienda.contrato.valor0, 0) / conContrato.length : 6000;
  for (const [h, i] of inquilinos) {
    const v = h.vivienda, c = v.contrato; if (!c) { v.alquilerActual *= tope; continue; }
    // descubierto pasado el límite el año pasado (decisión de Jordi, 04/12): se muda a un piso más barato o se va del pueblo
    if (h.sobreLimite != null && P.banco?.descubierto?.activo) {
      // el piso barato es el 82 % del alquiler medio de mercado (no del suyo: si ya vive en uno barato, no hay otro más barato)
      const mercado = valor0Medio * V.refIdx, barato = Pv.alquilerBarato * mercado; h.sobreLimite = null;
      fl.porDescubierto = (fl.porDescubierto || 0) + 1;
      if (V.vacantes > 0 && barato < v.alquilerActual * 0.95) {
        v.alquilerActual = barato; c.valor0 = barato / V.refIdx; c.anios = 0; fl.mudanzas++;
        V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "mudanza", motivo: "descubierto", alquiler: barato });
      } else irse(est, h, mercado, c, "debía al banco más de lo que le fiaba");
      continue;
    }
    const r0 = resDe(i), netaEst = r0 ? r0.neta * (1 + (est.crecSalario || 0)) : null;
    if (c.esfuerzo0 == null && r0) c.esfuerzo0 = r0.neta > 0 ? v.alquilerActual / r0.neta : 1;
    c.anios += 1;
    const mercado = c.valor0 * V.refIdx;
    // contrato que acaba antes de los cinco años (el hogar cambia de piso o de casero): cuenta como contrato nuevo
    const anticipado = c.anios < Pv.duracionContrato && u(h.id, 11, anio) < (Pv.finAnticipado || 0);
    if (c.anios < Pv.duracionContrato && !c.convertir && !anticipado) { v.alquilerActual *= tope; continue; }
    if (anticipado) fl.anticipados = (fl.anticipados || 0) + 1;
    // renovación (o fin del contrato porque el piso pasa a turístico)
    fl.renovaciones++; c.anios = 0;
    let nueva = v.alquilerActual < mercado ? v.alquilerActual + Pv.convergencia[c.casero] * (mercado - v.alquilerActual) : v.alquilerActual * tope;
    if (V.zonaTensionada && !c.convertir) {
      nueva = Math.min(nueva, v.alquilerActual * tope);   // Ley 12/2023: la renta nueva no supera a la anterior actualizada
      if (Pv.salidaPorTope && nueva < mercado && u(h.id, 12, anio) < Pv.salidaPorTope) { V.enVenta++; V.parque--; fl.salenAlquiler = (fl.salenAlquiler || 0) + 1; c.convertir = false; nueva = Math.max(nueva, mercado); }   // el dueño lo vende: el inquilino busca otro
    }
    const limite = Math.max(Pv.esfuerzoMax, (c.esfuerzo0 ?? 0) + Pv.margenEsfuerzo);
    if (c.convertir) { delete c.convertir; nueva = Math.max(nueva, mercado); }      // tiene que buscar otro piso, a precio de mercado
    subidas += nueva / v.alquilerActual - 1;
    if (netaEst && nueva / netaEst > limite) salidas(est, h, i, nueva, mercado, netaEst, limite, c);
    else v.alquilerActual = nueva;
  }
  fl.subidaMediaRenovacion = fl.renovaciones ? subidas / fl.renovaciones : 0;
  // los caseros del pueblo cobran lo que paga su inquilino
  const porId = new Map(est.hogares.map(h => [h.id, h]));
  for (const h of est.hogares) if (h.alquilaA) { const t = porId.get(h.alquilaA); h.alquilerCobrado = t && t.vivienda.tenencia === "alquiler" ? t.vivienda.alquilerActual : h.alquilerCobrado * tope; }
  // 6. precio de compra: crédito (euríbor) y expectativas que extrapolan las subidas reales de los dos últimos años
  const expect = Pv.expectativa * (V.crecPrecios[0] + V.crecPrecios[1]) / 2 + (V.euforia && V.euforia.hasta >= est.anio ? V.euforia.extra : 0);   // «euforia» (ampliaciones.mjs, 05/12): todo el mundo compra
  const dEuribor = (est.euriborAnterior ?? est.euribor) - (V.euriborVisto ?? est.euriborAnterior ?? est.euribor); V.euriborVisto = est.euriborAnterior ?? est.euribor;
  // fase 4: si los bancos dan crédito más fácil, más hogares pueden pagar más y el precio sube (y al revés) [EST]
  const credito = nivelCredito(est), dCredito = est.banco ? est.banco.facilidad - est.banco.facilidadVista : 0; if (est.banco) est.banco.facilidadVista = est.banco.facilidad;
  let gReal;
  const AN = Pv.ancla;
  if (AN && AN.activa && resAnt) {
    // Ancla (decisión de Jordi, 03/12, 23:32; contraste en oikos-auditoria-motor-2026-12-03.md). El precio no puede alejarse
    // para siempre de lo que alguien puede pagar. Dos compradores:
    //   · los vecinos: el piso que paga un hogar con la renta mediana del pueblo, con la cuota máxima y la entrada del banco;
    //   · los de fuera (gente de València que no puede pagar la ciudad, inversores, pisos turísticos): pagan según el
    //     alquiler que se puede cobrar, que marca València (el alquiler de referencia).
    // El ancla mezcla los dos con su peso; cuando la demanda de fuera crece más que la renta del pueblo, el precio se separa
    // de lo que pueden pagar los vecinos (gentrificación). Cada año el precio cierra una parte de la distancia al ancla; los
    // pisos sin vender lo bajan; las expectativas siguen, pero ya no lo llevan solas.
    const netas = resAnt.filter(Boolean).map(r => r.neta).sort((a, b) => a - b), mediana = netas[Math.floor(netas.length / 2)] || 1;
    const n12 = Pv.plazo * 12, anualidad = tipo => { const r12 = tipo / 12; return r12 === 0 ? n12 : (1 - Math.pow(1 + r12, -n12)) / r12; };
    // el piso que paga un hogar mediano: lo que le presta el banco (cuota máxima, tipo y plazo) más la entrada, que sale de
    // sus ahorros: no puede pagar más que el préstamo más sus ahorros, ni pedir más de lo que el banco financia. Con el crédito
    // cerrado el banco pide más entrada y cobra más diferencial (en España subió de menos de 1 punto a 2-3 en 2009-2013
    // [VERIFICAR, Banco de España, tipos de las nuevas operaciones]) [EST]
    const depos = est.hogares.map(h => Math.max(0, h.depositos || 0)).sort((a, b) => a - b), ahorroMed = depos[Math.floor(depos.length / 2)] || 0;
    if (V.ahorroMed0 == null) V.ahorroMed0 = ahorroMed;
    const localCon = (tipo, cuotaMax, entrada, ahorro) => { const cap = cuotaMax * mediana / 12 * anualidad(tipo); return Math.min(cap / (1 - entrada), cap + ahorro); };
    const extra = credito.diferencialExtra || 0;
    const tipoHist = est.din && est.din.anioReal != null ? TIPO_HIPOTECA_HIST[est.din.anioReal] : null;
    const primaH = (est.primaPrestamos && est.primaPrestamos.hogares) || 0;   // (08/12) la prima de riesgo en las hipotecas nuevas
    const local = localCon(tipoHist != null ? tipoHist / 100 : est.euribor + P.diferencialHipoteca + extra + primaH, credito.cuotaMax, credito.entrada, ahorroMed);
    // lo que se puede cobrar de alquiler: lo marca València (alquiler de referencia) y sube con el turismo (los pisos
    // turísticos suben más el precio que el alquiler: García-López y otros, 2020, Journal of Urban Economics 119) [EST]
    const fuera = V.refIdx * Math.pow(V.turismo, AN.turismo ?? 0);
    // la referencia es el año 1, antes de cualquier noticia: con el euríbor y el crédito de partida
    if (V.ancla0 == null) V.ancla0 = { local: localCon(P.euribor + P.diferencialHipoteca, Pv.cuotaMax, Pv.entrada, V.ahorroMed0), fuera: 1, precio: Pv.precioVivienda * est.nivel / (1 + ipcAnt) };
    const ancla = V.ancla0.precio * (AN.pesoLocal * local / V.ancla0.local + (1 - AN.pesoLocal) * fuera / V.ancla0.fuera);
    const sobra = Math.max(0, V.enVenta - Pv.enVentaInicial) / Math.max(1, est.hogares.length);
    gReal = AN.expectativa * (V.crecPrecios[0] + V.crecPrecios[1]) / 2 + (V.euforia && V.euforia.hasta >= est.anio ? V.euforia.extra : 0) + AN.cierre * Math.log(ancla / V.precio) - AN.sinVender * sobra
      + Pv.arrastreValencia * extraTurismo + (Pv.sensCredito || 0) * dCredito;
    V.ancla = { precio: ancla, local: V.ancla0.precio * local / V.ancla0.local, fuera: V.ancla0.precio * fuera / V.ancla0.fuera, aniosRenta: V.precio / mediana, sobra };
  } else gReal = expect + Pv.sensEuribor * dEuribor + Pv.sensTensionCompra * tension + Pv.arrastreValencia * extraTurismo + (Pv.sensCredito || 0) * dCredito;
  V.precio *= 1 + ipcAnt + gReal; V.crecPrecios = [V.crecPrecios[1], gReal];
  // 7. compra: entrada + gastos con los ahorros, y cuota ≤ un tercio de la renta neta
  const tipoNuevo = est.euribor + P.diferencialHipoteca + ((est.primaPrestamos && est.primaPrestamos.hogares) || 0);   // (08/12) más la prima que llega a las hipotecas
  for (const [h, i] of inquilinos) {
    const r0 = resDe(i); if (!r0 || V.enVenta <= 0 || h.vivienda.tenencia !== "alquiler" || h.llegoEn === anio) continue;
    const capital = (1 - credito.entrada) * V.precio, cuota = cuotaAnual(capital, Pv.plazo, tipoNuevo);
    if (h.depositos >= (credito.entrada + Pv.gastosCompra) * V.precio && cuota <= credito.cuotaMax * r0.neta && u(h.id, 20, anio) < Pv.probCompra) {
      h.depositos -= (credito.entrada + Pv.gastosCompra) * V.precio;
      const c = h.vivienda.contrato; if (c && c.dueno) { const d = porId.get(c.dueno); if (d) d.alquilerCobrado = c.valor0 * V.refIdx; }   // el casero lo vuelve a alquilar
      h.vivienda = { tenencia: "hipoteca", hipoteca: { capital, plazo: Pv.plazo, tipo: u(h.id, 21, anio) < Pv.tipoVariable ? "variable" : "fijo", tipoContrato: tipoNuevo, nueva: anio, firmado: capital } };
      V.enVenta--; V.vacantes++; fl.compras++;
    }
  }
  fl.puedenComprar = inquilinos.filter(([h, i]) => h.vivienda.tenencia === "alquiler" && h.depositos >= (credito.entrada + Pv.gastosCompra) * V.precio && resDe(i) && cuotaAnual((1 - credito.entrada) * V.precio, Pv.plazo, tipoNuevo) <= credito.cuotaMax * resDe(i).neta).length;
  // compradores de fuera (gente de València, inversores): se quedan una parte de los pisos sin vender, más cuanto más vale
  // el alquiler frente al precio, y los alquilan a quien llega (gentrificación) [EST]
  if (AN && AN.activa && V.ancla && V.enVenta > 0 && V.vacantes < 0.05 * V.parque) {   // no compran para tenerlos vacíos
    const deFuera = Math.floor(V.enVenta * AN.compraFuera * (1 - AN.pesoLocal) * Math.min(1.5, V.ancla.fuera / V.precio));
    V.enVenta -= deFuera; V.vacantes += deFuera; V.parque += deFuera; fl.comprasFuera = deFuera;
  }
  // 8. oferta nueva: si el valor residual del suelo sube, la constructora empieza una promoción (tarda dos años)
  const rs = ratioSuelo(est, expect); V.ratioSuelo = rs;
  if (rs > V.ratioSuelo0 + Pv.umbralSuelo && !V.obras.some(o => !o.protegida) && V.enVenta < Pv.promocion) V.obras.push({ inicio: anio, fin: anio + Pv.aniosObra, viviendas: Pv.promocion });
  // vivienda protegida: el pleno cede suelo (le cuesta el valor del suelo) y en dos años hay pisos con alquiler limitado
  if (acuerdos.viviendaProtegida && !V.obras.some(o => o.protegida)) {
    const n = acuerdos.viviendaProtegida.viviendas || Pv.viviendasProtegidas;
    V.obras.push({ inicio: anio, fin: anio + Pv.aniosObra, viviendas: n, protegida: true });
    est.ayto.extra.gastos.sueloViviendaProtegida = Pv.costeSuelo * V.precio * n;
  } else delete est.ayto.extra.gastos.sueloViviendaProtegida;
  const enObra = V.obras.reduce((s, o) => s + o.viviendas, 0);
  est.obraEmpresas = (est.obraEmpresas || 0) + enObra / Pv.aniosObra * Pv.costeObra * Pv.precioVivienda * (Pv.primaObraNueva || 1) * est.nivel * Pv.parteConstructoraLocal;
  // las protegidas acabadas se dan a los inquilinos que más se esfuerzan (alquiler limitado)
  if (fl.protegidasEntregadas) {
    const cand = inquilinos.filter(([h]) => h.vivienda.tenencia === "alquiler" && !h.vivienda.protegida).map(([h, i]) => [h, h.vivienda.alquilerActual / (resDe(i)?.neta || 1)]).sort((a, b) => b[1] - a[1]).slice(0, fl.protegidasEntregadas);
    for (const [h] of cand) { h.vivienda.alquilerActual = Pv.alquilerProtegido * h.vivienda.contrato.valor0 * V.refIdx; h.vivienda.protegida = anio; }
  }
}

// Ejecuciones (P.banco.ejecucion): el hogar con tres años de impago pierde la casa; el banco la vende con descuento y pierde
// lo que la venta no cubre. El dueño sin hipoteca que ha pasado el límite del descubierto la vende a precio de mercado. En los
// dos casos la casa sale a la venta en el pueblo y el hogar pasa a alquilar un piso barato. Quien vive en una casa cedida y
// pasa el límite se va del pueblo. La contabilidad lee h.ejecucion (filas ventaForzosa, hipEjecucion y quitaEjecucion).
function ejecuciones(est, fl) {
  const P = est.P, Pv = P.viv, V = est.viv, anio = est.anio, EJ = P.banco?.ejecucion, DB = P.banco?.descubierto;
  if (!EJ || !EJ.activa) return;
  // el banco vende cada año la mitad de las casas ejecutadas que le quedan a inversores de fuera, que las alquilan [EST]
  if (V.bancoEnVenta > 0) { const n = Math.min(V.enVenta, Math.ceil(V.bancoEnVenta / 2)); V.bancoEnVenta -= n; V.enVenta -= n; V.vacantes += n; V.parque += n; fl.vendeBanco = n; }
  const contratos = est.hogares.filter(h => h.vivienda.tenencia === "alquiler" && h.vivienda.contrato).map(h => h.vivienda.contrato.valor0);
  const valor0 = contratos.length ? contratos.reduce((a, b) => a + b, 0) / contratos.length : 6000;
  const alquila = (h, motivo) => {
    const renta = Pv.alquilerBarato * valor0 * V.refIdx;
    h.vivienda = { tenencia: "alquiler", alquiler: renta, alquilerActual: renta, contrato: { anios: 0, valor0: renta / V.refIdx, esfuerzo0: null, cercaEstacion: false, casero: "particular" } };
    if (V.vacantes > 0) V.vacantes--;
    // la casa ejecutada sale a la venta (el banco la vende poco a poco); la que vende su dueño la compra gente de fuera para alquilarla
    if (motivo === "ejecucion") { V.enVenta++; V.bancoEnVenta = (V.bancoEnVenta || 0) + 1; } else { V.vacantes++; V.parque++; }
    V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: motivo, alquiler: renta });
  };
  for (const h of [...est.hogares]) {
    const ten = h.vivienda.tenencia;
    if (ten === "hipoteca" && h.ejecutar != null) {
      const deuda = h.vivienda.hipoteca.capital, valor = (1 - EJ.descuento) * V.precio;
      h.ejecucion = { id: h.id, anio, deuda, valor, perdida: Math.max(0, deuda - valor), sobrante: Math.max(0, valor - deuda) };
      h.depositos += h.ejecucion.sobrante; h.ejecutar = null; h.impagos = 0; h.sobreLimite = null;   // empieza de nuevo como inquilino
      alquila(h, "ejecucion"); fl.ejecuciones = (fl.ejecuciones || 0) + 1;
    } else if (ten === "propiedad" && h.sobreLimite != null && DB && DB.activo) {
      const valor = (1 - Pv.gastosCompra) * V.precio;
      h.ejecucion = { id: h.id, anio, deuda: 0, valor, perdida: 0, sobrante: valor, venta: true };
      h.depositos += valor; h.sobreLimite = null;
      alquila(h, "ventaForzosa"); fl.ventasForzosas = (fl.ventasForzosas || 0) + 1;
    } else if (ten === "cedida" && h.sobreLimite != null && DB && DB.activo) {
      h.sobreLimite = null;
      irse(est, h, Pv.alquilerBarato * valor0 * V.refIdx, { anios: 0, valor0, esfuerzo0: null, cercaEstacion: false, casero: "particular" }, "debía al banco más de lo que le fiaba");
    }
  }
}

// un hogar que no puede pagar la renovación: piso más barato → irse → apretarse
function salidas(est, h, i, nueva, mercado, neta, limite, c) {
  const Pv = est.P.viv, V = est.viv, fl = V.flujos, anio = est.anio;
  const barato = Pv.alquilerBarato * mercado;
  // (08/12) la decisión del alumno para su casa (SA 4): apretarse, buscar un piso más barato en el pueblo o irse. Sin decisión, decide el motor
  const D = est.decisiones && est.decisiones[h.id], q = D && D.alquiler;
  if (q === "irse") { fl.decididas = (fl.decididas || 0) + 1; irse(est, h, nueva, c, "decidió irse: el alquiler subía más de lo que podía pagar"); return; }
  if (q === "barato" && V.vacantes > 0 && barato < nueva) {
    fl.decididas = (fl.decididas || 0) + 1; h.vivienda.alquilerActual = barato; c.valor0 = barato / V.refIdx; fl.mudanzas++;
    V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "mudanza", motivo: "decision", alquiler: barato }); return;
  }
  if (q === "aprieta" || q === "barato") {   // «barato» sin pisos libres: se queda y paga
    fl.decididas = (fl.decididas || 0) + 1; h.vivienda.alquilerActual = nueva; h.aprieta = anio; fl.aprietan++;
    V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "aprieta", motivo: q === "barato" ? "no había piso más barato libre" : "decision", alquiler: nueva }); return;
  }
  if (V.vacantes > 0 && barato / neta <= limite) {
    h.vivienda.alquilerActual = barato; c.valor0 = barato / V.refIdx; fl.mudanzas++;
    V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "mudanza", alquiler: barato }); return;
  }
  if (u(h.id, 30, anio) < Pv.probIrse) { irse(est, h, nueva, c); return; }
  h.vivienda.alquilerActual = nueva; h.aprieta = anio; fl.aprietan++;
  V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "aprieta", alquiler: nueva });
}

// se va del pueblo; en su piso entra un hogar desplazado de València que sí puede pagar el alquiler de mercado
function irse(est, h, nueva, c, motivo = "no podía pagar el alquiler") {
  const V = est.viv, anio = est.anio;
  const donantes = est.hogares.filter(x => x !== h && x.vivienda.tenencia === "alquiler" && x.personas.some(p => p.situacion === "asalariado") && !x.alquilaA);
  const d = donantes[Math.floor(u(h.id, 31, anio) * donantes.length)] || h;
  V.salidas.push({ anio, id: h.id, nombre: h.nombre, descripcion: h.descripcion, que: "seVa", alquiler: nueva });
  const nuevo = structuredClone(d);
  nuevo.id = h.id; nuevo.direccion = h.direccion; nuevo.roles = []; nuevo.alquilaA = undefined;
  nuevo.nombre = (nuevo.personas.length === 1 ? "Casa " : "Los ") + APELLIDOS[Math.floor(u(h.id, 32, anio) * APELLIDOS.length)];
  nuevo.antes = { nombre: h.nombre, descripcion: h.descripcion, anio, motivo };
  nuevo.llegoEn = anio; nuevo.desplazado = true; nuevo.fondos = 0; delete nuevo.ejecucion; delete nuevo.sobreLimite; delete nuevo.ejecutar; nuevo.impagos = 0;
  // llegan de València: trabajan allí (no ocupan puestos de las empresas del pueblo) y ganan algo más
  for (const p of nuevo.personas) { delete p.empresa; delete p.local; delete p.paro; delete p.erte; if (p.situacion === "parado") { p.situacion = "asalariado"; p.ingresoBase = p.ingresoBase || 20000; } if (p.situacion === "asalariado" || p.situacion === "autonomo") { p.lugar = "fuera"; p.ingresoBase *= 1.15; p.ingreso = p.ingresoBase * est.idx.salario; } }
  nuevo.vivienda = { tenencia: "alquiler", alquiler: nueva, alquilerActual: nueva, contrato: { ...c, anios: 0, valor0: nueva / V.refIdx, esfuerzo0: null } };
  nuevo.depositos = d.depositos || 0;
  est.hogares[est.hogares.indexOf(h)] = nuevo;
  V.flujos.seVan++;
}
