// Motor 2 de Oikos · EL CALENDARIO DEL CURSO (prototipo de Fable, 05/12/2026).
// El pueblo avanza por años; el curso, por situaciones de aprendizaje (SA). El calendario dice qué años del pueblo son de
// cada SA, qué noticia se estudia en cada uno y cuántos años pasan entre una SA y la siguiente sin clase.
//
//   tramos: [
//     { sa: 3, titulo, anios: ["fabrica", "automatiza"] }          años de clase: una noticia por año, con pleno
//     { paso: 2, fondo: { 2: ["credito-facil"] } }                  años de paso: el pueblo avanza solo, sin clase; «fondo» son
//                                                                   noticias que pasan esos años y la clase ve en el resumen
//   ]
//   Un año de clase puede ser { id, fondo: [ids], espera: { cierre: "bolleria", forzar: true } }.
//
//   desplegar(calendario)                 → la lista de años: [{ anio, sa, clase, id, fondo, espera }]
//   prepararTerreno(anios)                → añade como noticia de fondo, años antes, lo que una noticia necesita (META.prepara)
//   piezasDelAnio(est, fila, N, estadoCal)→ las piezas que entran ese año (ajustadas al pueblo, con lo pendiente y la calma)
//   comprobarCurso({ ... })               → juega el curso entero en una copia y devuelve, año a año, cifras y avisos
import { META, NOTICIAS_TIEMPO, ajustarNoticia, revisarNoticia, huellaAnio, peor } from "./coherencia-noticias.mjs";

export function desplegar(cal) {
  const out = []; let anio = 2;
  for (const t of cal.tramos) {
    if (t.paso) for (let k = 1; k <= t.paso; k++) out.push({ anio: anio++, sa: null, clase: false, id: "nada", fondo: [...((t.fondo || {})[k] || [])] });
    else for (const a of t.anios) { const x = typeof a === "string" ? { id: a } : a; out.push({ anio: anio++, sa: t.sa, titulo: t.titulo, clase: true, id: x.id, fondo: [...(x.fondo || [])], espera: x.espera || null }); }
  }
  return out;
}

// «Noticias que se preparan solas»: si una noticia de clase pide un antecedente y no está en el calendario, se pone de fondo
// los años que hagan falta antes. Devuelve los años (copia) y lo que ha añadido.
export function prepararTerreno(anios) {
  const A = anios.map(a => ({ ...a, fondo: [...a.fondo] })), puesto = [];
  for (const fila of A) {
    const meta = META[fila.id]; if (!fila.clase || !meta || !meta.prepara) continue;
    for (const pr of meta.prepara) {
      const ya = A.some(a => a.anio < fila.anio && a.anio >= fila.anio - pr.antes - 3 && (a.id === pr.id || a.fondo.includes(pr.id)));
      if (ya) continue;
      const donde = A.find(a => a.anio === Math.max(2, fila.anio - pr.antes));
      if (!donde || donde.anio >= fila.anio) { puesto.push({ para: fila.id, id: pr.id, anio: null, texto: `«${pr.id}» tendría que salir ${pr.antes} años antes de «${fila.id}» y no hay sitio: la noticia llega demasiado pronto en el curso.` }); continue; }
      donde.fondo.push(pr.id); puesto.push({ para: fila.id, id: pr.id, anio: donde.anio, texto: `«${pr.id}» entra de fondo el año ${donde.anio}, ${fila.anio - donde.anio} años antes de «${fila.id}».` });
    }
  }
  return { anios: A, puesto };
}

