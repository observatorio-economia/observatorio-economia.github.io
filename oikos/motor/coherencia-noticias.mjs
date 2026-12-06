// Motor 2 de Oikos · COHERENCIA DE LAS NOTICIAS CON EL ESTADO DEL PUEBLO (prototipo de Fable, 05/12/2026).
// Encargo: encargo-fable-oikos-temporalizacion-eventos-2026-12-05.md. Dosier: dosier-temporalizacion-eventos-fable-oikos-2026-12-05.md.
//
// El docente elige qué pasa y cuándo. Este módulo mira el pueblo de hoy antes de que la noticia entre y dice si encaja:
//   revisarNoticia(est, noticia, contexto)  → avisos [{ nivel: "rompe" | "ojo" | "nota", texto, arreglo? }]
//   ajustarNoticia(est, noticia)            → la misma noticia con los niveles puestos sobre el pueblo de hoy
//   huellaAnio(resumen)                     → tres cifras del año, para saber si una partida rehecha es la misma
// No cambia el estado: solo lee. No toca los archivos de noticias: lo que cada noticia pide va aquí, en META.
//
// Niveles:
//   «rompe»  la noticia no puede pasar tal cual: habla de algo que ya no existe, no cambia nada o hace lo contrario de lo que dice;
//   «ojo»    pasa, pero a la clase le costará seguir la causa (falta el antecedente, ya salió, la historia real manda…);
//   «nota»   algo que conviene saber (se queda para siempre, lleva otra noticia detrás).

export const BASE = { euribor: 0.02187, smi: 16576 };   // el año 1 del pueblo (parametros.mjs): las noticias se escribieron sobre él

// ---------------------------------------------------------------- lo que pide cada noticia (por id)
//   pide(est, ctx) → texto del aviso si el terreno no está preparado, o null
//   prepara        → noticias que conviene poner antes: [{ antes: años, id }]
//   vuelve         → la noticia deja algo que no vuelve solo: { en: años, piezas, titular }
//   unaVez         → solo puede pasar una vez
const aniosCon = (est, f, n) => est.historia.slice(-n).filter(f).length;
const subidaRealVivienda = (est, n) => { const H = est.historia; if (H.length <= n) return 0; const a = H.at(-1), b = H.at(-1 - n); return a.viv && b.viv ? (a.viv.precio / a.nivel) / (b.viv.precio / b.nivel) - 1 : 0; };
const pct = (x, d = 1) => (100 * x).toFixed(d).replace(".", ",") + " %";
const miles = x => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const META = {
  "crisis-financiera": {
    pide: est => {
      const facil = aniosCon(est, r => r.banco && r.banco.facilidad >= 1, 5), sube = subidaRealVivienda(est, 3);
      if (facil >= 2 || sube >= 0.12) return null;
      return `Estalla una burbuja que no se ha hinchado: el crédito no ha estado fácil y la vivienda ha subido un ${pct(sube)} real en tres años. En frío, la vivienda baja poco (un 6 % medido) y la morosidad no sube. Con crédito fácil tres o cuatro años antes y una subida de tipos el año anterior, la vivienda baja un 28 % en cuatro años y la morosidad llega al 4 %.`;
    },
    prepara: [{ antes: 4, id: "credito-facil" }, { antes: 1, id: "bce-sube-tipos" }],
    vuelve: { en: 5, id: "credito-normal", titular: "Los bancos vuelven a prestar con normalidad", piezas: [{ tipo: "credito", nivel: 0 }] },
    queda: "El crédito se queda cerrado y la constructora, con un 35 % menos de pedidos, hasta que otra noticia lo cambie.",
  },
  "credito-facil": { vuelve: null, queda: "El crédito se queda fácil hasta que otra noticia lo cambie (una crisis o «los bancos cierran el grifo»)." },
  "credito-cerrado": { vuelve: { en: 5, id: "credito-normal", titular: "Los bancos vuelven a prestar con normalidad", piezas: [{ tipo: "credito", nivel: 0 }] }, queda: "El crédito se queda cerrado hasta que otra noticia lo cambie." },
  "pensiones-no-siguen-ipc": {
    pide: est => est.ipc >= 0.04 ? null : `El titular habla de «un año de precios altos», y el IPC del año pasado fue del ${pct(est.ipc)}. Con precios al 2 %, los pensionistas casi no pierden y no hay nada que estudiar.`,
    prepara: [{ antes: 1, id: "inflacion-importada" }],
  },
  "irpf-sin-deflactar": {
    pide: est => est.ipc >= 0.04 ? null : `«La inflación afloja», pero no ha habido inflación alta: el IPC del año pasado fue del ${pct(est.ipc)}. La progresividad en frío casi no se nota.`,
    prepara: [{ antes: 1, id: "inflacion-importada" }],
  },
  "bce-baja-tipos": { pide: est => est.euribor >= 0.02 ? null : `El euríbor está en el ${pct(est.euribor, 2)}: si pierde dos puntos se queda en negativo.` },
  "comarca-cierre": { pide: est => est.din && est.din.u >= 0.15 ? `La comarca ya está en recesión (paro del ${pct(est.din.u)}): el cierre se suma a una caída que la clase no ha estudiado.` : null },
  "moratoria-turisticas": { pide: est => est.viv && (est.viv.turismo ?? 1) > 1.05 ? null : "València frena unas licencias que no han crecido: conviene que antes haya subido el turismo.", prepara: [{ antes: 1, id: "turisticas-valencia" }] },
  "confinamiento": { unaVez: true }, "confinamiento-sin-ayudas": { unaVez: true }, "se-compra-menos": { unaVez: true },   // noticias-curso.mjs (05/12)
  "horno-mecaniza": { unaVez: true }, "automatiza": { unaVez: true }, "cierra-banco": { unaVez: true }, "gasolinera-automatica": { unaVez: true }, "super-vecino": { unaVez: true },
  "inflacion-vuelve": { auxiliarDe: "inflacion-importada" }, "irpf-deflacta": { auxiliarDe: "irpf-sin-deflactar" }, "fondos-europeos-fin": { auxiliarDe: "fondos-europeos" }, "cosecha-normal": { auxiliarDe: "helada" },
};
// la noticia que devuelve el crédito a la normalidad (no está en el catálogo: la pone «vuelve»)
export const NOTICIAS_TIEMPO = [{ id: "credito-normal", titulo: "Los bancos vuelven a prestar con normalidad", piezas: [{ tipo: "credito", nivel: 0 }],
  mueve: "El crédito vuelve a su nivel normal: entrada del 20 % y cuota de un tercio de la renta.", ensena: "Tras una crisis financiera, el crédito tarda años en volver. En España estuvo cerrado de 2009 a 2013." }];

