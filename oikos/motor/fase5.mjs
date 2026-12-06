// Motor 2 de Oikos, fase 5: el sector exterior (diseño de Fable, § 4.8; valores [PROV] de Claude, 30/11, a falta de que
// Jordi decida). El pueblo está en el euro: no hay tipo de cambio. No puede cambiar lo de fuera: lo recibe.
//   1. La cuenta del pueblo con el exterior: lo que entra (ventas fuera, sueldos de quien trabaja fuera, pensiones y
//      prestaciones, transferencias al ayuntamiento, intereses) y lo que sale (compras fuera de hogares, empresas y
//      ayuntamiento, impuestos, sueldos a quien viene de fuera, hipotecas, alquileres y beneficios a dueños de fuera).
//      Es una cuenta aproximada: sirve para ver de dónde viene y adónde va el dinero, no para cuadrar al euro.
//   2. Arancel: un arancel en un país de destino lo paga entero el comprador de allí (Fajgelbaum y otros, 2020, sobre
//      los aranceles de Estados Unidos de 2018), que compra menos. Lo nota cada empresa según lo que vende a ese país.
//   3. Empleo de la comarca: si cae, una parte de los vecinos que trabajan fuera pierde el empleo.
//   4. Precio de la naranja: noticia con la pieza «precioVenta» de la cooperativa (ya existe).
import { aParo } from "./fase2.mjs";
const suma = (xs, f) => xs.reduce((s, x) => s + f(x), 0);

export function prepararExterior(est) { est.aranceles = {}; }

// noticias de la fase 5. Devuelve true si la ha entendido.
//   { tipo: "arancel", destino: "eeuu" | "ue" | "resto", valor }   arancel nuevo (0,15 = 15 %) que pone ese destino
//   { tipo: "empleoComarca", cambio }                              cambio del empleo de la comarca (−0,05 = −5 %)
export function noticiaExterior(est, n, flujos) {
  const X = est.P.exterior;
  if (n.tipo === "arancel") {
    // «empresas»: arancel distinto para algunos productos (Estados Unidos, 2025: 50 % al aluminio y al acero) (decisión de Jordi, 30/11)
    est.arancelesEmpresa = est.arancelesEmpresa || {}; const porEmpresa = est.arancelesEmpresa[n.destino] = est.arancelesEmpresa[n.destino] || {};
    const antesGeneral = est.aranceles[n.destino] || 0;
    for (const e of est.empresas) {
      const d = X.destinos[e.id]; if (!d || e.cerrada) continue;
      const antes = porEmpresa[e.id] ?? antesGeneral, ahora = n.empresas && n.empresas[e.id] != null ? n.empresas[e.id] : n.valor; porEmpresa[e.id] = ahora;
      // el precio para el comprador sube (1 + ahora) / (1 + antes); la cantidad cae con la elasticidad del comercio
      const caida = 1 - Math.pow((1 + ahora) / (1 + antes), -X.elasticidadComercio);
      const parte = d.exporta * (d[n.destino] || 0);   // parte de sus ventas fuera que van a ese destino
      if (!est.com) e.pedidos *= 1 - caida * parte;   // con la capa de comercio (comercio.mjs), el arancel entra en el precio relativo y la cuota se mueve despacio
    }
    est.aranceles[n.destino] = n.valor;
    return true;
  }
  //   { tipo: "naranja", cambio }   el precio de los cítricos en origen cambia (−0,10 = un 10 % menos)
  if (n.tipo === "naranja") {
    const e = est.empresas.find(x => x.id === "coop"), d = n.cambio * X.parteCitricos;
    if (e && !e.cerrada) {
      e.precioPropio = (e.precioPropio ?? 1) * (1 + d);
      // la cooperativa liquida a sus socios según lo que cobra: casi toda la bajada pasa a lo que paga por la fruta
      e.cv += X.liquidacion * d;   // las compras se cuentan por cantidad: el coste por unidad baja con la liquidación
    }
    // los agricultores socios: sus costes (abono, agua, jornales) no bajan, así que su renta cae más que el precio
    est.idx.agro = (est.idx.agro ?? 1) * Math.max(0.2, Math.pow(Math.max(0.01, 1 + n.cambio), X.palancaAgricultor));   // simétrica (05/12)
    return true;
  }
  if (n.tipo === "empleoComarca") {
    if (n.cambio >= 0) return true;   // si sube, el paro del pueblo ya encuentra antes empleo fuera (fase 2); aquí no se añade nada
    let pierden = 0;
    const prob = -n.cambio * X.sensEmpleoFuera;
    est.hogares.forEach((h, i) => h.personas.forEach((p, k) => {
      if (p.situacion !== "asalariado" || p.lugar !== "fuera") return;
      const x = Math.abs(Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233 + est.anio * 37.719) * 43758.5453) % 1;
      if (x < prob * (p.contrato === "temporal" ? 2 : 0.6)) { aParo(p, est.anio); pierden += h.factor; }
    }));
    if (flujos) flujos.despidosComarca = (flujos.despidosComarca || 0) + pierden;
    est.despidosComarca = pierden;
    return true;
  }
  return false;
}