// Las piezas de un año del calendario sobre el pueblo de hoy. estadoCal lleva lo pendiente: { despues: [piezas], vuelven: [{ anio, id }], previas: [{ id, anio }] }
export function piezasDelAnio(est, fila, N, estadoCal, { calma = true, modo = "semilla" } = {}) {
  const anio = est.anio + 1, avisos = [], titulares = [];
  const ids = [fila.id, ...fila.fondo, ...estadoCal.vuelven.filter(v => v.anio === anio).map(v => v.id)].filter(i => i && i !== "nada");
  let piezas = [...estadoCal.despues], acuerdos = {}; const despues = [];
  for (const id of ids) {
    const n0 = N[id]; if (!n0) { avisos.push({ nivel: "rompe", texto: `La noticia «${id}» no existe.` }); continue; }
    const fondo = id !== fila.id;
    for (const a of revisarNoticia(est, { ...n0, id }, { previas: estadoCal.previas, modo, ajustada: true })) avisos.push({ ...a, de: id });
    const n = ajustarNoticia(est, { ...n0, id });
    piezas.push(...n.noticias); Object.assign(acuerdos, n.acuerdos || {}); titulares.push((fondo ? "(de fondo) " : "") + n.titular);
    if (n0.despues && N[n0.despues]) despues.push(...(N[n0.despues].noticias || []));
    const meta = META[id]; if (meta && meta.vuelve) estadoCal.vuelven.push({ anio: anio + meta.vuelve.en, id: meta.vuelve.id });
    estadoCal.previas.push({ id, anio });
  }
  if (fila.espera && fila.espera.cierre) {
    const e = est.empresas.find(x => x.id === fila.espera.cierre);
    if (e && e.cerrada) avisos.push({ nivel: "rompe", texto: `Se esperaba que ${e.nombre} cerrase este año, pero ya cerró el año ${e.anioCierre}.` });
    else if (e && fila.espera.forzar) {
      const r = est.historia.at(-1).empresas.find(x => x.id === e.id);
      if (r && r.beneficio >= 0) avisos.push({ nivel: "ojo", texto: `${e.nombre} cierra este año por el calendario, pero el año pasado ganó dinero: a la clase le faltará la causa.` });
      piezas.push({ tipo: "cierre", empresa: e.id });
    }
  }
  estadoCal.despues = despues;
  if (calma && fila.clase && est.din) piezas.push({ tipo: "calma" });
  return { piezas, acuerdos, avisos, titulares };
}
export const estadoCalNuevo = () => ({ despues: [], vuelven: [], previas: [] });

// Juega el curso entero en una copia. motor: { crearPueblo, calcularAnio }. N: { id: { titular, noticias, acuerdos, despues } }.
export function comprobarCurso({ motor, hogares, parametros, N, anios, reparto = [], calma = true, modo = "semilla", contraste = false, cada }) {
  N = { ...Object.fromEntries(NOTICIAS_TIEMPO.map(n => [n.id, { titular: n.titulo, noticias: n.piezas }])), ...N };
  let est = motor.crearPueblo({ hogares: structuredClone(hogares), parametros });
  const cal = estadoCalNuevo(), filas = [], aplicados = [];
  const foto = e => reparto.map(id => { const h = e.hogares.find(x => x.id === id); return h ? { adultos: h.personas.filter(p => p.edad >= 18).map(p => p.situacion).sort().join("+"), menores: h.personas.filter(p => p.edad < 18).length, n: h.personas.length } : null; });
  const f0 = foto(est);
  for (const fila of anios) {
    const { piezas, acuerdos, avisos, titulares } = piezasDelAnio(est, fila, N, cal, { calma, modo });
    const antes = est.historia.at(-1);
    // el mismo año sin la noticia de clase (con lo demás igual): lo que hace la noticia
    let sin = null; if (contraste && fila.clase && fila.id !== "nada" && N[fila.id]) { const propias = new Set(ajustarNoticia(est, { ...N[fila.id], id: fila.id }).noticias.map(x => JSON.stringify(x))); try { sin = motor.calcularAnio(est, { noticias: piezas.filter(x => !propias.has(JSON.stringify(x))), acuerdos: {} }).historia.at(-1); } catch { sin = null; } }
    est = motor.calcularAnio(est, { noticias: piezas, acuerdos }); aplicados.push({ noticias: piezas, acuerdos });
    const r = est.historia.at(-1);
    if (fila.espera && fila.espera.cierre) { const e = est.empresas.find(x => x.id === fila.espera.cierre); if (e && !(e.cerrada && e.anioCierre === r.anio)) avisos.push({ nivel: "rompe", texto: `Se esperaba que ${e.nombre} cerrase el año ${r.anio} y ${e.cerrada ? "cerró el año " + e.anioCierre : "sigue abierta"}.` }); }
    filas.push({ ...fila, titulares, avisos, peor: peor(avisos), efectoParados: sin ? r.pueblo.parados - sin.pueblo.parados : null, efectoRenta: sin ? r.renta.porPersona / r.nivel - sin.renta.porPersona / sin.nivel : null, parados: r.pueblo.parados, tasaParo: r.pueblo.tasaParo, dParados: r.pueblo.parados - antes.pueblo.parados, ipc: r.ipc, euribor: est.euribor,
      vivienda: r.viv ? r.viv.precio : null, mora: r.banco ? r.banco.tasaMora : null, credito: est.banco ? est.banco.facilidad : null, cierres: r.flujos && r.flujos.cierres ? [...r.flujos.cierres] : [], paroComarca: est.din ? est.din.u : null, brecha: est.din ? est.din.x : null, huella: huellaAnio(r) });
    if (cada) cada(filas.at(-1), est, sin, r);   // Fable, revisión 05/12: el año sin la noticia y el registro del año, para medir los hogares de la clase
  }
  const f1 = foto(est); let jub = 0, sinMenores = 0, conMenores0 = 0, faltan = 0;
  f1.forEach((x, i) => { if (!x) { faltan++; return; } if (/pensionista/.test(x.adultos) && !/pensionista/.test(f0[i].adultos)) jub++; if (f0[i].menores) { conMenores0++; if (!x.menores) sinMenores++; } });
  return { filas, est, aplicados, hogares: { n: reparto.length, faltan, jubilacionesNuevas: jub, conMenoresAlEmpezar: conMenores0, yaSinMenores: sinMenores },
    resumen: { anios: filas.length, clase: filas.filter(f => f.clase).length, paso: filas.filter(f => !f.clase).length, rompe: filas.filter(f => f.peor === "rompe").length, ojo: filas.filter(f => f.peor === "ojo").length } };
}

