// PROTOTIPO de Fable (05/12/2026): la deuda pública en tres niveles (Estado, Generalitat y ayuntamiento).
// Encargo: encargo-fable-oikos-crisis-deuda-multinivel-2026-12-05.md. Dosier: ../dosier-crisis-deuda-multinivel-fable-oikos-2026-12-05.md
//
// Idea. El pueblo no es un país pequeño: lo que sus vecinos pagan y reciben del Estado no es el déficit del Estado. Por eso
// la deuda del Estado y la de la Generalitat NO se sacan de la columna G de la matriz del pueblo. Van en una cuenta aparte
// («cuenta satélite»), en proporción a lo que se produce en España y en la Comunitat (tanto por uno del PIB), con su propia
// identidad stock-flujo:   deuda(t) = deuda(t−1) · (1 + tipo) / (1 + crecimiento) − saldo primario + ajustes
// Lo que une la cuenta satélite con el pueblo son SEIS CABLES hacia el pueblo, todos con contabilidad:
//   1. sueldos públicos (est.idx.salPub)                 4. transferencias al ayuntamiento (PIE y Generalitat)
//   2. plantillas de la Generalitat en el pueblo         5. facturas que la Generalitat paga tarde (saldo nuevo: pendiente de cobro)
//   3. pensiones e IVA (noticias que ya existen)         6. mantenimiento que no se hace: deterioro que se acumula
// y uno de vuelta hacia fuera: 7. el recorte de todos a la vez baja la demanda de la comarca (noticia «ciclo» del reloj).
// Apagada (P.fiscal.activa = false) el motor da exactamente lo de siempre.
//
// Etiquetas: [D n] dato abierto hoy (ver el dosier) · [CÁLC] cuenta mía con esos datos · [EST] estimación sin fuente
// directa · [VERIFICAR] sin comprobar.
import { aParo } from "./fase2.mjs";
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
const acotar = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- la historia real, 2005-2025
// Eurostat, gov_10dd_edpt1 (bajado el 05/12/2026) [D1]: deuda y saldo de las Administraciones Públicas de España, % del PIB.
const DEUDA_ES = { 2005: 42.4, 2006: 39.0, 2007: 35.7, 2008: 39.6, 2009: 53.1, 2010: 60.3, 2011: 69.5, 2012: 89.6, 2013: 100.0, 2014: 104.4, 2015: 102.5, 2016: 102.0,
  2017: 101.2, 2018: 99.8, 2019: 97.7, 2020: 119.3, 2021: 115.7, 2022: 109.3, 2023: 105.3, 2024: 101.4, 2025: 100.5 };
const SALDO_ES = { 2005: 1.2, 2006: 2.1, 2007: 1.9, 2008: -4.6, 2009: -11.2, 2010: -9.5, 2011: -9.7, 2012: -11.5, 2013: -7.5, 2014: -6.0, 2015: -5.3, 2016: -4.2,
  2017: -3.1, 2018: -2.6, 2019: -3.1, 2020: -9.9, 2021: -6.7, 2022: -4.6, 2023: -3.3, 2024: -3.2, 2025: -2.4 };
// saldo de las comunidades autónomas y de las corporaciones locales, % del PIB de España (misma tabla) [D1]
const SALDO_CCAA = { 2005: -0.3, 2006: -0.1, 2007: -0.3, 2008: -1.7, 2009: -2.0, 2010: -3.8, 2011: -5.1, 2012: -2.0, 2013: -1.6, 2014: -1.8, 2015: -1.7, 2016: -0.8,
  2017: -0.3, 2018: -0.3, 2019: -0.6, 2020: -0.2, 2021: 0.0, 2022: -1.1, 2023: -0.8, 2024: -0.2, 2025: -0.4 };
const SALDO_LOCAL = { 2005: -0.1, 2006: 0.1, 2007: -0.3, 2008: -0.5, 2009: -0.6, 2010: -0.7, 2011: -0.8, 2012: 0.3, 2013: 0.6, 2014: 0.5, 2015: 0.4, 2016: 0.6,
  2017: 0.6, 2018: 0.5, 2019: 0.3, 2020: 0.2, 2021: 0.3, 2022: -0.1, 2023: 0.0, 2024: 0.5, 2025: 0.3 };
const DEUDA_LOCAL = { 2005: 2.8, 2006: 2.7, 2007: 2.7, 2008: 2.9, 2009: 3.2, 2010: 3.3, 2011: 3.4, 2012: 4.2, 2013: 4.1, 2014: 3.7, 2015: 3.2, 2016: 2.9, 2017: 2.5,
  2018: 2.1, 2019: 1.9, 2020: 1.9, 2021: 1.8, 2022: 1.7, 2023: 1.6, 2024: 1.4, 2025: 1.2 };
