// Motor 2 de Oikos · CAPA 1 DEL MOTOR DINÁMICO: empresas vivas con capitales reguladores (Jordi, 02/12).
//
// Idea (competencia real; Shaikh, Capitalism: Competition, Conflict, Crises, 2016, cap. 7 [VERIFICAR capítulo]):
// - En cada rama conviven empresas con costes distintos. El precio no lo fija la empresa media ni la del pueblo: lo regula
//   el «capital regulador», la mejor forma de producir que se puede reproducir (donde iría una inversión nueva).
// - Precio natural (o de producción) = coste por unidad del capital regulador + beneficio normal sobre su capital.
// - El precio de mercado se separa del natural cuando la demanda no coincide con la capacidad. Si está por encima, el
//   capital regulador gana más de lo normal, se invierte más, la capacidad crece (con dos años de retraso: lo que tarda una
//   planta en construirse) y el precio baja. Si está por debajo, pasa lo contrario. Así el precio de mercado oscila sin parar
//   alrededor del natural («gravitación turbulenta»): el desequilibrio es lo normal, no una desviación pasajera.
// - Las empresas con más coste que la reguladora ganan menos que lo normal, invierten menos y pierden cuota, salvo que
//   cambien de técnica. Cambian cuando la técnica nueva les da más rentabilidad a los salarios y precios del momento
//   (eficiencia económica), no cuando ahorra más trabajo (eficiencia técnica). SA 3.
//
// Tres ramas:
// - cartón ondulado: la fábrica de envases del pueblo frente a las plantas de los grupos grandes;
// - piezas de motor para la Ford de Almussafes: un proveedor del polígono con un solo cliente, que pone el precio
//   (contratos con rebaja anual y concurso cada cinco años) y cuyo volumen sube y baja con la producción de la planta;
// - pan: los hornos del pueblo y el supermercado, con el precio que regula la panificadora industrial (masa congelada).
//
// Todo va detrás de un interruptor (P.reguladores.activo). Todas las cifras son [EST] salvo que se diga otra cosa.
// El ciclo general y el de la Ford son de momento procesos con azar fijado (mismo resultado siempre): la capa del ciclo y
// del mercado de trabajo los sustituirá (encargo a Fable del 02/12).
import { azarHogar } from "./azar.mjs";
import { cambiarTecnica } from "./fase2.mjs";

