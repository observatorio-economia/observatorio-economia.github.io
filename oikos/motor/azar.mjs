// Azar con semilla del motor 2: el mismo pueblo da siempre los mismos resultados.
export // número entre −1 y 1, siempre el mismo para un hogar, una persona y un año
function azarHogar(id, i, anio) {
  let s = 2166136261; for (const ch of `${id}·${i}·${anio}`) s = Math.imul(s ^ ch.charCodeAt(0), 16777619);
  s ^= s >>> 13; s = Math.imul(s, 0x5bd1e995); s ^= s >>> 15;
  return ((s >>> 0) / 4294967295) * 2 - 1;
}