// intereses pagados por las Administraciones Públicas, % del PIB (Eurostat, gov_10a_main, D41PAY) [D2]
const INTERESES_ES = { 2007: 1.6, 2008: 1.6, 2009: 1.7, 2010: 1.9, 2011: 2.5, 2012: 3.0, 2013: 3.6, 2014: 3.5, 2015: 3.1, 2016: 2.8, 2017: 2.5, 2018: 2.4, 2019: 2.3,
  2020: 2.2, 2021: 2.1, 2022: 2.3, 2023: 2.4, 2024: 2.4, 2025: 2.4 };
// rendimiento de la deuda a diez años, media del año, % (Eurostat, irt_lt_mcby_a) [D3]: España y Alemania. La prima de riesgo
// es la diferencia. Es la MEDIA del año: el máximo diario de julio de 2012 fue mucho mayor (rentabilidad del 7,5 % [D4])
const BONO_ES = { 2005: 3.39, 2006: 3.78, 2007: 4.31, 2008: 4.37, 2009: 3.98, 2010: 4.25, 2011: 5.44, 2012: 5.85, 2013: 4.56, 2014: 2.72, 2015: 1.73, 2016: 1.39,
  2017: 1.56, 2018: 1.42, 2019: 0.66, 2020: 0.38, 2021: 0.35, 2022: 2.18, 2023: 3.48, 2024: 3.15, 2025: 3.21 };
const BONO_DE = { 2005: 3.35, 2006: 3.76, 2007: 4.22, 2008: 3.98, 2009: 3.22, 2010: 2.74, 2011: 2.61, 2012: 1.50, 2013: 1.57, 2014: 1.16, 2015: 0.50, 2016: 0.09,
  2017: 0.32, 2018: 0.40, 2019: -0.25, 2020: -0.51, 2021: -0.37, 2022: 1.14, 2023: 2.43, 2024: 2.32, 2025: 2.59 };
// deuda de la Generalitat Valenciana, % del PIB de la Comunitat (Banco de España, Boletín Estadístico, cuadro 13.10) [D5].
// La serie abierta empieza en 2009; 2005-2008 [VERIFICAR con la serie histórica del Banco de España]
const DEUDA_GV = { 2005: null, 2006: null, 2007: null, 2008: null, 2009: 15.8, 2010: 19.7, 2011: 21.8, 2012: 31.4, 2013: 34.1, 2014: 38.5, 2015: 41.5, 2016: 42.9,
  2017: 42.5, 2018: 41.8, 2019: 41.5, 2020: 47.9, 2021: 46.2, 2022: 43.1, 2023: 41.6, 2024: 40.6, 2025: 40.7 };
// inversión (formación bruta de capital fijo) de comunidades autónomas y corporaciones locales, % del PIB (Eurostat,
// gov_10a_main, P51G, S1312 + S1313) [D2]. El mantenimiento del año es esa inversión entre la de un año normal
const INVERSION_TERR = { 2007: 3.3, 2008: 3.2, 2009: 3.6, 2010: 3.3, 2011: 2.5, 2012: 1.7, 2013: 1.5, 2014: 1.5, 2015: 1.8, 2016: 1.4, 2017: 1.4, 2018: 1.5, 2019: 1.5,
  2020: 1.7, 2021: 1.9, 2022: 1.8, 2023: 2.1, 2024: 2.0, 2025: 2.0 };
// días que tarda la Generalitat en pagar. 2012: 181 días, la media de las comunidades autónomas a 31/12/2012; 2014: 58 días,
// la media de enero a noviembre (Banco de España, Documento Ocasional 1501, p. 11) [D6]. La Generalitat pagaba más tarde que
// la media [VERIFICAR con la Sindicatura de Comptes]. Los demás años, [EST] por interpolación
const PMP_GV = { 2008: 60, 2009: 90, 2010: 120, 2011: 160, 2012: 181, 2013: 120, 2014: 58, 2015: 50, 2016: 45, 2017: 40, 2018: 35 };

export const HIST_FISCAL = { DEUDA_ES, SALDO_ES, SALDO_CCAA, SALDO_LOCAL, DEUDA_LOCAL, INTERESES_ES, BONO_ES, BONO_DE, DEUDA_GV, INVERSION_TERR, PMP_GV };

