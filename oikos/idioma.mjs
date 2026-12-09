// Oikos 2 · el idioma de la pantalla (08/12/2026). El juego está escrito en castellano y su lógica usa esos textos; esta capa
// solo cambia lo que se ve. Con el valenciano elegido, traduce cada texto que entra en la página (y los atributos title,
// aria-label, placeholder y alt) con el diccionario de idioma-va.mjs:
//   1. el texto exacto;
//   2. el texto con sus números cambiados por {0}, {1}… (las cifras de cada año y de cada casa);
//   3. las plantillas con huecos de texto (nombres, titulares), comparando por el principio de la frase.
// Lo que no está en el diccionario se queda en castellano: así un fallo nunca rompe el juego.
// El idioma se elige en cada dispositivo (docente y alumnos por separado) y se guarda en localStorage («oikos2-idioma»).

export const idioma = () => { try { return localStorage.getItem("oikos2-idioma") === "va" ? "va" : "es"; } catch { return "es"; } };
export function ponerIdioma(i) { try { localStorage.setItem("oikos2-idioma", i === "va" ? "va" : "es"); } catch {} location.reload(); }

let EXACTO = null, PLANT = null, CUBOS = null, CACHE = new Map();
const NUM = /(?<![\p{L}\d{])[-−+]?\d+(?:[.,]\d+)*(?![\p{L}\d}])/gu;
const norm = s => s.replace(/\s+/g, " ").trim();
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FRASE = /(?<=[.;])\s+(?=[\p{Lu}¿«(\d{])/u;
function prepara(D0) {
  EXACTO = new Map(); PLANT = new Map(); CUBOS = new Map();
  // un texto de varias frases también vale frase a frase (el juego a veces las pinta juntas con otras, o sueltas):
  // si el castellano y el valenciano tienen las mismas frases, cada pareja entra como una entrada más
  const D = [...D0], ya = new Set(D0.map(([es]) => es));
  for (const [es, va] of D0) { if (!va || !FRASE.test(es)) continue;
    const a = es.split(FRASE), b = va.split(FRASE); if (a.length !== b.length) continue;
    a.forEach((x, i) => { const hx = (x.match(/\{\d+\}/g) || []).sort().join(), hy = (b[i].match(/\{\d+\}/g) || []).sort().join();
      if (hx === hy && x.length > 12 && !ya.has(x)) { ya.add(x); D.push([x, b[i]]); } }); }
  // «… {2}» al final suele ser un añadido que puede venir vacío: también vale sin él
  for (const [es, va] of D0) { if (!va) continue; const a = es.match(/^(.*\S)\s+\{(\d+)\}$/), b = va.match(/^(.*\S)\s+\{(\d+)\}$/);
    if (a && b && a[2] === b[2] && !ya.has(a[1])) { ya.add(a[1]); D.push([a[1], b[1]]); } }
  for (const [es, va] of D) {
    if (!va || (es === va && !/\{\d+\}/.test(es))) continue;
    if (!/\{\d+\}/.test(es)) { EXACTO.set(norm(es), va); continue; }
    PLANT.set(norm(es), va);
    const trozos = norm(es).split(/\{(\d+)\}/), orden = [];
    let re = "^", lit = 0; trozos.forEach((t, i) => { if (i % 2) { re += "(.*?)"; orden.push(+t); } else { re += escRe(t); lit += t.length; } }); re += "$";
    const cab = trozos[0].slice(0, 4).toLowerCase();   // las plantillas se agrupan por cómo empiezan (hasta 4 letras)
    const c = CUBOS.get(cab) || []; c.push({ re: new RegExp(re, "u"), orden, va, lit, peso: lit + (trozos[0] ? 15 : 0) }); CUBOS.set(cab, c);   // la que empieza con texto fijo pesa más
  }
  for (const c of CUBOS.values()) c.sort((x, y) => y.peso - x.peso);   // primero la plantilla con más texto fijo: la más concreta
}
const pon = (va, vals) => va.replace(/\{(\d+)\}/g, (_, k) => vals[+k] !== undefined ? vals[+k] : "");
function plantilla(c, hondo, cortas) {
  // todas las que encajan, de la que tiene más texto fijo a la que menos; gana la primera que deja traducidos sus huecos
  // (o, si ninguna, la que deja menos huecos en castellano)
  const k = c.toLowerCase(), vistos = new Set(), cands = [];
  for (const n of [4, 3, 2, 1, 0]) { if (n > k.length) continue; for (const p of CUBOS.get(k.slice(0, n)) || []) if (!vistos.has(p) && (cortas ? p.lit < 5 : p.lit >= 5)) { vistos.add(p); cands.push(p); } }
  cands.sort((x, y) => y.peso - x.peso);
  let mejor = null, probadas = 0;
  for (const p of cands) { const m = c.match(p.re); if (!m) continue;
    let malos = 0; const vals = [];
    p.orden.forEach((k, i) => { const x = m[i + 1], t = hondo < 8 ? T(x, hondo + 1) : x; vals[k] = t; if (t === x && /\p{L}{3}/u.test(x) && /\s/.test(x.trim())) malos++; });
    const r = pon(p.va, vals); if (r === c) continue;
    if (globalThis.__DEPURA) console.log("plantilla", hondo, p.lit, malos, p.re.source.slice(0, 80));
    if (!mejor || malos < mejor.malos) mejor = { r, lit: p.lit, malos };
    if (malos === 0 || ++probadas >= 6) break;
  }
  return mejor || undefined;
}
function frases(c, hondo) {
  let trozos = c.split(/(?<=\.)\s+(?=\S)|\s+(?=\((?:de fondo|se ve|sin la noticia)\b)/u);   // primero por frases;
  if (trozos.length < 2) trozos = c.split(/(?<=;)\s+(?=\S)/u);   // si es una sola, por sus partes
  if (trozos.length < 2) { const t = c.split(/,\s+(?=\S)/u); if (t.length > 2 && t.every(x => /: /.test(x))) return t.map(x => T(x, hondo + 1)).join(", "); }   // listas «nombre: valor, nombre: valor»
  if (trozos.length < 2) return undefined;
  const tr = trozos.map(x => T(x, hondo + 1)); return tr.some((x, i) => x !== trozos[i]) ? tr.join(" ") : undefined;
}
export function T(s, hondo = 0) {
  if (!EXACTO || typeof s !== "string" || !/\p{L}{2}/u.test(s)) return s;
  const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0], c = norm(s);
  if (!c) return s;
  const ck = hondo + "|" + c;   // la caché va por profundidad: más abajo se recompone menos
  if (CACHE.has(ck)) { const r = CACHE.get(ck); return r === null ? s : a + r + z; }
  let r = EXACTO.get(c);
  if (r === undefined && /^\p{Ll}/u.test(c)) { const v = EXACTO.get(c.charAt(0).toUpperCase() + c.slice(1)); if (v !== undefined) r = v.charAt(0).toLowerCase() + v.slice(1); }   // 1b. en minúscula
  if (r === undefined) {   // 2. con los números como huecos
    const nums = []; const esq = c.replace(NUM, m => `{${nums.push(m) - 1}}`);
    if (nums.length && PLANT.has(esq)) r = pon(PLANT.get(esq), nums);
  }
  if (r === undefined && hondo < 8) {   // 2b. «titular (de fondo: otro; otro)»: cada parte por su lado
    const m = c.match(/^(.*?) \(de fondo: (.*?)\)((?: \(.*\))?)$/);
    if (m) r = T(m[1], hondo + 1) + " (de fons: " + m[2].split("; ").map(x => T(x, hondo + 1)).join("; ") + ")" + (m[3] ? T(m[3], hondo + 1) : "");
  }
  if (r === undefined && hondo < 8 && c.includes(" → ")) {   // 2c. trayectorias «estudia → trabaja fuera → en paro»
    const tr = c.split(" → ").map(x => T(x, hondo + 1)); r = tr.join(" → ");
  }
  let p3 = null;
  if (r === undefined) { p3 = plantilla(c, hondo, false); if (p3) r = p3.r; }   // 3. plantillas con huecos de texto (las que tienen texto fijo)
  // si la plantilla deja casi todo en los huecos y el texto tiene varias frases, mejor frase a frase
  if (p3 && p3.lit < 0.3 * c.length && /[.;]\s+\S/.test(c) && hondo < 8) { const f = frases(c, hondo); if (f !== undefined) r = f; }
  if (r === undefined && hondo < 8) {   // 4. sin el punto final, o frase a frase (textos hechos de varias frases sueltas)
    r = frases(c, hondo);
    const p = r === undefined && c.match(/^(.*[^.:;,])([.:;,])$/);
    if (p) { const t = T(p[1], hondo + 1); if (t !== p[1]) r = t + p[2]; }
  }
  if (r === undefined && /^\p{Ll}/u.test(c) && hondo < 8) {   // 4b. en minúscula dentro de otra frase («la dueña de…»): como la mayúscula
    const M = c.charAt(0).toUpperCase() + c.slice(1), t = T(M, hondo + 1); if (t !== M) r = t.charAt(0).toLowerCase() + t.slice(1);
  }
  if (r === undefined) { const q = plantilla(c, hondo, true); if (q) r = q.r; }   // 5. las que solo recomponen: «{0} ({1})», «{0} · {1}»
  if (CACHE.size > 30000) CACHE = new Map();
  CACHE.set(ck, r === undefined ? null : r);
  return r === undefined ? s : a + r + z;
}
// ---- la página
const NO = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);
const ATR = ["title", "aria-label", "placeholder", "alt"];
const hecho = new WeakMap();   // nodo → texto que pusimos (para no volver a traducirlo)
function texto(n) {
  const p = n.parentNode; if (!p || NO.has(p.nodeName) || (p.closest && p.closest("[translate=no],.notr"))) return;
  const v = n.nodeValue; if (hecho.get(n) === v) return;
  const t = T(v); if (t !== v) { n.nodeValue = t; } hecho.set(n, n.nodeValue);
}
function atributos(e) { for (const a of ATR) { const v = e.getAttribute && e.getAttribute(a); if (v) { const t = T(v); if (t !== v) e.setAttribute(a, t); } } }
function recorre(r) {
  if (r.nodeType === 3) return texto(r);
  if (r.nodeType !== 1 || NO.has(r.nodeName)) return;
  atributos(r);
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) texto(n); else if (!NO.has(n.nodeName)) atributos(n); }
}
let obs = null;
export async function arrancarIdioma() {
  document.documentElement.lang = idioma() === "va" ? "ca" : "es";
  if (idioma() !== "va") return;
  const { VA } = await import("./idioma-va.mjs");
  prepara(VA);
  document.title = T(document.title);
  recorre(document.body);
  obs = new MutationObserver(ms => { for (const m of ms) {
    if (m.type === "characterData") texto(m.target);
    else if (m.type === "attributes") { const v = m.target.getAttribute(m.attributeName); if (v) { const t = T(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
    else for (const n of m.addedNodes) recorre(n);
  } });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
  window.__T = T;   // para la maqueta (textos que se pintan en un lienzo) y para las pruebas
}
// el botón para cambiar de idioma (va en el pie, el panel del docente y la entrada del alumno)
export const etiquetaIdioma = () => idioma() === "va" ? "Castellano" : "Valencià";
// las hojas que se abren aparte o se descargan (hoja de ronda, hoja del laboratorio, cuaderno): se traduce el HTML antes de escribirlo
export function trHTML(html) {
  if (!EXACTO || typeof html !== "string") return html;
  const d = new DOMParser().parseFromString(html, "text/html");
  const w = d.createTreeWalker(d.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
  while ((n = w.nextNode())) { if (n.nodeType === 3) { if (!NO.has(n.parentNode.nodeName)) n.nodeValue = T(n.nodeValue); } else for (const a of ATR) { const v = n.getAttribute(a); if (v) n.setAttribute(a, T(v)); } }
  d.documentElement.lang = "ca"; d.title = T(d.title);
  return "<!doctype html>\n" + d.documentElement.outerHTML;
}
