// Motor 2 de Oikos, fase 6: medio ambiente con dinámica de sistemas. Propuesta de Fable (30/11/2026), enganchada al motor
// por Claude con las decisiones de Jordi (30/11, por voz): dos capas (pueblo y mundo); el marcador cuenta lo que se emite
// en el pueblo más la electricidad; huerta de 200 ha; la fábrica emite un tercio de la media de su rama; la DANA llega por
// los pedidos de l'Horta Sud; sin función de daño global; el clima llega por el guion de cada SA.
// Cada año lee el resumen del motor y devuelve
//   1) las emisiones del pueblo y el estado de cinco stocks, y
//   2) piezas que el motor entiende (precioFuera, costes, cosecha, ahorroLuzAyto) para el año siguiente.
// Claves [A…]: fuentes del dosier (dosier-medio-ambiente-fable-oikos-2026-11-30.md, § Fuentes). [EST] = estimación de Fable.
// [CÁLC] = cuenta propia con cifras de una fuente abierta.

// número con distribución normal, siempre el mismo para una semilla y un año (Box-Muller con un hash fijo)
function normalFija(semilla, anio) { const u = k => { let x = Math.sin((semilla + 1) * 12.9898 + (anio + 1) * 78.233 + k * 37.719) * 43758.5453; return Math.min(0.999999, Math.max(1e-6, x - Math.floor(x))); };
  return Math.sqrt(-2 * Math.log(u(1))) * Math.cos(2 * Math.PI * u(2)); }

