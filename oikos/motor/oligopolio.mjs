// Oligopolio y monopolio de Oikos 2 (PROPUESTA de Fable, 30/11/2026). No forma parte de motor2/ ni lo modifica.
//   1) Gasolineras: Cournot con demanda lineal para dos o tres (o más) gasolineras, pacto de precios y regla de ruptura.
//   2) Supermercado: el precio de monopolio de manual frente al precio de la cadena.
// Devuelve cifras para «Datos y modelo» y piezas de noticia que el motor YA entiende (precioVenta, pedidos, clientes, precioFuera).
// Claves [M…]: fuentes del dosier (dosier-micro-fable-oikos-2026-11-30.md). [EST] estimación. [CÁLC] cuenta propia. [MOTOR] dato del motor.

// ================================================================ 1. GASOLINERAS
export const P_GAS = {
  precio: 1.60,              // € por litro, con impuestos: gasolina 95 en julio de 2026 (1,725 − 0,127) [M17, CÁLC]
  cv: 0.91,                  // coste del carburante y los impuestos por euro vendido [MOTOR: gasolinera.cv]. Margen de la estación: 14,4 c€/l [CÁLC]
  nRef: 2,                   // el precio de referencia es el de las dos gasolineras del pueblo, que compiten sin pactar (decisión de Jordi, 30/11, por voz)
  litrosEstacion: 3350190 / 1.60,   // litros al año de cada estación en la situación de referencia [MOTOR: ventas de la gasolinera, CÁLC]
  fijosEstacion: 170016 + 81200,    // personal y otros costes fijos de una estación atendida [MOTOR]
  ahorroAutomatica: 170016 / 3350190,   // una automática se ahorra el personal: 5,1 % del precio, 8,1 c€/l [MOTOR, CÁLC]
  probDeteccion: 0.15,       // probabilidad anual de que Competencia descubra el pacto [EST]
  multa: 0.05,               // multa, como parte de las ventas de un año [EST; el tope legal es el 10 %: Ley 15/2007, SIN ABRIR]
};
// demanda lineal p = a − b·Q, calibrada para que nRef estaciones en Cournot den el precio y los litros de referencia
export function demandaGas(P = P_GAS) {
  const c = P.cv * P.precio, margenRef = P.precio - c, a = c + (P.nRef + 1) * margenRef, Qref = P.nRef * P.litrosEstacion;
  const b = (a - P.precio) / Qref;
  return { a, b, c, margenRef, Qref, elasticidadRef: -(P.precio / Qref) / b };
}
function resultado(P, d, precio, litros, n) {
  const margen = precio - d.c;
  return { n, precio, margen, litrosTotal: litros * n, litros, ventas: precio * litros, bruto: margen * litros, beneficio: margen * litros - P.fijosEstacion,
    cambioPrecio: precio / P.precio - 1, cambioLitros: litros * n / d.Qref - 1 };
}
// n estaciones iguales que compiten en cantidades sin pactar
export function cournot(n, P = P_GAS) {
  const d = demandaGas(P), q = (d.a - d.c) / (d.b * (n + 1));
  return resultado(P, d, d.a - d.b * n * q, q, n);
}
// las n pactan: venden entre todas lo que vendería un monopolio y se lo reparten a partes iguales
export function pacto(n, P = P_GAS) {
  const d = demandaGas(P), Q = (d.a - d.c) / (2 * d.b);
  return resultado(P, d, d.a - d.b * Q, Q / n, n);
}
// una rompe el pacto: vende lo que más le conviene mientras las demás cumplen (ese año)
export function desvio(n, P = P_GAS) {
  const d = demandaGas(P), qm = (d.a - d.c) / (2 * d.b * n), q = (d.a - d.c - d.b * (n - 1) * qm) / (2 * d.b);
  const precio = d.a - d.b * ((n - 1) * qm + q);
  return { ...resultado(P, d, precio, q, n), litrosTotal: (n - 1) * qm + q, queCumple: resultado(P, d, precio, qm, n) };
}
// Paciencia mínima (factor de descuento) para que el pacto se sostenga con la amenaza de volver a Cournot para siempre.
// Sin Competencia: (n+1)² / ((n+1)² + 4n). Con Competencia, la multa esperada cada año resta valor al pacto.
export function pacienciaMinima(n, P = P_GAS, { conCompetencia = false } = {}) {
  const col = pacto(n, P), dev = desvio(n, P), nash = cournot(n, P);
  const multa = conCompetencia ? P.probDeteccion * P.multa * col.ventas : 0;
  if (col.bruto - multa <= nash.bruto) return { minima: Infinity, multaEsperada: multa, motivo: "el pacto no compensa la multa esperada" };
  return { minima: (dev.bruto - col.bruto + multa) / (dev.bruto - nash.bruto), multaEsperada: multa };
}
// ¿Se sostiene el pacto este año? paciencia = (probabilidad de que el negocio siga igual) / (1 + tipo de interés)
export function sePacta({ n, paciencia, conCompetencia = true, entraBajoCoste = false, descubierto = false }, P = P_GAS) {
  if (n < 2) return { pacto: false, motivo: "una sola gasolinera no necesita pactar" };
  if (descubierto) return { pacto: false, motivo: "Competencia ha descubierto el pacto", multa: P.multa * pacto(n, P).ventas };
  if (entraBajoCoste) return { pacto: false, motivo: "ha abierto una gasolinera que no entra en el pacto y vende más barato" };
  const m = pacienciaMinima(n, P, { conCompetencia });
  return paciencia >= m.minima ? { pacto: true, motivo: "a todas les compensa cumplir", minima: m.minima } : { pacto: false, motivo: m.motivo || "a cada una le compensa romperlo", minima: m.minima };
}
// Cournot con costes distintos (por ejemplo, tres atendidas y una automática): costes = lista de costes por litro
export function cournotCostes(costes, P = P_GAS) {
  const d = demandaGas(P), n = costes.length, S = costes.reduce((s, c) => s + c, 0), precio = (d.a + S) / (n + 1);
  return { precio, cambioPrecio: precio / P.precio - 1, litros: costes.map(c => Math.max(0, (precio - c) / d.b)), margenes: costes.map(c => precio - c) };
}
export function entradaAutomatica(nAtendidas, P = P_GAS) {
  const c = P.cv * P.precio, antes = cournot(nAtendidas, P), r = cournotCostes([...Array(nAtendidas).fill(c), c - P.ahorroAutomatica * P.precio], P);
  return { precioAntes: antes.precio, precio: r.precio, cambioPrecio: r.precio / antes.precio - 1, litrosAtendida: r.litros[0], cambioLitrosAtendida: r.litros[0] / antes.litros - 1, litrosAutomatica: r.litros[nAtendidas] };
}
// Piezas para el motor cuando las gasolineras pasan de una situación a otra (por ejemplo, de cournot(3) a pacto(3)).
// r = resumen del año del motor (est.historia[i]). La gasolinera del motor hace de «estación representativa».
export function piezasGasolinera(r, antes, despues, id = "gasolinera") {
  const e = r.empresas.find(x => x.id === id), dp = despues.precio / antes.precio - 1, dq = despues.litros / antes.litros - 1;
  const parteHogares = e.deHogares / r.gasto.porGrupo.transporte;      // lo que los hogares gastan en ella, sobre su gasto en transporte
  return [
    { tipo: "precioVenta", empresa: id, cambio: dp },                  // cobra más a clientes de paso y a empresas
    { tipo: "pedidos", empresa: id, cambio: dq },                      // y vende menos litros fuera…
    { tipo: "clientes", empresas: [id], cambio: dq, otros: dq, destino: "fuera" },   // …y en el pueblo
    { tipo: "precioFuera", grupo: "transporte", subida: dp * parteHogares },         // lo que notan los hogares en su cesta
  ];
}

