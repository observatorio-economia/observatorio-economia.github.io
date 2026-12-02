// Motor 2 de Oikos · contabilidad stock-flujo (auditoría de Fable, 30/11/2026).
// Método: Godley y Lavoie, «Monetary Economics» (2007), cap. 2: una matriz de transacciones (cada fila suma cero: lo que
// paga un sector lo cobra otro) y una matriz de balances (cada activo financiero de un sector es la deuda de otro).
//
// Sectores:  H hogares · E empresas del pueblo · A ayuntamiento · B banco (la oficina, como intermediario)
//            G Estado y Generalitat · R resto de España y del mundo · N «sin contrapartida» (el hueco: no debería haber nada)
//
// Este archivo no decide nada del pueblo: solo apunta. Tiene tres partes:
//   1. foto(est): los saldos (stocks) del pueblo en un momento.
//   2. cerrarCajas(est, emp): la caja y la deuda de cada empresa (solo si P.cuentas.activa). No cambia ninguna conducta.
//   3. construirCuentas(antes, est): las dos matrices del año y las comprobaciones.
// construirCuentas sirve también para un motor sin P.cuentas (el original): entonces todo lo que el motor no dice de
// quién sale o a quién llega va a la columna N, y lo que no cuadra entre saldos y flujos sale en filas «Descuadre».
import { azarHogar } from "./azar.mjs";

export const SECTORES = ["H", "E", "A", "B", "G", "R", "N"];
export const NOMBRE_SECTOR = { H: "Hogares", E: "Empresas", A: "Ayuntamiento", B: "Banco", G: "Estado y Generalitat", R: "Resto", N: "Sin contrapartida" };
const suma = (xs, f) => xs.reduce((t, x) => t + f(x), 0);
const pos = x => Math.max(0, x), neg = x => Math.max(0, -x);
const cuentasDe = est => (est.P.cuentas && est.P.cuentas.activa ? est.P.cuentas : null);

// Filas de la matriz de transacciones, en orden. [id, nombre, bloque]
export const FILAS = [
  ["salEmp", "Salarios de las empresas del pueblo", "corriente"],
  ["salAyto", "Salarios del ayuntamiento", "corriente"],
  ["salGV", "Salarios de la Generalitat (colegio, centro de salud)", "corriente"],
  ["salFuera", "Salarios de los vecinos que trabajan fuera", "corriente"],
  ["salSinPagador", "Salarios sin pagador", "corriente"],
  ["autFuera", "Rentas de los autónomos que trabajan fuera", "corriente"],
  ["autPueblo", "Rentas de autónomos del pueblo sin local", "corriente"],
  ["agro", "Liquidación de la cooperativa a sus socios vecinos", "corriente"],
  ["duenos", "Renta de los dueños de locales (retiradas)", "corriente"],
  ["cotiz", "Cotizaciones sociales", "corriente"],
  ["irpf", "IRPF", "corriente"],
  ["pensiones", "Pensiones", "corriente"],
  ["paro", "Prestaciones de paro, cese de actividad y ERTE", "corriente"],
  ["otrasPrest", "Ingreso mínimo vital, infancia y otras prestaciones", "corriente"],
  ["ayudaMun", "Ayudas municipales a hogares", "corriente"],
  ["consumoLocal", "Consumo en las empresas del pueblo (sin IVA)", "corriente"],
  ["consumoFuera", "Consumo fuera del pueblo (sin IVA)", "corriente"],
  ["iva", "IVA del consumo", "corriente"],
  ["otrosClientes", "Ventas a otros clientes en el pueblo", "corriente"],
  ["obra", "Obra de la constructora (vivienda nueva e inversión)", "corriente"],
  ["ventasFuera", "Ventas de las empresas fuera del pueblo", "corriente"],
  ["compras", "Compras de las empresas fuera", "corriente"],
  ["fijos", "Costes fijos de las empresas (local, suministros, reposición)", "corriente"],
  ["ibi", "IBI", "corriente"],
  ["tributosMun", "Otros tributos y tasas municipales", "corriente"],
  ["ingresosPleno", "Ingresos acordados por el pleno", "corriente"],
  ["transfAyto", "Transferencias del Estado y la Generalitat al ayuntamiento", "corriente"],
  ["comprasAyto", "Compras e inversiones del ayuntamiento", "corriente"],
  ["transfCorrAyto", "Transferencias corrientes del ayuntamiento", "corriente"],
  ["gastosPleno", "Gastos acordados por el pleno", "corriente"],
  ["alquileres", "Alquileres de vivienda (a caseros de fuera)", "corriente"],
  ["alquilerSinInquilino", "Alquiler cobrado por vecinos sin inquilino del pueblo", "corriente"],
  ["rentasCap", "Rentas de capital de fuera (fondos, acciones)", "corriente"],
  ["intHip", "Intereses de las hipotecas", "corriente"],
  ["intEmp", "Intereses de los préstamos a empresas", "corriente"],
  ["intAyto", "Intereses de la deuda municipal", "corriente"],
  ["intDep", "Intereses de los depósitos", "corriente"],
  ["benef", "Beneficios repartidos a dueños de fuera", "corriente"],
  ["benefSinDestino", "Beneficios y pérdidas sin destino", "corriente"],
  ["margenBanco", "Resultado del banco, a su central", "corriente"],
  ["rentasSinClasificar", "Rentas de hogares sin clasificar", "corriente"],
  ["compraViv", "Compra de vivienda (precio y gastos)", "capital"],
  ["relevoViv", "Compra de vivienda de las familias que relevan (hipotecas estacionarias)", "capital"],
  ["migracion", "Ahorros de los vecinos que llegan y de los que se van", "capital"],
  ["invEmp", "Inversión de las empresas comprada fuera", "capital"],
  ["liquidacion", "Liquidación de empresas que cierran", "capital"],
  ["dDep", "Depósitos de hogares (aumento −)", "financiera"],
  ["dDesc", "Descubiertos de hogares (aumento +)", "financiera"],
  ["hipNuevas", "Hipotecas nuevas", "financiera"],
  ["hipAmort", "Amortización de hipotecas", "financiera"],
  ["hipSinOperacion", "Hipotecas: el saldo cambia sin préstamo ni amortización", "financiera"],
  ["dCaja", "Caja de las empresas (aumento −)", "financiera"],
  ["dPrestEmp", "Préstamos a empresas (aumento +)", "financiera"],
  ["dTes", "Tesorería del ayuntamiento (aumento −)", "financiera"],
  ["dDeudaAyto", "Deuda del ayuntamiento (aumento +)", "financiera"],
  ["dCentral", "Posición del banco con su central", "financiera"],
  ["finEstado", "Financiación del Estado y la Generalitat por el resto", "financiera"],
  ["descH", "Descuadre stock-flujo de los hogares", "descuadre"],
  ["descE", "Descuadre stock-flujo de las empresas", "descuadre"],
  ["descA", "Descuadre stock-flujo del ayuntamiento", "descuadre"],
  ["descB", "Descuadre stock-flujo del banco", "descuadre"],
  ["descR", "Suma de todos los huecos (lo que cubre, sin saberlo, la central del banco)", "descuadre"],
];

