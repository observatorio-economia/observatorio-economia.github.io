// Las gasolineras del pueblo: monopolio y oligopolio con datos año a año (decisiones de Jordi, 07/12/2026).
//   · Hasta el año 7 hay una sola gasolinera en el pueblo («Gasolinera con tienda»): es el monopolio del pueblo, limitado por
//     las gasolineras de los pueblos de al lado (por eso su demanda es sensible al precio).
//   · El año 8 abre una segunda en la carretera (noticia «gasolinera-segunda», de fondo en la SA 4 del curso). Las dos compiten
//     sin pactar (Cournot) mientras la clase no juegue al juego de las gasolineras.
//   · Si la clase juega cuando ya hay dos, lo que hacen los equipos (pactan o compiten, multa de la CNMC) pasa al pueblo
//     (index.html › gasAlPueblo, con las piezas de gasolineras-juego.mjs). Si juega antes, no pasa nada al pueblo.
// Calibración: la de oligopolio.mjs (P_GAS, decisión de Jordi del 30/11): la gasolinera del censo es una de DOS que compiten sin
// pactar (1,60 € el litro, margen de 14,4 céntimos). Sola, pone el precio de monopolio del mismo modelo: un 4,5 % más alto, y
// vende la mitad más de litros que cada una de las dos. Al abrir la segunda, el pueblo vuelve a la situación del censo.
// En el motor, las dos estaciones son UNA empresa con dos locales («gasolinera»): son iguales y, en el modelo de Cournot, cada
// una vende la mitad. Lo de cada estación es la mitad del total.
// [EST: la demanda lineal y su sensibilidad al precio son del modelo (oligopolio.mjs), sin fuente]
import { P_GAS, cournot } from "./oligopolio.mjs";

export const P_GAS_PUEBLO = { activa: true, estacionesAlEmpezar: 1 };
const NOMBRES = { 1: "Gasolinera con tienda", 2: "Las dos gasolineras (la del pueblo y la de la carretera)" };

// lo que cambia cuando pasan de n a m estaciones que compiten sin pactar: precio y litros de todo el mercado y de cada estación
export function cambioEstaciones(n, m, P = P_GAS) {
  const a = cournot(n, P), b = cournot(m, P);
  return { dp: b.precio / a.precio - 1, dq: (b.litros * m) / (a.litros * n) - 1, dqEstacion: b.litros / a.litros - 1, antes: a, despues: b };
}

// al crear el pueblo, antes de cerrar el año 1: la gasolinera está sola (monopolio). Sube su precio para los clientes de paso y
// las empresas y vende más litros (los de la otra, que todavía no existe). Lo que pagan los hogares es el precio de partida.
export function empezarMonopolio(est, moverClientes) {
  const G = est.P.gasPueblo; if (!G || !G.activa || (G.estacionesAlEmpezar ?? 1) >= 2) return;
  const e = est.empresas.find(x => x.id === "gasolinera"); if (!e) return;
  const { dp, dqEstacion } = cambioEstaciones(2, 1);
  e.precioPropio = (e.precioPropio ?? 1) * (1 + dp);
  e.pedidos *= 1 + dqEstacion; e.otrosClientes0 *= 1 + dqEstacion;
  moverClientes(est, e, dqEstacion, "fuera");
  est.gas = { estaciones: 1, regimen: "una sola" };
}

// pieza { tipo: "estacion", empresa: "gasolinera" }: abre otra estación. La aplica motor.mjs (paso 1, noticias).
// Devuelve la bajada del precio de los hogares en «transporte» (shockPrecio), que suma el motor.
export function abrirEstacion(est, n, moverClientes) {
  const e = est.empresas.find(x => x.id === (n.empresa || "gasolinera"));
  if (!e || e.cerrada) return 0;
  const k0 = e.locales || 1, { dp, dq } = cambioEstaciones(k0, k0 + 1);
  const r = est.historia[est.historia.length - 1], x = r && r.empresas.find(y => y.id === e.id);
  const parteHogares = x && r.gasto && r.gasto.porGrupo.transporte ? x.deHogares / r.gasto.porGrupo.transporte : 0;
  // la nueva estación: otro local con su plantilla, sus costes fijos, su capacidad y su capital (como un local nuevo en fase2.mjs)
  const f = 1 / k0;
  e.locales = k0 + 1; e.empleo0 = Math.round(e.empleo0 * (1 + f)); e.cf *= 1 + f; e.capacidad *= 1 + f; e.capital = (e.capital || 0) * (1 + f);
  e.nombre = NOMBRES[e.locales] || `${e.locales} gasolineras`;
  // el precio baja y se venden más litros en el pueblo: hay quien deja de repostar en el pueblo de al lado
  e.precioPropio = (e.precioPropio ?? 1) * (1 + dp);
  e.pedidos *= 1 + dq; e.otrosClientes0 *= 1 + dq;
  moverClientes(est, e, dq, "fuera");
  est.gas = { ...(est.gas || {}), estaciones: e.locales, desde: est.anio, regimen: "compiten" };
  return dp * parteHogares;
}

// pieza { tipo: "gasRegimen", regimen: "pactan" | "compiten", multa }: lo que ha hecho la clase en el juego (solo se anota)
export function anotarRegimen(est, n) {
  est.gas = { ...(est.gas || { estaciones: 1 }), regimen: n.regimen, multa: n.multa || 0, juego: est.anio };
}

// registro del año (no cambia ningún euro): estaciones, régimen y cuentas de cada una
export function registroGasolineras(est, r) {
  const x = r.empresas.find(y => y.id === "gasolinera"), e = est.empresas.find(y => y.id === "gasolinera");
  if (!x || !e || x.cerrada) return null;
  const n = e.locales || 1, g = est.gas || {};
  return { estaciones: n, regimen: n < 2 ? "una sola" : g.regimen || "compiten", multa: g.juego === est.anio ? g.multa || 0 : 0,
    precioRel: e.precioPropio ?? 1, ventas: x.ventas, compras: x.compras, personal: x.personal, fijos: x.fijos, beneficio: x.beneficio,
    empleo: x.empleo, capital: x.capital, rentabilidad: x.rentabilidad,
    margenBruto: x.ventas > 0 ? (x.ventas - x.compras) / x.ventas : 0 };   // de cada euro vendido, lo que queda después del carburante y los impuestos
}