const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
const eur = x => (x >= 100 ? Math.round(x).toLocaleString("es-ES") : x.toFixed(2).replace(".", ",")) + " €";
const acotar = (x, a, b) => Math.min(b, Math.max(a, x));
// número con distribución normal, siempre el mismo para una semilla y un año
function normal(semilla, anio) {
  const u1 = Math.max(1e-9, (azarHogar(semilla, 1, anio) + 1) / 2), u2 = (azarHogar(semilla, 2, anio) + 1) / 2;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export const P_REG = {
  activo: false,
  // beneficio normal sobre el capital: la rentabilidad del activo de la manufactura española fue del 5,4 % en 2023 (del 3,1 %
  // en 2014) y la de la automoción del 5,5 % (BACH; RealEcon de Jordi, «BACH - metal por tamaño y país», A122). Las
  // grandes, 5,1 % de mediana; las pymes, 2,9 % (Ratios Sectoriales del Banco de España; RealEcon, nota 112) [EST: 5,5 %]
  tasaNormal: 0.055,
  // ciclo de la economía de fuera: x(t) = a1·x(t−1) + a2·x(t−2) + σ·ε. Con 1,2 y −0,5 da ondas de unos 11 años que se
  // apagan solas si no llegan sacudidas nuevas [EST]
  // σ 0,012: con 0,025 el paro de la comarca iba del 5 al 16 % en veinte años sin noticias (dosier de Fable, 02/12, § 2.6)
  ciclo: { a1: 1.2, a2: -0.5, sigma: 0.012, semilla: "ciclo-general" },
  // producción de la planta de la Ford: el mismo tipo de proceso, más violento, y en parte ligado al ciclo general [EST]
  ford: { a1: 1.2, a2: -0.5, sigma: 0.06, conGeneral: 0.6, semilla: "ford-almussafes" },
  tecnica: { umbral: 0.03, anios: 2, espera: 4 },   // cambia si ahorra un 3 % del coste por unidad dos años seguidos (Jordi, 02/12)
  // Progreso de cada año (en cada rama, «progreso»): todas las empresas de la rama, las de dentro y la reguladora, gastan
  // cada año un poco menos de trabajo, de material y de lo demás por unidad. El trabajo es lo que más baja: en la
  // manufactura española el valor añadido por empleado subió un 26 % de 2014 a 2023 y el coste por empleado un 13 %
  // (BACH; RealEcon, A122), en euros corrientes: en términos reales, cerca del 1 % al año (anexo de Fable sobre Shaikh) [EST]. Lo que separa a unas empresas de otras es la técnica, no el ritmo.
  // una empresa industrial grande no cierra por tres años malos: en la manufactura española, al menos una cuarta parte de
  // las empresas de cada rama pierde dinero en el 69 % de los años (RealEcon, nota 112). Cierra tras cuatro años seguidos
  // perdiendo más del 3 % de lo que vende [EST]
  cierreIndustria: { anios: 4, perdida: 0.03 },   // cambia si gana un punto de rentabilidad dos años seguidos; luego espera 4
  carton: {
    empresas: ["fabrica"], precio0: 1207, unidad: "millar de m²",
    // planta de un grupo grande: coste por unidad de la ficha de la fábrica (competidorDeFuera, 1.150 €) [EST]
    reg: { nombre: "Planta de un grupo grande (fuera del pueblo)", coste0: 1150, partes: { materias: 0.72, trabajo: 0.12, otros: 0.16 } },
    progreso: { trabajo: 0.01, materias: 0.002, otros: 0.003 },
    tendencia: 0.015,            // la demanda de cartón crece con el comercio por internet [EST]
    sensCiclo: 1.0, elasticidad: 0.3, flexPrecio: 0.5, retraso: 2, ajuste: 0.5, cuota: 0.5, cantidad0: 25518,
  },
  piezas: {
    empresas: ["piezas"], precio0: 40, cantidad0: 900000, unidad: "pieza",
    reg: { nombre: "Planta de un proveedor en Marruecos o Europa del Este", coste0: 37.5, partes: { materias: 0.70, trabajo: 0.10, otros: 0.20 } },
    progreso: { trabajo: 0.012, materias: 0.003, otros: 0.003 },
    primaInicial: 0.04,          // en cada concurso, el precio de partida es un 4 % más alto para compensar las rebajas que vendrán
                                 // (Roland Berger, 2022, en RealEcon, nota 127: los proveedores suben el precio inicial) [EST]
    // rebaja anual durante el contrato: «estándar» del 2-3 % (encuesta de IHS de 2014, recogida en RealEcon, nota 127). El
    // contrato no sube por la mano de obra; las materias primas sí se trasladan (en Gestamp, por programas de reventa)
    rebajaAnual: 0.02,
    traspasoMaterias: 0.64,      // = la parte de las materias en el coste: se trasladan enteras      // parte de la subida de las materias que el contrato deja repercutir [EST]
    renovacionCada: 5, primeraRenovacion: 4,
    toleranciaSobrecoste: 0.03, partePerdida: 0.4,   // en el concurso, si su precio necesario pasa en un 3 % el del regulador, pierde el 40 % del volumen
  },
  pan: {
    mercado: "pan", empresas: ["horno1", "horno2"], precio0: 3.3,
    reg: { nombre: "Panificadora industrial (masa congelada para las cadenas)", partes: { materias: 0.50, trabajo: 0.20, otros: 0.30 } },
    progreso: { trabajo: 0.01, materias: 0.002, otros: 0.003 },     // la panificadora industrial
    // el obrador artesano apenas gana productividad (amasa y forma a mano); el horno de masa congelada compra a la
    // industria y avanza con ella [EST]
    // (con sus tres o cuatro personas, gana menos productividad por año que una planta industrial)
    progresoDentro: { horno1: { trabajo: 0.003, materias: 0.001, otros: 0.002 }, horno2: { trabajo: 0.008, materias: 0.002, otros: 0.003 } },
  },
};

// El proveedor de piezas de la Ford: empresa nueva del polígono (Jordi, 02/12). Cifras [EST] ajustadas a la media del
// sector de componentes (SERNAUTO, datos del sector 2025: 40.949 M€ de facturación y 203.658 empleos directos, unos
// 201.000 € por persona; un 4 % de la facturación va a inversión en capacidad).
// Uso de la capacidad de partida: 0,78 desde el 07/12 (antes 0,82, el máximo histórico de España). Media de la industria española,
// 77,8 % (de 67,8 a 82,4; Eurostat, ei_bsin_q_r2; barrido de evidencia, P6). En una recesión fuerte el uso baja al 66-68 %, no menos.
export const PIEZAS = {
  id: "piezas", nombre: "Piezas de motor del polígono (proveedor de la Ford)", sector: "industria",
  empleo: 180, salario: 34000, ventas: 36000000, loc: 0, cv: 0.64, cf: 3400000, mercado: "piezas", grupo: null,
  cuotaHogares: 0, ventasHogares: 0, ventasOtrosPueblo: 0, ventasFuera: 36000000, temporales: 18, fijosDiscontinuos: 0,
  vecinos: 55, capacidad: 0.78, capital: 24000000, localPropio: true, locales: 1, margenNormal: 0.041,
  precio: "cliente", precioNota: "Lo pone su único cliente, la Ford: contrato con rebaja anual y concurso cada cinco años.",
  estructura: "un cliente que compra a muchos proveedores", calle: "Av. del Polígon", antiguedad: 22, parteSMI: 0, nota: "[EST]",
};
export const MERCADO_PIEZAS = {
  id: "piezas", nombre: "Piezas de motor para la Ford de Almussafes",
  estructura: "Un solo cliente (la planta de la Ford) y muchos proveedores, de aquí y de fuera.",
  empresas: ["piezas"], deFuera: "Proveedores de Marruecos y de Europa del Este, que se presentan a cada concurso.",
  precio: "Lo fija el cliente en el contrato: rebaja cada año y concurso cada cinco.", entrada: "solo por noticia", sa: [3, 4, 6, 9],
};
// técnicas del proveedor (mismo formato que las de la fábrica y el horno; datos-empresas.mjs, «tecnicas») [EST]
const cT = 34000 * 1.32;
export const TECNICAS_PIEZAS = {
  nombre: "El proveedor de piezas", empresa: "piezas", unidad: "pieza", precio: 40, cantidadHoy: 900000, salarioBruto: 34000,
  tecnicas: [
    { id: "A", nombre: "Centros de mecanizado con una persona por máquina (la de hoy)", descripcion: "Cada máquina la carga y descarga una persona.",
      fijo: 3400000, inversion: 0, materias: 25.6, unidadesPorTrabajador: 6000, estructura: 30, plantilla: 180 },
    { id: "B", nombre: "Células robotizadas", descripcion: "Robots que cargan y descargan las máquinas; una persona vigila varias. Inversión de 7 M€.",
      fijo: 5200000, inversion: 7000000, materias: 25.6, unidadesPorTrabajador: 9230, estructura: 34, plantilla: Math.round(34 + 900000 / 9230) },
  ].map(t => ({ ...t, trabajoPorUnidad: cT / t.unidadesPorTrabajador, costeFijo: t.fijo + t.estructura * cT, costeVariable: t.materias + cT / t.unidadesPorTrabajador })),
};

// ---------------------------------------------------------------- al crear el pueblo (antes de preparar las empresas)
export function anadirPiezas(est) {
  if (est.empresas.some(e => e.id === "piezas")) return;
  est.empresas.push({ ...structuredClone(PIEZAS), ventasFuera0: PIEZAS.ventas, pedidos: 1 });
  // vecinos que ya trabajaban en la industria de fuera pasan a trabajar en el proveedor (muchos ya iban al parque de
  // proveedores de Almussafes): cambia dónde trabajan, no lo que cobran
  const cand = [];
  for (const h of est.hogares) h.personas.forEach(p => { if (p.situacion === "asalariado" && p.lugar === "fuera" && p.sector === "industria" && !p.empresa && p.edad >= 20 && p.edad < 62) cand.push(p); });
  cand.slice(0, PIEZAS.vecinos).forEach(p => { p.empresa = "piezas"; p.lugar = "pueblo"; });
}
// ---------------------------------------------------------------- al acabar de crear el pueblo (año 1 calculado)
export function prepararReguladores(est) {
  const R = est.P.reguladores;
  if (!est.mercados.some(m => m.id === "piezas") && est.empresas.some(e => e.id === "piezas")) est.mercados.push(structuredClone(MERCADO_PIEZAS));
  const r1 = est.historia[0];
  est.reg = { ciclo: { x: [0, 0] }, ford: { x: [0, 0] }, sectores: {}, decisiones: [] };
  // cartón
  const C = R.carton, fab = est.empresas.find(e => e.id === "fabrica");
  if (fab) {
    const k = (C.precio0 - C.reg.coste0) / R.tasaNormal;          // capital por unidad del regulador: le da justo el beneficio normal
    est.reg.sectores.carton = { nombre: "Cartón ondulado", unidad: C.unidad, k0: k, coste0: C.reg.coste0, prod: 1, p: C.precio0, pNat: C.precio0,
      D: 1, S: 1, tuberia: Array(C.retraso).fill(1), cuota: { fabrica: 1 }, rDentro: {} };
    fab.regulado = "carton";
  }
  // piezas
  const Pz = R.piezas, pz = est.empresas.find(e => e.id === "piezas");
  if (pz) {
    const k = (Pz.precio0 - Pz.reg.coste0) / R.tasaNormal;
    est.reg.sectores.piezas = { nombre: "Piezas de motor", unidad: Pz.unidad, k0: k, coste0: Pz.reg.coste0, prod: 1, p: Pz.precio0, pNat: Pz.precio0,
      F: 1, cuota: 1, proximoConcurso: 1 + Pz.primeraRenovacion, rDentro: {} };
    pz.regulado = "piezas"; pz.ampliaSola = true;               // su nave crece con la regla general si gana y va llena
  }
  // pan
  est.reg.sectores.pan = { nombre: "Pan", indice: 1, prod: 1, rDentro: {} };
  for (const e of est.empresas) if (e.regulado || R.pan.empresas.includes(e.id) || e.id === "piezas") {
    const x = r1.empresas.find(y => y.id === e.id);
    est.reg.sectores[e.regulado || "pan"].rDentro[e.id] = x ? x.rentabilidad : 0;
    e.tecnica = e.tecnica || "A"; e.desdeTecnica = 1; e.mejorAnios = 0;
  }
}

// ---------------------------------------------------------------- cada año, con los salarios ya puestos y antes del plan de las empresas
export function pasoReguladores(est, tecnicas) {
  const R = est.P.reguladores, S = est.reg, anio = est.anio, rn = R.tasaNormal;
  // 1. El ciclo de fuera y la producción de la Ford
  let xG, xF;
  if (est.din) {          // con el motor dinámico, el ciclo y la Ford los da el reloj de fuera (dinamica.mjs)
    xG = est.din.x; S.ciclo.x = [xG, est.din.xAnt]; xF = est.din.a; S.ford.x = [xF, est.din.aAnt];
  } else {                // ciclo provisional de la capa 1
    const eG = normal(R.ciclo.semilla, anio), eF = normal(R.ford.semilla, anio);
    xG = R.ciclo.a1 * S.ciclo.x[0] + R.ciclo.a2 * S.ciclo.x[1] + R.ciclo.sigma * eG;
    S.ciclo.x = [xG, S.ciclo.x[0]];
    const mezcla = R.ford.conGeneral * eG + Math.sqrt(1 - R.ford.conGeneral ** 2) * eF;
    xF = R.ford.a1 * S.ford.x[0] + R.ford.a2 * S.ford.x[1] + R.ford.sigma * mezcla;
    S.ford.x = [xF, S.ford.x[0]];
  }
  est.cicloGeneral = Math.exp(xG); est.produccionFord = Math.exp(xF);
  const registro = { anio, ciclo: est.cicloGeneral, ford: est.produccionFord, sectores: {}, decisiones: [] };

  // coste por unidad de un regulador, a los precios y salarios de hoy. El progreso técnico baja cada año su coste real
  // (menos trabajo, menos material y menos energía por unidad)
  const costeReg = (sec, cfg) => {
    const g = cfg.progreso, p = cfg.reg.partes, a = sec.avance ||= { trabajo: 1, materias: 1, otros: 1 };
    for (const k of Object.keys(a)) a[k] *= 1 - g[k];
    return sec.coste0 * (p.materias * est.idx.fuera * a.materias + p.trabajo * est.idx.salario * a.trabajo + p.otros * est.nivel * a.otros);
  };

  // 2. Cartón: precio natural, demanda, capacidad y precio de mercado
  const sc = S.sectores.carton;
  if (sc) {
    const C = R.carton, fab = est.empresas.find(e => e.id === "fabrica");
    const pNatAnt = sc.pNat, pAnt = sc.p;
    // (04/12) la energía la paga también el regulador, a precio mundial: su coste por unidad sube lo mismo que el de la
    // fábrica (cvEnergia: lo que se le ha encarecido la energía por euro vendido, del año pasado). Así el precio natural, y
    // con él el de mercado, recoge la energía cara
    sc.coste = costeReg(sc, C) + (fab?.cvEnergia || 0) * (pAnt ?? C.precio0); sc.k = sc.k0 * est.idx.fuera; sc.pNat = sc.coste + rn * sc.k;
    sc.Dbase = (sc.Dbase ?? 1) * (1 + C.tendencia) * Math.exp(C.sensCiclo * (xG - S.ciclo.x[1])) * (est.din ? est.din.L / est.din.LAnt : 1);
    sc.D = sc.Dbase * Math.pow(pAnt / pNatAnt, -C.elasticidad);
    sc.S = sc.tuberia.shift(); sc.Sant = sc.S;                     // la capacidad que se decidió hace dos años
    sc.p = sc.pNat * acotar(Math.pow(sc.D / sc.S, C.flexPrecio), 0.85, 1.2);
    sc.rReg = (sc.p - sc.coste) / sc.k;
    // lo que vende la fábrica: su cuota de la capacidad de la rama por lo que se vende en la rama
    if (fab && !fab.cerrada) {
      // su tamaño: su cuota de la capacidad de la rama. Si crece, crecen con ella la plantilla de referencia, los costes
      // fijos y el capital (rendimientos constantes a escala); la inversión se paga el año en que entra la capacidad
      const antes = fab.escala ?? 1, escala = sc.cuota.fabrica * sc.S, f = escala / antes;
      if (Math.abs(f - 1) > 1e-9) {
        fab.empleo0 *= f; fab.cf *= f; fab.q0 *= f;
        const dK = (escala - antes) * fab.capital / antes;
        if (dK > 0) { fab.capital += dK; fab.inversionAnio = (fab.inversionAnio || 0) + dK * est.nivel; est.obraEmpresas = (est.obraEmpresas || 0) + est.P.parteObraLocal * dK * est.nivel; }
        else fab.capital += dK;                                       // desguaza líneas: no hay pago
      }
      fab.escala = escala; fab.capacidad = fab.capacidad0 * escala;
      fab.qIdx = sc.cuota.fabrica * sc.D; fab.pIdx = sc.p / C.precio0;
    }
    registro.sectores.carton = { precioMercado: sc.p, precioNatural: sc.pNat, costeRegulador: sc.coste, demanda: sc.D, capacidad: sc.S, rentabilidadReguladora: sc.rReg, cuotaFabrica: sc.cuota.fabrica };
  }

  // 3. Piezas: lo que fabrica la Ford, el precio del contrato y el concurso
  const sp = S.sectores.piezas;
  if (sp) {
    const Pz = R.piezas, pz = est.empresas.find(e => e.id === "piezas");
    // la energía, como en el cartón
    sp.coste = costeReg(sp, Pz) + (pz?.cvEnergia || 0) * sp.p; sp.k = sp.k0 * est.idx.fuera; sp.pNat = sp.coste + rn * sp.k;
    sp.F = est.produccionFord;
    if (anio >= sp.proximoConcurso && pz && !pz.cerrada) {
      // concurso: el precio pasa a ser el del regulador; si al proveedor no le salen las cuentas a ese precio, pierde volumen
      const x = est.historia[est.historia.length - 1].empresas.find(y => y.id === "piezas");
      const costeUnidad = x ? (x.ventas - x.beneficio) / (x.ventas / sp.p) : sp.p;
      const necesita = costeUnidad + rn * (pz.capital * est.nivel) / (x ? x.ventas / sp.p : Pz.cantidad0);
      const perdio = necesita > sp.pNat * (1 + Pz.primaInicial + Pz.toleranciaSobrecoste);
      // y al revés: si ahora le salen las cuentas y había perdido volumen, recupera la mitad de lo perdido (Fable, 02/12)
      const recupera = !perdio && sp.cuota < 1 && necesita < sp.pNat * (1 + Pz.primaInicial - Pz.toleranciaSobrecoste);
      if (perdio) sp.cuota *= 1 - Pz.partePerdida;
      if (recupera) sp.cuota += (1 - sp.cuota) / 2;
      registro.decisiones.push(perdio ? `Concurso de la Ford: el proveedor del polígono necesita ${necesita.toFixed(2)} € por pieza y la planta de fuera ofrece ${sp.pNat.toFixed(2)} €. Pierde el ${Math.round(100 * Pz.partePerdida)} % del volumen.`
        : `Concurso de la Ford: el proveedor del polígono renueva el contrato a ${(sp.pNat * (1 + Pz.primaInicial)).toFixed(2)} € por pieza${recupera ? " y recupera parte del volumen que había perdido" : ""}.`);
      sp.p = sp.pNat * (1 + Pz.primaInicial); sp.proximoConcurso = anio + Pz.renovacionCada;
    } else {
      sp.p *= (1 - Pz.rebajaAnual) * (1 + Pz.traspasoMaterias * est.inflacionFuera);
    }
    if (pz && !pz.cerrada) { pz.qIdx = sp.cuota * sp.F; pz.pIdx = sp.p / Pz.precio0; }
    registro.sectores.piezas = { precioContrato: sp.p, precioNatural: sp.pNat, costeRegulador: sp.coste, produccionFord: sp.F, cuotaProveedor: sp.cuota, proximoConcurso: sp.proximoConcurso };
  }

  // 4. Pan: el índice del precio natural del pan industrial (lo usa la competencia entre hornos y supermercado)
  const sn = S.sectores.pan, Pn = R.pan;
  { const g = Pn.progreso, p = Pn.reg.partes, a = sn.avance ||= { trabajo: 1, materias: 1, otros: 1 };
    for (const k of Object.keys(a)) a[k] *= 1 - g[k];
    // índice real (sobre el nivel de precios del pueblo) de la parte del coste que no es materia prima: es lo que la
    // competencia entre hornos compara (fase2.mjs, competencia: «parteNoMaterial»)
    sn.indice = (p.trabajo * est.idx.salario * a.trabajo + p.otros * est.nivel * a.otros) / ((p.trabajo + p.otros) * est.nivel);
    sn.indiceTotal = (p.materias * est.preciosFuera.alim * a.materias + p.trabajo * est.idx.salario * a.trabajo + p.otros * est.nivel * a.otros) / est.nivel;
    const m = (est.mercados || []).find(x => x.id === Pn.mercado); if (m) m.indiceNatural = sn.indice;
    registro.sectores.pan = { indicePrecioNatural: sn.indiceTotal, indiceSinMaterias: sn.indice }; }

  // 5. Mejora de cada año: la empresa usa un poco menos de material y de trabajo por unidad
  for (const e of est.empresas) {
    const rama = e.regulado || (R.pan.empresas.includes(e.id) ? "pan" : null);
    if (!rama || e.cerrada) continue;
    const g = (R[rama].progresoDentro || {})[e.id] || R[rama].progreso;
    e.cv *= 1 - g.materias; e.empleo0 *= 1 - g.trabajo; e.cf *= 1 - g.otros;
    e.mejoraM = (e.mejoraM ?? 1) * (1 - g.materias); e.mejoraT = (e.mejoraT ?? 1) * (1 - g.trabajo); e.mejoraO = (e.mejoraO ?? 1) * (1 - g.otros);
  }
  // 6. Técnica: cada empresa compara sus técnicas a los precios y salarios de hoy, con lo que vende hoy
  for (const e of est.empresas) {
    if (e.cerrada || !e.tecnica || !(e.regulado || R.pan.empresas.includes(e.id))) continue;
    const t = Object.values(tecnicas).find(x => x && x.empresa === e.id);
    if (!t || !t.tecnicas) continue;
    const ev = evaluarTecnicas(est, e, t);
    if (!ev) continue;
    // lo ya invertido no se recupera: solo se pasa a técnicas que piden al menos la misma inversión que la actual
    const invAct = t.tecnicas.find(x => x.id === e.tecnica).inversion || 0;
    // ni se vuelve a una técnica que ya se dejó (el obrador artesano no se rehace)
    const posibles = ev.filter(x => x.id === e.tecnica || ((t.tecnicas.find(y => y.id === x.id).inversion || 0) >= invAct && !(e.dejadas || []).includes(x.id)));
    // Criterio de la competencia real: la técnica de MENOR COSTE POR UNIDAD (materiales, salarios y amortización, sin
    // beneficio normal), no la de mayor rentabilidad a los precios de hoy, que es el criterio de la empresa que acepta el
    // precio (Okishio). Shaikh, cap. 7, pp. 403-404 y 473-478 (ficha del cap. 7 y pieza G5 de RealEcon). La técnica de hoy
    // se juzga por su coste real del año pasado (con la plantilla que tiene, no con la ideal).
    const real = est.historia[est.historia.length - 1].empresas.find(y => y.id === e.id);
    const actual = ev.find(x => x.id === e.tecnica);
    if (real && real.ventas > 0 && actual.q > 0) actual.coste = Math.max(actual.coste, (real.ventas - real.beneficio) / actual.q);
    const mejor = posibles.reduce((a, b) => (b.coste < a.coste ? b : a));
    e.mejorAnios = mejor.id !== e.tecnica && mejor.coste < actual.coste * (1 - R.tecnica.umbral) ? (e.mejorTec === mejor.id ? e.mejorAnios + 1 : 1) : 0;
    e.mejorTec = mejor.id;
    registro.sectores.tecnicas = { ...(registro.sectores.tecnicas || {}), [e.id]: ev.map(x => { const d = t.tecnicas.find(y => y.id === x.id); return { id: x.id, nombre: d.nombre, inversion: (d.inversion || 0) * (e.escala ?? 1), costeUnidad: x.coste, rentabilidad: x.r, productividad: x.productividad }; }) };   // nombre e inversión: solo registro, para el Observatorio
    if (e.mejorAnios >= R.tecnica.anios && anio - e.desdeTecnica >= R.tecnica.espera) {
      const antes = e.tecnica;
      // cambiarTecnica trabaja al tamaño de partida: lo que añade de costes fijos, capital e inversión se escala al de hoy
      const esc = e.escala ?? 1, cf0 = e.cf, k0 = e.capital, it0 = e.inversionTecnica || 0, ob0 = est.obraEmpresas || 0;
      cambiarTecnica(est, e.id, mejor.id, tecnicas);
      e.cf = cf0 + (e.cf - cf0) * esc; e.capital = k0 + (e.capital - k0) * esc;
      e.inversionTecnica = it0 + (e.inversionTecnica - it0) * esc; est.obraEmpresas = ob0 + (est.obraEmpresas - ob0) * esc;
      delete e.ganaPedidos;            // en su rama, lo que gana o pierde de mercado ya lo decide su rentabilidad (cuota)
      e.desdeTecnica = anio; e.mejorAnios = 0; e.dejadas = [...(e.dejadas || []), antes];
      const txt = `${e.nombre} cambia de técnica: de «${t.tecnicas.find(x => x.id === antes).nombre}» a «${mejor.nombre}». Con los salarios y precios de hoy, cada ${t.unidad} le cuesta ${eur(actual.coste)} y con la técnica nueva le costaría ${eur(mejor.coste)}.`;
      registro.decisiones.push(txt);
    }
  }
  S.decisiones.push(...registro.decisiones);
  est.regAnio = registro;
}
// rentabilidad de cada técnica para la empresa e, a los precios de hoy: (precio − coste por unidad) × cantidad / capital
function evaluarTecnicas(est, e, t) {
  const x = est.historia[est.historia.length - 1].empresas.find(y => y.id === e.id);
  if (!x || !x.ventas) return null;
  let precio, q;
  if (e.regulado) {           // vende fuera: precio y cantidad de su rama
    precio = t.precio * (e.pIdx ?? 1); q = t.cantidadHoy * (e.qIdx ?? 1) * (e.pedidos ?? 1);
  } else {                    // horno: su precio es el del pan en el pueblo por su precio relativo; su cantidad, lo que vendió
    const pRel = (est.precios.alim ?? 1) * (e.precioRel ?? 1);
    precio = t.precio * pRel; q = t.cantidadHoy * x.ventas / (e.ventas * pRel);   // ventas de hoy / ventas de partida, a precios de partida
  }
  const w = e.salIdx ?? est.idx.salario, m = e.regulado === "piezas" ? est.idx.fuera : e.regulado ? est.idx.fuera : (est.preciosFuera.alim ?? 1);
  const act = t.tecnicas.find(y => y.id === e.tecnica);
  return t.tecnicas.map(y => {
    const fijo = (y.costeFijo ?? y.fijo) * (e.escala ?? 1) * (e.mejoraO ?? 1);
    const coste = y.materias * m * (e.mejoraM ?? 1) + y.trabajoPorUnidad * w * (e.mejoraT ?? 1) + fijo * est.nivel / q;
    const capital = (e.capital + Math.max(0, (y.inversion || 0) - (act.inversion || 0)) * (e.escala ?? 1)) * est.nivel;
    return { id: y.id, nombre: y.nombre, coste, q, r: (precio - coste) * q / capital, productividad: y.unidadesPorTrabajador ?? y.productividad };
  });
}

// ---------------------------------------------------------------- al cerrar el año: rentabilidades e inversión
export function cierreReguladores(est, emp) {
  const R = est.P.reguladores, S = est.reg, rn = R.tasaNormal, reg = est.regAnio || { sectores: {}, decisiones: [] };
  for (const [id, sec] of Object.entries(S.sectores)) for (const eid of Object.keys(sec.rDentro || {})) {
    const x = emp.find(y => y.id === eid); if (x) sec.rDentro[eid] = x.rentabilidad;
  }
  const sc = S.sectores.carton;
  if (sc) {
    const C = R.carton, fab = est.empresas.find(e => e.id === "fabrica");
    // la rama decide hoy la capacidad que tendrá dentro de dos años: crece con la demanda esperada y con lo que el
    // capital regulador gana por encima de lo normal
    const g = acotar(C.tendencia + C.ajuste * (sc.rReg - rn), -0.08, 0.15);
    const ultima = sc.tuberia.length ? sc.tuberia[sc.tuberia.length - 1] : sc.S;
    sc.tuberia.push(ultima * (1 + g));
    // la fábrica: dentro de la rama gana cuota quien produce más barato (puede bajar el precio y ampliar); quien produce
    // más caro sigue el precio del regulador con un margen «residual» y crece menos (Shaikh, cap. 7, pp. 405-406 y 413-414)
    if (fab && !fab.cerrada) {
      const x = emp.find(y => y.id === "fabrica"), q = C.cantidad0 * (fab.qIdx ?? 1) * (fab.pedidos ?? 1);
      const ci = x && q > 0 ? (x.ventas - x.beneficio) / q : sc.coste;
      sc.costeFabrica = ci;
      sc.cuota.fabrica *= Math.exp(-C.cuota * acotar(ci / sc.coste - 1, -0.2, 0.2));
    }
    reg.sectores.carton.inversionRama = g; reg.sectores.carton.rentabilidadFabrica = sc.rDentro.fabrica; reg.sectores.carton.costeFabrica = sc.costeFabrica;
  }
  if (S.sectores.piezas && reg.sectores.piezas) reg.sectores.piezas.rentabilidadProveedor = S.sectores.piezas.rDentro.piezas;
  if (reg.sectores.pan) reg.sectores.pan.rentabilidad = { ...S.sectores.pan.rDentro };
  delete est.regAnio;
  return reg;
}
// referencias que hacen falta después del año 1 (capacidad de partida de la fábrica, capital por unidad)
export function referenciasReguladores(est) {
  const fab = est.empresas.find(e => e.id === "fabrica");
  if (fab) { fab.capacidad0 = fab.capacidad; fab.capital0Unidad = fab.capital; }   // capital de partida por «unidad de cuota × capacidad de la rama»
}