export const P_AMB = {
  // --- B. Emisiones directas de las empresas: gramos de CO2e por euro de valor añadido (España, 2023, precios corrientes) [A14]
  // Son emisiones propias de cada rama (alcance 1). La electricidad que compran va aparte.
  intensidad: {
    fabrica: 61,      // C17 papel y cartón: 184 g/€ incluye las papeleras. Una fábrica de cajas que compra el papel hecho, un tercio (decisión de Jordi, 30/11) [EST]
    bolleria: 28.3,   // C10-C12 alimentación
    alu: 13.8,        // C25 productos metálicos (no C24, que es la metalurgia del aluminio: 227 g/€)
    logis: 159,       // mitad transporte por carretera (H49: 300) y mitad almacén (H52: 18,2) [EST el reparto]
    coop: 19.1,       // G46 comercio al por mayor (el almacén; el campo va en «huerta»)
    constr: 18.2,     // F construcción
    resid: 21.3,      // Q87-Q88 residencias
    banco: 2.3,       // K
  },
  intensidadSector: { comercio: 16.4, hosteleria: 16.3, servicios: 5.2, sanidad: 21.3, industria: 97.5, transporte: 236, construccion: 18.2, agroalmacen: 19.1 },
  // --- Huerta: cítricos del término
  huertaHa: 200,              // hectáreas de cítricos del término [EST: decisión 3 de Jordi]
  rendimiento: 25,            // toneladas por hectárea en un año normal [EST]
  huellaCampo: 0.28,          // kg CO2e por kg de naranja en el campo, cultivo convencional (0,82 kg/kg hasta el centro de distribución europeo) [A19, CÁLC]
  // --- Hogares
  hogarTransporte: 0.552,     // kg CO2 por euro (del año 1) gastado en transporte. Sale de 1,03 t por persona y año [A13, A14, CÁLC]
  hogarCalor: 0.328,          // kg CO2 por euro (del año 1) gastado en energía: calefacción, agua caliente y cocina con gas o gasóleo. 0,29 t por persona [A13, A14, CÁLC]
  kWhHogar: 3500,             // electricidad por hogar y año [EST]
  kWhPorEuroVA: 0.10,         // electricidad de las empresas por euro de valor añadido [EST]
  electricidad: 0.108,        // kg CO2e por kWh generado en España en 2025 [A16]
  // --- Precio del CO2 (ETS2: carburantes y calefacción, desde 2028) [A24, A25]
  kgLitro: { gasolina: 2.37, gasoleo: 2.68 },   // [A15, CÁLC]
  // --- Stock 4: equipos (coches, calderas, maquinaria). Se renuevan despacio
  limpio0: 0.03,              // parte de los equipos que ya no quema combustible el año 1 [EST]
  vidaEquipos: 14,            // años: cada año se cambia 1/14 [EST]
  parteLimpiaBase: 0.12,      // de lo que se cambia, la parte que pasa a eléctrico sin precio del CO2 ni ayudas [EST]
  parteLimpiaPorEuro: 0.004,  // y lo que sube por cada €/t de precio del CO2 [EST]
  // --- Placas solares
  kWhPorKWp: 1592,            // producción anual en l'Horta Nord, 39,55° N, 0,35° O, pérdidas del 14 % [A17]
  costeKWp: 1300, precioKWh: 0.15, vidaPlacas: 25,   // [EST]
  // --- Stocks 2 y 3: agua de riego y arbolado
  capacidadReserva: 2,        // el sistema guarda el riego de dos años normales [EST]
  reserva0: 0.6,              // reserva de partida, como parte de la capacidad [EST]
  // «endogeno» (decisión de Jordi, 03/12: «hace caso al motor, que es el que marca los ritmos endógenos»): sin tendencia fija;
  // el agua sale del embalse (stock), de lo que llueve cada año (con su variación de un año a otro, con semilla fija) y de lo
  // que se riega (las hectáreas que se cultivan). Las tendencias del Plan Hidrológico del Júcar quedan para los guiones.
  tendenciaAportacion: { endogeno: 0, bajo: -0.002, medio: -0.004, alto: -0.006 },
  // variación de la aportación de un año a otro (desviación típica) [EST; VERIFICAR con la serie de aportaciones del Turia de
  // la Confederación Hidrográfica del Júcar]. Solo en el escenario «endogeno»; con semilla fija: el mismo pueblo, la misma lluvia
  variabilidadAportacion: 0.20, semillaAgua: 7,
  // en el escenario «endogeno», lo que llega de media frente a lo que se pide: sistema Turia, asignación agraria del plan
  // (439 hm³) entre la demanda agraria (471 hm³) = 0,93 (Plan Hidrológico del Júcar 2022-2027, Memoria, tablas 29 y 32;
  // abierto por Fable el 03/12) [CÁLC]
  aportacionMedia: 0.93,   // caída anual de las aportaciones. El Júcar: −11 % en 2010-2040, −24 % en 2040-2070 y −36 % en 2070-2100 [A20]
  umbralRestriccion: 0.4,     // por debajo de esta reserva se recorta la dotación [EST]
  sensCosecha: 0.4,           // con la mitad de agua todo el año, un 20 % menos de cosecha (clementina, Moncada, 1995-1998) [A21]
  danoArbolado: 0.5,          // por debajo de media dotación el árbol se daña: pérdida de arbolado por punto que falta [EST]
  recuperacionArbolado: 0.2,  // cada año se recupera un 20 % de lo perdido: un árbol nuevo tarda años en producir [EST]
  // --- Calor y trabajo al aire libre (RD-ley 4/2023: con aviso naranja o rojo hay que adaptar la jornada) [A30]
  diasLaborables: 220, perdidaPorDiaAviso: 0.3,   // parte de la jornada que se pierde un día con aviso [EST]
  parteAireLibre: { constr: 0.6, coop: 0.3 },     // parte del trabajo que se hace al aire libre [EST]
  // --- Lo global (para la pantalla de «lo local y lo global») [A1, A2]
  tcre: 0.45e-12,             // °C por tonelada de CO2 (0,45 °C por 1.000 GtCO2; rango probable 0,27-0,63)
  emisionesMundo: 42e9,       // t de CO2 al año (2024)
  presupuesto15: 130e9,       // t de CO2 que quedaban a principios de 2025 para 1,5 °C con un 50 % de probabilidad
};

const suma = (xs, f) => xs.reduce((t, x) => t + f(x), 0);
const entre = (x, a, b) => Math.min(b, Math.max(a, x));

export function crearAmbiente({ escenario = "medio", parametros = {} } = {}) {
  const P = { ...P_AMB, ...parametros };
  return {
    P, escenario, anio: 0,
    acumuladas: 0,                 // stock 1: emisiones acumuladas del pueblo, t CO2e
    reserva: P.reserva0,           // stock 2: agua embalsada para riego (0-1)
    arbolado: 1,                   // stock 3: salud del arbolado (0-1)
    limpio: P.limpio0,             // stock 4: parte de los equipos que no quema combustible (0-1)
    kWp: 0,                        // stock 4b: placas instaladas
    precioCO2: 0,                  // €/t sobre carburantes y calefacción
    cosechaAnt: 1, costeCalorAnt: {}, pendientes: [], historia: [],
  };
}

