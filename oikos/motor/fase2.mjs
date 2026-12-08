// Motor 2 de Oikos · FASE 2: empresas y empleo.
// Reglas del expediente de evidencia de Fable (29/11), § 4 y § 8.2, en el modo «lo que dicen los datos».
// - Se produce lo que se espera vender. Plantilla deseada = 25 % de estructura + 75 % que sigue a la producción (ficha 12).
// - Si sobra gente, salen primero los temporales; del hueco que quede, un tercio de los indefinidos cada año (fichas 12-13).
// - Si falta, se contrata: primero vecinos en paro que trabajaron en el sector, después otros vecinos en paro de menos
//   de 55 años, después gente de fuera (diseño, § 4.4, regla 6).
// - Quien pierde el empleo cobra la prestación (70 % del salario, con mínimo y máximo), al año siguiente el subsidio,
//   y después nada (le queda el ingreso mínimo vital, si lo pide). Encuentra empleo fuera con una probabilidad
//   que baja con la edad (ficha 15).
// - Los salarios los fija el convenio y no bajan. Una empresa con pérdidas puede congelarlos un año (ficha 16).
// - Salario mínimo: interruptor 0, −1 o −4 % de los empleos afectados por cada 10 % de subida real (ficha 18).
// - ERTE: interruptor, apagado de partida (ficha 14).
// - Beneficio sobre ventas y rentabilidad sobre el capital; tres años de pérdidas y la empresa cierra (fichas 20, 24).
// - Inversión: amplía un 10 % la capacidad si gana dinero y trabaja por encima del 90 % (ficha 22).
import { GRUPOS } from "./parametros.mjs";
import { azarHogar } from "./azar.mjs";
import { trabajoFuera } from "./dinamica.mjs";
import { sueldoEntrada } from "./desigualdad.mjs";

const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
const trabaja = p => p.situacion === "asalariado" || p.situacion === "autonomo";
const esTemporal = p => p.contrato === "temporal" || p.contrato === "fijo-discontinuo";
const unoEntreCero = (id, i, anio, sal = 0) => (azarHogar(id, 1000 + i + sal, anio) + 1) / 2;

// ---------------------------------------------------------------- al crear el pueblo
export function prepararEmpresas(est) {
  const P = est.P;
  for (const e of est.empresas) {
    const vecinos = trabajadores(est, e.id);
    // el censo trae los temporales y fijos discontinuos de cada empresa, y su capacidad utilizada de partida (0 a 1)
    if (e.capacidad != null && e.capacidad <= 1) { e.usoInicial = e.capacidad; delete e.capacidad; }
    const parte = e.temporales != null ? (e.temporales + (e.fijosDiscontinuos || 0)) / e.empleo : (P.temporales[e.id] ?? P.temporales.resto);
    // la parte temporal de la plantilla: los vecinos más jóvenes de la empresa pasan a temporales si hace falta
    const queTemp = Math.round(parte * vecinos.length);
    vecinos.sort((a, b) => a.p.edad - b.p.edad).forEach((x, k) => { if (k < queTemp && !esTemporal(x.p)) x.p.contrato = "temporal"; });
    e.temporales = Math.max(Math.round(parte * e.empleo), vecinos.filter(x => esTemporal(x.p)).length);
    e.empleo0 = e.empleo; e.salIdx = 1; e.aniosPerdidas = 0; e.cerrada = false; e.congeladoAnt = false;
    e.capital = e.capital ?? e.ventas * (P.capitalSobreVentas[e.sector] ?? 0.4);   // [EST] hasta el censo de Fable
  }
}
export function fijarReferencias(est) {          // después del año 1: producción y capacidad de partida
  const r = est.historia[0];
  for (const e of est.empresas) {
    const x = r.empresas.find(y => y.id === e.id);
    e.q0 = x.ventas;                              // producción de partida, en euros del año 1
    e.capacidad = e.q0 / (e.usoInicial ?? est.P.capacidadInicial);
    e.ventasPuebloAnt = x.ventasPueblo; e.nivelAnt = 1; e.beneficioAnt = x.beneficio; e.ventasAnt = x.ventas;
  }
}
function trabajadores(est, id) {
  const out = [];
  for (const h of est.hogares) h.personas.forEach((p, i) => { if (p.empresa === id && trabaja(p)) out.push({ h, p, i }); });
  return out;
}

// ---------------------------------------------------------------- paso 4 bis: ingresos de quien está en paro
export function prestacionParo(est, h, p) {
  const P = est.P, k = est.idx.ipcAcum, anios = est.anio - p.paro.desde;
  const hijos = h.personas.some(q => q.edad < 18);
  if (p.paro.sinPrestacion) return 0;                               // busca su primer empleo o acaba de llegar: no ha cotizado aquí
  if (p.paro.inicial) return (p.ingresoBase || 0) * k;              // parado de partida (motor dinámico): cobra lo que cobraba
  if (p.paro.autonomo) return anios < P.ceseActividad.anios ? P.ceseActividad.parte * P.ceseActividad.base * 12 * k : 0;
  if (anios <= 0) {
    const min = (hijos ? P.paro.minConHijos : P.paro.min) * 12 * k, max = (hijos ? P.paro.maxConHijos : P.paro.max) * 12 * k;
    return Math.min(max, Math.max(min, P.paro.parteSalario * p.paro.salario));
  }
  if (anios === 1) return P.paro.subsidio * 12 * k;
  return 0;
}