// ---------------------------------------------------------------- parámetros
export const P_FISCAL = {
  activa: false,
  // --- partida de la cuenta satélite (2025) ---
  estado: {
    deuda: 1.005,            // deuda de las Administraciones Públicas, 100,5 % del PIB en 2025 [D1]
    tipoMedio: 0.024,        // intereses 2,4 % del PIB entre deuda 100,5 % [D1, D2] [CÁLC]
    primario0: 0.0,          // saldo primario de partida: saldo −2,4 % más intereses 2,4 % [CÁLC]
    ciclo: 0.6,              // lo que cambia el saldo por cada punto de brecha de España: semielasticidad de la Comisión Europea, 0,539 (2014, cotejada en el barrido T3) y 0,597 (2019) [VERIFICAR el 0,597]
    vidaMedia: 8,            // años que tarda en renovarse la deuda: el tipo medio se acerca al nuevo 1/8 al año [EST; VERIFICAR con el Tesoro]
    plazo: 0.01,             // lo que paga de más un bono a diez años sobre el euríbor, sin prima [EST]
  },
  gv: {
    deuda: 0.407,            // deuda de la Generalitat, 40,7 % del PIB de la Comunitat en 2025 [D5]
    tipoMedio: 0.02,         // [EST: casi toda su deuda es con el Estado, al coste del Tesoro; VERIFICAR]
    primario0: -0.004,       // saldo primario de partida [EST]; saldo total ≈ −1,2 % del PIB de la Comunitat [VERIFICAR con la IGAE]
    ciclo: 0.15,             // [EST]
    infrafinanciacion: 0.009,// lo que le falta cada año frente a la media: 178 € por habitante ajustado en 2014 (1.997 frente a 2.175 [D7]) por unos 4,9 millones de habitantes ajustados ≈ 870 M€ ≈ 0,9 % del PIB de la Comunitat [CÁLC; VERIFICAR el PIB y la población ajustada]
    objetivo: -0.001,        // objetivo de déficit que le fija el Estado [EST: −0,1 % en 2025; VERIFICAR]
    compras: 0.045,          // lo que compra a proveedores en un año (bienes, servicios, conciertos, farmacia), % del PIB de la Comunitat [EST]
    pmpNormal: 30,           // plazo legal de pago, en días
  },
  // --- mercado (solo en el modo libre; en el modo historia se usa la prima real) ---
  prima: {
    porDeuda: 0.095,         // puntos de prima por cada punto de deuda por encima del 60 % [CÁLC con 2010-2012 y 2019; ver el dosier, § 2.3]
    porDeficit: 0.25,        // puntos de prima por cada punto de déficit por encima del 3 % [CÁLC]
    sinMirar: 0.2,           // antes de una crisis los mercados casi no distinguen (2005-2008: prima por debajo de 0,4 puntos con la misma regla) [D3, D8]
    respaldo: 0.25,          // con el banco central detrás queda la cuarta parte (2019: 0,9 puntos con deuda del 97,7 %) [CÁLC con D3]
    inercia: 0.5,            // el miedo de un año pesa en el siguiente [EST]
    panico: 0.6,             // lo que añade el miedo por cada punto de prima por encima del umbral [EST; De Grauwe y Ji, D8, miden que existe, no este valor]
    umbral: 0.02,
    cierraMercado: 0.06,     // con una prima media del año por encima de 6 puntos, el Estado no puede emitir [EST]
  },
  // pensiones que siguen al envejecimiento (05/12, SA 7, saber E12): el gasto en pensiones sube con la parte de mayores de 65 del pueblo.
  // Elasticidad 0,63 [CÁLC]: la Comisión Europea (2024 Ageing Report, ficha de España) proyecta que el gasto pase del 13,1 % del PIB en 2022
  // al 17,3 % en 2050-2051 (+32 %), mientras los mayores de 65 pasan de una quinta parte de la población a cerca de un 30 % (+51 %)
  // [la parte de mayores, proyección del INE: VERIFICAR la cifra exacta]. 0,32 / 0,51 ≈ 0,63.
  envejecimiento: 0.63,
  // (07/12, noche, barrido T3, M7) «estado»: 0,6 en tiempos normales y 1,4 en recesión (Hernández de Cos y Moral-Benito, 2013, para España;
  // el metaanálisis, 0,6 y +0,6 a +0,8 en recesión). INTERRUPTOR DECLARADO: un número lo deja igual siempre (Ramey y Zubairy, en contra;
  // antes, 1,0). Recesión: la brecha de España del año anterior por debajo de cero
  multiplicadorEstado: { normal: 0.6, recesion: 1.4 },
  multiplicador: "estado",        // caída de la producción por cada punto de recorte hecho por todos a la vez. Interruptor del docente: 0,5 (lo que se supuso en 2010) o 1,5 [D9]
  // --- lo que mide cada medida: cuánto ahorra un 1 % de recorte en cada partida, en puntos del PIB ---
  pesos: {
    sueldos: 0.11,           // sueldos públicos, % del PIB [EST; VERIFICAR con Eurostat, D1PAY]
    plantillas: 0.11,        // lo mismo: una plantilla un 1 % menor ahorra lo que un sueldo un 1 % menor
    pensiones: 0.131,        // pensiones públicas, % del PIB en 2022: 13,1 % (Comisión Europea, 2024 Ageing Report, ficha de España)
    inversion: 0.027,        // inversión pública, 2,7 % del PIB en 2024 [D2]
    transferencias: 0.016,   // transferencias corrientes a los ayuntamientos [EST; VERIFICAR]
    ivaPunto: 0.003,         // un punto más de IVA general, % del PIB [EST; VERIFICAR con la Agencia Tributaria]
    irpfAltoPunto: 0.0006,   // un punto más en el tramo alto del IRPF [EST; VERIFICAR]
  },
  // --- deterioro: lo que se pierde al año si no se mantiene nada ---
  deterioro: {
    tasa: 0.03,              // [CÁLC] con inversión a la mitad, el capital público social cayó un 15,9 % en diez años (2012-2022) [D10]: 0,03 × 0,55 × 10 = 16 %
    recupera: 0.5,           // la inversión por encima de la normal repara la mitad de rápido de lo que deteriora no hacerla [EST]
    costeCarretera: 0.02,    // con el acceso al polígono a la mitad (estado 0,5), el coste por unidad de sus empresas sube 1 punto [EST, sin fuente: decisión de Jordi]
    poligono: ["fabrica", "bolleria", "alu", "logis", "coop"],
  },
  // --- proveedores: parte de lo que cada empresa vende en el pueblo «a otros clientes» que paga la Generalitat [EST] ---
  proveedores: { farmacia: 1.0, resid: 1.0, constr: 0.5, com_papeleria: 0.4, com_ferreteria: 0.2, taller_mecanico: 0.1, ser_fisio: 0.2 },
  // --- medidas por defecto de un plan de ajuste impuesto (lo que se hizo en 2010-2013, en este orden) ---
  limiteConCreditoCerrado: 0.5, // con el crédito cerrado, la póliza de un proveedor de la Generalitat tiene la mitad de límite: si se le acumulan las facturas, puede cerrar (Jordi, 05/12) [EST]
  mezclaPlan: { inversion: 0.45, sueldos: 0.25, plantillas: 0.2, transferencias: 0.1 },
};

