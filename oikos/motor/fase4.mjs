// Motor 2 de Oikos, fase 4: dinero y crédito (diseño de Fable, § 4.7; valores [PROV] de Claude, 30/11, a falta de que
// Jordi decida). El banco es una oficina de un banco mayor: no quiebra. Lo que hace en el motor:
//   1. Paga intereses por los depósitos. Solo una parte de los depósitos está a plazo, y su tipo sube mucho menos que el
//      euríbor: en España, entre diciembre de 2021 y abril de 2023, un 32 % de la subida (Banco de España, DO 2312).
//      Las hipotecas variables, en cambio, suben con todo el euríbor (más 0,8 puntos). La subida de tipos pasa renta de
//      quien debe a quien presta, y el margen del banco se ensancha.
//   2. Cuenta los impagos: un hogar con hipoteca que no llega a fin de año y no tiene ahorros no paga la cuota entera;
//      dos años seguidos, es moroso. Si la morosidad pasa del 5 % de los préstamos, el banco endurece el crédito.
//   3. La facilidad de crédito (de −1 a 2) decide la entrada y la cuota máxima para comprar vivienda (fase 3), y empuja
//      el precio de compra cuando cambia.
//   4. Al prestar crea un depósito: la hipoteca de quien compra paga al vendedor con dinero que antes no existía.
const suma = (xs, f) => xs.reduce((s, x) => s + f(x), 0);

// entrada sobre el precio y cuota máxima sobre la renta neta, según la facilidad de crédito (diseño, § 4.7, regla 5)
export const NIVELES_CREDITO = {
  "-1": { entrada: 0.30, cuotaMax: 0.30, diferencialExtra: 0.015, nombre: "crédito cerrado" },
  "0": { entrada: 0.20, cuotaMax: 1 / 3, nombre: "normal" },
  "1": { entrada: 0.10, cuotaMax: 0.40, nombre: "crédito fácil" },
  "2": { entrada: 0.00, cuotaMax: 0.45, nombre: "crédito muy fácil (como en 2006)" },
};
// parte de los depósitos que está a plazo: sube cuando el plazo paga más (los hogares mueven su dinero cuando compensa).
// Del 7 % con el plazo a 0 % al 17 % con el plazo al 2 % o más, como entre 2022 y 2024 (dosier de Fable [D2]; decisión de Jordi, 30/11)
export function partePlazo(B, tipo) { return B.partePlazoMin == null ? B.partePlazo : B.partePlazoMin + (B.partePlazoMax - B.partePlazoMin) * Math.max(0, Math.min(1, tipo / B.tipoPlazoLleno)); }
export const nivelCredito = est => NIVELES_CREDITO[String(est.banco ? est.banco.facilidad : 0)];

export function prepararBanco(est) {
  const B = est.P.banco;
  est.banco = { facilidad: B.facilidad0 ?? 0, facilidadVista: B.facilidad0 ?? 0, tipoPlazo: B.tipoPlazo0, morosos: 0, tasaMora: 0, bajaPorMora: false,
    creditoEmpresas0: B.parteDeudaEmpresas * suma(est.empresas, e => e.capital || 0) };
  for (const h of est.hogares) h.impagos = 0;
  // contabilidad: lo que el banco paga por los depósitos es lo que cobran los hogares. Las rentas de capital de cada
  // hogar se parten en dos: el interés de sus depósitos (lo paga el banco y sigue al saldo) y el resto (fondos, acciones:
  // viene de fuera y sigue a los precios)
  if (est.P.cuentas && est.P.cuentas.activa) {
    const medio0 = tipoMedio(B, B.tipoPlazo0);
    for (const h of est.hogares) {
      h.interesDepositos = Math.max(0, h.depositos) * medio0;
      h.base.otrasRentas = Math.max(0, h.base.rentasCapital - h.interesDepositos);
      h.rentasCapital = h.base.otrasRentas + h.interesDepositos;
    }
  }
}
// tipo medio de los depósitos: la parte a plazo cobra el tipo a plazo y el resto, el de las cuentas a la vista
export const tipoMedio = (B, tipo) => { const pp = partePlazo(B, tipo); return pp * tipo + (1 - pp) * B.tipoVista; };

