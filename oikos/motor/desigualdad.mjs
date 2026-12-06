// La desigualdad del pueblo (03/12, prueba de realismo; decisión de Jordi: el pueblo se compara con un municipio de l'Horta
// Nord, no con España). El pueblo de partida salía más igual que los pueblos de su tamaño de la comarca: índice de Gini de la
// renta por unidad de consumo de 20, con la renta del percentil 80 a 1,95 veces la del 20.
// Dato real: INE, Atlas de Distribución de Renta de los Hogares, «Índice de Gini y distribución de la renta P80/P20»,
// provincia de Valencia (tabla 37721, servicios.ine.es, bajada el 03/12/2026), año 2024. Municipios de l'Horta Nord de
// 2.000 a 10.000 habitantes: Albalat dels Sorells 27,1 (P80/P20 2,3); Almàssera 26,9 (2,3); Bonrepòs i Mirambell 26,5 (2,2);
// Emperador 24,8 (2,2); Foios 26,9 (2,2); Massalfassar 26,2 (2,2); Meliana 27,8 (2,5); Museros 27,3 (2,3); Rafelbunyol 26,8
// (2,2); Tavernes Blanques 26,2 (2,3); Vinalesa 26,1 (2,2). Mediana: 26,8 y 2,2.
// Lo que faltaba es la cola de arriba (el 10 % de más renta apenas se separaba de la mediana). Regla: una dispersión que
// conserva el total. Dentro de cada grupo (asalariados, autónomos sin local, pensionistas), cada ingreso se separa de la
// mediana del grupo con un exponente (mediana × (ingreso / mediana)^k), uno por encima y otro por debajo, sin bajar del
// salario mínimo (jornada completa) ni de la pensión mínima, y después se reescala para que el grupo cobre en total lo mismo
// que antes. No cambia ningún total: ni lo que pagan las empresas, ni la renta del pueblo; cambia cómo se reparte.
const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

// Exponentes por encima y por debajo de la mediana de cada grupo. Asalariados: en el pueblo de partida, el percentil 90 era
// 1,36 veces la mediana y la mediana, 1,63 veces el percentil 10; en España (Encuesta de Estructura Salarial), cerca de 2,1 y
// 1,9 [VERIFICAR con la tabla de deciles del INE]. Pensiones: muchas en la mínima y una cola larga arriba [EST].
// (04/12, decisión de Jordi: comprobarlo con la EES) Con la regla anterior (abajo 1,3, escala 1,2, reescalado de todos) el
// 34 % de los asalariados a jornada completa cobraba menos de 1,22 veces el salario mínimo, y el 28 % estaba en el suelo. En
// España, en 2023, el 20,0 % de los asalariados a jornada completa cobraba menos de 1.534,7 € brutos al mes (INE, «Decil de
// salarios del empleo principal», EPA 2023), que es 1,22 veces el salario mínimo de 2023 (1.080 € × 14). Ahora el reescalado
// solo toca la mitad de arriba (soloArriba): el 25 % queda por debajo de 1,22 veces el mínimo y el 7 % en el suelo [CÁLC; la
// Comunitat cobra algo menos que España]. Gini 25,0 y P80/P20 2,27 el año 1 (l'Horta Nord: 26,8 y 2,2).
export const P_DESIGUALDAD = { activa: true, grupos: { asalariado: { arriba: 2.4, abajo: 1.4, soloArriba: true }, autonomo: { arriba: 2.0, abajo: 1.2 }, pensionista: { arriba: 2.0, abajo: 1.0 } }, escala: 1.5 };   // brecha salarial, 13,6 % (no se mueve); pobreza 17,1 % el año 1