// ---------------------------------------------------------------- de dónde viene lo que ingresa cada persona
// Lo mismo que hace calcularHogar (ingreso del año con su parte irregular), con la fuente de cada ingreso.
export function ingresosPersonas(h, est, idsEmpresas) {
  const P = est.P, out = [];
  h.personas.forEach((p, k) => {
    const amp = P.choqueTransitorio[p.situacion] || 0;
    const ing = (p.ingreso || 0) * (1 + amp * azarHogar(h.id, k, est.anio));
    if (!ing) return;
    let fuente;
    if (p.situacion === "asalariado") {
      if (p.erte && p.erte.anio === est.anio) fuente = "erte";
      else if (p.empresa === "publico-ayto") fuente = "ayto";
      else if (p.empresa === "publico-gv") fuente = "gv";
      else if (p.empresa && idsEmpresas.has(p.empresa)) fuente = "emp:" + p.empresa;
      else if (p.lugar === "fuera") fuente = "fuera";
      else fuente = "sinPagador";
    } else if (p.situacion === "autonomo") {
      if (p.local) fuente = "dueno:" + p.local;
      else if (p.sector === "agricultura") fuente = "agro";
      else if (p.lugar === "fuera") fuente = "autFuera";
      else fuente = "autPueblo";
    } else if (p.situacion === "pensionista") fuente = "pension";
    else if (p.situacion === "parado") fuente = "paro";
    else fuente = "otra";
    out.push({ p, k, ing, fuente });
  });
  return out;
}

