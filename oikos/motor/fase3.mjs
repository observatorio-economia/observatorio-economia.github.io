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
  let crecTurismo = Pv.turismoCrecimientoBase;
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
  V.refIdx *= 1 + ipcAnt + Pv.sensibilidadTension * tension + Pv.arrastreValencia * extraTurismo;
  let subidas = 0;
  for (const [h, i] of inquilinos) {
    const v = h.vivienda, c = v.contrato; if (!c) { v.alquilerActual *= tope; continue; }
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
  const expect = Pv.expectativa * (V.crecPrecios[0] + V.crecPrecios[1]) / 2;
  const dEuribor = (est.euriborAnterior ?? est.euribor) - (V.euriborVisto ?? est.euriborAnterior ?? est.euribor); V.euriborVisto = est.euriborAnterior ?? est.euribor;
  // fase 4: si los bancos dan crédito más fácil, más hogares pueden pagar más y el precio sube (y al revés) [EST]
  const credito = nivelCredito(est), dCredito = est.banco ? est.banco.facilidad - est.banco.facilidadVista : 0; if (est.banco) est.banco.facilidadVista = est.banco.facilidad;
  const gReal = expect + Pv.sensEuribor * dEuribor + Pv.sensTensionCompra * tension + Pv.arrastreValencia * extraTurismo + (Pv.sensCredito || 0) * dCredito;
  V.precio *= 1 + ipcAnt + gReal; V.crecPrecios = [V.crecPrecios[1], gReal];
  // 7. compra: entrada + gastos con los ahorros, y cuota ≤ un tercio de la renta neta
  const tipoNuevo = est.euribor + P.diferencialHipoteca;
  for (const [h, i] of inquilinos) {
    const r0 = resDe(i); if (!r0 || V.enVenta <= 0 || h.vivienda.tenencia !== "alquiler" || h.llegoEn === anio) continue;
    const capital = (1 - credito.entrada) * V.precio, cuota = cuotaAnual(capital, Pv.plazo, tipoNuevo);
    if (h.depositos >= (credito.entrada + Pv.gastosCompra) * V.precio && cuota <= credito.cuotaMax * r0.neta && u(h.id, 20, anio) < Pv.probCompra) {
      h.depositos -= (credito.entrada + Pv.gastosCompra) * V.precio;
      const c = h.vivienda.contrato; if (c && c.dueno) { const d = porId.get(c.dueno); if (d) d.alquilerCobrado = c.valor0 * V.refIdx; }   // el casero lo vuelve a alquilar
      h.vivienda = { tenencia: "hipoteca", hipoteca: { capital, plazo: Pv.plazo, tipo: u(h.id, 21, anio) < Pv.tipoVariable ? "variable" : "fijo", tipoContrato: tipoNuevo, nueva: anio } };
      V.enVenta--; V.vacantes++; fl.compras++;
    }
  }
  fl.puedenComprar = inquilinos.filter(([h, i]) => h.vivienda.tenencia === "alquiler" && h.depositos >= (credito.entrada + Pv.gastosCompra) * V.precio && resDe(i) && cuotaAnual((1 - credito.entrada) * V.precio, Pv.plazo, tipoNuevo) <= credito.cuotaMax * resDe(i).neta).length;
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

// un hogar que no puede pagar la renovación: piso más barato → irse → apretarse
function salidas(est, h, i, nueva, mercado, neta, limite, c) {
  const Pv = est.P.viv, V = est.viv, fl = V.flujos, anio = est.anio;
  const barato = Pv.alquilerBarato * mercado;
  if (V.vacantes > 0 && barato / neta <= limite) {
    h.vivienda.alquilerActual = barato; c.valor0 = barato / V.refIdx; fl.mudanzas++;
    V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "mudanza", alquiler: barato }); return;
  }
  if (u(h.id, 30, anio) < Pv.probIrse) { irse(est, h, nueva, c); return; }
  h.vivienda.alquilerActual = nueva; h.aprieta = anio; fl.aprietan++;
  V.salidas.push({ anio, id: h.id, nombre: h.nombre, que: "aprieta", alquiler: nueva });
}

// se va del pueblo; en su piso entra un hogar desplazado de València que sí puede pagar el alquiler de mercado
function irse(est, h, nueva, c) {
  const V = est.viv, anio = est.anio;
  const donantes = est.hogares.filter(x => x !== h && x.vivienda.tenencia === "alquiler" && x.personas.some(p => p.situacion === "asalariado") && !x.alquilaA);
  const d = donantes[Math.floor(u(h.id, 31, anio) * donantes.length)] || h;
  V.salidas.push({ anio, id: h.id, nombre: h.nombre, descripcion: h.descripcion, que: "seVa", alquiler: nueva });
  const nuevo = structuredClone(d);
  nuevo.id = h.id; nuevo.direccion = h.direccion; nuevo.roles = []; nuevo.alquilaA = undefined;
  nuevo.nombre = (nuevo.personas.length === 1 ? "Casa " : "Los ") + APELLIDOS[Math.floor(u(h.id, 32, anio) * APELLIDOS.length)];
  nuevo.antes = { nombre: h.nombre, descripcion: h.descripcion, anio, motivo: "no podía pagar el alquiler" };
  nuevo.llegoEn = anio; nuevo.desplazado = true;
  // llegan de València: trabajan allí (no ocupan puestos de las empresas del pueblo) y ganan algo más
  for (const p of nuevo.personas) { delete p.empresa; delete p.local; delete p.paro; delete p.erte; if (p.situacion === "parado") { p.situacion = "asalariado"; p.ingresoBase = p.ingresoBase || 20000; } if (p.situacion === "asalariado" || p.situacion === "autonomo") { p.lugar = "fuera"; p.ingresoBase *= 1.15; p.ingreso = p.ingresoBase * est.idx.salario; } }
  nuevo.vivienda = { tenencia: "alquiler", alquiler: nueva, alquilerActual: nueva, contrato: { ...c, anios: 0, valor0: nueva / V.refIdx, esfuerzo0: null } };
  nuevo.depositos = d.depositos || 0;
  est.hogares[est.hogares.indexOf(h)] = nuevo;
  V.flujos.seVan++;
}