// ---------------------------------------------------------------- crear
export function crearFiscal(est) {
  const F = est.P.fiscal; if (!F || !F.activa) return;
  est.fiscal = {
    estado: { deuda: F.estado.deuda, tipoMedio: F.estado.tipoMedio, estructural: 0, prima: 0, miedo: 0, respaldo: true, nervios: false, mercadoCerrado: false, saldo: null },
    gv: { deuda: F.gv.deuda, tipoMedio: F.gv.tipoMedio, estructural: 0, pendiente: 0, pmp: F.gv.pmpNormal, objetivo: F.gv.objetivo, fla: true, cubreTodo: true, saldo: null },
    estadoDe: { carretera: 1, escuela: 1, salud: 1, poligono: 1 },    // estado de cada cosa: 1, como en 2025. «poligono»: calles y servicios del polígono, del ayuntamiento
    mantenimiento: 1, plantillaGV: 1, transf: { pie: 1, gv: 1 }, impulso: 0, medidas: [], brecha0: null, costeCarretera: 0,
  };
}

// ---------------------------------------------------------------- 1. al empezar el año: las decisiones se convierten en piezas
// acuerdos.fiscal = {
//   estado: { ajuste: 0.01, mezcla: { inversion, sueldos, plantillas, pensiones, transferencias, iva, irpfAlto } },   // ajuste en puntos del PIB (0,01 = 1 punto); negativo = estímulo
//   gv:     { ajuste, mezcla },
//   bce: true | false,            // el banco central respalda la deuda (no lo decide la clase: se vota como petición)
//   quita: 0.2,                   // reestructurar: se deja de pagar esa parte de la deuda del Estado
//   mutualizar: true,             // la deuda nueva se emite con la garantía de todos los países del euro
//   asumirDeudaGV: 0.1,           // el Estado se queda esa parte de la deuda de la Generalitat (puntos del PIB de la Comunitat)
//   fla: true | false,            // el Estado presta a la Generalitat hasta su objetivo de déficit
//   flaCubreTodo: true | false,   // y además le cubre lo que se pase del objetivo (es lo que pasa hoy; partida: true)
//   flaExtra: true,               // «plan de pago a proveedores»: el Estado presta para pagar las facturas atrasadas, que pasan a ser deuda
//   objetivoGV: -0.003 }
// Noticias que entiende: { tipo: "fiscal", nervios: true | false, bce: true | false, rescateBancario: 0.036 }
export function decisionesFiscales(est, noticias, acuerdos) {
  const f = est.fiscal; if (!f) return [];
  const F = est.P.fiscal, W = F.pesos, A = acuerdos.fiscal || {}, piezas = [];
  f.medidas = []; f.impulso = 0; f.sfaEstado = 0;
  for (const n of noticias) if (n.tipo === "fiscal") {
    if (n.nervios != null) f.estado.nervios = n.nervios;
    if (n.bce != null) f.estado.respaldo = n.bce;
    if (n.rescateBancario) f.sfaEstado += n.rescateBancario;
  }
  if (A.bce != null) f.estado.respaldo = A.bce;
  if (A.mutualizar != null) f.estado.mutualizada = A.mutualizar;
  if (A.fla != null) f.gv.fla = A.fla;
  if (A.flaCubreTodo != null) f.gv.cubreTodo = A.flaCubreTodo;
  if (A.objetivoGV != null) f.gv.objetivo = A.objetivoGV;
  // modo historia: lo que pasó de verdad lo traen las series (sueldos públicos, ya en el motor; inversión; plazo de pago)
  const hist = est.P.din?.activa && est.P.din.reloj?.modo === "historia", anioReal = hist ? est.P.din.reloj.historia.primerAnio + est.anio - 2 : null;
  if (hist) { f.mantenimiento = INVERSION_TERR[anioReal] != null ? INVERSION_TERR[anioReal] / 3.3 : 1; }
  // un plan de ajuste impuesto: si la Generalitat depende del préstamo del Estado y pasa de su objetivo, o si el Estado ha
  // perdido el mercado y nadie lo respalda, el ajuste es obligado (LOEPSF, art. 21 y disposición adicional primera)
  const planes = {};
  for (const nivel of ["estado", "gv"]) {
    let d = A[nivel];
    if (!d && !hist) {
      const s = f[nivel], obligado = nivel === "gv" ? (s.saldo != null && s.fla && !s.cubreTodo && s.saldo < s.objetivo - 0.002 ? Math.min(0.01, s.objetivo - s.saldo) : 0)
        : (s.mercadoCerrado && !s.respaldo && s.saldo != null ? Math.min(0.03, Math.max(0, -s.primario)) : 0);
      if (obligado > 0) d = { ajuste: obligado, mezcla: F.mezclaPlan, obligado: true };
    }
    if (d && d.ajuste) planes[nivel] = d;
  }
  let dSueldos = 0, dPlant = 0, dPens = 0, dInv = 0, dTransf = { estado: 0, gv: 0 }, dIva = 0, dIrpf = 0;
  for (const [nivel, d] of Object.entries(planes)) {
    const mez = d.mezcla || F.mezclaPlan, tot = suma(Object.values(mez), x => x) || 1, a = d.ajuste;
    // el PIB de la Comunitat es una parte del de España, pero para los vecinos cuenta lo que recorta su administración: cada
    // nivel recorta sobre su propio gasto. El Estado paga pensiones; la Generalitat, no
    const parte = k => a * (mez[k] || 0) / tot;
    // peso de cada nivel en el gasto de cada cosa [EST]: sueldos y plantillas del pueblo son de la Generalitat (colegio, consultorio)
    if (nivel === "gv") { dSueldos += parte("sueldos") / 0.07; dPlant += parte("plantillas") / 0.07; dInv += parte("inversion") / 0.012; dTransf.gv += parte("transferencias") / 0.008; }
    else { dSueldos += parte("sueldos") / W.sueldos; dPlant += parte("plantillas") / W.plantillas * 0.5; dInv += parte("inversion") / W.inversion * 0.5; dPens += parte("pensiones") / W.pensiones;
      dTransf.estado += parte("transferencias") / W.transferencias; dIva += parte("iva") / W.ivaPunto; dIrpf += parte("irpfAlto") / W.irpfAltoPunto; }
    f[nivel].estructural += a; f.impulso -= a * (nivel === "gv" ? 1 : 1);
    f.medidas.push({ nivel, ajuste: a, mezcla: mez, obligado: !!d.obligado });
  }
  // 1. sueldos públicos
  if (dSueldos) est.recortePublico = acotar(dSueldos, -0.2, 0.2);
  // 2. plantillas: los vecinos más jóvenes de la Generalitat (los interinos) pierden el empleo; con estímulo, vuelven
  if (dPlant) {
    const antes = f.plantillaGV; f.plantillaGV = acotar(f.plantillaGV * (1 - dPlant), 0.6, 1.2);
    const gente = est.hogares.flatMap(h => h.personas).filter(p => p.situacion === "asalariado" && p.empresa === "publico-gv").sort((a, b) => a.edad - b.edad);
    const sobran = Math.round(gente.length * (1 - f.plantillaGV / antes));
    for (const p of gente.slice(0, Math.max(0, sobran))) aParo(p, est.anio);
    if (est.publico0) est.publico0["publico-gv"] = Math.max(0, est.publico0["publico-gv"] - sobran);
    f.despedidosGV = Math.max(0, sobran);
  } else f.despedidosGV = 0;
  // 3. pensiones e IVA: con las noticias que ya existen
  if (dPens) piezas.push({ tipo: "pensiones", subida: (est.ipc ?? 0.02) - dPens });
  if (Math.abs(dIva) >= 0.25) { const pts = Math.round(dIva) / 100; for (const [g, t] of Object.entries(est.P.iva)) if (t >= 0.2) piezas.push({ tipo: "iva", grupo: g, valor: t + pts }); f.ivaPuntos = (f.ivaPuntos || 0) + Math.round(dIva); }
  if (Math.abs(dIrpf) >= 0.25) { const esc = est.P.irpf, ult = esc[esc.length - 1]; ult[1] = acotar(ult[1] + Math.round(dIrpf) / 100, 0.3, 0.6); f.irpfAltoPuntos = (f.irpfAltoPuntos || 0) + Math.round(dIrpf); }
  // 4. transferencias al ayuntamiento
  f.transf.pie = acotar(f.transf.pie * (1 - dTransf.estado), 0.5, 1.3); f.transf.gv = acotar(f.transf.gv * (1 - dTransf.gv), 0.3, 1.3);
  // 6. mantenimiento (inversión de la Generalitat y del Estado en lo que usa el pueblo)
  if (!hist) f.mantenimiento = acotar(f.mantenimiento * (1 - dInv), 0.1, 1.6);
  // 7. de vuelta: todos recortan a la vez y la demanda de la comarca baja (el reloj de fuera lo recoge con la noticia «ciclo»)
  if (f.impulso && !hist) { const ME = F.multiplicadorEstado || { normal: 0.6, recesion: 1.4 }, mult = typeof F.multiplicador === "number" ? F.multiplicador : ((est.din && (est.din.xES ?? est.din.x)) < 0 ? ME.recesion : ME.normal);
    piezas.push({ tipo: "ciclo", choque: mult * f.impulso }); }
  // deuda: quita, mutualización y deuda de la Generalitat que se queda el Estado
  if (A.quita) { f.estado.deuda *= 1 - A.quita; f.estado.quita = { anio: est.anio, parte: A.quita }; f.estado.mercadoCerrado = true; f.estado.castigo = 5; piezas.push({ tipo: "credito", nivel: -1 }); }
  if (A.asumirDeudaGV) { const q = Math.min(A.asumirDeudaGV, f.gv.deuda); f.gv.deuda -= q; f.gv.asumida = (f.gv.asumida || 0) + q; }   // la deuda de las Administraciones Públicas no cambia: el Estado ya la debía a quien se la prestó
  if (A.flaExtra && f.gv.pendiente > 0) { f.gv.deuda += f.gv.pendiente; f.gv.pagoProveedores = f.gv.pendiente; f.gv.pendiente = 0; f.gv.pmp = F.gv.pmpNormal; } else f.gv.pagoProveedores = 0;
  // deterioro de la carretera y del polígono: sube el coste por unidad de las empresas del polígono (pieza «costes»)
  const coste = F.deterioro.costeCarretera * (1 - Math.min(f.estadoDe.carretera, f.estadoDe.poligono ?? 1)), dCoste = coste - (f.costeCarretera || 0);
  if (Math.abs(dCoste) > 1e-5) { for (const id of F.deterioro.poligono) { const e = est.empresas.find(x => x.id === id); if (e && !e.cerrada) piezas.push({ tipo: "costes", empresa: id, cv: dCoste * e.cv }); } f.costeCarretera = coste; }
  return piezas;
}