// ================================================================ 2. EL SUPERMERCADO COMO MONOPOLIO DEL PUEBLO
export const P_SUPER = {
  cv: 0.755,                 // lo que paga por la mercancía, por euro vendido [MOTOR; rama 47.1: 74,4 %, M21]
  elasticidad: -2,           // sensibilidad de SUS ventas a SU precio: el vecino puede comprar fuera (el 55 % ya lo hace) [EST]
};
// Demanda lineal que pasa por el punto de hoy (precio 1, cantidad 1) con esa elasticidad. Precio que más beneficio da.
export function monopolio(P = P_SUPER) {
  const e = Math.abs(P.elasticidad), a = 1 + 1 / e, b = 1 / e, precio = (a + P.cv) / 2, cantidad = (a - precio) / b;
  const hoy = 1 - P.cv, despues = (precio - P.cv) * cantidad;
  return { precio, cambioPrecio: precio - 1, cantidad, cambioCantidad: cantidad - 1, margenBrutoHoy: hoy, cambioMargenBruto: despues / hoy - 1,
    perdidaClientes: 0.5 * (precio - 1) * (1 - cantidad),            // lo que pierden los clientes y no gana nadie (triángulo)
    elasticidadQueExplicaHoy: 1 / (1 - P.cv) };                      // con esta elasticidad, el precio de hoy YA sería el de monopolio
}
// Lo que dicen los estudios cuando abre un competidor cerca (cambio del precio de los que ya estaban) [M22]
export const ENTRADA_SUPER = [
  { donde: "Gran Canaria, entrada de Lidl (2010)", cambio: [0.056, 0.125], nota: "suben los productos que Lidl no vende, a menos de 1,5 km y de 0,5 km", abierta: true },
  { donde: "Chile (Lira y otros, 2007)", cambio: [-0.11, -0.07], abierta: false },
  { donde: "Japón (Abe y Kawaguchi, 2010)", cambio: [-0.031, -0.004], abierta: false },
  { donde: "Estados Unidos (Basker y Noel, 2009)", cambio: [-0.018, -0.005], abierta: false },
];
