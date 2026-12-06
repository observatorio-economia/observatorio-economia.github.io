// Motor 2 de Oikos · el turismo dentro del pueblo (prototipo de Fable, 05/12/2026). Apagado de partida:
// parametros: { turismoLocal: { activa: true } } lo enciende. Con él encendido y sin noticias, el motor da lo mismo.
//
// Lo que ya hace la fase 3 (vivienda): el turismo de València sube el alquiler de referencia y algún piso junto a la estación
// pasa a turístico. Lo que falta, y pone esta capa:
//   1. lo que gastan los visitantes en los bares y las tiendas del pueblo (dinero que entra de fuera);
//   2. el alquiler de los locales, que sube con el de las viviendas: lo pagan todos los locales alquilados, vendan o no a los
//      visitantes. Es lo que cambia el comercio: los bares cobran más y las tiendas de barrio solo pagan más;
//   3. un hostal o un bloque de apartamentos turísticos, por noticia.
// La capa no mueve dinero por su cuenta: usa «otros clientes» (ventas a gente de fuera; fila «otrosClientes» de la
// contabilidad, del resto del mundo a las empresas) y los costes fijos de cada local.
// El ingreso de los pisos turísticos es de sus dueños, que no son vecinos (fase 3): sale del pueblo y aquí no se apunta.
export const P_TURISMO = {
  activa: false,
  plazasPorVivienda: 4,        // València ciudad, 3,9; Comunitat, 5,2 (INE, agosto de 2020) [S9]
  ocupacion: 0.45,             // parte de las noches del año con gente [EST; VERIFICAR con la encuesta de apartamentos turísticos del INE]
  gastoDiaPueblo: 35,          // € por persona y día que se quedan en bares y tiendas del pueblo [EST; VERIFICAR con Egatur]
  reparto: { bares: 0.55, alimentacion: 0.30, comercio: 0.15 },   // dónde lo gastan [EST]
  // alquiler de los locales: parte de los costes fijos de un local alquilado que es alquiler [EST], y cuánto sigue al de las viviendas
  alquilerEnFijos: 0, sigueVivienda: 1,   // apagado de partida (0). Para probarlo, 0,35 [EST]: ver el dosier, § 2.5
  excursionistas: 0,           // visitantes de un día al año (sin noticia, ninguno)
  gastoExcursionista: 18,      // € por visita en el pueblo [EST]
};

const clon = x => JSON.parse(JSON.stringify(x));
export function crearTurismo(par = {}) { return { P: { ...clon(P_TURISMO), ...clon(par) }, puesto: {}, refAnt: null, plazasExtra: 0, excursionistas: par.excursionistas || 0, historia: [] }; }

// Noticias propias:
//   { tipo: "visitantes", excursionistas: 20000 }       visitantes de un día más al año (una ruta, una feria, la playa cerca)
//   { tipo: "alojamiento", plazas: 60 }                 abre un hostal o un bloque de apartamentos turísticos (dueño de fuera)
// Se llama cada año antes de las noticias. Lee las viviendas turísticas y el alquiler de la fase 3 del año pasado.
export function pasoTurismo(est, noticias = []) {
  const T = est.tur; if (!T || !est.viv) return [];
  const P = T.P, V = est.viv;
  for (const n of noticias) {
    if (n.tipo === "visitantes") T.excursionistas += n.excursionistas || 0;
    if (n.tipo === "alojamiento") T.plazasExtra += n.plazas || 0;
  }
  // 1. gasto de los visitantes, en euros del año 1 (el motor lo pone al día con los precios)
  const base = (V.turisticas0 ?? (V.turisticas0 = V.turisticas)) * P.plazasPorVivienda;     // lo que ya había el año 1 está en las cuentas de partida
  const plazas = V.turisticas * P.plazasPorVivienda + T.plazasExtra;
  const gasto = (plazas - base) * P.ocupacion * 365 * P.gastoDiaPueblo + T.excursionistas * P.gastoExcursionista;
  for (const [mid, parte] of Object.entries(P.reparto)) {
    const m = (est.mercados || []).find(x => x.id === mid); if (!m) continue;
    const es = m.empresas.map(id => est.empresas.find(e => e.id === id)).filter(e => e && !e.cerrada);
    const tot = es.reduce((a, e) => a + (e.q0 || e.ventas || 0), 0); if (!tot) continue;
    for (const e of es) {
      const nuevo = gasto * parte * (e.q0 || e.ventas || 0) / tot, antes = T.puesto[e.id] || 0;
      e.otrosClientes0 += nuevo - antes; T.puesto[e.id] = nuevo;
    }
  }
  // 2. alquiler de los locales: sigue al alquiler de referencia de las viviendas, en lo que sube más que los precios
  const ref = V.refIdx / est.nivel;
  if (T.refAnt != null && P.alquilerEnFijos > 0) {
    const d = ref / T.refAnt - 1;
    if (Math.abs(d) > 1e-12) for (const e of est.empresas) if (!e.cerrada && e.localPropio === false && e.mercado) e.cf *= 1 + P.alquilerEnFijos * P.sigueVivienda * d;
  }
  T.refAnt = ref;
  T.anio = { plazas, gastoVisitantes: gasto * est.nivel, excursionistas: T.excursionistas, alquilerLocales: ref };
  return [];
}

export function informeTurismo(est, r) {
  const T = est.tur; if (!T) return null;
  const merc = id => r.empresas.filter(e => e.mercado === id && !e.cerrada);
  const inf = { anio: r.anio, ...(T.anio || {}), turisticas: est.viv ? est.viv.turisticas : 0,
    bares: { locales: merc("bares").length, ventas: merc("bares").reduce((a, e) => a + e.ventas, 0), empleo: merc("bares").reduce((a, e) => a + e.empleo, 0) },
    tiendas: { locales: merc("alimentacion").length + merc("comercio").length, ventas: [...merc("alimentacion"), ...merc("comercio")].reduce((a, e) => a + e.ventas, 0) } };
  T.historia.push(inf);
  return inf;
}