// ---------------------------------------------------------------- pasos 5 y 6: plan de las empresas y mercado de trabajo
export function planEmpresas(est, noticias) {
  const P = est.P, flujos = { despidosVecinos: 0, despidosFuera: 0, contratadosVecinos: 0, contratadosFuera: 0, recolocados: 0, perdidosSMI: 0, afectadosSMI: 0, suspendidos: 0, cierres: [] };
  const anio = est.anio;
  for (const n of noticias.filter(n => n.tipo === "cierre")) {
    const e = est.empresas.find(x => x.id === n.empresa);
    if (e && !e.cerrada) cerrarLocal(est, e, flujos, n.clientesFuera ?? P.clientesQueSeVan);
  }

  // 6a. Recolocación. Con el motor dinámico, sin sorteo: los puestos de cada sector de la comarca (dinamica.mjs)
  if (P.din && P.din.activa && est.din) trabajoFuera(est, flujos);
  // si no, quien perdió el empleo encuentra otro fuera del pueblo con una probabilidad según su edad
  else est.hogares.forEach(h => h.personas.forEach((p, i) => {
    if (p.situacion !== "parado" || !p.paro || p.paro.desde >= anio) return;
    const prob = p.edad < 30 ? P.recolocacion.joven : p.edad < 50 ? P.recolocacion.medio : P.recolocacion.mayor;
    if (unoEntreCero(h.id, i, anio, 7) < prob) {
      Object.assign(p, { situacion: "asalariado", lugar: "fuera", sector: p.paro.sector, contrato: "temporal",
        ingresoBase: p.paro.salario * P.salarioRecolocacion / est.idx.salario, ingreso: p.paro.salario * P.salarioRecolocacion });
      delete p.paro; flujos.recolocados++;
    }
  }));

  // 6b. Salario mínimo: si sube más que los convenios, se pierde una parte de los empleos afectados
  const smiN = noticias.find(n => n.tipo === "smi");
  if (smiN && P.smiEmpleo) {
    const subidaReal = est.idx.smi / (est.smiAnterior * (1 + est.crecSalario)) - 1;
    if (subidaReal > 0) {
      const prob = P.smiEmpleo * subidaReal / 0.10;
      est.hogares.forEach(h => h.personas.forEach((p, i) => {
        // afectados: asalariados a jornada completa cuyo sueldo de convenio queda por debajo del salario mínimo nuevo
        const e0 = p.empresa && est.empresas.find(x => x.id === p.empresa);
        const sinSuelo = p.ingresoBase * (e0 ? e0.salIdx : est.idx.salario);
        if (p.situacion !== "asalariado" || p.ingresoBase < P.smi * 0.95 || sinSuelo >= est.idx.smi) return;
        flujos.afectadosSMI++;
        if (unoEntreCero(h.id, i, anio, 11) < prob) {
          const e = p.empresa && est.empresas.find(x => x.id === p.empresa);
          if (e) { e.empleo -= 1; if (esTemporal(p)) e.temporales -= 1; }
          aParo(p, anio); flujos.perdidosSMI++;
        }
      }));
    }
  }

  // 5a. Precios relativos y clientela dentro de cada mercado
  flujos.avisosPrecio = competencia(est);
  // 5b. Pedidos que gana una empresa que ha bajado costes por debajo de su competidor de fuera
  for (const e of est.empresas) if (e.ganaPedidos && e.ganaPedidos.anios > 0) { e.pedidos *= 1 + e.ganaPedidos.porAnio; e.ganaPedidos.anios--; }
  // 5. Plan de cada empresa: producción esperada y plantilla
  for (const e of est.empresas) {
    if (e.cerrada) continue;
    const reorg = e.reorganiza; 
    // ventas esperadas, en euros del año 1: lo que vendió en el pueblo el año pasado y los pedidos de fuera que ya conoce
    const qPueblo = e.ventasPuebloAnt / e.nivelAnt;
    const qFuera = e.ventasFuera0 * e.pedidos * (e.qIdx ?? 1);   // qIdx: capa de capitales reguladores (reguladores.mjs)
    const q = Math.min(qPueblo + qFuera, e.capacidad);
    e.qPlan = q;
    const deseada = Math.round(e.empleo0 * (P.estructura + (1 - P.estructura) * q / e.q0));
    let hueco = e.empleo - deseada;
    if (hueco > 0) {
      // sobra gente: primero los temporales; del resto, un tercio de los indefinidos este año
      const fueraT = Math.min(hueco, e.temporales);
      const resto = hueco - fueraT;
      // al cambiar de técnica, la empresa se reorganiza de una vez; si no, un tercio del hueco cada año
      // al cambiar de técnica (o en el modo «competencia perfecta»), el ajuste es de una vez; si no, un tercio del hueco al año
      const fueraI = e.reorganiza || P.modo === "perfecta" ? resto : Math.round(resto * P.ajusteIndefinidos);
      let suspender = 0;
      const erteHoy = est.erteNoticia && est.erteNoticia.anio === est.anio;   // pieza «erte» (Fable, 05/12)
      if ((P.erte || erteHoy) && !e.cierreAnunciado) suspender = Math.round((fueraT + fueraI) * (erteHoy ? est.erteNoticia.parte : P.erteParte));
      despedir(est, e, fueraT, fueraI, suspender, flujos);
    } else if (hueco < 0) {
      contratar(est, e, -hueco, flujos);
    }
    if (reorg) e.reorganiza = false;
  }
  // 6c. Cierres: tres años seguidos de pérdidas (las empresas con varios locales cierran un local: ver entradaSalida;
  // la farmacia no cierra; supermercado, gasolinera y banco solo cierran por noticia)
  for (const e of est.empresas) {
    // póliza agotada (decisión de Jordi, 04/12): el banco no la renueva y la empresa cierra (salvo las que solo cierran por noticia
    // y la cooperativa, que tiene su propia regla: Jordi, 30/11)
    if (!e.cerrada && e.sinCredito && !P.noCierranSolas.includes(e.id) && !(P.cierreCooperativa && P.cierreCooperativa.empresas.includes(e.id))) { cerrarLocal(est, e, flujos, P.clientesQueSeVan); flujos.cierresPoliza = [...(flujos.cierresPoliza || []), e.nombre]; continue; }
    // censo de 48: un local que lleva abierto cinco años o menos cierra con dos años de pérdidas en lugar de tres
    const limite = (e.antiguedad ?? 99) + est.anio - 1 <= P.localNuevoHasta ? P.aniosHastaCierreNuevo : P.aniosHastaCierre;
    // capa de capitales reguladores: la industria grande cierra tras varios años de pérdidas grandes (reguladores.mjs)
    if (e.regulado && P.reguladores && P.reguladores.activo) { if (!e.cerrada && (e.aniosCrisis || 0) >= P.reguladores.cierreIndustria.anios) cerrarLocal(est, e, flujos, P.clientesQueSeVan); continue; }
    const coop = P.cierreCooperativa && P.cierreCooperativa.empresas.includes(e.id);
    if (coop) { if (!e.cerrada && (e.aniosCrisis || 0) >= P.cierreCooperativa.anios) cerrarLocal(est, e, flujos, P.clientesQueSeVan); continue; }
    if (e.cerrada || e.aniosPerdidas < limite || (e.locales || 1) > 1 || P.noCierranSolas.includes(e.id)) continue;
    cerrarLocal(est, e, flujos, P.clientesQueSeVan);
  }
  est.flujos = flujos;
  est.empleoPuebloFactor = suma(est.empresas, e => e.empleo) / suma(est.empresas, e => e.empleo0);
  return flujos;
}
// censo de 48: mover clientela de hogares de una empresa. destino «fuera»: baja (o sube) la parte del gasto del grupo
// que se queda en el pueblo, y las demás empresas del grupo venden lo mismo; destino «pueblo»: pasa a las demás de su grupo.
export function moverClientes(est, e, cambio, destino = "fuera") {
  for (const g of Object.keys(est.cuotaGrupo[e.id] || {})) {
    const abiertas = est.empresas.filter(x => !x.cerrada && est.cuotaGrupo[x.id]?.[g] != null);
    const total = suma(abiertas, x => est.cuotaGrupo[x.id][g]), delta = est.cuotaGrupo[e.id][g] * cambio;
    est.cuotaGrupo[e.id][g] += delta;
    if (destino === "fuera") est.P.local[g] *= (total + delta) / total;
  }
}
// un local cierra: despide a todos, una parte de su clientela deja de comprar en el pueblo y el resto pasa a los demás
function cerrarLocal(est, e, flujos, clientesFuera) {
  despedir(est, e, e.temporales, e.empleo - e.temporales, 0, flujos, true);
  moverClientes(est, e, -clientesFuera, "fuera");
  // sus otros clientes del pueblo: la parte que se queda pasa a las demás empresas abiertas de su mercado
  const otras = est.empresas.filter(x => !x.cerrada && x.id !== e.id && x.mercado === e.mercado), base = suma(otras, x => x.otrosClientes0);
  if (base > 0) for (const x of otras) x.otrosClientes0 += (1 - clientesFuera) * e.otrosClientes0 * x.otrosClientes0 / base;
  // el dueño, si es vecino, se queda sin su local: al paro, con la prestación por cese de actividad
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.local === e.id && p.situacion === "autonomo") { aParo(p, est.anio); p.paro.autonomo = true; p.paro.local = e.id; delete p.local; flujos.duenosAlParo = (flujos.duenosAlParo || 0) + 1; } }));
  e.cerrada = true; e.anioCierre = est.anio; e.empleo = 0; e.temporales = 0; flujos.cierres.push(e.nombre);
}
export function aParo(p, anio) {
  p.paro = { desde: anio, salario: p.ingreso, empresa: p.empresa || null, sector: p.sector || null, ...(p.sumergido ? { sinPrestacion: true } : {}) };   // sin contrato no hay paro (sumergida.mjs)
  delete p.sumergido; p.situacion = "parado"; delete p.empresa; delete p.lugar; delete p.contrato;
}
function despedir(est, e, nTemp, nIndef, suspender, flujos, cierre = false) {
  const lista = trabajadores(est, e.id);
  const temp = lista.filter(x => esTemporal(x.p)).sort((a, b) => a.p.edad - b.p.edad);
  const indef = lista.filter(x => !esTemporal(x.p)).sort((a, b) => a.p.edad - b.p.edad);
  // de los que salen, la parte de vecinos es la que tienen en cada tipo de contrato
  const vT = cierre ? temp.length : Math.min(temp.length, Math.round(nTemp * temp.length / Math.max(1, e.temporales)));
  const vI = cierre ? indef.length : Math.min(indef.length, Math.round(nIndef * indef.length / Math.max(1, e.empleo - e.temporales)));
  const salen = [...temp.slice(0, vT), ...indef.slice(0, vI)];
  // con ERTE, una parte no pierde el empleo: queda en suspensión y cobra el 70 % (lo paga el SEPE)
  const nSusp = Math.min(salen.length, Math.round(suspender * salen.length / Math.max(1, nTemp + nIndef)));
  salen.forEach((x, k) => {
    if (k < nSusp) { x.p.erte = { anio: est.anio }; flujos.suspendidos++; return; }
    // modo «competencia perfecta»: no hay paro involuntario; quien sale encuentra empleo fuera al salario de mercado
    if (est.P.modo === "perfecta" && !cierre) { Object.assign(x.p, { lugar: "fuera", contrato: "indefinido", ingresoBase: x.p.ingreso / est.idx.salario }); delete x.p.empresa; flujos.reubicados = (flujos.reubicados || 0) + 1; return; }
    aParo(x.p, est.anio); flujos.despidosVecinos++;
  });
  // contabilidad: a quien está en suspensión le paga el SEPE, no la empresa (antes la empresa seguía pagando su sueldo entero)
  if (suspender > 0) e.erte = { anio: est.anio, n: (e.erte && e.erte.anio === est.anio ? e.erte.n : 0) + suspender };
  const total = nTemp + nIndef - suspender;
  flujos.despidosFuera += Math.max(0, total - (salen.length - nSusp));
  e.empleo -= total; e.temporales = Math.max(0, e.temporales - nTemp);
}
function contratar(est, e, n, flujos) {
  const vecinosParte = e.empleo ? trabajadores(est, e.id).length / e.empleo : (est.P.parteVecinosLocalNuevo ?? 0);   // un local que abre no tiene plantilla aún
  let deVecinos = Math.round(n * Math.min(1, vecinosParte + 0.2));
  const candidatos = [];
  est.hogares.forEach(h => h.personas.forEach((p, i) => { if (p.situacion === "parado" && p.edad < 64) candidatos.push({ h, p, i }); }));
  candidatos.sort((a, b) => ((b.p.paro?.sector === e.sector) - (a.p.paro?.sector === e.sector)) || ((a.p.edad >= 55) - (b.p.edad >= 55)) || a.p.edad - b.p.edad);
  let hechos = 0;
  for (const x of candidatos) {
    if (hechos >= deVecinos) break;
    if (x.p.edad >= 55 && x.p.paro?.sector !== e.sector) continue;
    const salario = sueldoEntrada(est, x.p, e.salario * e.salIdx);   // su sitio en la escala de sueldos (desigualdad.mjs)
    Object.assign(x.p, { situacion: "asalariado", lugar: "pueblo", empresa: e.id, sector: e.sector, contrato: "temporal", ingresoBase: salario / e.salIdx, ingreso: salario });
    delete x.p.paro; hechos++;
  }
  flujos.contratadosVecinos += hechos; flujos.contratadosFuera += n - hechos;
  e.empleo += n; e.temporales += n;
}

