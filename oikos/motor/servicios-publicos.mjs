// Servicios públicos dentro del pueblo (decisión de Jordi, 03/12: la sanidad y la educación, «que se inviertan en el pueblo y
// que se vean»; «1+2»: lo que hay en el pueblo, con su plantilla y su gasto, más un instituto compartido con los pueblos
// vecinos; el hospital es de la comarca).
// Cada año, cada servicio calcula sus usuarios (con la demografía del motor), la plantilla que necesita (con ratios fijas),
// lo que cuesta y quién lo paga. Los vecinos que trabajan en ellos son los asalariados de «publico-gv» de pueblo.json
// (y los de la escuela infantil, si el pleno la abre): no cambia ningún euro de partida. Lo que gasta la Generalitat en
// sueldos de gente de fuera no pasa por las cuentas del pueblo: se enseña como gasto público hecho aquí.
// Cifras [EST] salvo que se diga otra cosa; las ratios y el gasto por usuario, [VERIFICAR] con las fuentes que se citan.
import { cuentasEscuela } from "./escuela.mjs";
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

export const P_SERVICIOS = {
  activo: true,
  // colegio (CEIP): segundo ciclo de infantil y primaria, de 3 a 11 años. Parte que va a la pública en la Comunitat
  // Valenciana [EST: alrededor de dos tercios; VERIFICAR con las estadísticas de la Conselleria]. Alumnos por docente en la
  // pública: 12 (en España, 11,9 en primaria en 2024, pública y privada juntas; Eurostat, educ_uoe_perp04, comprobado el 04/12)
  colegio: { edades: [3, 11], publica: 0.67, alumnosPorDocente: 12, otroPersonal: 2, gastoCorriente: 0.15 },
  // instituto (IES) compartido: ESO y bachillerato, de 12 a 17 años, con los alumnos de los pueblos vecinos (el pueblo pone
  // un tercio) [EST]. Alumnos por docente: 10 (en España, 10,7 en la ESO en 2024; Eurostat, educ_uoe_perp04)
  instituto: { edades: [12, 17], publica: 0.70, parteDelPueblo: 1 / 3, alumnosPorDocente: 10, otroPersonal: 5, gastoCorriente: 0.15 },
  // consultorio: atención primaria. Personas por médico de familia y por enfermera: 1.500; menores de 14 por pediatra: 1.000;
  // personal de administración: 1 [EST: cupos habituales; VERIFICAR con la Conselleria de Sanidad]
  consultorio: { porMedico: 1500, porEnfermera: 1500, porPediatra: 1000, administracion: 1, gastoCorriente: 0.20 },
  // reparto de los vecinos que trabajan para la Generalitat entre los tres servicios [EST]
  vecinos: { colegio: 0.5, consultorio: 0.25, instituto: 0.25 },
  // hospital de la comarca: gasto sanitario por habitante que no es atención primaria [VERIFICAR: Ministerio de Sanidad,
  // Estadística de Gasto Sanitario Público; Comunitat Valenciana]
  hospitalPorHabitante: 1300,
};

