// Escuela infantil municipal de primer ciclo (propuesta de Acequia y Campanario). Decisión de Jordi, 02/12 (Q6 de la
// evaluación de Fable): los servicios públicos dan euros donde los hay, y texto donde no.
// Qué hace, cada año desde que se aprueba (dura hasta que se cambie):
//   1. Abre tres aulas (0-1, 1-2 y 2-3 años): la oferta mínima de un centro, 8 + 13 + 20 = 41 plazas [R1].
//   2. Contrata a una persona por aula más una [R1]. Una parte, entre los vecinos en paro, como hace una empresa que abre
//      (P.parteVecinosLocalNuevo + 0,2, igual que fase2.contratar); el resto viene de fuera. Cobran como el personal del
//      ayuntamiento (P.empleoPublico["publico-ayto"]).
//   3. La Generalitat paga cada aula en funcionamiento [O1]. Las familias no pagan la escolarización: en la Comunitat
//      Valenciana es gratuita de 0 a 3 años (Orden 14/2024, base 13.ª) [O1]. Por eso la escuela no cambia lo que paga una
//      familia: le da una plaza en el pueblo. El dinero que llega a los hogares es el sueldo de quien se contrata.
//   4. El ayuntamiento paga el personal (va dentro de su gasto de personal) y lo demás (limpieza, suministros, material).
// Fuentes:
//   [O1] Orden 14/2024, de 19 de junio, de la Conselleria de Educación, Universidades y Empleo (DOGV de 20/06/2024), bases
//        reguladoras y convocatoria de las ayudas para la escolarización de 0 a 3 años, curso 2024-2025: base 6.ª, importe
//        máximo mensual por aula de escuela municipal: 3.680 € (0-1), 4.550 € (1-2), 6.000 € (2-3); 5.600 € en el aula de 2-3
//        si tiene menos del 85 % de la ratio; diez meses (septiembre a junio); base 13.ª, los centros no pueden cobrar a las
//        familias la escolarización (sí el comedor, que no se modela).
//   [R1] Convenio entre el Ministerio de Educación y la Comunitat Valenciana para plazas públicas del primer ciclo (BOE de
//        18/03/2009), anexo: ratio 1/8 (menores de un año), 1/13 (uno a dos), 1/20 (dos a tres); oferta mínima de tres
//        unidades; personal cualificado igual al número de unidades más uno.
//   [E1] Ministerio de Educación, Sistema estatal de indicadores de la educación 2025, E2.1: tasa neta de escolarización en
//        España, curso 2022-23: 15,0 % (menos de un año), 45,8 % (un año), 71,2 % (dos años). Sin dato autonómico.
//   [S1] Limpieza, suministros y material: 12.000 € por aula y año [SUPUESTO; no hay dato oficial para una escuela así].
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

export const P_ESCUELA = {
  aulas: ["0-1", "1-2", "2-3"],
  ratio: { "0-1": 8, "1-2": 13, "2-3": 20 },          // [R1]
  edad: { "0-1": 0, "1-2": 1, "2-3": 2 },
  modulo: { "0-1": 3680, "1-2": 4550, "2-3": 6000 },  // € por aula y mes [O1]
  modulo23Bajo: 5600, umbral23: 0.85, meses: 10,      // [O1]
  escolarizacion: { "0-1": 0.150, "1-2": 0.458, "2-3": 0.712 },   // [E1]
  personalExtra: 1,                                    // [R1]
  otrosAula: 12000,                                    // € por aula y año, a precios del año 1 [S1]
};

// el acuerdo del pleno: { escuelaInfantil: true }
export function abrirEscuela(est) {
  if (est.escuela) return;
  const Q = P_ESCUELA, P = est.P, n = Q.aulas.length + Q.personalExtra, sal = P.empleoPublico["publico-ayto"].salario;
  const deVecinos = Math.round(n * Math.min(1, (P.parteVecinosLocalNuevo ?? 0.6) + 0.2));
  const candidatos = [];
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.situacion === "parado" && p.edad < 64 && p.edad >= 18) candidatos.push(p); }));
  candidatos.sort((a, b) => ((a.edad >= 55) - (b.edad >= 55)) || a.edad - b.edad);
  let vecinos = 0;
  for (const p of candidatos.slice(0, deVecinos)) {
    Object.assign(p, { situacion: "asalariado", lugar: "pueblo", empresa: "publico-ayto", sector: "publico", contrato: "indefinido", escuela: true, ingresoBase: sal, ingreso: sal * est.idx.salario });
    delete p.paro; vecinos++;
  }
  est.escuela = { desde: est.anio, personal: n, vecinos, aviso: `Escuela infantil: abre con tres aulas y ${n} personas; ${vecinos} ${vecinos === 1 ? "es una vecina del pueblo que estaba" : "son vecinos del pueblo que estaban"} en paro.` };
}

// cuentas del año: lo que cuesta, lo que paga la Generalitat y cuántas plazas se ocupan
export function cuentasEscuela(est) {
  const e = est.escuela; if (!e) return null;
  const Q = P_ESCUELA, P = est.P;
  const ninos = Object.fromEntries(Q.aulas.map(a => [a, suma(est.hogares, h => h.personas.filter(p => p.edad === Q.edad[a]).length * h.factor)]));
  const alumnos = Object.fromEntries(Q.aulas.map(a => [a, Math.min(Q.ratio[a], Math.round(ninos[a] * Q.escolarizacion[a]))]));
  const modulo = suma(Q.aulas, a => (a === "2-3" && alumnos[a] < Q.umbral23 * Q.ratio[a] ? Q.modulo23Bajo : Q.modulo[a]) * Q.meses);
  const personal = e.personal * P.empleoPublico["publico-ayto"].salario * est.idx.salario * (1 + P.cotEmp);
  const otros = Q.aulas.length * Q.otrosAula * est.nivel;
  return { personal, otros, modulo, alumnos: suma(Object.values(alumnos), x => x), plazas: suma(Q.aulas, a => Q.ratio[a]), ninos: suma(Object.values(ninos), x => x), empleos: e.personal, vecinos: e.vecinos };
}