// ---------------------------------------------------------------- paso 10: ventas y cuentas de las empresas
export function cuentasEmpresas(est, localNeto) {
  const P = est.P;
  // las empresas cerradas dejan sus clientes del pueblo a las demás de su grupo
  const cuotas = {};
  for (const e of est.empresas) for (const [g, c] of Object.entries(est.cuotaGrupo[e.id] || {})) { if (!e.cerrada) (cuotas[g] ||= {})[e.id] = c; }
  for (const g in cuotas) { const t = suma(Object.values(cuotas[g]), x => x); for (const id in cuotas[g]) cuotas[g][id] /= t; }
  const empleoF = est.empleoPuebloFactor ?? 1;
  return est.empresas.map(e => {
    if (e.cerrada) return { id: e.id, nombre: e.nombre, mercado: e.mercado, locales: 0, cerrada: true, empleo: 0, salario: 0, ventas: 0, ventasPueblo: 0, ventasFuera: 0, deHogares: 0, compras: 0, personal: 0, fijos: 0, beneficio: 0, margen: 0, va: 0, capital: e.capital, rentabilidad: 0, capacidadUsada: 0, temporales: 0 };
    const deHogares = suma(Object.keys(cuotas).filter(g => cuotas[g][e.id]), g => cuotas[g][e.id] * localNeto[g]);
    // los «otros clientes del pueblo» (sobre todo gente que trabaja en el pueblo y come aquí) siguen al empleo del pueblo
    // el restaurante de menús del polígono vive de la gente que trabaja en el pueblo (censo de Fable, § 5.1)
    const pp = e.precioPropio ?? 1;       // noticia «precioVenta»: cambia lo que cobra a sus otros clientes y fuera, no la cantidad
    const otros = e.otrosClientes0 * est.nivel * (e.id === "bar1" || e.id === "bar" ? empleoF : 1) * pp;
    const ventasPueblo = otros + deHogares + (e.id === "constr" ? est.obraEmpresas || 0 : 0);
    // capitales reguladores: la cantidad (qIdx) y el precio (pIdx) los da su rama; si no, el precio sigue a los de fuera
    const volFuera = e.ventasFuera0 * est.idx.fuera * e.pedidos * (e.qIdx ?? 1) * (e.precioFuera ?? 1);
    // (04/12) la energía cara también la pagan los competidores de fuera (es un precio mundial): lo que vende fuera sube de
    // precio el 75 % (trasladoCostes) de lo que se le ha encarecido la energía por euro vendido. Sin esto, quien vende fuera
    // (la fábrica de envases) se comía toda la subida
    // las que tienen capital regulador (fábrica y proveedor de la Ford) ya lo cobran en su precio de rama (reguladores.mjs)
    const precioEnergia = e.qIdx != null ? 1 : 1 + (P.trasladoCostes ?? 0) * (e.cvEnergia || 0);
    const ventasFuera = e.ventasFuera0 * (e.pIdx ?? est.idx.fuera) * e.pedidos * (e.qIdx ?? 1) * (e.precioFuera ?? 1) * pp * precioEnergia;
    const volumenPueblo = ventasPueblo - otros * (1 - 1 / pp);                // a los precios de siempre
    const ventas = ventasPueblo + ventasFuera;
    // si el salario mínimo sube más que el convenio, sube el coste de la parte de la plantilla que lo cobra
    const smiExtra = smiExtraDe(est, e);
    const salario = e.salario * e.salIdx * (1 + smiExtra) * (e.sector !== "publico" ? (est.idx.horas ?? 1) : 1);   // horas recortadas en la deflación (07/12)
    const compras = e.cv * (volumenPueblo + volFuera / (e.precioFuera ?? 1)), personal = (e.empleo - (e.erte && e.erte.anio === est.anio ? e.erte.n : 0)) * salario * (1 + P.cotEmp), fijos = e.cf * est.nivel;
    const dueno = (e.pagoDueno || 0) * est.idx.salario;                                      // el sueldo de su dueño vecino
    const beneficio = ventas - compras - personal - fijos - dueno;
    const capacidadUsada = ((volumenPueblo + volFuera) / (est.nivel)) / e.capacidad;
    // reposición (03/12): la parte de los costes fijos que es renovar máquinas, naves y locales (consumo de capital fijo). No
    // cambia el beneficio ni ningún euro; en las cuentas pasa de «costes fijos» a «inversión de las empresas», y el valor añadido
    // se mide en bruto, como en la contabilidad nacional. P.reposicion.tasa del capital, sin pasar del 90 % de los costes fijos
    const reposicion = P.reposicion && P.reposicion.activa ? Math.min(0.9 * fijos, P.reposicion.tasa * (e.capital || 0) * est.nivel) : 0;
    return { id: e.id, nombre: e.nombre, mercado: e.mercado, locales: e.locales, empleo: e.empleo, temporales: e.temporales, salario, ventas, ventasPueblo, ventasFuera, deHogares, compras, personal, fijos, reposicion, dueno, beneficio, volumenPueblo,
      margen: beneficio / ventas, va: ventas - compras, capital: e.capital, precioRel: e.precioRel, tecnica: e.tecnica || "A",
      cuotaHogares: Object.values(est.cuotaGrupo[e.id] || {})[0] ?? null, rentabilidad: beneficio / (e.capital * est.nivel), capacidadUsada, congelado: e.congeladoAnt };
  });
}
// después de las cuentas: lo que la empresa recordará el año que viene, inversión y años de pérdidas
export function cerrarEmpresas(est, emp) {
  const P = est.P; let obra = 0;
  if (est.flujos) { entradaSalida(est, emp, est.flujos); if (P.entradaLocales) entradaLocales(est, emp, est.flujos); }
  for (const e of est.empresas) {
    const x = emp.find(y => y.id === e.id);
    if (e.cerrada || !x) continue;                    // !x: un local que acaba de abrir y empieza el año que viene
    e.ventasPuebloAnt = x.volumenPueblo ?? x.ventasPueblo; e.nivelAnt = est.nivel; e.beneficioAnt = x.beneficio; e.margenAnt = x.margen; e.ventasAnt = x.ventas;
    // el año en que abre un local no cuenta como año de pérdidas
    // solo cuentan los años con pérdidas de verdad (más del umbral sobre las ventas): perder un 0,1 % un año no cierra a nadie
    const pierde = x.ventas > 0 && x.beneficio / x.ventas < P.umbralPerdidas;
    e.aniosPerdidas = !pierde ? 0 : e.anioApertura === est.anio ? e.aniosPerdidas : e.aniosPerdidas + 1;
    // cooperativas (decisión de Jordi, 30/11): solo cuenta una crisis grave, con pérdidas de más del 5 % de lo que vende
    if (e.regulado && P.reguladores && P.reguladores.activo) e.aniosCrisis = x.ventas > 0 && x.beneficio / x.ventas < -P.reguladores.cierreIndustria.perdida ? (e.aniosCrisis || 0) + 1 : 0;
    else if (P.cierreCooperativa && P.cierreCooperativa.empresas.includes(e.id)) e.aniosCrisis = x.ventas > 0 && x.beneficio / x.ventas < -P.cierreCooperativa.perdida ? (e.aniosCrisis || 0) + 1 : 0;
    // crédito para invertir (pieza 2): rentabilidad esperada (media de los últimos años) frente al coste del préstamo
    e.rentHist = [...(e.rentHist || []), x.rentabilidad ?? 0].slice(-(P.banco?.creditoInversion?.aniosRentabilidad ?? 3));
    const CI = P.banco?.creditoInversion, rentEsperada = e.rentHist.reduce((a, b) => a + b, 0) / e.rentHist.length;
    const compensa = !CI || !CI.activo || rentEsperada > (est.euribor ?? 0) + (P.banco.diferencialEmpresas ?? 0.02) + ((est.primaPrestamos && est.primaPrestamos.empresas) || 0);   // (08/12) más la prima
    const hayCredito = !CI || !CI.activo || (CI.financiable[String(est.banco ? est.banco.facilidad : 0)] ?? 0.7) > 0 || (e.caja ?? 0) > P.costeAmpliacion * e.capacidad * P.ampliacion * est.nivel;
    if (x.beneficio > 0 && x.capacidadUsada > P.ampliarSi && (!e.regulado || e.ampliaSola) && compensa && hayCredito) {   // en la rama del cartón invierte la capa de reguladores             // amplía la nave
      const nueva = e.capacidad * P.ampliacion;
      obra += P.costeAmpliacion * nueva * est.nivel;
      e.inversionAnio = (e.inversionAnio || 0) + P.costeAmpliacion * nueva * est.nivel;   // contabilidad: lo que tiene que pagar
      e.capacidad += nueva; e.capital += P.costeAmpliacion * nueva;
    }
  }
  est.obraEmpresas = obra * P.parteObraLocal + (est.reformasHogares || 0);   // la obra la hace en parte la constructora del pueblo el año que viene (y las reformas de los hogares, motor.mjs)
}
// salarios de cada empresa: convenio, o congelación si el año pasado perdió dinero (como mucho un año seguido)
export function salariosEmpresas(est, convenio) {
  for (const e of est.empresas) {
    const congelar = est.P.congelacion && e.beneficioAnt < 0 && !e.congeladoAnt;
    if (!congelar) e.salIdx *= 1 + convenio;
    e.congeladoAnt = congelar;
  }
}