export function serviciosPublicos(est) {
  const S = est.P.servicios; if (!S || !S.activo) return null;
  const k = est.idx.salario * (est.idx.salPub ?? 1), sal = est.P.empleoPublico["publico-gv"].salario * k * (1 + est.P.cotEmp);
  const personas = est.hogares.flatMap(h => h.personas.map(p => ({ p, f: h.factor || 1 })));
  const entre = ([a, b]) => suma(personas.filter(x => x.p.edad >= a && x.p.edad <= b), x => x.f);
  const habitantes = suma(personas, x => x.f), menores14 = entre([0, 13]);
  const vecinosGV = suma(personas.filter(x => x.p.situacion === "asalariado" && x.p.empresa === "publico-gv"), x => x.f);
  const out = [];
  { const C = S.colegio, alumnos = Math.round(entre(C.edades) * C.publica), docentes = Math.max(9, Math.ceil(alumnos / C.alumnosPorDocente)), plantilla = docentes + C.otroPersonal;
    const personal = plantilla * sal;
    out.push({ id: "colegio", nombre: "Colegio público (infantil y primaria)", paga: "Generalitat", usuarios: alumnos, queUsuarios: "alumnos del pueblo", plantilla, vecinos: Math.round(vecinosGV * S.vecinos.colegio), personal, otros: personal * C.gastoCorriente }); }
  { const C = S.instituto, delPueblo = Math.round(entre(C.edades) * C.publica), alumnos = Math.round(delPueblo / C.parteDelPueblo), docentes = Math.ceil(alumnos / C.alumnosPorDocente), plantilla = docentes + C.otroPersonal;
    const personal = plantilla * sal;
    out.push({ id: "instituto", nombre: "Instituto (compartido con los pueblos vecinos)", paga: "Generalitat", usuarios: delPueblo, usuariosTotal: alumnos, queUsuarios: "alumnos del pueblo", plantilla, vecinos: Math.round(vecinosGV * S.vecinos.instituto), personal, otros: personal * C.gastoCorriente, parteDelPueblo: C.parteDelPueblo }); }
  { const C = S.consultorio, plantilla = Math.ceil(habitantes / C.porMedico) + Math.ceil(habitantes / C.porEnfermera) + Math.ceil(menores14 / C.porPediatra) + C.administracion;
    const personal = plantilla * sal;
    out.push({ id: "consultorio", nombre: "Consultorio (atención primaria)", paga: "Generalitat", usuarios: Math.round(habitantes), queUsuarios: "vecinos con tarjeta sanitaria", plantilla, vecinos: Math.round(vecinosGV * S.vecinos.consultorio), personal, otros: personal * C.gastoCorriente }); }
  if (est.escuela) {
    const e = est.escuela, c = cuentasEscuela(est);
    out.push({ id: "escuela", nombre: "Escuela infantil municipal (0 a 3 años)", paga: "Ayuntamiento (con el módulo de la Generalitat)", usuarios: c.alumnos, queUsuarios: "niños", plantilla: e.personal, vecinos: e.vecinos, personal: c.personal, otros: c.otros });
  }
  for (const s of out) { s.gasto = s.personal + s.otros; s.porUsuario = s.usuarios ? (s.id === "instituto" ? s.gasto / s.usuariosTotal : s.gasto / s.usuarios) : null; s.enElPueblo = s.id === "instituto" ? s.gasto * s.parteDelPueblo : s.gasto; }
  const hospital = habitantes * S.hospitalPorHabitante * est.idx.ipcAcum;
  return { servicios: out, total: suma(out, s => s.enElPueblo), hospital, habitantes, porHabitante: suma(out, s => s.enElPueblo) / habitantes };
}

// Relevo en las plantillas públicas: cuando un vecino que trabaja para la Generalitat o el ayuntamiento se jubila (o muere),
// su plaza la cubre otra persona, y la parte de vecinos se mantiene: entra el vecino en paro que antes trabajaba en el sector
// público y, si no hay, el más joven de los que llevan menos tiempo en paro (sin sorteo). Antes, las plazas de los vecinos
// se perdían con las jubilaciones (a los 20 años no quedaba ninguno en la Generalitat) [EST: la parte de vecinos fija].
export function relevoPublico(est) {
  const S = est.P.servicios; if (!S || !S.activo) return 0;
  const cuenta = id => suma(est.hogares, h => h.personas.filter(p => p.situacion === "asalariado" && p.empresa === id && !p.escuela).length * (h.factor || 1));
  est.publico0 = est.publico0 || { "publico-gv": cuenta("publico-gv"), "publico-ayto": cuenta("publico-ayto") };
  let entran = 0;
  for (const id of ["publico-gv", "publico-ayto"]) {
    let falta = Math.round(est.publico0[id] - cuenta(id)); if (falta <= 0) continue;
    const cola = est.hogares.flatMap(h => h.personas).filter(p => p.situacion === "parado" && p.paro && p.edad >= 22 && p.edad < 60)
      .sort((a, b) => ((b.paro.sector === "publico") - (a.paro.sector === "publico")) || ((b.paro.desde ?? 0) - (a.paro.desde ?? 0)) || (a.edad - b.edad));
    const sal = est.P.empleoPublico[id].salario;
    for (const p of cola.slice(0, falta)) {
      Object.assign(p, { situacion: "asalariado", lugar: "pueblo", empresa: id, sector: "publico", contrato: "indefinido", alta: est.anio, ingresoBase: sal, ingreso: sal * est.idx.salario * (est.idx.salPub ?? 1), jornada: "completa" });
      delete p.paro; entran++;
    }
  }
  return entran;
}
