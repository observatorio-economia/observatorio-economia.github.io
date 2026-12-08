// Mide lo que mueve cada noticia con el motor de hoy y escribe «mueve-medido.mjs» (04/12/2026).
// Regla: el pueblo como lo abre la web (motor dinámico, modo semilla, fuerza 0,7, recursos «como hasta ahora», capitales
// reguladores), la noticia el año 2, frente al mismo pueblo sin ella. Si la noticia trae «prueba» ({ anio, base }), se pone
// ese año y los dos pueblos llevan las noticias de base. Se mira el año de la noticia y cinco años después.
// El texto sale solo, con frases cortas. Las cifras de «mueve» de los archivos de noticias son de cuando se escribieron;
// la web enseña al docente las de aquí. Si el motor cambia: node medir-noticias.mjs
// Uso: node medir-noticias.mjs [carpeta de salida] (por defecto, esta)
import { readFileSync, writeFileSync } from "node:fs";
import { crearPueblo, calcularAnio } from "./motor.mjs";
import { P_DIN } from "./dinamica.mjs";
import { CENSO } from "./datos-empresas.mjs";
import { NOTICIAS as N_CENSO } from "./noticias-censo48.mjs";
import { NOTICIAS_VIVIENDA } from "./noticias-vivienda.mjs";
import { NOTICIAS_DINERO_EXTERIOR } from "./noticias-dinero-exterior.mjs";
import { NOTICIAS_AMBIENTE } from "./noticias-ambiente.mjs";
import { NOTICIAS_MICRO } from "./noticias-micro.mjs";
import { NOTICIAS_CATALOGO } from "./noticias-catalogo.mjs";
import { NOTICIAS_COMERCIO } from "./noticias-comercio.mjs";
import { NOTICIAS_RECURSOS } from "./noticias-recursos.mjs";

const hogares = JSON.parse(readFileSync(new URL("./pueblo.json", import.meta.url), "utf8"));
const PAR = { rec: { activa: true, escenario: "comoHastaAhora" }, reguladores: { activo: true }, din: { activa: true, reloj: { ...P_DIN.reloj, modo: "semilla" }, salario: { ...P_DIN.salario, fuerza: 0.7 } } };
const ANIOS = 12, DESPUES = 5, LEJOS = 10;
const NOMBRE = Object.fromEntries(CENSO.empresas.map(e => [e.id, e.nombre]));
// también las del polígono (el proveedor de la Ford y las que abren después)
for (const e of crearPueblo({ hogares, parametros: PAR }).empresas) if (e.nombre && !NOMBRE[e.id]) NOMBRE[e.id] = e.nombre;

const fmt = (x, d = 1) => x.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d });
const ent = x => (x < 0 ? "−" : "") + Math.round(Math.abs(x)).toLocaleString("es-ES", { useGrouping: true });
const miles = x => Math.abs(x) >= 1e6 ? `${x < 0 ? "−" : ""}${fmt(Math.abs(x) / 1e6, 2)} millones` : `${ent(x / 1000)} mil`;
const pc = (a, b) => b ? 100 * (a / b - 1) : 0;
const sig = (x, d = 1) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), d) + " %";

function correr(n) {
  const an = n.prueba?.anio || 2, base = n.prueba?.base || {};
  let a = crearPueblo({ hogares, parametros: PAR }), b = crearPueblo({ hogares, parametros: PAR });
  const R = {};
  for (let i = 2; i <= ANIOS + an - 2; i++) {
    const nb = base[i] || [];
    const na = i === an ? [...nb.filter(p => !(n.piezas || []).some(q => q.tipo === p.tipo && q.empresa === p.empresa && q.grupo === p.grupo)), ...(n.piezas || [])] : nb;
    a = calcularAnio(a, { noticias: na, acuerdos: i === an ? n.acuerdos || {} : {} });
    b = calcularAnio(b, { noticias: nb });
    R[i] = { x: a.historia.at(-1), y: b.historia.at(-1) };
  }
  return { an, R };
}