// ---------------------------------------------------------------- 1. foto de los saldos
export function foto(est) {
  const C = cuentasDe(est);
  return {
    anio: est.anio, nivel: est.nivel,
    hogares: Object.fromEntries(est.hogares.map(h => [h.id, { dep: h.depositos || 0, hip: h.vivienda.tenencia === "hipoteca" ? h.vivienda.hipoteca.capital : 0, tenencia: h.vivienda.tenencia, factor: h.factor }])),
    ayto: { deuda: est.ayto.deuda, tesoreria: est.ayto.tesoreria || 0 },
    empresas: Object.fromEntries(est.empresas.map(e => [e.id, { capital: e.capital, caja: e.caja || 0, deuda: e.deuda || 0, cerrada: !!e.cerrada }])),
    prestEmpresas: C ? suma(est.empresas, e => e.deuda || 0) : (est.banco ? est.banco.creditoEmpresas0 * est.nivel : 0),
    deudaAytoEnBanco: !!C && C.prestamistaAyto === "banco",
  };
}
// la foto de antes del año 1, para un motor que no la guarda: los hogares tal como entran en crearPueblo
export function fotoInicial(est1, hogaresEntrada) {
  const f = foto(est1), r = est1.historia[0];
  f.anio = 0; f.nivel = 1;
  f.hogares = Object.fromEntries(hogaresEntrada.map(h => [h.id, { dep: h.depositos || 0, hip: h.vivienda.tenencia === "hipoteca" ? h.vivienda.hipoteca.capital : 0, tenencia: h.vivienda.tenencia, factor: h.factor }]));
  f.ayto = { deuda: r.ayuntamiento.deudaAnt, tesoreria: 0 };
  for (const id in f.empresas) { f.empresas[id].caja = 0; f.empresas[id].cerrada = false; }
  f.prestEmpresas = est1.banco ? est1.banco.creditoEmpresas0 : 0;
  if (cuentasDe(est1)) for (const e of est1.empresas) f.empresas[e.id].deuda = (est1.P.banco?.parteDeudaEmpresas ?? 0) * e.capital;
  return f;
}
// saldos agregados de una foto: la matriz de balances
export function balance(f) {
  const hs = Object.values(f.hogares), es = Object.values(f.empresas);
  const b = {
    depositos: suma(hs, h => pos(h.dep) * h.factor), descubiertos: suma(hs, h => neg(h.dep) * h.factor), hipotecas: suma(hs, h => h.hip * h.factor),
    caja: suma(es, e => pos(e.caja)), polizas: suma(es, e => neg(e.caja)), prestEmpresas: f.prestEmpresas,
    tesoreria: f.ayto.tesoreria, deudaAyto: f.ayto.deuda, deudaAytoEnBanco: f.deudaAytoEnBanco,
  };
  // el banco es una oficina: lo que presta y no cubre con depósitos se lo pone su central (y al revés)
  b.central = b.hipotecas + b.descubiertos + b.prestEmpresas + b.polizas + (b.deudaAytoEnBanco ? b.deudaAyto : 0) - b.depositos - b.caja - b.tesoreria;
  return b;
}
// la matriz de balances: filas = instrumentos; columnas = sectores (+ activo, − deuda). Cada fila suma cero.
export function matrizBalances(b) {
  const quien = b.deudaAytoEnBanco ? "B" : "R";
  return [
    { nombre: "Depósitos de los hogares", H: b.depositos, B: -b.depositos },
    { nombre: "Descubiertos de los hogares", H: -b.descubiertos, B: b.descubiertos },
    { nombre: "Hipotecas", H: -b.hipotecas, B: b.hipotecas },
    { nombre: "Caja de las empresas", E: b.caja, B: -b.caja },
    { nombre: "Pólizas de crédito de las empresas (caja negativa)", E: -b.polizas, B: b.polizas },
    { nombre: "Préstamos a las empresas", E: -b.prestEmpresas, B: b.prestEmpresas },
    { nombre: "Tesorería del ayuntamiento", A: b.tesoreria, B: -b.tesoreria },
    { nombre: "Deuda del ayuntamiento", A: -b.deudaAyto, [quien]: b.deudaAyto },
    { nombre: "Posición del banco con su central", B: -b.central, R: b.central },
  ];
}
export const riquezaFinanciera = b => {
  const out = Object.fromEntries(SECTORES.map(s => [s, 0]));
  for (const f of matrizBalances(b)) for (const s of SECTORES) out[s] += f[s] || 0;
  return out;
};

