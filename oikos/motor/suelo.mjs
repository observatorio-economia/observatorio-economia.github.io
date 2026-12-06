// El suelo y la renta (pieza 3; dosier de Fable de las cuatro piezas, § 3; decisiones de Jordi, 03/12: SA 4; el suelo que se
// recalifica es mitad de vecinos y mitad de gente de fuera; el abandono de campos sale solo; dos zonas de suelo urbano).
//   1. Suelo urbano. El precio de una vivienda nueva se parte en tres: obra, beneficio del promotor y suelo (el valor
//      residual de fase3.mjs, Orden ECO/805/2003). Dos zonas: junto a la estación y el resto. La obra cuesta lo mismo en las
//      dos; la diferencia de precio va entera al suelo (renta diferencial). Del alquiler, una parte paga el edificio (su
//      coste de reposición por un rendimiento normal) y el resto es renta de situación.
//   2. Recalificación. Cuando el pleno recalifica huerta (polígono), el dueño cobra la diferencia entre lo que vale como
//      solar y lo que valía como huerta. La mitad es de vecinos (los hogares de agricultores, a partes iguales) y la mitad
//      de gente de fuera. Lo paga quien compra el suelo, de fuera. En la contabilidad: fila «ventaSuelo», de fuera a hogares.
//   3. Huerta. Si la renta de los socios de la cooperativa cae por debajo de un umbral tres años seguidos, una parte de los
//      campos se abandona: la cooperativa confecciona menos y contrata menos en campaña. Sin sorteo.
// Cifras [EST] salvo que se diga otra cosa.
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

export const P_SUELO = {
  activo: true,
  primaEstacion: 0.15,        // la vivienda junto a la estación se vende un 15 % más cara [EST; VERIFICAR con el Catastro o tasaciones]
  rendimientoEdificio: 0.035, // rendimiento normal del capital del edificio, para separar la renta de situación del alquiler [EST]
  valorHuertaHa: 30000,       // lo que vale una hectárea de cítricos como huerta [EST del dosier de Fable; VERIFICAR con la Encuesta de Precios de la Tierra del Ministerio de Agricultura]
  valorSolarM2: 30,           // lo que vale un m² de suelo recalificado como urbanizable, antes de urbanizar (las cargas, 59 €/m², las paga quien compra) [EST; VERIFICAR]
  parteVecinos: 0.5,          // decisión de Jordi (03/12)
  umbralAbandono: 0.7,        // si la renta de los socios (idx.agro) baja de 0,7 tres años seguidos, se abandonan campos [EST]
  aniosAbandono: 3,
  parteAbandono: 0.10,        // cada año que sigue así se deja de cultivar el 10 % de lo que queda [EST]
  huertaHa: 200,
};

// cuenta del suelo urbano del año (se enseña; no mueve dinero)
export function sueloUrbano(est) {
  const S = est.P.suelo, V = est.viv, Pv = est.P.viv; if (!S || !S.activo || !V) return null;
  const nueva = Pv.primaObraNueva || 1, obra = Pv.costeObra * Pv.precioVivienda * nueva * est.nivel;
  const zona = (nombre, prima) => { const precio = V.precio * nueva * (1 + prima), beneficio = Pv.margenPromotor * precio, suelo = Math.max(0, precio - obra - beneficio);
    return { nombre, precio, obra, beneficio, suelo, parteSuelo: suelo / precio }; };
  const alquiler = est.hogares.filter(h => h.vivienda.tenencia === "alquiler" && h.vivienda.alquilerActual > 0);
  const alqMedio = alquiler.length ? suma(alquiler, h => h.vivienda.alquilerActual) / alquiler.length : 0;
  const edificio = Pv.costeObra * Pv.precioVivienda * est.nivel * S.rendimientoEdificio;
  return { zonas: [zona("Junto a la estación", S.primaEstacion), zona("Resto del pueblo", 0)], alquilerMedio: alqMedio, alquilerEdificio: Math.min(alqMedio, edificio), alquilerSituacion: Math.max(0, alqMedio - edificio) };
}

// al aprobar el polígono: la plusvalía del suelo recalificado
export function recalificar(est, hectareas) {
  const S = est.P.suelo; if (!S || !S.activo) return null;
  const m2 = hectareas * 10000, solar = S.valorSolarM2 * m2 * est.nivel, huerta = S.valorHuertaHa * hectareas * est.nivel;
  const plusvalia = Math.max(0, solar - huerta), aVecinos = plusvalia * S.parteVecinos;
  const agricultores = est.hogares.filter(h => h.personas.some(p => p.sector === "agricultura" && (p.situacion === "autonomo" || p.situacion === "pensionista" || p.edad >= 50)));
  const lista = agricultores.length ? agricultores : est.hogares.filter(h => h.personas.some(p => p.sector === "agricultura"));
  const porHogar = lista.length ? aVecinos / suma(lista, h => h.factor || 1) : 0;
  for (const h of lista) { h.depositos += porHogar; h.ventaSueloAnio = (h.ventaSueloAnio || 0) + porHogar; }
  est.suelo = est.suelo || {};
  est.suelo.recalificacion = { anio: est.anio, hectareas, valorHuerta: huerta, valorSolar: solar, plusvalia, aVecinos: lista.length ? aVecinos : 0, aFuera: plusvalia - (lista.length ? aVecinos : 0), hogares: lista.length };
  return est.suelo.recalificacion;
}

// cada año: abandono de campos si la renta de los socios sigue baja
export function pasoHuerta(est) {
  const S = est.P.suelo; if (!S || !S.activo) return null;
  const H = est.suelo = est.suelo || {}; H.ha = H.ha ?? (S.huertaHa - (est.poligono ? est.poligono.hectareas : 0)); H.abandonadas = H.abandonadas || 0;
  const agro = est.idx.agro ?? 1;
  H.aniosBajos = agro < S.umbralAbandono ? (H.aniosBajos || 0) + 1 : 0;
  let deja = 0;
  if (H.aniosBajos >= S.aniosAbandono && H.ha > 0) {
    deja = H.ha * S.parteAbandono; H.ha -= deja; H.abandonadas += deja;
    const coop = est.empresas.find(e => e.id === "coop");
    if (coop && !coop.cerrada) coop.pedidos *= 1 - S.parteAbandono;       // menos fruta: la cooperativa confecciona menos
  }
  H.dejaEsteAnio = deja;
  return { ha: H.ha, abandonadas: H.abandonadas, dejaEsteAnio: deja, aniosBajos: H.aniosBajos };
}