// ---------------------------------------------------------------- empresas de las que habla una pieza
const empresasDe = p => [p.empresa, ...(Array.isArray(p.empresas) ? p.empresas : p.empresas && typeof p.empresas === "object" ? Object.keys(p.empresas) : []),
  ...(p.tipo === "dana" && p.clientes ? Object.keys(p.clientes) : [])].filter(x => typeof x === "string");
const nombreE = e => (e.nombre || e.id).replace(/^./, c => c.toUpperCase());

// ---------------------------------------------------------------- niveles sobre el pueblo de hoy
// Las noticias de euríbor y de salario mínimo llevan un nivel fijo, escrito sobre el año 1 («el euríbor sube un punto» es
// «valor: 3,187 %»). Si el pueblo ya no está ahí, el mismo titular hace otra cosa: después de «gana dos puntos», «sube un
// punto» lo baja del 4,19 al 3,19 %. Aquí el paso se conserva y el nivel se pone sobre el de hoy.
export function ajustarPiezas(est, piezas = []) {
  const cambios = [];
  const out = piezas.map(p => {
    if (p.tipo === "euribor" && typeof p.valor === "number") {
      const paso = p.valor - BASE.euribor, hoy = est.euribor, nuevo = Math.max(-0.005, +(hoy + paso).toFixed(5));
      if (Math.abs(hoy - BASE.euribor) < 1e-6 || Math.abs(nuevo - p.valor) < 1e-6) return p;
      cambios.push({ tipo: "euribor", escrito: p.valor, hoy, puesto: nuevo, texto: `El euríbor está en el ${pct(hoy, 2)}, no en el ${pct(BASE.euribor, 2)} del año 1: la noticia lo ${paso >= 0 ? "sube" : "baja"} ${Math.abs(100 * paso).toFixed(1).replace(".", ",")} puntos, hasta el ${pct(nuevo, 2)} (tal como está escrita lo dejaría en el ${pct(p.valor, 2)}).` });
      return { ...p, valor: nuevo, ...(p.diciembre != null ? { diciembre: Math.max(-0.005, +(hoy + p.diciembre - BASE.euribor).toFixed(5)) } : {}) };
    }
    if (p.tipo === "smi" && typeof p.valor === "number" && est.idx) {
      const hoy = est.idx.smi, nuevo = Math.round(hoy * p.valor / BASE.smi);
      if (Math.abs(hoy - BASE.smi) < 1 || Math.abs(nuevo - p.valor) < 1) return p;
      cambios.push({ tipo: "smi", escrito: p.valor, hoy, puesto: nuevo, texto: `El salario mínimo ya está en ${miles(hoy / 14)} € al mes: la noticia lo sube un ${pct(p.valor / BASE.smi - 1)}, hasta ${miles(nuevo / 14)} € (tal como está escrita lo dejaría en ${miles(p.valor / 14)} €${p.valor < hoy ? ": lo bajaría" : ""}).` });
      return { ...p, valor: nuevo };
    }
    return p;
  });
  return { piezas: out, cambios };
}
// la noticia entera: piezas ajustadas y, si el titular lleva la cifra, el titular con la cifra nueva
export function ajustarNoticia(est, n) {
  const { piezas, cambios } = ajustarPiezas(est, n.noticias || n.piezas || []);
  let titular = n.titular || n.titulo || "";
  for (const c of cambios) {
    if (c.tipo === "euribor") titular = titular.replace(/pasa al \d+,\d+ %/, `pasa al ${pct(c.puesto, 2)}`);
    if (c.tipo === "smi") titular = titular.replace(/a [\d.]+ € al mes/, `a ${miles(c.puesto / 14)} € al mes`);
  }
  return { ...n, noticias: piezas, titular, ajustes: cambios };
}