// ---------------------------------------------------------------- 2. antes de cerrar las cajas: las facturas que no se cobran
// Lo que la Generalitat tarda de más en pagar es un saldo: la empresa ha vendido y no ha cobrado. Sale de su caja (o de su
// póliza, que paga intereses y tiene límite) y queda como «pendiente de cobro». Cuando se paga, vuelve a la caja.
export function atrasosProveedores(est, emp) {
  const f = est.fiscal; if (!f) return 0;
  const F = est.P.fiscal, dias = Math.max(0, f.gv.pmp - F.gv.pmpNormal);
  let total = 0;
  for (const e of est.empresas) {
    const parte = F.proveedores[e.id]; if (!parte && !e.pendCobro) continue;
    const x = emp.find(y => y.id === e.id), base = x && !e.cerrada ? Math.max(0, (x.ventasPueblo || 0) - (x.deHogares || 0)) * (parte || 0) : 0;
    const debe = base * dias / 365, d = debe - (e.pendCobro || 0);
    if (e.caja == null) continue;
    e.caja -= d; e.pendCobro = debe; e.ventasGV = base; total += debe;
  }
  return total;
}

// Con el crédito cerrado, el banco no adelanta las facturas de una administración que no paga: la póliza de esas empresas
// tiene la mitad de límite (P.fiscal.limiteConCreditoCerrado; apagado con 1) [EST: regla de juego, sin fuente]
export function limitePolizaCrisis(est, emp) {
  const f = est.fiscal; if (!f) return;
  const k = est.P.fiscal.limiteConCreditoCerrado ?? 1, PO = est.P.banco?.poliza; if (k >= 1 || !PO?.activa || !est.banco || est.banco.facilidad >= 0) return;
  for (const e of est.empresas) { if (e.cerrada || !(e.pendCobro > 0)) continue; const x = emp.find(y => y.id === e.id); if (x && -e.caja > k * PO.parteVentas * Math.max(0, x.ventas)) e.sinCredito = est.anio; }
}