// antes de calcular los hogares: el tipo de los depósitos a plazo de este año (con el euríbor del año pasado, como las
// hipotecas) y lo que añade a las rentas del capital de cada hogar frente al año 1
export function interesesDepositos(est) {
  const B = est.P.banco, b = est.banco; if (!b) return;
  const eur = est.euriborAnterior ?? est.euribor;
  b.tipoPlazo = Math.max(0, B.tipoPlazo0 + B.traslacionPlazo * (eur - est.P.euribor));
  // modo historia: los tipos y la parte a plazo reales de ese año (BCE; auditoría monetaria, 04/12)
  const DH = est.depHist;
  if (DH) { b.tipoPlazo = DH[1] / 100; b.tipoVistaHist = DH[0] / 100; b.partePlazoHist = DH[2]; } else { b.tipoVistaHist = null; b.partePlazoHist = null; }
  const medio = DH ? DH[2] * DH[1] / 100 + (1 - DH[2]) * DH[0] / 100 : tipoMedio(B, b.tipoPlazo);
  for (const h of est.hogares) {
    h.interesExtra = Math.max(0, h.depositos) * (medio - tipoMedio(B, B.tipoPlazo0));
    if (h.base.otrasRentas != null) {      // contabilidad: interés de los depósitos (del banco) + otras rentas (de fuera)
      h.interesDepositos = Math.max(0, h.depositos) * medio;
      h.rentasCapital = h.base.otrasRentas * est.idx.ipcAcum + h.interesDepositos;
    } else h.rentasCapital = (h.rentasCapital || 0) + h.interesExtra;
  }
}

// noticia «credito»: { nivel } de −1 a 2
export function noticiaCredito(est, n) { if (est.banco) est.banco.facilidad = Math.max(-1, Math.min(2, Math.round(n.nivel))); }