// lo que cambia un año, en frases; solo lo que se nota
function frases(x, y, ids, largo) {
  const f = [];
  const dIpc = 100 * (x.ipc - y.ipc);
  if (Math.abs(dIpc) >= 0.1) f.push(`el IPC sube un ${fmt(100 * x.ipc)} % (sin la noticia, un ${fmt(100 * y.ipc)} %)`);
  const dp = x.pueblo.parados - y.pueblo.parados;
  if (Math.abs(dp) >= 1) { const uno = Math.abs(Math.round(dp)) === 1; f.push(`hay ${ent(Math.abs(dp))} ${uno ? "parado" : "parados"} ${dp > 0 ? "más" : "menos"} (${ent(x.pueblo.parados)} en vez de ${ent(y.pueblo.parados)})`);
    // (07/12) si la noticia cambia cuánta gente vive en el pueblo, contar parados engaña: se dice también la tasa de paro
    const dh = x.pueblo.habitantes - y.pueblo.habitantes;
    if (Math.abs(dh) >= 0.02 * y.pueblo.habitantes) f.push(`viven ${ent(Math.abs(dh))} personas ${dh > 0 ? "más" : "menos"} en el pueblo, y la tasa de paro es del ${fmt(100 * x.pueblo.tasaParo)} % (sin la noticia, del ${fmt(100 * y.pueblo.tasaParo)} %)`); }
  const dr = pc(x.renta.neta, y.renta.neta);
  if (Math.abs(dr) >= 0.1) f.push(`la renta de los hogares, después de impuestos, ${dr > 0 ? "sube" : "baja"} un ${fmt(Math.abs(dr))} %`);
  const dc = pc(x.gasto.consumo, y.gasto.consumo);
  if (Math.abs(dc) >= 0.1) f.push(`lo que gastan los hogares ${dc > 0 ? "sube" : "baja"} un ${fmt(Math.abs(dc))} %`);
  const dpu = pc(x.gasto.enElPueblo, y.gasto.enElPueblo);
  if (Math.abs(dpu) >= 0.2 && Math.abs(dpu - dc) >= 0.2) f.push(`lo que gastan en las tiendas y bares del pueblo, un ${fmt(Math.abs(dpu))} % ${dpu > 0 ? "más" : "menos"}`);
  const dn = (x.hogaresQueNoLlegan || 0) - (y.hogaresQueNoLlegan || 0);
  if (Math.abs(dn) >= 2) f.push(`los hogares que gastan más de lo que ingresan pasan de ${ent(y.hogaresQueNoLlegan)} a ${ent(x.hogaresQueNoLlegan)}`);
  for (const id of ids) {
    const p = x.empresas.find(e => e.id === id), q = y.empresas.find(e => e.id === id); if (!p || !q) continue;
    if (p.cerrada && !q.cerrada) { f.push(`${(NOMBRE[id] || id).replace(/^./, c => c.toLowerCase())} ha cerrado (${ent(q.empleo)} empleos)`); continue; }
    const dv = pc(p.ventas, q.ventas), de = (p.empleo || 0) - (q.empleo || 0), db = (p.beneficio || 0) - (q.beneficio || 0);
    const partes = [];
    if (Math.abs(dv) >= 0.2) partes.push(`vende un ${fmt(Math.abs(dv))} % ${dv > 0 ? "más" : "menos"}`);
    if (Math.abs(de) >= 1) partes.push(`${de > 0 ? "contrata a" : "tiene"} ${ent(Math.abs(de))} ${de > 0 ? (Math.abs(de) === 1 ? "persona más" : "personas más") : (Math.abs(de) === 1 ? "empleo menos" : "empleos menos")} (${ent(p.empleo)})`);
    if (Math.abs(db) >= 5000) partes.push(`su beneficio pasa de ${miles(q.beneficio)} a ${miles(p.beneficio)} €`);
    if (partes.length) f.push(`${(NOMBRE[id] || id).replace(/^./, c => c.toLowerCase())}: ${partes.join(", ")}`);
  }
  const cierran = (x.flujos?.cierres || []).filter(c => !(y.flujos?.cierres || []).includes(c));
  if (cierran.length) f.push(`cierra${cierran.length > 1 ? "n" : ""}: ${cierran.map(c => NOMBRE[c] || c).join(", ")}`);
  const dpr = x.viv && y.viv ? pc(x.viv.precio, y.viv.precio) : 0;
  if (Math.abs(dpr) >= 0.5) f.push(`la vivienda vale un ${fmt(Math.abs(dpr))} % ${dpr > 0 ? "más" : "menos"}`);
  const dal = x.viv && y.viv ? pc(x.viv.alquilerMercado, y.viv.alquilerMercado) : 0;
  if (Math.abs(dal) >= 0.5) f.push(`el alquiler, un ${fmt(Math.abs(dal))} % ${dal > 0 ? "más" : "menos"}`);
  const ds = (x.ayuntamiento?.saldo || 0) - (y.ayuntamiento?.saldo || 0);
  if (Math.abs(ds) >= 20000) f.push(`las cuentas del ayuntamiento ${ds > 0 ? "mejoran" : "empeoran"} en ${miles(Math.abs(ds))} €`);
  if (largo) { const dt = (x.ambiente?.emisiones ?? 0) - (y.ambiente?.emisiones ?? 0); if (Math.abs(dt) >= 0.01 * Math.abs(y.ambiente?.emisiones || 1)) f.push(`las emisiones del pueblo, un ${fmt(Math.abs(pc(x.ambiente.emisiones, y.ambiente.emisiones)))} % ${dt > 0 ? "más" : "menos"}`); }
  return f;
}
const lista = f => f.length === 1 ? f[0] : f.slice(0, -1).join("; ") + "; y " + f.at(-1);
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