// ---------------------------------------------------------------- el curso de ejemplo (dosier, parte 3)
// Las SA y su orden son las del diseño del 29/11 (¿Qué es la economía?, El comportamiento humano, La producción, El mercado,
// Crecimiento y desarrollo, El mercado laboral, El Estado y sus cuentas, El dinero, Comercio internacional, Las finanzas).
// Las noticias son las que ya hay en la web. Jordi decide; lo que no encaja está dicho en el dosier.
export const CURSO_EJEMPLO = {
  nombre: "Curso entero (ejemplo de Fable): un pueblo, diez SA",
  tramos: [
    { sa: 1, titulo: "¿Qué es la economía? · La cesta de la compra sube", anios: ["alimentos-suben"] },
    { sa: 2, titulo: "El comportamiento humano · Quién tiene colchón", anios: ["nada"] },
    { sa: 3, titulo: "La producción · La fábrica pierde un cliente y automatiza", anios: ["fabrica", "automatiza"] },
    { sa: 4, titulo: "El mercado · La luz y el gas suben un 21 %", anios: ["gas-2022"] },
    { sa: 5, titulo: "Crecimiento y desarrollo · Una caída de pedidos que se extiende", anios: ["bolleria-pierde-contrato"] },
    { paso: 2, fondo: { 2: ["credito-facil"] } },
    { sa: 6, titulo: "El mercado laboral · La bollería cierra; el salario mínimo", anios: [{ id: "nada", espera: { cierre: "bolleria", forzar: true } }, "smi"] },
    { sa: 7, titulo: "El Estado y sus cuentas · El Estado recorta lo que transfiere", anios: ["recorte-transferencias"] },
    { sa: 8, titulo: "El dinero · Inflación de fuera y subida de tipos", anios: ["inflacion-importada", "bce-sube-tipos"] },
    { sa: 9, titulo: "Comercio internacional · El arancel de Estados Unidos", anios: ["arancel-eeuu"] },
    { sa: 10, titulo: "Las finanzas · Estalla la burbuja", anios: ["crisis-financiera", "nada"] },
  ],
};