// ---------------------------------------------------------------- 3. al cerrar el año: la cuenta satélite
export function cierreFiscal(est, r) {
  const f = est.fiscal; if (!f) return null;
  // (07/12, noche) la brecha de España, no la de la comarca (la semielasticidad de la Comisión es sobre España; barrido T3, M7)
  const F = est.P.fiscal, d = est.din, x = d ? (d.xES ?? d.x) : 0, xAnt = d ? (d.xESAnt ?? d.xAnt) : 0;
  if (d) d.xESAnt = x;
  if (f.brecha0 == null) f.brecha0 = xAnt;
  const hist = est.P.din?.activa && est.P.din.reloj?.modo === "historia", anioReal = hist ? est.P.din.reloj.historia.primerAnio + est.anio - 2 : null;
  const g = (est.ipc || 0) + 0.015 + (x - xAnt);                     // crecimiento de lo producido, en euros: precios + tendencia + cambio de la brecha
  const E = f.estado, V = f.gv, PR = F.prima;
  if (hist && DEUDA_ES[anioReal] != null) {
    // la historia real
    E.deuda = DEUDA_ES[anioReal] / 100; E.saldo = SALDO_ES[anioReal] / 100; E.intereses = (INTERESES_ES[anioReal] ?? 1.7) / 100; E.primario = E.saldo + E.intereses;
    E.prima = (BONO_ES[anioReal] - BONO_DE[anioReal]) / 100; E.tipoNuevo = BONO_ES[anioReal] / 100; E.tipoMedio = E.intereses / E.deuda;
    V.deuda = DEUDA_GV[anioReal] != null ? DEUDA_GV[anioReal] / 100 : null; V.pmp = PMP_GV[anioReal] ?? F.gv.pmpNormal; V.saldo = null;
    f.local = { saldo: SALDO_LOCAL[anioReal] / 100, deuda: DEUDA_LOCAL[anioReal] / 100 }; f.ccaa = { saldo: SALDO_CCAA[anioReal] / 100 };
  } else {
    // el modelo: Estado
    const base = Math.max(0, est.euribor ?? 0.02) + F.estado.plazo;
    // las pensiones del envejecimiento: lo que sube el gasto por la parte de mayores (05/12)
    const pers = est.hogares.flatMap(h => h.personas), dep = pers.length ? pers.filter(p => p.edad >= 65).length / pers.length : 0;
    if (f.dep0 == null) f.dep0 = dep;
    const extraPens = f.dep0 > 0 ? F.pesos.pensiones * (F.envejecimiento ?? 0) * (dep / f.dep0 - 1) : 0;
    E.pensiones = F.pesos.pensiones + extraPens; E.mayores = dep;
    E.primario = F.estado.primario0 + E.estructural + F.estado.ciclo * (x - f.brecha0) - (f.sfaEstado || 0) - extraPens;
    E.intereses = E.tipoMedio * E.deuda / (1 + g);
    E.saldo = E.primario - E.intereses;
    E.deuda = E.deuda / (1 + g) + E.intereses - E.primario;
    const fundamento = PR.porDeuda * Math.max(0, E.deuda - 0.6) + PR.porDeficit * Math.max(0, -E.saldo - 0.03);
    const mira = E.nervios ? 1 : PR.sinMirar;
    E.miedo = E.respaldo || E.mutualizada || !E.nervios ? PR.inercia * 0.5 * E.miedo : PR.inercia * E.miedo + PR.panico * Math.max(0, fundamento - PR.umbral);
    E.prima = E.mutualizada ? 0.002 : (E.respaldo ? PR.respaldo : mira) * fundamento + E.miedo;
    if (E.castigo > 0) { E.castigo--; E.mercadoCerrado = E.castigo > 0; } else E.mercadoCerrado = !E.respaldo && !E.mutualizada && E.prima > PR.cierraMercado;
    E.tipoNuevo = base + E.prima;
    E.tipoMedio += (E.tipoNuevo - E.tipoMedio) / F.estado.vidaMedia;
    // (08/12) la prima llega a los préstamos nuevos del año que viene (dinamica.mjs › P_DIN.reloj.primaPrestamos; Neri, 2013)
    { const PP = est.P.din?.reloj?.primaPrestamos, exc = Math.max(0, E.prima - (PP?.normal ?? 0.01));
      est.primaPrestamos = PP && PP.activa ? { empresas: PP.empresas * exc, hogares: PP.hogares * exc, prima: E.prima } : null; }
    // Generalitat: no emite; le presta el Estado al coste del Tesoro hasta su objetivo. Lo que se pasa, lo deja sin pagar
    V.primario = F.gv.primario0 + V.estructural + F.gv.ciclo * (x - f.brecha0);
    V.intereses = V.tipoMedio * V.deuda / (1 + g);
    V.saldo = V.primario - V.intereses;
    const permitido = !V.fla ? 0 : V.cubreTodo ? Infinity : Math.max(0, -V.objetivo), deficit = Math.max(0, -V.saldo), exceso = Math.max(0, deficit - permitido);
    V.deuda = V.deuda / (1 + g) + Math.min(deficit, permitido) - Math.max(0, V.saldo);
    V.pendiente = V.pendiente / (1 + g) + exceso;
    V.pmp = F.gv.pmpNormal + 365 * V.pendiente / F.gv.compras;
    V.tipoMedio += ((E.tipoNuevo - E.prima * 0.5) - V.tipoMedio) / F.estado.vidaMedia;
  }
  // deterioro: lo que no se mantiene se pierde; lo que se invierte de más repara
  const DT = F.deterioro, m = f.mantenimiento, paso = k => acotar(k - DT.tasa * Math.max(0, 1 - m) + DT.tasa * DT.recupera * Math.max(0, m - 1) * (k < 1 ? 1 : 0), 0.2, 1);
  f.estadoDe.carretera = paso(f.estadoDe.carretera); f.estadoDe.escuela = paso(f.estadoDe.escuela); f.estadoDe.salud = paso(f.estadoDe.salud);
  // Jordi (05/12): los recortes de inversión del ayuntamiento también deterioran el polígono (sus calles, alumbrado y agua)
  { const mA = est.inversionAytoRel ?? 1; f.estadoDe.poligono = acotar((f.estadoDe.poligono ?? 1) - DT.tasa * Math.max(0, 1 - mA) + DT.tasa * DT.recupera * Math.max(0, mA - 1) * ((f.estadoDe.poligono ?? 1) < 1 ? 1 : 0), 0.2, 1); }
  // lo que se ve en los servicios: con menos plantilla, más alumnos por docente y más días de espera [EST]
  const pendienteCobro = suma(est.empresas, e => e.pendCobro || 0);
  return {
    estado: { deuda: E.deuda, saldo: E.saldo, primario: E.primario, pensiones: E.pensiones ?? null, mayores: E.mayores ?? null, intereses: E.intereses, prima: E.prima, tipoNuevo: E.tipoNuevo, tipoMedio: E.tipoMedio, respaldo: E.respaldo, nervios: E.nervios, mercadoCerrado: !!E.mercadoCerrado, mutualizada: !!E.mutualizada, quita: E.quita || null },
    generalitat: { deuda: V.deuda, saldo: V.saldo, objetivo: V.objetivo, pendiente: V.pendiente, diasDePago: V.pmp, asumida: V.asumida || 0, pagoProveedores: V.pagoProveedores || 0 },
    local: f.local || null, crecimiento: g, brecha: x,
    medidas: f.medidas, impulso: f.impulso, transferencias: { ...f.transf }, plantillaGV: f.plantillaGV, despedidosGV: f.despedidosGV || 0, mantenimiento: m,
    estadoDe: { ...f.estadoDe }, costeCarretera: f.costeCarretera || 0, pendienteCobro,
    servicios: { alumnosPorDocente: 12 / f.plantillaGV, diasEsperaEspecialista: Math.round(90 / Math.pow(f.plantillaGV, 2) / Math.max(0.5, f.estadoDe.salud)) },   // 12: servicios-publicos.mjs; 90 días [EST; VERIFICAR con el SISLE del Ministerio de Sanidad]
    avisos: avisosFiscales(f, F),
  };
}

