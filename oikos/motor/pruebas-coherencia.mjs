// Pruebas de coherencia stock-flujo del motor 2 de Oikos (auditoría de Fable, 30/11/2026).
// Uso: node pruebas-coherencia.mjs [carpeta del motor, por defecto la de este archivo (08/12)]
// Están escritas para pegarlas en motor2/pruebas.mjs: usan `prueba(n, nombre, ok, detalle)` como allí, y solo necesitan
// crearPueblo, calcularAnio, MODO_PERFECTA, los hogares de pueblo.json y las listas de noticias.
// Cada año, el motor deja en historia[i].cuentas la matriz de transacciones, la de balances y las comprobaciones.
import { readFileSync } from "node:fs";
const dir = process.argv[2] ? new URL(process.argv[2].replace(/\/?$/, "/"), `file://${process.cwd()}/`) : new URL("./", import.meta.url);
const { crearPueblo, calcularAnio } = await import(new URL("motor.mjs", dir));
const { MODO_PERFECTA } = await import(new URL("parametros.mjs", dir));
const { NOTICIAS_VIVIENDA } = await import(new URL("noticias-vivienda.mjs", dir));
const { NOTICIAS_DINERO_EXTERIOR } = await import(new URL("noticias-dinero-exterior.mjs", dir));
const { NOTICIAS_AMBIENTE, ACUERDOS_AMBIENTE } = await import(new URL("noticias-ambiente.mjs", dir));
const { NOTICIAS: NOTICIAS_CENSO } = await import(new URL("noticias-censo48.mjs", dir));
const hogares = JSON.parse(readFileSync(new URL("pueblo.json", dir), "utf8"));

let fallos = 0;
const eur = x => Math.round(x).toLocaleString("es-ES") + " €";
function prueba(n, nombre, ok, detalle) { if (!ok) fallos++; console.log(`${ok ? "OK   " : "FALLA"} ${String(n).padStart(3)} · ${nombre} — ${detalle}`); }

// ---------------------------------------------------------------- guiones: diez años cada uno
const pz = (lista, id) => lista.find(n => n.id === id).piezas;
const GUIONES = {
  "sin noticias": () => ({}),
  "con noticias": a => ({
    2: { noticias: [...pz(NOTICIAS_DINERO_EXTERIOR, "bce-sube-tipos"), ...pz(NOTICIAS_VIVIENDA, "turisticas-valencia")] },
    3: { noticias: [...pz(NOTICIAS_DINERO_EXTERIOR, "comarca-cierre"), ...pz(NOTICIAS_AMBIENTE, "sequia-turia"), { tipo: "llegadas", hogares: 8 }] },
    4: { noticias: [...pz(NOTICIAS_DINERO_EXTERIOR, "credito-facil"), ...pz(NOTICIAS_AMBIENTE, "sequia-turia"), { tipo: "llegadas", hogares: 8 }, { tipo: "precioFuera", grupo: "energia", subida: 0.30 }] },
    5: { noticias: [...pz(NOTICIAS_DINERO_EXTERIOR, "arancel-eeuu"), ...pz(NOTICIAS_DINERO_EXTERIOR, "naranja-baja"), { tipo: "pedidos", empresa: "fabrica", cambio: -0.20 }, { tipo: "llegadas", hogares: 8 }] },
    6: { noticias: [...pz(NOTICIAS_AMBIENTE, "dana-horta-sud"), ...pz(NOTICIAS_CENSO, "super-vecino"), { tipo: "smi", valor: 21000 }] },
    7: { noticias: [...pz(NOTICIAS_AMBIENTE, "co2-carburantes"), { tipo: "tecnica", empresa: "fabrica", tecnica: "B" }] },
    8: { noticias: [{ tipo: "euribor", valor: 0.01 }, { tipo: "pagoExtra", meses: 0.5 }] },
    // 03/12: con la renta más repartida (desigualdad.mjs) hace falta más presión para que algún hogar tenga que irse
    9: { noticias: [...pz(NOTICIAS_VIVIENDA, "turisticas-valencia"), { tipo: "llegadas", hogares: 30 }, { tipo: "euribor", valor: 0.045 }] },
  }[a] || {}),
  "con acuerdos del pleno": a => ({
    2: { acuerdos: { ayuda: { importe: 600, umbralUC: 10000 }, ibiTipo: 0.0063 } },
    3: { acuerdos: { ...ACUERDOS_AMBIENTE[0].acuerdos } },
    4: { acuerdos: { viviendaProtegida: { viviendas: 24 }, zonaTensionada: true }, noticias: [{ tipo: "llegadas", hogares: 8 }] },
    5: { acuerdos: { escuelaInfantil: true }, noticias: [{ tipo: "abono", cambioMensual: -10, parteUsuarios: 0.15, pagaAyto: true }] },   // escuela.mjs y abono pagado por el ayuntamiento (02/12)
    6: { acuerdos: { ibiTipo: 0.0057, gastos: { ajusteGasto: -50000 } } },
    7: { acuerdos: { ...ACUERDOS_AMBIENTE[1].acuerdos, ibiBonificacion: { condicion: "familiaNumerosa", parte: 0.5 } } },
    8: { acuerdos: { gastos: { bonosComercio: 60000 } } },
  }[a] || {}),
};
const MODOS = {
  "ciclo de vida de las hipotecas": { hipotecasEstacionarias: false },
  "con ERTE": { erte: true },
  "competencia perfecta": MODO_PERFECTA,
};
function correr(guion, parametros = {}, n = 10) {
  let est = crearPueblo({ hogares, parametros });
  for (let a = 2; a <= n; a++) est = calcularAnio(est, guion(a));
  return est;
}
const corridas = [
  ...Object.entries(GUIONES).map(([nombre, g]) => [nombre, correr(g)]),
  ...Object.entries(MODOS).map(([nombre, p]) => [nombre + ", con noticias", correr(GUIONES["con noticias"], p)]),
];
const todas = corridas.flatMap(([nombre, est]) => est.historia.map(r => ({ nombre, r, c: r.cuentas })));
const peor = f => todas.reduce((m, x) => { const v = Math.abs(f(x)); return v > m.v ? { v, x } : m; }, { v: 0, x: todas[0] });
const donde = m => `${eur(m.v)} (${m.x.nombre}, año ${m.x.r.anio})`;
const fila = (c, id, s) => { const f = c.filas.find(x => x.id === id); return f ? f[s] : 0; };
const TOL = 1;   // un euro