// ---------------------------------------------------------------- 2. caja y deuda de las empresas (motor con P.cuentas)
export function prepararCuentas(est) {
  const C = cuentasDe(est); if (!C) return;
  const parte = est.P.banco?.parteDeudaEmpresas ?? 0;
  for (const e of est.empresas) { e.caja = 0; e.deuda = parte * (e.capital || 0); e.obraPorPagar = 0; }
  est.ayto.tesoreria = est.ayto.tesoreria ?? (est.ayto.remanente || 0);   // ahorros de partida del ayuntamiento (dosier de presupuesto)
}
// Cada empresa, al acabar el año:
//   caja nueva = caja + beneficio − lo que reparte − lo que paga de inversión + préstamo nuevo
// - Empresa con dueño de fuera: si gana, reparte el beneficio (P.cuentas.repartoBeneficios) menos lo que la inversión
//   no cubre con préstamo; si pierde, lo paga su caja (o su póliza de crédito).
// - Local con dueño vecino: el dueño retira lo que el motor le da de renta ese año.
// - Inversión (ampliación o técnica): la parte de fuera se paga el año en que se decide; la parte de la constructora
//   del pueblo, el año en que hace la obra.
// - Deuda con el banco: la parte P.banco.parteDeudaEmpresas de su capital, a precios del año.
// - Si cierra: su caja y su deuda se liquidan con su dueño de fuera o con la central del banco [SIMPLIFICADO].
export function cerrarCajas(est, emp) {
  const C = cuentasDe(est); if (!C) return null;
  const parte = est.P.banco?.parteDeudaEmpresas ?? 0, pl = est.P.parteObraLocal;
  const ids = new Set(est.empresas.map(e => e.id)), retiradas = {};
  for (const h of est.hogares) for (const x of ingresosPersonas(h, est, ids)) if (x.fuente.startsWith("dueno:")) retiradas[x.p.local] = (retiradas[x.p.local] || 0) + x.ing * h.factor;
  const constructora = est.empresas.find(e => e.id === "constr"), hayConstructora = constructora && !constructora.cerrada;
  const reg = { reparto: 0, retiradas: 0, invFuera: 0, obraPagada: 0, dDeuda: 0, liquidacion: 0 };
  for (const e of est.empresas) {
    const x = emp.find(y => y.id === e.id);
    const invAmpl = e.inversionAnio || 0, invTec = e.inversionTecnica || 0; e.inversionAnio = 0; e.inversionTecnica = 0;
    if (e.caja == null) { e.caja = 0; e.deuda = 0; e.obraPorPagar = 0; }      // local que acaba de abrir
    if (e.cerrada) {
      const pendiente = e.obraPorPagar || 0; e.obraPorPagar = 0;
      if (pendiente) { e.caja -= pendiente; if (hayConstructora) reg.obraPagada += pendiente; else reg.invFuera += pendiente; }
      reg.liquidacion += e.caja - e.deuda; reg.dDeuda -= e.deuda; e.caja = 0; e.deuda = 0;
      continue;
    }
    if (!x || x.cerrada) continue;                                              // abre el año que viene: aún no tiene cuentas
    const retirada = retiradas[e.id];
    let local = pl * invTec + (e.obraPorPagar || 0), fuera = (1 - pl) * (invAmpl + invTec);
    if (!hayConstructora) { fuera += local; local = 0; }
    e.obraPorPagar = pl * invAmpl;
    const deudaNueva = parte * e.capital * est.nivel, dDeuda = deudaNueva - e.deuda;
    // con dueño de fuera: si gana, reparte el beneficio y lo que le sobre del préstamo nuevo después de pagar la inversión
    const reparto = retirada != null || x.beneficio <= 0 ? 0 : pos(C.repartoBeneficios * x.beneficio + dDeuda - local - fuera);
    e.caja += x.beneficio + (x.dueno || 0) - reparto - (retirada || 0) - local - fuera + dDeuda; e.deuda = deudaNueva;   // x.dueno: el sueldo del dueño va en el beneficio como coste, pero se paga con la retirada
    reg.reparto += reparto; reg.retiradas += retirada || 0; reg.invFuera += fuera; reg.obraPagada += local; reg.dDeuda += dDeuda;
  }
  return reg;
}