// Emisiones del año, en toneladas de CO2e, a partir del resumen del motor (r = est.historia[i])
export function emisiones(amb, r) {
  const P = amb.P, real = 1 / r.nivel, fosil = (1 - amb.limpio) / (1 - P.limpio0);
  const porEmpresa = r.empresas.map(e => {
    const g = P.intensidad[e.id] ?? P.intensidadSector[e.sector] ?? (e.mercado === "bares" ? 16.3 : e.mercado === "servicios" ? 5.2 : 16.4);
    return { id: e.id, t: Math.max(0, e.va) * real * g * fosil / 1e6 };
  });
  const empresas = suma(porEmpresa, x => x.t);
  const huerta = P.huertaHa * P.rendimiento * amb.cosechaAnt * P.huellaCampo;          // t fruta × kg/kg = t CO2e
  const q = g => r.gasto.porGrupo[g] / r.precios[g];                                   // gasto a precios del año 1
  const transporte = q("transporte") * P.hogarTransporte * fosil / 1e3;
  const calor = q("energia") * P.hogarCalor * fosil / 1e3;
  const vaTotal = suma(r.empresas, e => Math.max(0, e.va)) * real;
  const kWh = r.pueblo.hogares * P.kWhHogar + vaTotal * P.kWhPorEuroVA
    + (amb.limpio - P.limpio0) * (transporte + calor) / Math.max(fosil, 0.01) * 1e3 / 0.25 * 0.3;   // lo electrificado gasta ~0,3 kWh por cada 0,25 kg que evita [EST]
  const solar = (amb.kWp + (amb.kWpHogares || 0)) * P.kWhPorKWp;
  const electricidad = Math.max(0, kWh - solar) * P.electricidad / 1e3;
  const total = empresas + huerta + transporte + calor + electricidad;
  return { total, empresas, huerta, transporte, calor, electricidad, kWh, solar, porHabitante: total / r.pueblo.habitantes, porEmpresa };
}