function avisosFiscales(f, F) {
  const a = [], E = f.estado, V = f.gv;
  if (E.saldo != null && -E.saldo > 0.03) a.push({ nivel: "Estado", tipo: "deficit", texto: `El déficit pasa del 3 % de lo producido (${(-E.saldo * 100).toFixed(1).replace(".", ",")} %): la Comisión Europea pide un plan para bajarlo.` });
  if (E.prima > 0.03) a.push({ nivel: "Estado", tipo: "prima", texto: `La prima de riesgo media del año es de ${Math.round(E.prima * 1e4)} puntos básicos: la deuda nueva sale más cara.` });
  if (E.mercadoCerrado) a.push({ nivel: "Estado", tipo: "mercado", texto: "El Estado no encuentra quien le preste a un tipo que pueda pagar." });
  if (V.pmp > 60) a.push({ nivel: "Generalitat", tipo: "pagos", texto: `La Generalitat tarda ${Math.round(V.pmp)} días en pagar a sus proveedores (la ley dice 30).` });
  if (V.saldo != null && V.saldo < V.objetivo - 0.002) a.push({ nivel: "Generalitat", tipo: "objetivo", texto: V.cubreTodo ? "La Generalitat no cumple su objetivo de déficit. El Estado le presta también lo que se pasa." : "La Generalitat no cumple su objetivo de déficit: el Estado le pide un plan de ajuste para seguir prestándole." });
  if ((f.estadoDe.poligono ?? 1) < 0.85) a.push({ nivel: "Ayuntamiento", tipo: "deterioro", texto: `Las calles y los servicios del polígono están al ${Math.round(f.estadoDe.poligono * 100)} % de su estado de 2025.` });
  if (f.estadoDe.carretera < 0.85) a.push({ nivel: "Pueblo", tipo: "deterioro", texto: `El acceso al polígono está al ${Math.round(f.estadoDe.carretera * 100)} % de su estado de 2025.` });
  return a;
}