// ---------------------------------------------------------------- 3. las cuentas del año
// antes: foto de los saldos antes del año · est: el pueblo después del año (su último resumen es el del año)
export function construirCuentas(antes, est, r = est.historia[est.historia.length - 1]) {
  const P = est.P, C = cuentasDe(est), anio = est.anio, F = h => h.factor;
  const M = [];
  const mov = (fila, de, a, x) => { if (Math.abs(x) > 1e-7) M.push({ fila, de, a, x }); };
  const sinDecl = s => (C ? s : "N");                 // contrapartida que el motor original no declara
  const res = r.hogares, emp = r.empresas.filter(e => !e.cerrada), ay = r.ayuntamiento;
  const ids = new Set(est.empresas.map(e => e.id)), abiertas = new Set(emp.map(e => e.id));
  const despues = foto(est), b0 = balance(antes), b1 = balance(despues);

  // ---------- hogares: rentas por fuente
  const sal = {}, T = { ayto: 0, gv: 0, fuera: 0, sinPagador: 0, erte: 0, agro: 0, autFuera: 0, autPueblo: 0, pension: 0, paro: 0, otra: 0 }, dueno = {};
  est.hogares.forEach(h => {
    for (const x of ingresosPersonas(h, est, ids)) {
      const v = x.ing * F(h);
      if (x.fuente.startsWith("emp:")) { const id = x.fuente.slice(4); sal[id] = (sal[id] || 0) + v; }
      else if (x.fuente.startsWith("dueno:")) { const id = x.fuente.slice(6); dueno[id] = (dueno[id] || 0) + v; }
      else T[x.fuente] += v;
    }
  });
  const S = f => suma(res, x => f(x) * x.factor);
  const ayudaMun = S(x => x.ayudaMunicipal || 0);
  const otrasPrest = S(x => x.origen.otrasPrestaciones) - ayudaMun;
  const rentasCapital = suma(est.hogares, h => (h.rentasCapital || 0) * F(h));
  const alquilerCobrado = suma(est.hogares, h => (h.alquilerCobrado || 0) * F(h));
  // comprobación: las rentas por fuente suman la renta bruta del motor
  const brutaFuentes = suma(Object.values(sal), x => x) + suma(Object.values(dueno), x => x) + suma(Object.values(T), x => x) + otrasPrest + ayudaMun + rentasCapital + alquilerCobrado;
  mov("rentasSinClasificar", "N", "H", S(x => x.bruta) - brutaFuentes);

  // ---------- empresas: ventas y costes
  const cotE = P.cotEmp / (1 + P.cotEmp);
  let salVecinos = 0, salFueraEmp = 0, salHueco = 0, cotEmpresas = 0;
  for (const e of emp) {
    const bruto = e.personal / (1 + P.cotEmp), v = sal[e.id] || 0;
    cotEmpresas += e.personal * cotE; salVecinos += v; salFueraEmp += pos(bruto - v); salHueco += neg(bruto - v);
  }
  // los ingresos irregulares de un vecino pueden pasar algún año de lo que su local apunta de personal: en el conjunto de
  // las empresas se compensa con lo que cobran los trabajadores de fuera [SIMPLIFICADO]
  if (C && salFueraEmp >= salHueco) { salFueraEmp -= salHueco; salHueco = 0; }
  for (const id in sal) if (!abiertas.has(id)) mov("salSinPagador", "N", "H", sal[id]);    // vecino en la plantilla de una empresa cerrada
  mov("salEmp", "E", "H", salVecinos - salHueco); mov("salSinPagador", "N", "H", salHueco);
  mov("salEmp", "E", "R", salFueraEmp);
  mov("cotiz", "E", "G", cotEmpresas);
  mov("salGV", "G", "H", T.gv); mov("salFuera", "R", "H", T.fuera); mov("salSinPagador", "N", "H", T.sinPagador + T.otra);
  mov("autFuera", "R", "H", T.autFuera); mov("autPueblo", "N", "H", T.autPueblo);
  mov("pensiones", "G", "H", T.pension); mov("paro", "G", "H", T.paro + T.erte); mov("otrasPrest", "G", "H", otrasPrest);
  mov("ayudaMun", "A", "H", ayudaMun);
  mov("cotiz", "H", "G", S(x => x.cot)); mov("irpf", "H", "G", S(x => x.irpf));

  // la cooperativa liquida a sus socios vecinos: sale de sus compras (hasta donde lleguen)
  const coop = emp.find(e => e.id === "coop"), comprasTotal = suma(emp, e => e.compras);
  const agroCoop = C && coop ? Math.min(T.agro, pos(coop.compras)) : 0;
  mov("agro", "E", "H", agroCoop); mov("agro", "N", "H", T.agro - agroCoop);
  mov("compras", "E", "R", comprasTotal - agroCoop);

  // consumo de los hogares
  const iva = P.iva, grupos = Object.keys(iva);
  const localBruto = S(x => suma(grupos, g => x.local[g])), localNeto = S(x => suma(grupos, g => x.local[g] / (1 + iva[g])));
  const ivaTotal = S(x => x.iva), consumo = S(x => x.consumo), deHogares = suma(emp, e => e.deHogares);
  mov("consumoLocal", "H", "E", deHogares); mov("consumoLocal", "H", "N", localNeto - deHogares);
  mov("iva", "H", "G", ivaTotal);
  let consumoFuera = consumo - localBruto - (ivaTotal - (localBruto - localNeto));     // base sin IVA de lo comprado fuera

  // obra de la constructora y otros clientes
  const constr = emp.find(e => e.id === "constr");
  const obraLocal = constr ? (r.obraLocal ?? pos((ay.ing.icio - ((r.acuerdos && r.acuerdos.ingresos && r.acuerdos.ingresos.icio) || 0)) / est.ayto.tipoIcio - est.ayto.obraAnual * r.nivel)) : 0;
  const otros = suma(emp, e => e.ventasPueblo - e.deHogares) - obraLocal;
  const regE = r.cuentasEmpresas || { reparto: 0, retiradas: 0, invFuera: 0, obraPagada: 0, dDeuda: 0, liquidacion: 0 };
  mov("otrosClientes", sinDecl("R"), "E", otros);
  if (C) mov("obra", "R", "E", obraLocal - regE.obraPagada);      // la que pagan empresas del pueblo queda dentro del sector
  else mov("obra", "N", "E", obraLocal);
  mov("ventasFuera", "R", "E", suma(emp, e => e.ventasFuera));

  // ---------- ayuntamiento
  const I = ay.ing, G = ay.gas, pag = C ? C.pagadores : null, quien = (C && r.acuerdos && r.acuerdos.quienPaga) || {};
  const sector = { hogares: "H", empresas: "E", fuera: "R", generalitat: "G", estado: "G" };   // «generalitat» y «estado»: convenios y subvenciones (Claude, 30/11)
  let tribHogares = 0, tribEmpresas = 0;
  const cobrar = (fila, clave, importe) => {
    if (!importe) return;
    if (!pag || !pag[clave]) { mov(fila, "N", "A", importe); return; }
    for (const [k, parte] of Object.entries(pag[clave])) {
      if (k === "hogares") tribHogares += parte * importe; else if (k === "empresas") tribEmpresas += parte * importe;
      mov(fila, sector[k], "A", parte * importe);
    }
  };
  const BASE_I = ["ibi", "vehiculos", "iae", "plusvalia", "icio", "tasas", "pie", "gv", "patrimoniales", "capital", "agua"];
  mov("ibi", "H", "A", ay.ibiHogares); cobrar("ibi", "ibiResto", ay.ibiResto);
  for (const k of ["vehiculos", "iae", "plusvalia", "icio", "tasas", "patrimoniales", "agua"]) cobrar("tributosMun", k, I[k]);   // «agua»: el recibo, si el servicio es municipal
  mov("transfAyto", "G", "A", I.pie + I.gv + I.capital);
  for (const [k, v] of Object.entries(I)) {
    if (BASE_I.includes(k)) continue;
    const q = quien[k] || (k === "escuelaGV" ? "generalitat" : undefined);   // el acuerdo dice quién paga: "hogares", "empresas" o "fuera"; las aulas de la escuela infantil, la Generalitat
    if (q === "hogares") tribHogares += v; else if (q === "empresas") tribEmpresas += v;
    mov("ingresosPleno", q ? sector[q] : "N", "A", v);
  }
  const personalAyto = G.personal, restoPersonal = personalAyto - T.ayto;
  mov("salAyto", "A", "H", T.ayto);
  if (C) { const c = Math.min(pos(restoPersonal), personalAyto * cotE); mov("cotiz", "A", "G", c); mov("salAyto", "A", "R", restoPersonal - c); }
  else mov("salAyto", "A", "N", restoPersonal);
  mov("comprasAyto", "A", "R", G.bienes + G.inversiones);
  mov("transfCorrAyto", "A", sinDecl("R"), G.transferencias);
  const enBanco = despues.deudaAytoEnBanco, prestamista = enBanco ? "B" : "R";
  mov("intAyto", "A", prestamista, G.intereses);
  const BASE_G = ["personal", "bienes", "transferencias", "intereses", "inversiones", "amortizacion", "ayudas"];
  for (const [k, v] of Object.entries(G)) if (!BASE_G.includes(k)) mov("gastosPleno", "A", sinDecl("R"), v);

  // lo que los hogares pagan al ayuntamiento además del IBI sale de su gasto «fuera» (tasas, impuesto de vehículos…)
  consumoFuera -= tribHogares;
  mov("consumoFuera", "H", "R", consumoFuera);

  // ---------- vivienda: alquileres e hipotecas
  const porId = new Map(est.hogares.map(h => [h.id, h]));
  let alqPagado = 0, alqEntreVecinos = 0, alqSinInquilino = 0, intHip = 0, amort = 0, hipNuevas = 0, relevo = 0, compra = 0, migra = 0, otroDep = 0;
  est.hogares.forEach((h, i) => {
    const x = res[i], a = antes.hogares[h.id] || { dep: 0, hip: 0, tenencia: h.vivienda.tenencia }, f = F(h);
    const ten = h.vivienda.tenencia, hip = ten === "hipoteca" ? h.vivienda.hipoteca : null;
    if (ten === "alquiler") alqPagado += x.vivienda * f;
    let nueva = 0;
    if (hip) {
      const esNueva = hip.nueva === anio && a.tenencia !== "hipoteca";
      const amortH = x.vivienda - (hip.intereses || 0);
      intHip += (hip.intereses || 0) * f; amort += amortH * f;
      const base = esNueva ? hip.capital / (P.hipotecasEstacionarias ? 1 + est.ipc : 1) + (P.hipotecasEstacionarias ? 0 : amortH) : a.hip;
      if (esNueva) { nueva = base; hipNuevas += base * f; }
      relevo += (hip.capital - (base - amortH)) * f;       // lo que el saldo sube sin préstamo declarado (regla estacionaria)
    } else if (a.hip > 0 && x.vivienda > 0) { amort += x.vivienda * f; relevo += (x.vivienda - a.hip) * f; }   // modo ciclo de vida: última cuota
    // depósitos: lo que cambian además del ahorro del año
    const d = (h.depositos || 0) - a.dep - x.ahorro;
    if (nueva) compra += (nueva - d) * f;                  // paga con la hipoteca y con sus ahorros
    else if (h.llegoEn === anio) migra += d * f;
    else otroDep += d * f;
    if ((h.alquilerCobrado || 0) > 0) {
      const t = h.alquilaA && porId.get(h.alquilaA), paga = t && t.vivienda.tenencia === "alquiler" ? t.vivienda.alquilerActual : 0;
      alqEntreVecinos += Math.min(paga, h.alquilerCobrado) * f; alqSinInquilino += (h.alquilerCobrado - Math.min(paga, h.alquilerCobrado)) * f;
    }
  });
  mov("alquileres", "H", "R", alqPagado - alqEntreVecinos);
  mov("alquilerSinInquilino", sinDecl("R"), "H", alqSinInquilino);
  mov("intHip", "H", "B", intHip);
  mov("hipAmort", "H", "B", amort); mov("hipNuevas", "B", "H", hipNuevas);
  mov("compraViv", "H", sinDecl("R"), compra);
  if (C) {
    if (C.hipotecasRelevo === "fuera") { mov("hipNuevas", "B", "H", relevo); mov("relevoViv", "H", "R", relevo); }
    mov("migracion", "R", "H", migra);
  }
  // lo que el saldo de las hipotecas cambia sin que nadie preste ni amortice (en el motor original, la regla estacionaria)
  mov("hipSinOperacion", "B", "H", (b1.hipotecas - b0.hipotecas) - (hipNuevas + (C && C.hipotecasRelevo === "fuera" ? relevo : 0) - amort));

  // ---------- banco
  const bn = r.banco;
  let intEmp = 0, intDepH = 0;
  if (bn) {
    intEmp = bn.interesesCobrados - intHip;
    intDepH = C ? suma(est.hogares, h => (h.interesDepositos || 0) * F(h)) : 0;
    if (C) { mov("intDep", "B", "H", intDepH); mov("rentasCap", "R", "H", rentasCapital - intDepH); }
    else { mov("intDep", "B", "N", bn.interesesPagados); mov("rentasCap", "R", "H", rentasCapital); }
    mov("intEmp", sinDecl("E"), "B", intEmp);
    // el resultado de la oficina va a su central (el motor original lo calcula y no lo manda a nadie)
    if (C) mov("margenBanco", "B", "R", intHip + intEmp + (despues.deudaAytoEnBanco ? G.intereses : 0) - intDepH);
    else mov("margenBanco", "B", "N", bn.margen);
  } else mov("rentasCap", "R", "H", rentasCapital);

  // ---------- empresas: costes fijos, beneficios, inversión
  const fijos = suma(emp, e => e.fijos);
  if (C) mov("fijos", "E", "R", fijos - tribEmpresas - intEmp);        // tributos municipales e intereses ya están apuntados
  else mov("fijos", "E", "N", fijos);
  const duenosTotal = suma(Object.values(dueno), x => x);
  if (C) {
    mov("duenos", "E", "H", duenosTotal); mov("benef", "E", "R", regE.reparto);
    mov("invEmp", "E", "R", regE.invFuera); mov("liquidacion", "E", "R", regE.liquidacion);
  } else {
    mov("duenos", "N", "H", duenosTotal);
    const conDueno = new Set(Object.keys(dueno));
    const fuera = suma(emp.filter(e => !conDueno.has(e.id)), e => pos(e.beneficio));          // lo que declara la cuenta exterior del motor
    mov("benef", "E", "R", fuera); mov("benefSinDestino", "E", "N", suma(emp, e => e.beneficio) - fuera);
  }

  // ---------- operaciones financieras: lo que cambian los saldos
  mov("dDep", "H", "B", b1.depositos - b0.depositos);
  mov("dDesc", "B", "H", b1.descubiertos - b0.descubiertos);
  mov("dCaja", "E", "B", (b1.caja - b1.polizas) - (b0.caja - b0.polizas));
  mov("dPrestEmp", "B", "E", b1.prestEmpresas - b0.prestEmpresas);
  mov("dTes", "A", "B", b1.tesoreria - b0.tesoreria);
  mov("dDeudaAyto", prestamista, "A", b1.deudaAyto - b0.deudaAyto);
  mov("dCentral", "R", "B", b1.central - b0.central);

  // ---------- la matriz
  const filas = new Map(FILAS.map(([id, nombre, bloque]) => [id, { id, nombre, bloque, ...Object.fromEntries(SECTORES.map(s => [s, 0])) }]));
  const apuntar = m => { const f = filas.get(m.fila); if (!f) throw new Error("Fila desconocida: " + m.fila); f[m.de] -= m.x; f[m.a] += m.x; };
  M.forEach(apuntar);
  const col = s => suma([...filas.values()], f => f[s]);
  // el Estado y la Generalitat no tienen saldos en el motor: lo que les falta o les sobra lo pone el resto
  const m0 = { fila: "finEstado", de: "R", a: "G", x: -col("G") }; M.push(m0); apuntar(m0);
  // descuadres: lo que no cuadra entre los saldos y los flujos de cada sector
  for (const [s, id] of [["H", "descH"], ["E", "descE"], ["A", "descA"], ["B", "descB"], ["R", "descR"]]) {
    const m = { fila: id, de: "N", a: s, x: -col(s) }; if (Math.abs(m.x) > 1e-7) { M.push(m); apuntar(m); }
  }
  const lista = [...filas.values()].filter(f => SECTORES.some(s => Math.abs(f[s]) > 0.005));
  const saldos = Object.fromEntries(SECTORES.map(s => [s, suma(lista.filter(f => f.bloque === "corriente" || f.bloque === "capital"), f => f[s])]));
  const rf0 = riquezaFinanciera(b0), rf1 = riquezaFinanciera(b1);
  const huecos = lista.filter(f => Math.abs(f.N) > 0.5).map(f => ({ id: f.id, nombre: f.nombre, importe: f.N })).sort((a, b) => Math.abs(b.importe) - Math.abs(a.importe));
  return {
    anio, rentaBruta: S(x => x.bruta), filas: lista, saldos, balanceAntes: b0, balance: b1,
    riquezaAntes: rf0, riqueza: rf1,
    comprobaciones: {
      filaMax: Math.max(...lista.map(f => Math.abs(suma(SECTORES, s => f[s])))),                       // cada fila suma cero
      columnaMax: Math.max(...SECTORES.map(s => Math.abs(suma(lista, f => f[s])))),                    // cada columna suma cero
      sinContrapartida: suma(lista, f => Math.abs(f.N)),                                              // nada en la columna N
      saldosSumanCero: Math.abs(suma(SECTORES.filter(s => s !== "N"), s => saldos[s])),               // con N aparte
      balanceMax: Math.max(...["H", "E", "A", "B"].map(s => Math.abs(rf1[s] - rf0[s] - saldos[s]))),  // riqueza financiera = la de antes + saldo
      depositosHogares: Math.abs((b1.depositos - b1.descubiertos) - (b0.depositos - b0.descubiertos) - (S(x => x.ahorro) - compra + hipNuevas + (C ? migra : 0))),
      balanceBanco: Math.abs(b1.hipotecas + b1.descubiertos + b1.prestEmpresas + b1.polizas + (b1.deudaAytoEnBanco ? b1.deudaAyto : 0) - b1.depositos - b1.caja - b1.tesoreria - b1.central),
    },
    huecos,
    detalle: { hipRelevo: relevo, hipAmort: amort, hipNuevas, compraVivienda: compra, migracion: migra, otrosCambiosDepositos: otroDep, obraLocal, otrosClientes: otros, tributosHogares: tribHogares, tributosEmpresas: tribEmpresas,
      interesesDepositosBanco: bn ? bn.interesesPagados : 0, rentasCapital, alquilerSinInquilino: alqSinInquilino, salariosTrabajadoresFuera: salFueraEmp, duenos: duenosTotal, agro: T.agro, erte: T.erte },
  };
}