// Un año del módulo. Recibe el resumen del motor de ESE año y las noticias y acuerdos ambientales.
// Noticias propias:  { tipo: "sequia", aportacion }       aportación del año, 1 = normal (0,5 = la mitad)
//                    { tipo: "olaCalor", diasAviso }      días laborables con aviso naranja o rojo
//                    { tipo: "precioCO2", valor }         €/t sobre carburantes y calefacción (ETS2)
//                    { tipo: "dana", clientes: { empresa: parte }, obra }   la aplica el motor (pedidos de l'Horta Sud)
// Acuerdos del pleno: { placasKWp, comunidadEnergetica: { kWp, hogares }, ayudaLimpios (0-1), riegoEficiente (0-1) }
// Devuelve { informe, piezas }: «piezas» son noticias que el motor ya entiende, para pasarle el AÑO SIGUIENTE.
export function pasoAmbiente(amb, r, { noticias = [], acuerdos = {} } = {}) {
  const P = amb.P, piezas = [...amb.pendientes]; amb.pendientes = []; amb.anio += 1;   // lo que hay que deshacer del año anterior
  const n = t => noticias.find(x => x.tipo === t);

  // --- precio del CO2: sube el precio de fuera de la energía y del transporte (el motor ya sabe pasarlo a los hogares)
  const co2 = n("precioCO2");
  if (co2) {
    const d = co2.valor - amb.precioCO2; amb.precioCO2 = co2.valor;
    piezas.push({ tipo: "precioFuera", grupo: "energia", subida: d * P.hogarCalor / 1e3, sinCarburante: true });
    piezas.push({ tipo: "precioFuera", grupo: "transporte", subida: d * P.hogarTransporte / 1e3 });
    for (const [id, g] of Object.entries(P.intensidad)) {
      const e = r.empresas.find(x => x.id === id); if (!e || !e.ventas) continue;
      piezas.push({ tipo: "costes", empresa: id, cv: d * g / 1e6 * e.va / e.ventas });       // € de CO2 por € vendido
    }
  }

  // --- stock 4: los equipos se renuevan despacio; el precio del CO2 y las ayudas cambian lo que se compra
  const parteLimpia = entre(P.parteLimpiaBase + P.parteLimpiaPorEuro * amb.precioCO2 + (acuerdos.ayudaLimpios || 0), 0, 1);
  amb.limpio += (1 - amb.limpio) / P.vidaEquipos * parteLimpia;
  amb.kWp = amb.kWp * (1 - 1 / P.vidaPlacas) + (acuerdos.placasKWp || 0);
  // el ayuntamiento ahorra en la luz de sus edificios lo que producen sus placas (euros del año 1; el motor los pone al día)
  if (amb.kWp > 0) piezas.push({ tipo: "ahorroLuzAyto", euros: amb.kWp * P.kWhPorKWp * P.precioKWh });
  // comunidad energética: placas compartidas con los hogares de menos renta, que ahorran en su factura de la luz
  const ce = acuerdos.comunidadEnergetica;
  if (ce) { amb.kWpHogares = (amb.kWpHogares || 0) + ce.kWp; amb.hogaresCE = Math.max(amb.hogaresCE || 0, ce.hogares); }
  if (amb.kWpHogares > 0) { amb.kWpHogares *= 1 - 1 / P.vidaPlacas; piezas.push({ tipo: "ahorroLuzHogares", hogares: amb.hogaresCE, euros: amb.kWpHogares * P.kWhPorKWp * P.precioKWh / amb.hogaresCE }); }

  // --- stock 2: agua. Entra la aportación del año (con su tendencia) y sale el riego
  const tendencia = 1 + P.tendenciaAportacion[amb.escenario] * amb.anio;
  const lluvia = amb.escenario === "endogeno" ? P.aportacionMedia * Math.max(0.4, 1 + P.variabilidadAportacion * normalFija(P.semillaAgua, amb.anio)) : 1;
  const aportacion = (n("sequia")?.aportacion ?? 1) * tendencia * lluvia;
  // lo que se riega: menos si hay goteo y si hay menos hectáreas cultivadas (campos abandonados o recalificados, suelo.mjs)
  const haParte = r.suelo?.huerta?.ha != null ? r.suelo.huerta.ha / P.huertaHa : 1;
  const demanda = (1 - 0.3 * (acuerdos.riegoEficiente || 0)) * haParte;       // el goteo ahorra hasta un 30 % [EST]
  const dotacion = amb.reserva >= P.umbralRestriccion ? 1 : entre(0.3 + 0.7 * amb.reserva / P.umbralRestriccion, 0.3, 1);
  amb.reserva = entre(amb.reserva + (aportacion - demanda * dotacion) / P.capacidadReserva, 0, 1);

  // --- stock 3: arbolado. Con poca agua se pierde cosecha; con muy poca, se pierde árbol, que tarda en volver
  if (dotacion < 0.5) amb.arbolado -= P.danoArbolado * (0.5 - dotacion);
  amb.arbolado += P.recuperacionArbolado * (1 - amb.arbolado);
  const calor = n("olaCalor")?.diasAviso || 0;
  const cosecha = amb.arbolado * (1 - P.sensCosecha * (1 - dotacion)) * (1 - 0.002 * calor);   // 0,2 % por día de aviso [EST]
  if (Math.abs(cosecha / amb.cosechaAnt - 1) > 1e-9) piezas.push({ tipo: "cosecha", nivel: cosecha, cambio: cosecha / amb.cosechaAnt - 1 });   // la cooperativa vende la cosecha y los socios cobran según ella

  // --- calor y trabajo al aire libre: sube el coste por unidad ese año y vuelve al siguiente
  for (const [id, parte] of Object.entries(P.parteAireLibre)) {
    const e = r.empresas.find(x => x.id === id); if (!e || !e.ventas) continue;
    const sube = calor / P.diasLaborables * P.perdidaPorDiaAviso * parte * e.personal / e.ventas, antes = amb.costeCalorAnt[id] || 0;
    if (Math.abs(sube - antes) > 1e-9) piezas.push({ tipo: "costes", empresa: id, cv: sube - antes });
    amb.costeCalorAnt[id] = sube;
  }

  // --- DANA: la aplica el motor el mismo año, por los pedidos de los clientes de l'Horta Sud (decisión de Jordi, 30/11)

  // --- stock 1: emisiones (con los stocks ya actualizados)
  const em = emisiones(amb, r); amb.acumuladas += em.total; amb.cosechaAnt = cosecha;
  const informe = {
    anio: amb.anio, emisiones: em, acumuladas: amb.acumuladas, reserva: amb.reserva, dotacion, arbolado: amb.arbolado, cosecha,
    limpio: amb.limpio, kWp: amb.kWp, precioCO2: amb.precioCO2,
    costeCO2Hogares: amb.precioCO2 * (em.transporte + em.calor),                          // € al año
    costeCO2PorHogar: amb.precioCO2 * (em.transporte + em.calor) / r.pueblo.hogares,
    ahorroSolar: Math.min(em.solar, em.kWh) * P.precioKWh,
    global: { parteDelMundo: em.total / P.emisionesMundo, gradosPorAnio: em.total * P.tcre, aniosDePresupuesto: P.presupuesto15 / P.emisionesMundo },
  };
  amb.historia.push(informe);
  return { informe, piezas };
}