// ================================================================ competencia dentro de cada mercado (censo de Fable, § 5.1 y 5.3)
// Coste por unidad «normal» de cada empresa (personal y costes fijos a su producción de partida): no depende de lo que
// vende este año, solo de los salarios, la técnica y el salario mínimo. Así no hay círculos viciosos.
export const smiExtraDe = (est, e) => e.parteSMI ? Math.max(0, est.idx.smi / (est.P.smi * est.idx.salario) - 1) * e.parteSMI : 0;
// Lo que los precios de cada grupo tienen que recoger este año por las empresas locales (censo de Fable, § 5.1):
// el 75 % de la subida de coste que trae el salario mínimo, y la recuperación de los márgenes (el 30 % de lo que les falta
// para su margen normal: persistencia de 0,7, expediente, ficha 20). Devuelve una subida por grupo.
export function presionPrecios(est, gruposEmp) {
  const P = est.P, out = {};
  // subida del coste de la energía de cada empresa desde la última vez (se mide una vez, aunque venda en varios grupos)
  const dEn = {}; for (const e of est.empresas) { dEn[e.id] = (e.cvEnergia || 0) - (e.cvEnergiaAnt || 0); e.cvEnergiaAnt = e.cvEnergia || 0; }
  for (const [g, ids] of Object.entries(gruposEmp)) {
    let s = 0, w = 0;
    const todos = [...new Set([...ids, ...est.empresas.filter(x => est.cuotaGrupo[x.id]?.[g] != null).map(x => x.id)])];   // y los locales nuevos
    for (const id of todos) {
      const e = est.empresas.find(x => x.id === id);
      if (!e || e.cerrada || e.q0 == null) continue;
      const c = (est.cuotaGrupo[id] || {})[g] ?? 0;
      const parteSal = e.empleo * e.salario * (1 + P.cotEmp) / e.ventas;
      const dSmi = smiExtraDe(est, e) - (e.smiExtraAnt || 0);
      // margen que falta (modo base: solo se recupera hacia arriba). En «competencia perfecta» la entrada y la salida llevan
      // el margen a su nivel normal en los dos sentidos: el beneficio extraordinario desaparece en unos tres años
      const dif = (e.margenNormal ?? 0) - (e.margenAnt ?? e.margenNormal ?? 0);
      // (07/12) con la demanda floja (brecha de la comarca por debajo del umbral), no se recupera margen subiendo precios
      const floja = est.din && P.din && P.din.precios && P.din.precios.activa && (est.din.x || 0) < (P.din.precios.sinRecuperarSi ?? -0.01);
      const hueco = P.modo === "perfecta" ? dif : floja ? 0 : Math.max(0, dif);
      // la energía que se encarece (recursos.mjs; decisión de Jordi, 04/12): pasa a precios el 75 % (trasladoCostes)
      s += c * (P.trasladoCostes * parteSal * dSmi + P.trasladoCostes * (dEn[id] || 0) + P.recuperacionMargen * hueco); w += c;
      e.smiExtraAnt = smiExtraDe(est, e);
    }
    out[g] = w ? s / w : 0;
  }
  return out;
}
function costeNormal(est, e) {
  const smiExtra = smiExtraDe(est, e);
  return (e.empleo0 * e.salario * e.salIdx * (1 + smiExtra) * (1 + est.P.cotEmp) + e.cf * est.nivel + (e.pagoDueno || 0) * est.idx.salario) / (e.q0 * est.nivel);
}
export function prepararCompetencia(est) {
  for (const e of est.empresas) {
    // parte de la plantilla que cobra cerca del salario mínimo: a esas empresas les sube el coste cuando él sube
    const vec = trabajadores(est, e.id);
    // censo de 48: cada local trae su parteSMI (con uno o dos vecinos por local, la cuenta de antes daba 0 o 1)
    e.parteSMI = e.parteSMI ?? (vec.length ? vec.filter(x => x.p.ingresoBase < est.P.smi * 1.1).length / vec.length : (e.salario < est.P.smi * 1.15 ? 0.5 : 0));
    e.precioRel = 1;
    e.locales = e.locales || 1;
  }
  for (const e of est.empresas) { e.costeNormal0 = costeNormal(est, e); e.parteNoMaterial = (e.empleo * e.salario * (1 + est.P.cotEmp) + e.cf) / e.ventas; }
}
// cada año, antes del plan: precio relativo de cada empresa en su mercado y cuotas de clientela
export function competencia(est) {
  const P = est.P, avisos = [];
  for (const m of est.mercados || []) {
    const es = m.empresas.map(id => est.empresas.find(e => e.id === id)).filter(e => e && !e.cerrada && est.cuotaGrupo[e.id]);
    if (es.length < 2) continue;
    const reg = est.empresas.find(e => e.id === m.reguladora);
    // con la capa de capitales reguladores, el pan lo regula el precio natural del pan industrial (indiceNatural)
    const iReg = m.indiceNatural != null ? m.indiceNatural : reg && !reg.cerrada ? costeNormal(est, reg) / reg.costeNormal0 : 1;
    for (const e of es) {
      if (e.id === m.reguladora) { e.precioRel = 1; continue; }
      // coste más margen: pasa a precio el 75 % de lo que su coste se aleja del de la reguladora, sin salir de la banda
      const i = costeNormal(est, e) / e.costeNormal0;
      e.precioRel = Math.min(1 + m.banda, Math.max(1 - m.banda, 1 + P.trasladoCostes * e.parteNoMaterial * (i - iReg)));
      if (e.precioRel >= 1 + m.banda - 1e-9) avisos.push(`${e.nombre} no puede subir más el precio: pierde margen`);
    }
    // la clientela se mueve despacio hacia quien es más barato (exponente −1,5 [EST]), grupo a grupo
    const grupos = new Set(es.flatMap(e => Object.keys(est.cuotaGrupo[e.id])));
    for (const g of grupos) {
      const del = es.filter(e => est.cuotaGrupo[e.id][g] != null);
      const total = suma(del, e => est.cuotaGrupo[e.id][g]);
      const medio = suma(del, e => e.precioRel * est.cuotaGrupo[e.id][g]) / total;
      const nuevas = del.map(e => est.cuotaGrupo[e.id][g] * Math.pow(e.precioRel / medio, m.elasticidadCuota ?? P.elasticidadCuota));
      const tn = suma(nuevas, x => x);
      del.forEach((e, k) => { est.cuotaGrupo[e.id][g] = nuevas[k] * total / tn; });
    }
  }
  return avisos;
}
// entrada y salida de locales pequeños (bares, tiendas, servicios): una empresa con varios locales abre o cierra uno
export function entradaSalida(est, emp, flujos) {
  const P = est.P;
  for (const m of est.mercados || []) {
    if (!/libre/.test(m.entrada || "")) continue;
    const es = m.empresas.map(id => est.empresas.find(e => e.id === id)).filter(e => e && !e.cerrada);
    const multi = es.find(e => (e.locales || 1) > 1) || null;
    if (!multi) continue;
    const xs = es.map(e => emp.find(y => y.id === e.id)).filter(Boolean);
    const margen = suma(xs, x => x.beneficio) / Math.max(1, suma(xs, x => x.ventas));
    const normal = suma(es, e => (e.margenNormal ?? 0.05) * e.ventas) / suma(es, e => e.ventas);
    m.aniosBuenos = margen > normal + P.margenExtraEntrada ? (m.aniosBuenos || 0) + 1 : 0;
    if (m.aniosBuenos >= 2) {                     // abre un local pequeño
      const k = 1 / multi.locales;
      multi.locales += 1; multi.empleo0 = Math.round(multi.empleo0 * (1 + k)); multi.cf *= 1 + k; multi.capacidad *= 1 + k; multi.q0 *= 1 + k;
      for (const g in est.cuotaGrupo[multi.id]) est.cuotaGrupo[multi.id][g] *= 1 + k * P.cuotaLocalNuevo;
      flujos.aperturas = (flujos.aperturas || []).concat(`${multi.nombre}: abre un local`); m.aniosBuenos = 0;
    }
    if (multi.aniosPerdidas >= P.aniosHastaCierre && multi.locales > 1) {    // cierra un local, no la empresa
      const k = 1 / multi.locales, fuera = Math.round(multi.empleo * k);
      despedir(est, multi, Math.min(fuera, multi.temporales), Math.max(0, fuera - multi.temporales), 0, flujos);
      multi.locales -= 1; multi.empleo0 = Math.round(multi.empleo0 * (1 - k)); multi.cf *= 1 - k; multi.capacidad *= 1 - k; multi.q0 *= 1 - k;
      for (const g in est.cuotaGrupo[multi.id]) est.cuotaGrupo[multi.id][g] *= 1 - k * P.clientesQueSeVan;   // el 30 % se va fuera [EST]
      multi.aniosPerdidas = 0;
      flujos.cierresLocales = (flujos.cierresLocales || []).concat(`${multi.nombre}: cierra un local`);
    }
  }
}
// ================================================================ censo de 48: abre un local nuevo (cada local es una empresa)
// Si el margen conjunto del mercado supera en un punto a su margen normal dos años seguidos, abre un local con los
// datos de mercados[].localNuevo: el local medio, con costes fijos un 10 % mayores y la mitad de la clientela.
// La clientela llega en tres años (rampa 0,5 · 0,75 · 1). Se llama al cerrar el año: el local trabaja desde el siguiente.
export function entradaLocales(est, emp, flujos) {
  const P = est.P;
  // la rampa de los locales que ya abrieron: su clientela crece el segundo y el tercer año
  for (const e of est.empresas) {
    if (e.cerrada || !e.rampa || e.anioApertura > est.anio) continue;
    const k = est.anio - e.anioApertura, f = k + 1 < e.rampa.length ? e.rampa[k + 1] / e.rampa[k] : 1;
    if (f === 1) { delete e.rampa; continue; }
    for (const g of Object.keys(est.cuotaGrupo[e.id])) est.P.local[g] *= 1 + P.clientesQueSeVan * est.cuotaGrupo[e.id][g] * (f - 1);   // el 30 % es gasto que se iba fuera
    moverClientes(est, e, f - 1, "pueblo"); e.otrosClientes0 *= f; e.ventasFuera0 *= f;
  }
  for (const m of est.mercados || []) {
    const t = m.localNuevo;
    if (!t) continue;
    const es = m.empresas.map(id => est.empresas.find(e => e.id === id)).filter(e => e && !e.cerrada && e.precio !== "fuera" && e.anioApertura !== est.anio + 1);
    const xs = es.map(e => emp.find(y => y.id === e.id)).filter(Boolean);
    if (!xs.length) continue;
    const margen = suma(xs, x => x.beneficio) / Math.max(1, suma(xs, x => x.ventas));
    const normal = suma(es, e => (e.margenNormal ?? 0.05) * e.ventas) / suma(es, e => e.ventas);
    m.aniosBuenos = margen > normal + P.margenExtraEntrada ? (m.aniosBuenos || 0) + 1 : 0;
    if (m.aniosBuenos < 2) continue;
    m.aniosBuenos = 0;
    const r0 = P.rampaLocalNuevo[0], g = t.grupo, id = `${m.id}_nuevo_${est.anio + 1}`;
    // el nombre: el tipo de local y una calle del pueblo (auditoría de jugabilidad, P13, 04/12), siempre la misma para el mismo año
    const CALLES = ["de la calle Nova", "de la plaza Major", "de la calle de la Sèquia", "de la avenida de la Estació", "de la calle del Forn", "de la calle de Sant Josep", "del camino de la Horta"];
    const tipo = t.nombre.replace(/ nuev[oa]$/, ""), calle = CALLES[(est.anio + m.id.length) % CALLES.length];
    const e = { id, nombre: `${tipo} ${calle}`, anioApertura: est.anio + 1, sector: t.sector, mercado: m.id, grupo: g, precio: "sigue-reguladora", locales: 1,
      empleo: 0, empleo0: t.empleo, temporales: 0, salario: t.salario, salIdx: est.idx.salario, cv: t.cv, cf: t.cf, capital: t.capital, ventas: t.ventas, loc: 1,
      q0: t.ventas, capacidad: t.ventas / t.capacidad, ventasFuera0: t.ventasFuera * r0, pedidos: 1, otrosClientes0: t.otrosClientes * r0,
      ventasPuebloAnt: (t.ventas - t.ventasFuera) * r0 * est.nivel, nivelAnt: est.nivel, beneficioAnt: 0, margenAnt: t.margenNormal, margenNormal: t.margenNormal,
      aniosPerdidas: 0, cerrada: false, congeladoAnt: false, parteSMI: t.parteSMI, precioRel: 1, anioApertura: est.anio + 1, antiguedad: -est.anio, rampa: P.rampaLocalNuevo.slice() };
    est.empresas.push(e); m.empresas.push(id);
    // su clientela: la mitad de la de un local medio. El 30 % es gasto que antes se iba fuera; el resto sale de las demás de su grupo
    const abiertas = est.empresas.filter(x => !x.cerrada && est.cuotaGrupo[x.id]?.[g] != null), total = suma(abiertas, x => est.cuotaGrupo[x.id][g]);
    est.cuotaGrupo[id] = { [g]: t.cuotaObjetivo * r0 * total };
    est.P.local[g] *= 1 + P.clientesQueSeVan * t.cuotaObjetivo * r0;
    e.costeNormal0 = (e.empleo0 * e.salario * e.salIdx * (1 + P.cotEmp) + e.cf * est.nivel + (e.pagoDueno || 0) * est.idx.salario) / (e.q0 * est.nivel);
    e.parteNoMaterial = (e.empleo0 * e.salario * (1 + P.cotEmp) + e.cf) / e.ventas;
    flujos.aperturas = (flujos.aperturas || []).concat(e.nombre);
  }
}
// cambiar de técnica (SA 3): la empresa pasa a la técnica elegida de su tabla de técnicas
export function cambiarTecnica(est, idEmpresa, idTecnica, tecnicas) {
  const t = Object.values(tecnicas).find(x => x && x.empresa === idEmpresa);
  const e = est.empresas.find(x => x.id === idEmpresa);
  if (!t || !e) throw new Error("No hay técnicas para " + idEmpresa);
  const actual = t.tecnicas.find(x => x.id === (e.tecnica || "A")), nueva = t.tecnicas.find(x => x.id === idTecnica);
  if (!nueva) throw new Error("Técnica desconocida: " + idTecnica);
  e.empleo0 = Math.max(1, Math.round(e.empleo0 * nueva.plantilla / actual.plantilla));
  e.cf += (nueva.fijo - actual.fijo) * (e.ventas / (t.precio * t.cantidadHoy));      // escala de la empresa
  e.cv *= nueva.materias / actual.materias;
  e.capital += nueva.inversion - (actual.inversion || 0);
  est.obraEmpresas = (est.obraEmpresas || 0) + est.P.parteObraLocal * Math.max(0, nueva.inversion - (actual.inversion || 0)) * est.nivel;
  e.inversionTecnica = (e.inversionTecnica || 0) + Math.max(0, nueva.inversion - (actual.inversion || 0)) * est.nivel;   // contabilidad
  e.tecnica = idTecnica; e.reorganiza = true;
  // si vende fuera y su coste queda por debajo del de su competidor, gana pedidos poco a poco (expediente, ficha 26)
  const comp = t.competidorDeFuera;
  if (comp && nueva.costeMedio < comp.costePorUnidad && est.P.automatizaGanaPedidos) e.ganaPedidos = { anios: 4, porAnio: 0.05 };
}