// la cuenta del pueblo con el exterior en el año, en euros corrientes
// Contabilidad (auditoría de Fable, 30/11): con P.cuentas.activa, el motor sustituye «entra», «sale» y «saldo» por los de
// la matriz de transacciones (contabilidad.mjs, exteriorDesdeCuentas), que cuadran al euro. De esta función quedan los
// aranceles y los despidos de la comarca. La cuenta de abajo se conserva para el motor sin contabilidad.
export function cuentaExterior(est, res, emp, ayto) {
  const F = h => h.factor, S = f => suma(res, r => f(r) * r.factor), iva = est.P.iva;
  const trabajanFuera = suma(est.hogares, h => suma(h.personas.filter(p => p.lugar === "fuera" && (p.situacion === "asalariado" || p.situacion === "autonomo")), p => p.ingreso || 0) * F(h));
  const vecinosEn = {}; for (const h of est.hogares) for (const p of h.personas) if (p.empresa) vecinosEn[p.empresa] = (vecinosEn[p.empresa] || 0) + F(h);
  const duenosPueblo = new Set(); for (const h of est.hogares) for (const p of h.personas) if (p.local) duenosPueblo.add(p.local);
  const gv = est.P.empleoPublico["publico-gv"];
  const localBruto = S(r => Object.values(r.local).reduce((a, b) => a + b, 0));
  const ivaLocal = S(r => Object.entries(r.local).reduce((a, [g, x]) => a + x * iva[g] / (1 + iva[g]), 0));
  const alquileres = suma(res.filter((r, i) => est.hogares[i].vivienda.tenencia === "alquiler"), r => r.vivienda * r.factor);
  const alquileresPueblo = suma(est.hogares, h => (h.alquilaA ? h.alquilerCobrado : 0) * F(h));
  const hipotecas = suma(res.filter((r, i) => est.hogares[i].vivienda.tenencia === "hipoteca"), r => r.vivienda * r.factor);
  const entra = {
    ventasFuera: suma(emp, e => e.ventasFuera || 0),
    sueldosFuera: trabajanFuera,
    pensionesYPrestaciones: S(r => r.origen.pensiones + r.origen.desempleo + r.origen.otrasPrestaciones),
    sueldosGeneralitat: gv.empleo * gv.salario * est.idx.salario,
    transferenciasAyto: (ayto.ing.pie || 0) + (ayto.ing.gv || 0),
    intereses: suma(est.hogares, h => (h.rentasCapital || 0) * F(h)),
  };
  const sale = {
    comprasHogares: S(r => r.consumo) - localBruto,
    comprasEmpresas: suma(emp, e => e.compras || 0),
    sueldosAGenteDeFuera: suma(emp, e => e.empleo ? (e.personal || 0) * Math.max(0, 1 - (vecinosEn[e.id] || 0) / e.empleo) : 0),
    impuestos: S(r => r.cot + r.irpf) + ivaLocal,
    hipotecas,
    alquileresFuera: Math.max(0, alquileres - alquileresPueblo),
    beneficiosFuera: suma(emp.filter(e => !duenosPueblo.has(e.id)), e => Math.max(0, e.beneficio || 0)),
    comprasAyto: (ayto.gas.bienes || 0) + (ayto.gas.inversiones || 0) + (ayto.gas.intereses || 0) + (ayto.gas.amortizacion || 0),
  };
  const entradas = suma(Object.values(entra), x => x), salidas = suma(Object.values(sale), x => x);
  return { entra, sale, entradas, salidas, saldo: entradas - salidas, aranceles: { ...est.aranceles }, despidosComarca: est.despidosComarca || 0 };
}