// ---------------------------------------------------------------- la revisión
// noticia: { id, titular, noticias: [piezas], acuerdos }. ctx: { previas: [{ id, anio }], modo: "semilla" | "historia", ajustada: bool }
export function revisarNoticia(est, noticia, ctx = {}) {
  const avisos = [], piezas = noticia.noticias || noticia.piezas || [], id = noticia.id, meta = META[id] || {};
  const pon = (nivel, texto, arreglo) => avisos.push({ nivel, texto, ...(arreglo ? { arreglo } : {}) });
  if (!piezas.length && !noticia.acuerdos) return avisos;   // un año tranquilo siempre encaja
  // 1. habla de una empresa que ya no existe
  const vistas = new Set();
  for (const p of piezas) for (const eid of empresasDe(p)) {
    if (vistas.has(eid)) continue; vistas.add(eid);
    const e = est.empresas.find(x => x.id === eid);
    if (e && e.cerrada) pon("rompe", `${nombreE(e)} cerró el año ${e.anioCierre ?? "?"}: la noticia habla de una empresa que ya no existe y no movería nada.`);
  }
  // 2. no cambia nada: el pueblo ya está así
  for (const p of piezas) {
    if (p.tipo === "tecnica") { const e = est.empresas.find(x => x.id === p.empresa); if (e && !e.cerrada && e.tecnica === p.tecnica) pon("rompe", `${nombreE(e)} ya trabaja con esa técnica: la noticia no cambia nada.`); }
    if (p.tipo === "credito" && est.banco && est.banco.facilidad === Math.max(-1, Math.min(2, Math.round(p.nivel)))) pon("rompe", `El crédito ya está así (${["cerrado", "normal", "fácil", "muy fácil"][est.banco.facilidad + 1]}): la noticia no cambia nada.`);
    if (p.tipo === "zonaTensionada" && est.viv && !!est.viv.zonaTensionada === (p.activa !== false)) pon("rompe", "El pueblo ya es zona tensionada: la noticia no cambia nada.");
    if (p.tipo === "deflactarIrpf" && est.P && est.P.deflactarIrpf === p.valor && !piezas.some(q => q !== p && q.tipo !== "inflacionFuera")) pon("rompe", p.valor ? "Los tramos del IRPF ya se actualizan con la inflación: la noticia no cambia nada." : "Los tramos del IRPF ya están congelados: la noticia no cambia nada.");
    if (p.tipo === "iva" && est.P && est.P.iva && Math.abs(est.P.iva[p.grupo] - p.valor) < 1e-9) pon("rompe", "Ese IVA ya está en ese tipo: la noticia no cambia nada.");
    if (p.tipo === "cierre") { const e = est.empresas.find(x => x.id === p.empresa); if (e && e.cerrada && !vistas.has(p.empresa)) pon("rompe", `${nombreE(e)} ya cerró.`); }
  }
  // 3. hace lo contrario de lo que dice (niveles fijos), si no se ha ajustado
  if (!ctx.ajustada) for (const c of ajustarPiezas(est, piezas).cambios) {
    const dice = Math.sign(c.escrito - BASE[c.tipo]), hace = Math.sign(c.escrito - c.hoy);
    pon(dice !== hace ? "rompe" : "ojo", c.texto, "ajustar");
  } else for (const c of ajustarPiezas(est, piezas).cambios) pon("nota", c.texto);
  // 4. ya salió
  const antes = (ctx.previas || []).filter(x => x.id === id);
  if (antes.length && id) pon(meta.unaVez ? "rompe" : "ojo", `Esta noticia ya salió el año ${antes.map(x => x.anio).join(" y el ")}${meta.unaVez ? ": solo puede pasar una vez." : ". Repetida, la clase verá el mismo titular con otro resultado."}`);
  // 5. la historia real manda en lo de fuera
  if (ctx.modo === "historia" && est.din) {
    const t = new Set(piezas.map(p => p.tipo));
    if (t.has("euribor")) pon("ojo", "En la historia real, el euríbor de cada año es el de verdad: la noticia manda solo este año y el siguiente vuelve el real.");
    if (t.has("credito")) pon("ojo", "En la historia real, el crédito de cada año es el de verdad (muy fácil hasta 2007, cerrado de 2009 a 2013): la noticia manda solo este año.");
    if (t.has("empleoComarca") || t.has("ciclo")) pon("ojo", "En la historia real, el paro de la comarca es el de la Comunitat de ese año: la noticia no lo mueve; solo toca a las empresas del pueblo.");
    if (t.has("turismo")) pon("ojo", "En la historia real, el turismo de València es el de ese año: la noticia manda solo este año.");
  }
  // 6. el terreno: lo que la noticia necesita que haya pasado antes
  if (meta.pide) { const t = meta.pide(est, ctx); if (t) pon("ojo", t, meta.prepara ? { prepara: meta.prepara } : undefined); }
  if (meta.auxiliarDe && !(ctx.previas || []).some(x => x.id === meta.auxiliarDe)) pon("ojo", `Esta noticia solo deshace «${meta.auxiliarDe}», que no ha salido.`);
  // 7. lo que se queda
  if (meta.queda) pon("nota", meta.queda + (meta.vuelve ? ` El calendario pone «${meta.vuelve.titular}» ${meta.vuelve.en} años después.` : ""));
  const eur = piezas.find(p => p.tipo === "euribor"); if (eur && ctx.modo !== "historia") pon("nota", "El euríbor se queda en el nivel nuevo hasta que otra noticia lo cambie.");
  return avisos;
}
export const peor = avisos => avisos.some(a => a.nivel === "rompe") ? "rompe" : avisos.some(a => a.nivel === "ojo") ? "ojo" : avisos.length ? "nota" : "bien";

// ---------------------------------------------------------------- la huella de un año
// Tres cifras del cierre. Se guardan con la partida; al rehacerla, si no coinciden, el motor ha cambiado y el pueblo ya no
// es el que vio la clase.
export const huellaAnio = r => `${r.pueblo.parados}|${Math.round(r.renta.neta / 1000)}|${(100 * r.ipc).toFixed(2)}`;
export function compararHuellas(guardadas = [], historia = []) {
  const dif = [];
  guardadas.forEach((h, i) => { const r = historia[i + 1]; if (!h || !r) return; const n = huellaAnio(r); if (n !== h) { const [p0, r0, i0] = h.split("|"), [p1, r1, i1] = n.split("|"); dif.push({ anio: r.anio, antes: { parados: +p0, renta: +r0, ipc: +i0 }, ahora: { parados: +p1, renta: +r1, ipc: +i1 } }); } });
  return dif;
}
