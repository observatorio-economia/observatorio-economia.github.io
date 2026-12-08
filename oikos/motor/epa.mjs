// La EPA del pueblo (06/12/2026; reto de la SA 6 en Oikos, «La EPA de Vilanova»). Solo cuenta: no cambia ningún euro ni a
// ninguna persona. Definiciones de la Encuesta de Población Activa (INE): se cuentan las personas de 16 años o más;
// ocupadas, las que trabajan (asalariadas o por su cuenta, con contrato o sin él); paradas, las que no trabajan, buscan y
// pueden empezar; inactivas, el resto (estudian, están jubiladas, se dedican a su casa…).
// Además, lo que ha pasado entre el año anterior y este, con la historia de cada persona (dinamica.mjs › anotarHistorias):
// quién pasa de un grupo a otro, quién cumple 16 años y quién llega al pueblo. Quien se va o fallece no se cuenta aquí.
const grupo = p => p.edad < 16 ? null : (p.situacion === "asalariado" || p.situacion === "autonomo") ? "oc" : p.situacion === "parado" ? "pa" : "in";
const grupoHist = c => !c ? null : /^(fuera|dentro):/.test(c) ? "oc" : c === "paro" ? "pa" : "in";
export function epaDelAnio(est) {
  // además (06/12): pensionistas y quien cotiza (ocupados con contrato), para el reto de las pensiones
  let pensionistas = 0, cotizan = 0;
  const c = { pob: 0, oc: 0, pa: 0, in: 0 }, sexo = { H: { oc: 0, pa: 0, in: 0 }, M: { oc: 0, pa: 0, in: 0 } };
  const f = { cumplen16: 0, llegan: 0 }; let conHist = false;   // conHist: hay al menos una persona con el año anterior anotado
  for (const h of est.hogares) for (const p of h.personas) {
    if (p.situacion === "pensionista") pensionistas++;
    if ((p.situacion === "asalariado" && !p.sumergido) || p.situacion === "autonomo") cotizan++;
    const g = grupo(p); if (!g) continue;
    c.pob++; c[g]++; if (sexo[p.sexo]) sexo[p.sexo][g]++;
    if (!p.hist || !p.hist.length) continue;
    if (p.hist.length < 2) { f.llegan++; continue; }
    conHist = true;
    if (p.edad - 1 < 16) { f.cumplen16++; continue; }
    const antes = grupoHist(p.hist[p.hist.length - 2]);
    if (antes !== g) f[antes + ">" + g] = (f[antes + ">" + g] || 0) + 1;
  }
  const act = c.oc + c.pa;
  return { ...c, sexo, pensionistas, cotizan, tasaActividad: c.pob ? act / c.pob : 0, tasaEmpleo: c.pob ? c.oc / c.pob : 0, tasaParo: act ? c.pa / act : 0, flujos: conHist ? f : null };
}