const TODAS = [...N_CENSO, ...NOTICIAS_VIVIENDA, ...NOTICIAS_DINERO_EXTERIOR, ...NOTICIAS_AMBIENTE, ...NOTICIAS_MICRO,
  ...NOTICIAS_CATALOGO.filter(n => n.piezas || n.acuerdos), ...NOTICIAS_COMERCIO, ...NOTICIAS_RECURSOS];
const MUEVE = {}, CIFRAS = {};
let malas = 0;
for (const n of TODAS) {
  if (n.auxiliar) continue;
  let r;
  try { r = correr(n); } catch (err) { console.log(`FALLA ${n.id}: ${err.message}`); malas++; continue; }
  const RAMA = { piezas: "piezas", carton: "fabrica" };   // las noticias del capital regulador hablan de la rama
  const ids = [...new Set((n.piezas || []).flatMap(p => [p.empresa, RAMA[p.rama], ...(p.empresas ? Object.keys(p.empresas) : [])]).filter(Boolean))].filter(id => NOMBRE[id]);
  const A = r.R[r.an], B = r.R[r.an + DESPUES], C = r.R[r.an + LEJOS];
  const cuadra = [A, B, C].every(z => { const c = z.x.cuentas?.comprobaciones; return !c || Object.values(c).every(v => typeof v !== "number" || Math.abs(v) < 1); });
  if (!cuadra) { malas++; console.log(`NO CUADRA ${n.id}`); }
  const f1 = frases(A.x, A.y, ids, false), f2 = frases(B.x, B.y, ids, true);
  const anioTxt = r.an === 2 ? "Con la noticia el año 2" : `Con la noticia el año ${r.an}, después de las de antes`;
  let t = `${anioTxt}, frente al mismo pueblo sin ella. `;
  t += f1.length ? `Ese año: ${lista(f1)}. ` : "Ese año casi no se nota en el pueblo. ";
  t += f2.length ? `Cinco años después: ${lista(f2)}.` : "Cinco años después ya no se nota.";
  // diez años después, solo si allí pasa algo grande que a los cinco no se veía (un cierre, un concurso perdido)
  const cierranC = (C.x.flujos?.cierres || []).filter(c => !(C.y.flujos?.cierres || []).includes(c));
  const grande = Math.abs(C.x.pueblo.parados - C.y.pueblo.parados) >= 5 || cierranC.length || ids.some(id => { const p = C.x.empresas.find(e => e.id === id), q = C.y.empresas.find(e => e.id === id); return p && q && Math.abs((p.empleo || 0) - (q.empleo || 0)) >= 10; });
  if (grande) t += ` Diez años después: ${lista(frases(C.x, C.y, ids, true))}.`;
  MUEVE[n.id] = t;
  CIFRAS[n.id] = { anio: r.an, ipc: [A.y.ipc, A.x.ipc], parados: [A.y.pueblo.parados, A.x.pueblo.parados], paradosDespues: [B.y.pueblo.parados, B.x.pueblo.parados], renta: [A.y.renta.neta, A.x.renta.neta] };
  console.log(`${cuadra ? "ok  " : "MAL "} ${n.id}: ${t.slice(0, 170)}…`);
}
const salida = new URL((process.argv[2] || ".").replace(/\/?$/, "/") + "mueve-medido.mjs", `file://${process.cwd()}/`);
writeFileSync(salida, `// Lo que mueve cada noticia con el motor de hoy: lo escribe medir-noticias.mjs (${new Date().toISOString().slice(0, 16)}).\n// No se edita a mano: si el motor cambia, se vuelve a correr.\nexport const MUEVE = ${JSON.stringify(MUEVE, null, 1)};\nexport const CIFRAS_MUEVE = ${JSON.stringify(CIFRAS)};\n`);
console.log(`\n${Object.keys(MUEVE).length} noticias medidas · ${malas} con problemas · ${salida.pathname}`);
process.exitCode = malas ? 1 : 0;