prueba("C0", "El motor deja las cuentas de cada año", todas.every(x => x.c && x.c.filas.length > 20), `${todas.length} años en ${corridas.length} corridas: ${corridas.map(([n]) => n).join("; ")}`);
if (todas.every(x => x.c)) {
  // 1. Cada euro sale de alguien y llega a alguien
  let m = peor(x => x.c.comprobaciones.filaMax);
  prueba("C1", "Matriz de transacciones: cada fila suma cero (lo que paga un sector lo cobra otro)", m.v < TOL, `peor fila: ${donde(m)}`);
  m = peor(x => x.c.comprobaciones.sinContrapartida);
  prueba("C2", "Nada aparece ni desaparece: la columna «sin contrapartida» está vacía", m.v < TOL, `peor año: ${donde(m)}${m.v >= TOL ? "; filas: " + m.x.c.huecos.map(h => `${h.nombre} ${eur(h.importe)}`).join(", ") : ""}`);
  // 2. Los saldos financieros de los sectores suman cero
  m = peor(x => ["H", "E", "A", "B", "G", "R"].reduce((t, s) => t + x.c.saldos[s], 0));
  prueba("C3", "Los saldos financieros de hogares, empresas, ayuntamiento, banco, Estado y resto suman cero", m.v < TOL, `peor suma: ${donde(m)}`);
  m = peor(x => x.c.comprobaciones.columnaMax);
  prueba("C4", "Cada columna suma cero: el saldo de cada sector es lo que cambian sus depósitos y sus deudas", m.v < TOL, `peor columna: ${donde(m)}`);
  // 3. Los balances cuadran de un año al siguiente
  m = peor(x => x.c.comprobaciones.balanceMax);
  prueba("C5", "Balances: la riqueza financiera de cada sector es la del año anterior más su saldo del año", m.v < TOL, `peor diferencia: ${donde(m)}`);
  m = peor(x => x.c.comprobaciones.depositosHogares);
  prueba("C6", "Depósitos de los hogares: los de este año son los del año pasado más el ahorro, menos lo pagado al comprar vivienda, más lo que traen o se llevan los vecinos que llegan o se van", m.v < TOL, `peor diferencia: ${donde(m)}`);
  m = peor(x => (x.c.balance.hipotecas - x.c.balanceAntes.hipotecas) - (fila(x.c, "hipNuevas", "H") + fila(x.c, "hipAmort", "H") + fila(x.c, "hipEjecucion", "H")));   // 04/12: y las canceladas en las ejecuciones
  prueba("C7", "Hipotecas: la deuda de este año es la del año pasado más las hipotecas nuevas menos lo amortizado", m.v < TOL && peor(x => fila(x.c, "hipSinOperacion", "H")).v < TOL, `peor diferencia: ${donde(m)}`);
  m = peor(x => { const y = x.r.ayuntamiento, v = y.movimientos; return (y.deuda - y.deudaAnt) - (v.prestamoNuevo - v.amortizacion - v.amortExtra); });
  const m2 = peor(x => { const y = x.r.ayuntamiento; return (x.c.balance.tesoreria - x.c.balance.deudaAyto) - (x.c.balanceAntes.tesoreria - x.c.balanceAntes.deudaAyto) - y.saldo - y.gas.amortizacion; });
  prueba("C8", "Ayuntamiento: la deuda cambia en el préstamo nuevo menos lo amortizado, y tesorería menos deuda cambia en el saldo del año (sin contar la amortización, que no es gasto sino devolución)", m.v < TOL && m2.v < TOL, `peor diferencia: deuda ${donde(m)}; tesorería menos deuda ${donde(m2)}`);
  m = peor(x => x.c.comprobaciones.balanceBanco);
  const m3 = peor(x => x.c.riqueza.B);
  prueba("C9", "Banco: préstamos = depósitos + posición con su central, y la oficina no acumula riqueza (su resultado va a la central)", m.v < TOL && m3.v < TOL, `peor diferencia: ${donde(m)}`);
  m = peor(x => { const b = x.c.balance, a = x.c.balanceAntes; return ((b.caja - b.polizas - b.prestEmpresas) - (a.caja - a.polizas - a.prestEmpresas)) - x.c.saldos.E; });
  prueba("C10", "Empresas: caja menos deudas cambia en lo que ganan, menos lo que reparten o retiran sus dueños, menos lo que invierten", m.v < TOL, `peor diferencia: ${donde(m)}`);
  // 4. Ninguna regla crea ni destruye dinero
  m = peor(x => x.r.banco ? x.r.banco.interesesPagados - fila(x.c, "intDep", "H") : 0);
  prueba("C11", "Intereses de los depósitos: lo que paga el banco es lo que cobran los hogares", m.v < TOL, `peor diferencia: ${donde(m)}`);
  m = peor(x => x.r.exterior ? x.r.exterior.saldo - (x.c.saldos.H + x.c.saldos.E + x.c.saldos.A + x.c.saldos.B) : 0);
  const m4 = peor(x => x.r.exterior ? x.r.exterior.saldo + (x.c.balance.central - x.c.balanceAntes.central) - ((x.c.balance.fondos || 0) - (x.c.balanceAntes.fondos || 0)) : 0);   // desde el 03/12, el resto también debe a los hogares sus fondos
  prueba("C12", "Cuenta con el exterior: cuadra al euro. Su saldo es lo que ahorran juntos hogares, empresas, ayuntamiento y banco, y es lo que cambian la deuda del banco con su central y los fondos de los hogares", m.v < TOL && m4.v < TOL, `peor diferencia: ${donde(m)}; con la central: ${donde(m4)}`);
  m = peor(x => fila(x.c, "ibi", "A") + fila(x.c, "tributosMun", "A") + fila(x.c, "ingresosPleno", "A") + fila(x.c, "transfAyto", "A") - x.r.ayuntamiento.ingresos);
  prueba("C13", "Ayuntamiento: todo lo que ingresa lo paga alguien (hogares, empresas, Estado y Generalitat, o gente de fuera)", m.v < TOL, `peor diferencia: ${donde(m)}`);
  // lo que se ha ejercitado en las corridas (para que las pruebas no pasen en vacío)
  const cuenta = f => todas.reduce((t, x) => t + (f(x) || 0), 0);
  const ej = { compras: cuenta(x => x.r.viv?.flujos?.compras), seVan: cuenta(x => x.r.viv?.flujos?.seVan), cierres: cuenta(x => x.r.flujos?.cierres?.length), aperturas: cuenta(x => x.r.flujos?.aperturas?.length), suspendidos: cuenta(x => x.r.flujos?.suspendidos),
    inversion: cuenta(x => fila(x.c, "invEmp", "R") > 0 ? 1 : 0), deficit: cuenta(x => x.r.ayuntamiento.saldo < 0 ? 1 : 0), prestamoAyto: cuenta(x => x.r.ayuntamiento.movimientos.prestamoNuevo > 0 ? 1 : 0), descubiertos: cuenta(x => x.c.balance.descubiertos > 0 ? 1 : 0) };
  prueba("C14", "Las corridas ejercitan lo difícil: compras de vivienda, vecinos que se van, cierres, aperturas, ERTE, inversión, déficit municipal y descubiertos", Object.values(ej).every(v => v > 0), Object.entries(ej).map(([k, v]) => `${k} ${v}`).join(", "));
}
console.log(`\n${fallos} fallos de coherencia`);
process.exitCode = fallos ? 1 : 0;