export function dispersar(hogares, P) {
  const D = P.desigualdad; if (!D || !D.activa || !D.grupos) return;
  const suelo = { asalariado: 0.95 * P.smi, autonomo: 0, pensionista: 11620 };
  // por grupo y por sexo: cada sexo conserva lo que cobra en total, así la brecha salarial decidida (13,6 %) no se mueve
  for (const [g, ex] of Object.entries(D.grupos)) for (const sx of ["M", "H", null]) {
    const ps = hogares.flatMap(h => h.personas.filter(p => p.situacion === g && !p.local && p.ingreso > 0 && (sx ? p.sexo === sx : !p.sexo)).map(p => ({ p, f: h.factor || 1 })));
    if (ps.length < 3) continue;
    const total = suma(ps, x => x.p.ingreso * x.f), W = suma(ps, x => x.f);
    const orden = ps.map(x => x.p.ingreso).sort((a, b) => a - b), med = orden[Math.floor(orden.length / 2)];
    const k = x => 1 + ((x > med ? ex.arriba : ex.abajo) - 1) * (D.escala ?? 1);
    const nuevo = ps.map(x => med * Math.pow(x.p.ingreso / med, k(x.p.ingreso)));
    // suelo: nadie baja del mínimo (ni de lo que ya cobraba si estaba por debajo); la jornada parcial no tiene el del salario mínimo
    const piso = ps.map(x => Math.min(x.p.ingreso, g === "asalariado" && x.p.jornada === "parcial" ? 0 : (suelo[g] || 0)));
    let v = nuevo.map((n, i) => Math.max(piso[i], n));
    // reescalado: lo que pasa del suelo se ajusta para que el total del grupo no cambie
    for (let it = 0; it < 20; it++) {
      const fijo = suma(ps.map((x, i) => [x, i]).filter(([, i]) => v[i] <= piso[i] + 1e-9), ([x, i]) => v[i] * x.f);
      const toca = i => v[i] > piso[i] + 1e-9 && (!ex.soloArriba || ps[i].p.ingreso > med);
      const fijo2 = suma(ps.map((x, i) => [x, i]).filter(([, i]) => !toca(i)), ([x, i]) => v[i] * x.f);
      const libre = suma(ps.map((x, i) => [x, i]).filter(([, i]) => toca(i)), ([x, i]) => v[i] * x.f);
      if (libre <= 0) break;
      const s = (total - (ex.soloArriba ? fijo2 : fijo)) / libre;
      // (04/12) con «soloArriba», el reescalado solo toca a quien cobra más que la mediana: así la cola de arriba no empuja al
      // resto hacia el salario mínimo (antes, el 28 % de los asalariados a jornada completa quedaba en el suelo)
      v = v.map((y, i) => y > piso[i] + 1e-9 && (!ex.soloArriba || ps[i].p.ingreso > med) ? Math.max(piso[i], y * s) : y);
      if (Math.abs(suma(ps, (x, i) => v[i] * x.f) - total) < 1e-6 * total) break;
    }
    ps.forEach((x, i) => { x.p.ingreso = v[i]; });
  }
}

// Posición fija en la escala de sueldos (decisión de Jordi, 03/12, 22:55: «que siga repartido»). Antes, la dispersión solo
// se hacía el año 1: quien empezaba a trabajar después (al acabar de estudiar, al llegar al pueblo o al entrar en una
// empresa del pueblo) cobraba lo mismo que los demás de su edad, y el índice de Gini bajaba de 26,3 a 20,3 en 40 años.
// Ahora cada persona tiene un sitio fijo en la escala de los asalariados de su sexo, quitado el efecto de la edad (la
// escalaEdad del motor dinámico ya lo pone). Quien estaba trabajando el año 1 se queda con el suyo; a quien no lo tenía se
// le da el siguiente de una serie que reparte los sitios por igual de arriba abajo (serie de la razón áurea: sin sorteo).
// Su sueldo al entrar en un empleo es el de referencia (el de la empresa, el de su sector o el de primer empleo) por ese
// factor, que tiene media 1: en conjunto no cambia lo que se cobra.
const ESCALA_EDAD = [[22, 12861], [30, 19254], [40, 22002], [50, 24858], [60, 28362]];   // la de dinamica.mjs (escalaEdad)
const escalaEdad = (t, e) => { if (e <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (e <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (e - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; };
export function prepararPosiciones(est) {
  const D = est.P.desigualdad; if (!D || !D.activa) return;
  const t = est.P.din?.escalaEdad || ESCALA_EDAD, tablas = {};
  // la media es la de los dos sexos juntos: así el factor de las mujeres lleva la brecha salarial decidida (13,6 %)
  const todos = est.hogares.flatMap(h => h.personas).filter(p => p.situacion === "asalariado" && !p.local && p.ingreso > 0 && p.jornada !== "parcial" && (p.sexo === "M" || p.sexo === "H"));
  if (todos.length < 20) return;
  const rel = p => p.ingreso / escalaEdad(t, p.edad), media = suma(todos, rel) / todos.length;
  for (const sx of ["M", "H"]) {
    const ps = todos.filter(p => p.sexo === sx); if (ps.length < 10) continue;
    ps.forEach(p => { p.factorSal = rel(p) / media; });
    tablas[sx] = ps.map(p => p.factorSal).sort((a, b) => a - b);
  }
  est.posiciones = { tablas, n: 0 };
}
export function factorSalario(est, p) {
  if (p.factorSal != null) return p.factorSal;
  const Q = est.posiciones; if (!Q) return 1;
  const T = Q.tablas[p.sexo] || Q.tablas.H || Q.tablas.M; if (!T || !T.length) return 1;
  Q.n++; const u = (Q.n * 0.6180339887498949) % 1;
  const x = u * (T.length - 1), i = Math.floor(x);
  p.factorSal = T[i] + (T[Math.min(i + 1, T.length - 1)] - T[i]) * (x - i);
  return p.factorSal;
}
// sueldo de entrada: el de referencia por el factor de la persona, sin bajar del salario mínimo si es a jornada completa
export function sueldoEntrada(est, p, referencia) {
  const f = factorSalario(est, p), w = referencia * f;
  return p.jornada === "parcial" ? w : Math.max(w, Math.min(referencia, 0.95 * (est.idx?.smi ?? est.P.smi)));
}
