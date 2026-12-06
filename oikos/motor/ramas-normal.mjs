// Motor 2 de Oikos · más ramas con precio normal y productividad por rama (prototipo de Fable, 03/12/2026; en el motor
// desde el 03/12 por decisión de Jordi: productividad por rama con precio normal, las diez ramas, se aceptan los empleos
// que se pierden, la cooperativa ajusta por la liquidación). Encendido de partida; parametros: { ramasN: { activo: false } } lo apaga.
//
// Idea (competencia real; Shaikh, 2016, cap. 7, pp. 409-414, según las fichas de RealEcon):
// - el precio normal de una rama es el coste por unidad de su capital regulador más el beneficio normal;
// - el margen de las demás empresas es «residual»: lo que les deja ese precio con sus propios costes;
// - si el regulador gasta cada año menos trabajo por unidad, el precio normal de la rama baja frente a los salarios.
//   La empresa del pueblo que no sigue ese ritmo pierde margen. La que lo sigue, lo mantiene.
// Dos tipos de rama:
// 1. «fuera»: la empresa del pueblo vende fuera y el regulador está fuera (naranja, bollería, aluminio, logística).
//    Cobra el precio normal de la rama (e.pIdx). Su productividad crece a su ritmo (e.empleo0 baja).
// 2. «local»: el regulador es el local que cualquiera puede abrir (bares, tiendas, servicios, talleres, obra) o la
//    cadena (alimentación). Casi no ganan productividad: su precio normal sube con los salarios (lo que Baumol llamó
//    «enfermedad de los costes»). El precio propio de cada local sigue a su coste, sin salirse de la banda de su mercado.
// La cooperativa: lo que le sobra o le falta no es beneficio, es la liquidación a los socios (su renta).
//
// Memoria: el índice de precio de cada rama y de cada local, el avance del regulador, el precio de cada grupo del año
// pasado. De fuera: la inflación de fuera, el convenio, las noticias de siempre. Todas las cifras son [EST]; el ritmo de
// cada rama se apoya en Eurostat, nama_10_lp_a21 (productividad real por hora, España, 1995-2019; ver el dosier, § 1.2).

export const P_RAMASN = {
  activo: true,
  // ramas que venden fuera. reg: menos trabajo por unidad del regulador, cada año. dentro: lo mismo, la empresa del pueblo.
  fuera: {
    coop:     { rama: "Naranja (central de confección)", regulador: "Gran central privada con calibrado óptico, y la fruta de Egipto y Sudáfrica puesta en Europa", reg: 0.012, dentro: 0.008, liquidacion: true },
    bolleria: { rama: "Bollería industrial", regulador: "Planta de un grupo grande con líneas continuas", reg: 0.012, dentro: 0.010 },
    alu:      { rama: "Carpintería de aluminio", regulador: "Taller grande con centro de mecanizado y corte automático", reg: 0.010, dentro: 0.007 },
    logis:    { rama: "Logística", regulador: "Almacén automatizado de un operador grande", reg: 0.003, dentro: 0.003 },
  },
  // ramas locales, por mercado del censo. g: menos trabajo por unidad cada año en los locales de 5 personas o más.
  // regulador: el local que marca el precio (si no hay, el local medio del mercado).
  local: {
    bares:        { g: 0, regulador: "bar1" },
    alimentacion: { g: 0.010, regulador: "super", excluye: ["horno1", "horno2"] },
    comercio:     { g: 0 },
    servicios:    { g: 0 },
    taller:       { g: 0 },
    construccion: { g: 0 },
  },
  minimoPlantilla: 5,      // por debajo, el local no puede ahorrar trabajo: una persona no se parte
  bandaPorDefecto: 0.10,
  // cooperativa: cada año corrige con la liquidación la mitad de lo que su margen se separa del objetivo
  coop: { margenObjetivo: 0.02, velocidad: 0.5, palanca: 2 },
  elasticidad: -0.5,       // si un servicio del pueblo sube un 1 % frente a su grupo, los hogares compran un 0,5 % menos [EST]
  precioEnIPC: true,       // lo que suben los servicios del pueblo por encima de su grupo entra en el IPC del año siguiente
};