// al acabar el año: impagos, morosidad, balance y cuenta del banco
export function cerrarBanco(est, res) {
  const B = est.P.banco, b = est.banco; if (!b) return null;
  const F = h => h.factor;
  let morosos = 0, capitalMoroso = 0, conImpago = 0;
  est.hogares.forEach((h, i) => {
    const hip = h.vivienda.tenencia === "hipoteca" ? h.vivienda.hipoteca : null;
    if (!hip) { h.impagos = 0; return; }
    if (res[i] && res[i].dificultades) { h.impagos = (h.impagos || 0) + 1; conImpago += F(h); } else h.impagos = 0;
    if (h.impagos >= 2) { morosos += F(h); capitalMoroso += hip.capital * F(h); }
    const EJ = B.ejecucion; if (EJ && EJ.activa && h.impagos >= EJ.anios) h.ejecutar = est.anio;   // la fase 3 del año que viene ejecuta la hipoteca
  });
  const hips = est.hogares.filter(h => h.vivienda.tenencia === "hipoteca");
  const prestamosHogares = suma(hips, h => h.vivienda.hipoteca.capital * F(h));
  const CU = est.P.cuentas && est.P.cuentas.activa;
  // crédito a las empresas del pueblo [EST]. Contabilidad: es la suma de lo que debe cada empresa abierta (antes, una
  // cifra fija que seguía a los precios aunque la empresa hubiera cerrado)
  const prestamosEmpresas = CU ? suma(est.empresas, e => e.deuda || 0) : b.creditoEmpresas0 * est.nivel;
  const prestamos = prestamosHogares + prestamosEmpresas;
  const depositos = suma(est.hogares, h => Math.max(0, h.depositos) * F(h));
  const descubiertos = suma(est.hogares, h => Math.max(0, -h.depositos) * F(h));   // hogares que han gastado más de lo que tenían: deben al banco
  const interesesDescubiertos = suma(res || [], x => (x.intDesc || 0) * x.factor), interesesPolizas = est.cuentasEmpresasAnio?.intPolizas || 0;
  const interesesCobrados = suma(hips, h => (h.vivienda.hipoteca.intereses || 0) * F(h)) + prestamosEmpresas * (est.euriborAnterior + B.diferencialEmpresas + ((est.primaPrestamos && est.primaPrestamos.empresas) || 0)) + interesesDescubiertos + interesesPolizas;
  const pp = b.partePlazoHist ?? partePlazo(B, b.tipoPlazo);
  // contabilidad: lo pagado por los depósitos es la suma de lo que ha cobrado cada hogar (sobre su saldo al empezar el año)
  const interesesPagados = CU ? suma(est.hogares, h => (h.interesDepositos || 0) * F(h)) : depositos * (pp * b.tipoPlazo + (1 - pp) * B.tipoVista);
  const nuevas = hips.filter(h => h.vivienda.hipoteca.nueva === est.anio);
  const prestamosNuevos = suma(nuevas, h => h.vivienda.hipoteca.capital * F(h));
  // mora de las empresas: con el crédito para invertir, la deuda de las que llevan dos años o más con pérdidas (pieza 2);
  // sin él, la cifra fija de antes
  // (con un suelo: la morosidad normal del crédito a empresas en España, 2,9 %, que en un año sin crisis ya existe)
  const moraEmp = CU && B.creditoInversion?.activo ? Math.max(B.moraEmpresas * prestamosEmpresas, suma(est.empresas.filter(e => !e.cerrada && (e.aniosPerdidas || 0) >= 2), e => e.deuda || 0)) : B.moraEmpresas * prestamosEmpresas;
  const tasaMora = prestamos ? (capitalMoroso + moraEmp) / prestamos : 0;
  const prestamosNuevosEmpresas = est.cuentasEmpresasAnio?.prestamosNuevos || 0;
  // regla 7 del diseño: con la morosidad por encima del 5 %, el banco endurece un nivel el crédito el año siguiente
  b.bajaPorMora = tasaMora > B.umbralMora && b.facilidad > -1;
  const facilidadEsteAnio = b.facilidad;
  if (b.bajaPorMora) b.facilidad -= 1;
  Object.assign(b, { morosos, tasaMora });
  return {
    facilidad: facilidadEsteAnio, nombreCredito: NIVELES_CREDITO[String(facilidadEsteAnio)].nombre, facilidadSiguiente: b.facilidad, bajaPorMora: b.bajaPorMora,
    entrada: NIVELES_CREDITO[String(facilidadEsteAnio)].entrada, cuotaMax: NIVELES_CREDITO[String(facilidadEsteAnio)].cuotaMax,
    tipoPlazo: b.tipoPlazo, partePlazo: pp, tipoVista: b.tipoVistaHist ?? B.tipoVista, tipoHipotecaNueva: est.euribor + est.P.diferencialHipoteca + ((est.primaPrestamos && est.primaPrestamos.hogares) || 0),
    depositos, descubiertos, prestamos, prestamosHogares, prestamosEmpresas, prestamosNuevos, prestamosNuevosEmpresas, moraEmpresas: moraEmp, depositosCreados: prestamosNuevos, hipotecasNuevas: suma(nuevas, F),
    interesesCobrados, interesesPagados, margen: interesesCobrados - interesesPagados, interesesDescubiertos, interesesPolizas, empresasSinPoliza: est.cuentasEmpresasAnio?.sinCredito || [],
    hogaresConImpago: conImpago, morosos, capitalMoroso, tasaMora,
    interesesExtraHogares: suma(est.hogares, h => (h.interesExtra || 0) * F(h)),
  };
}