// La cuenta del pueblo con el exterior, sacada de la matriz: cuadra al euro. «Fuera» = Estado y Generalitat + resto.
// saldo = lo que entra − lo que sale = lo que ahorran en el año, juntos, hogares, empresas, ayuntamiento y banco.
const CLAVE_EXTERIOR = { ventasFuera: "ventasFuera", salFuera: "sueldosFuera", salGV: "sueldosGeneralitat", pensiones: "pensiones", paro: "paroYCese", otrasPrest: "otrasPrestaciones",
  transfAyto: "transferenciasAyto", rentasCap: "rentasDeCapital", autFuera: "autonomosFuera", otrosClientes: "otrosClientesEnElPueblo", obra: "obraParaPromotoresDeFuera",
  alquilerSinInquilino: "alquileresDeInquilinosDeFuera", migracion: "ahorrosDeQuienLlega", consumoFuera: "comprasHogares", iva: "iva", compras: "comprasEmpresas", fijos: "costesFijosEmpresas",
  salEmp: "sueldosAGenteDeFuera", salAyto: "sueldosAytoAGenteDeFuera", cotiz: "cotizaciones", irpf: "irpf", alquileres: "alquileresFuera", benef: "beneficiosFuera", margenBanco: "resultadoDelBanco",
  comprasAyto: "comprasAyto", transfCorrAyto: "transferenciasDelAyto", gastosPleno: "gastosDelPleno", ingresosPleno: "ingresosDelPleno", ibi: "ibiDeFuera", tributosMun: "tributosMunicipalesDeFuera",
  compraViv: "compraDeVivienda", relevoViv: "compraDeViviendaRelevo", invEmp: "inversionEmpresas", liquidacion: "liquidacionEmpresas", intAyto: "interesesDeudaAyto" };
export function exteriorDesdeCuentas(c) {
  const entra = {}, sale = {};
  for (const f of c.filas) {
    if (f.bloque !== "corriente" && f.bloque !== "capital") continue;
    const x = f.G + f.R; if (Math.abs(x) < 0.005) continue;
    const k = CLAVE_EXTERIOR[f.id] || f.id;
    if (x < 0) entra[k] = -x; else sale[k] = x;
  }
  const entradas = suma(Object.values(entra), x => x), salidas = suma(Object.values(sale), x => x);
  return { entra, sale, entradas, salidas, saldo: entradas - salidas };
}
