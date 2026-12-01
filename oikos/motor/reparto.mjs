// Reparto de hogares entre el alumnado. El pueblo no cambia: cada alumno sigue uno de sus 1.000 hogares.
//   repartirHogares({ pueblo, n, semilla })  → lista de n ids de hogar
//   otroHogar({ pueblo, asignados, semilla }) → un hogar más, para un alumno que llega a mitad de curso
// Reglas:
// 1. Primero, un hogar por cada papel que necesitan las SA (en paro, hipoteca variable, fábrica, huerta…).
// 2. Después, hasta n, con la mitad o algo más de hogares con hijos y sin repetir tipo de hogar mientras se pueda.
// La semilla es el curso («2027-28», «2027-28-A»): el mismo curso da el mismo reparto.

function crearAzar(texto) {
  let h = 2166136261; for (const ch of texto) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const barajar = (xs, azar) => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const conHijos = h => h.personas.some(p => p.edad < 18);
// los papeles salen de los propios hogares del pueblo (campo roles)
const papelesDe = pueblo => [...new Set(pueblo.flatMap(h => h.roles || []))].map(id => ({ id }));

export function repartirHogares({ pueblo, n, semilla }) {
  if (!Number.isInteger(n) || n < 1 || n > pueblo.length) throw new Error("n tiene que ser un entero entre 1 y " + pueblo.length);
  const azar = crearAzar(semilla + "#reparto");
  const orden = barajar(pueblo, azar);
  const elegidos = [], tipos = new Set();
  const tomar = h => { elegidos.push(h); tipos.add(h.tipo); };
  // 1. los papeles, empezando por los más raros
  const papeles = barajar(papelesDe(pueblo), azar).sort((a, b) => orden.filter(h => h.roles.includes(a.id)).length - orden.filter(h => h.roles.includes(b.id)).length);
  for (const r of papeles) {
    if (elegidos.length >= n) break;
    if (elegidos.some(h => h.roles.includes(r.id))) continue;
    const h = orden.find(x => x.roles.includes(r.id) && !tipos.has(x.tipo)) || orden.find(x => x.roles.includes(r.id) && !elegidos.includes(x));
    if (h) tomar(h);
  }
  // 2. el resto: tipos nuevos primero, alternando para que algo más de la mitad tengan hijos
  while (elegidos.length < n) {
    const quiereHijos = elegidos.filter(conHijos).length < Math.ceil(0.55 * (elegidos.length + 1));
    const libre = x => !elegidos.includes(x);
    const h = orden.find(x => libre(x) && !tipos.has(x.tipo) && conHijos(x) === quiereHijos)
      || orden.find(x => libre(x) && !tipos.has(x.tipo))
      || orden.find(x => libre(x) && conHijos(x) === quiereHijos)
      || orden.find(libre);
    tomar(h);
  }
  return elegidos.map(h => h.id);
}

export function otroHogar({ pueblo, asignados, semilla }) {
  const azar = crearAzar(semilla + "#alta#" + asignados.length);
  const tipos = new Set(pueblo.filter(h => asignados.includes(h.id)).map(h => h.tipo));
  const libres = barajar(pueblo.filter(h => !asignados.includes(h.id)), azar);
  return (libres.find(h => !tipos.has(h.tipo)) || libres[0]).id;
}

// Comprobación: node reparto.mjs
if (typeof process !== "undefined" && import.meta.url === `file://${process.argv[1]}`) {
  const { readFileSync } = await import("node:fs");
  const pueblo = JSON.parse(readFileSync(new URL("./pueblo.json", import.meta.url)));
  const porId = new Map(pueblo.map(h => [h.id, h]));
  for (const n of [8, 12, 15, 20, 25, 32]) {
    const ids = repartirHogares({ pueblo, n, semilla: "2027-28" }), hs = ids.map(i => porId.get(i));
    const faltan = papelesDe(pueblo).filter(r => !hs.some(h => h.roles.includes(r.id))).map(r => r.id);
    console.log(`N=${n}: ${new Set(hs.map(h => h.tipo)).size} tipos distintos, ${hs.filter(conHijos).length} con hijos; papeles sin cubrir: ${faltan.length ? faltan.join(", ") : "ninguno"}`);
  }
  const a = repartirHogares({ pueblo, n: 20, semilla: "2027-28" }), b = repartirHogares({ pueblo, n: 20, semilla: "2027-28" }), c = repartirHogares({ pueblo, n: 20, semilla: "2027-28-B" });
  console.log("Mismo curso, mismo reparto:", JSON.stringify(a) === JSON.stringify(b), "· otro grupo, otro reparto:", JSON.stringify(a) !== JSON.stringify(c));
  console.log("Alta a mitad de curso:", otroHogar({ pueblo, asignados: a, semilla: "2027-28" }), "(no estaba:", !a.includes(otroHogar({ pueblo, asignados: a, semilla: "2027-28" })) + ")");
  console.log("Ejemplo:", a.slice(0, 5).map(i => { const h = porId.get(i); return `${h.id} ${h.nombre} (${h.direccion}) · ${h.descripcion}`; }).join("\n  "));
}