const suma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

function preparar(est) {
  const R = est.P.ramasN = { ...structuredClone(P_RAMASN), ...(est.P.ramasN || {}) };
  est.rn = { fuera: {}, local: {}, preciosAnt: { ...est.precios }, extraPrecio: {}, registro: [] };
  const r1 = est.historia[0];
  for (const [id, cfg] of Object.entries(R.fuera)) {
    const x = r1.empresas.find(y => y.id === id); if (!x) continue;
    const c = x.compras + x.personal + x.fijos, b = Math.max(0, x.beneficio);
    // partes del precio del regulador: las de la empresa del pueblo en el año 1 (misma rama, misma estructura) [EST]
    est.rn.fuera[id] = { partes: { materias: x.compras / (c + b), trabajo: x.personal / (c + b), otros: (x.fijos + b) / (c + b) }, avance: 1, w0: est.com ? est.com.wFuera : est.idx.salario, f0: est.idx.fuera, indice: 1, margen0: x.margen };
  }
}

// cada año, con los salarios ya puestos y antes del plan de las empresas
// Noticias propias:
//   { tipo: "reguladorRama", rama, cambio }         el regulador de una rama produce más barato (−0,06 = un 6 % menos). rama: id de la
//                                                   empresa (ramas de fuera) o del mercado (ramas locales)
//   { tipo: "productividadEmpresa", empresa, cambio }  la empresa del pueblo necesita menos trabajo por unidad (0,10 = un 10 % más de producto por persona)
export function pasoRamasN(est, noticias = []) {
  if (!est.rn) preparar(est);
  for (const n of noticias) {
    if (n.tipo === "reguladorRama") {
      if (est.rn.fuera[n.rama]) est.rn.fuera[n.rama].salto = (est.rn.fuera[n.rama].salto ?? 1) * (1 + n.cambio);
      else { const s = est.rn.local[n.rama] ||= { indice: 1, rel: {} }; s.indice *= 1 + n.cambio; s.salto = 1 + n.cambio; }
    }
    if (n.tipo === "productividadEmpresa") { const e = est.empresas.find(x => x.id === n.empresa); if (e) { e.empleo0 /= 1 + n.cambio; e.prodIdx = (e.prodIdx ?? 1) * (1 + n.cambio); } }
  }
  const R = est.P.ramasN, S = est.rn, ant = est.historia[est.historia.length - 1];
  const reg = { anio: est.anio, fuera: {}, local: {} };
  const gW = est.crecSalario ?? 0, gF = est.inflacionFuera ?? 0, gP = est.ipc ?? 0;

  // ---------- 1. ramas que venden fuera: precio normal de la rama y productividad de la empresa del pueblo
  for (const [id, cfg] of Object.entries(R.fuera)) {
    const e = est.empresas.find(y => y.id === id), s = S.fuera[id]; if (!e || e.cerrada || !s) continue;
    s.avance *= 1 - cfg.reg;
    const w = (est.com ? est.com.wFuera : est.idx.salario) / s.w0, f = est.idx.fuera / s.f0, p = s.partes;
    s.indice = (p.materias * f + p.trabajo * w * s.avance + p.otros * f) * (s.salto ?? 1);      // precio normal, año 1 = 1
    if (!R.soloProductividad) e.pIdx = est.idx.fuera * s.indice / f;                                    // lo que cobra fuera (en lugar de idx.fuera)
    e.empleo0 *= 1 - cfg.dentro;                                              // menos trabajo por unidad
    e.prodIdx = (e.prodIdx ?? 1) / (1 - cfg.dentro);
    // la cooperativa: lo que sobra o falta va a la liquidación de los socios
    if (cfg.liquidacion && !R.soloProductividad) {
      const x = ant.empresas.find(y => y.id === id);
      if (x && x.ventas > 0) {
        const d = R.coop.velocidad * (x.margen - R.coop.margenObjetivo);      // puntos de las ventas
        const cv0 = e.cv, cv1 = Math.max(0.3, cv0 + d * x.ventas / Math.max(1, x.compras / cv0));
        e.cv = cv1;
        // la parte de la fruta en las compras: 0,9 (P.exterior.liquidacion). La renta del socio se mueve el doble (sus costes no bajan)
        const cambioLiq = (cv1 / cv0 - 1) / (est.P.exterior?.liquidacion ?? 0.9);
        est.idx.agro = (est.idx.agro ?? 1) * Math.max(0.2, Math.pow(Math.max(0.01, 1 + cambioLiq), R.coop.palanca));   // simétrica: subir y volver deja la renta donde estaba (defecto visto por Fable, 05/12)
        s.liquidacion = (s.liquidacion ?? 1) * (1 + cambioLiq);
      }
    }
    reg.fuera[id] = { precioNormal: s.indice * f, frenteAInflacion: s.indice / f, productividad: e.prodIdx, liquidacion: s.liquidacion ?? null };
  }

  // ---------- 2. ramas locales: el precio propio de cada local sigue a su coste normal, dentro de la banda
  const cambios = {};                                                          // id → subida de su precio frente a su grupo
  for (const [mid, cfg] of Object.entries(R.local)) {
    const m = (est.mercados || []).find(x => x.id === mid); if (!m) continue;
    const es = m.empresas.map(id => est.empresas.find(e => e.id === id)).filter(e => e && !e.cerrada && !(cfg.excluye || []).includes(e.id));
    const sub = {};
    for (const e of es) {
      const x = ant.empresas.find(y => y.id === e.id);
      if (!x || !(x.ventas > 0)) { sub[e.id] = null; continue; }
      const c = x.compras + x.personal + x.dueno + x.fijos;
      const g = (e.empleo0 >= R.minimoPlantilla) ? cfg.g : 0;
      if (g) { e.empleo0 *= 1 - g; e.prodIdx = (e.prodIdx ?? 1) / (1 - g); }
      // subida del coste normal por unidad: materias con los precios de fuera, trabajo con el convenio menos la
      // productividad, lo demás con el IPC del pueblo
      sub[e.id] = (x.compras * gF + (x.personal + x.dueno) * ((1 + gW) * (1 - g) - 1) + x.fijos * gP) / c;
    }
    if (R.soloProductividad) continue;   // variante de contraste: productividad sin precio normal
    const conDato = es.filter(e => sub[e.id] != null); if (!conDato.length) continue;
    const pesos = conDato.map(e => ant.empresas.find(y => y.id === e.id).ventas);
    const medio = suma(conDato.map((e, i) => sub[e.id] * pesos[i]), x => x) / suma(pesos, x => x);
    const gReg = cfg.regulador && sub[cfg.regulador] != null ? sub[cfg.regulador] : medio;
    const s = S.local[mid] ||= { indice: 1, rel: {} };
    s.indice *= 1 + gReg;
    const banda = m.banda ?? R.bandaPorDefecto;
    for (const e of es) {
      let g = sub[e.id] ?? gReg;                                               // un local recién abierto sigue al regulador
      const rel0 = (s.rel[e.id] ?? 1) / (s.salto && e.id !== cfg.regulador ? s.salto : 1);   // noticia: el regulador abarata; los demás quedan más caros
      let rel1 = rel0 * (1 + g) / (1 + gReg);
      if (rel1 > 1 + banda) { rel1 = 1 + banda; g = (1 + gReg) * rel1 / rel0 - 1; }   // no puede subir más: pierde margen
      s.rel[e.id] = rel1;
      // a) lo que vende a otros clientes y fuera: su precio propio, sobre el nivel de precios del pueblo
      e.pIdx = est.nivel;
      e.precioPropio = (e.precioPropio ?? 1) * (1 + g) / (1 + gP);
      // b) lo que vende a los hogares: sube frente al precio de su grupo
      const grupos = Object.keys(est.cuotaGrupo[e.id] || {});
      for (const gr of grupos) {
        // (prototipo de sectores, 05/12) con la cadena agroalimentaria encendida, la subida que llega por el precio de cesión
        // no cambia el precio de la tienda frente a su grupo: la central pone el precio al público y la tienda cobra su
        // porcentaje. Sin esto, el motor trata esa subida como si la tienda se abaratara frente a las de fuera
        // Jordi (05/12): el súper pierde algo de margen al principio, como en 2023. El año que sube el precio de cesión absorbe
        // la parte «absorbeTienda» (cadena.mjs) y la recupera al año siguiente
        if (est.cad && est.cad._anioTienda !== est.anio) {
          const dc = (est.cad.dAnio ? est.cad.dAnio.cesion : 0) + (est.alimFueraAnio || 0), ab = est.cad.P.absorbeTienda ?? 0, pend = est.cad.pendTienda || 0;
          est.cad._pasaTienda = (dc > 0 ? dc * (1 - ab) : dc) + pend; est.cad.pendTienda = dc > 0 ? dc * ab : 0; est.cad._anioTienda = est.anio; est.alimFueraAnio = 0;
        }
        const deCadena = gr === "alim" && est.cad ? est.P.partePreciosFuera.alim * est.cad._pasaTienda : 0;
        const gGrupo = (est.precios[gr] / S.preciosAnt[gr]) / (1 + deCadena) - 1, d = (1 + g) / (1 + gGrupo) - 1;
        (cambios[gr] ||= {})[e.id] = d;
      }
    }
    delete s.salto;
    reg.local[mid] = { precioNormal: s.indice, frenteAlIPC: s.indice / est.nivel, subidaAnio: gReg, enLaBanda: es.filter(e => s.rel[e.id] >= 1 + banda - 1e-9).map(e => e.id) };
  }
  // los hogares pagan más por lo mismo: sube la parte de su gasto que se queda en el pueblo, y solo la de esos locales
  S.extraPrecio = {};
  for (const [gr, porEmp] of Object.entries(cambios)) {
    const abiertas = est.empresas.filter(x => !x.cerrada && est.cuotaGrupo[x.id]?.[gr] != null);
    const antes = suma(abiertas, x => est.cuotaGrupo[x.id][gr]);
    let extra = 0;
    for (const [id, d] of Object.entries(porEmp)) {
      const e = est.empresas.find(y => y.id === id), x = ant.empresas.find(y => y.id === id);
      const c0 = est.cuotaGrupo[id][gr];
      est.cuotaGrupo[id][gr] = c0 * Math.pow(1 + d, 1 + R.elasticidad);   // gasto = precio × cantidad
      extra += c0 / antes * d;
      // las compras se cuentan por cantidad: la subida de precio no las encarece
      if (x && x.ventas > 0) { const sh = x.deHogares / x.ventas; e.cv *= 1 - sh * d / (1 + d); }
    }
    const despues = suma(abiertas, x => est.cuotaGrupo[x.id][gr]);
    // si la subida entra en el IPC del grupo (el año que viene), el gasto del grupo ya crece por ahí: se descuenta
    const alIPC = R.precioEnIPC ? est.P.local[gr] * extra : 0;
    est.P.local[gr] *= (despues / antes) / (1 + alIPC);
    if (R.precioEnIPC) S.extraPrecio[gr] = alIPC;
  }
  S.preciosAnt = { ...est.precios };
  S.registro.push(reg);
  est.rnAnio = reg;
}
