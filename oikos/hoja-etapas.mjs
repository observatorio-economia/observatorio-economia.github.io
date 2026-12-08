// La crisis en cinco etapas: la hoja común del alumnado para las diez situaciones de aprendizaje (decisión de Jordi, 07/12/2026).
// La usa Oikos (Observatorio › «La crisis en cinco etapas») y el generador de la versión imprimible del vault. Castellano y valenciano.
export const CRISIS_SA = {
  1: { es: "El hambre (Bengala, 1943)", va: "La fam (Bengala, 1943)", anios: "2" },
  2: { es: "La pandemia de 2020", va: "La pandèmia de 2020", anios: "3-4" },
  3: { es: "La quiebra de General Motors (2009)", va: "La fallida de General Motors (2009)", anios: "5-6" },
  4: { es: "La crisis del alquiler", va: "La crisi del lloguer", anios: "7-8" },
  5: { es: "La Gran Depresión (1929)", va: "La Gran Depressió (1929)", anios: "9-10" },
  6: { es: "La reconversión industrial (Sagunto, 1983-1984)", va: "La reconversió industrial (Sagunt, 1983-1984)", anios: "11-12" },
  7: { es: "La crisis de la deuda europea (2010-2012)", va: "La crisi del deute europeu (2010-2012)", anios: "13" },
  8: { es: "La inflación de 2021-2023", va: "La inflació de 2021-2023", anios: "14-16" },
  9: { es: "La guerra arancelaria (2025-2026)", va: "La guerra aranzelària (2025-2026)", anios: "17-18" },
  10: { es: "La crisis de 2008", va: "La crisi de 2008", anios: "19-21" },
};
const T = {
  es: { titulo: "La crisis en cinco etapas", sa: "Situación de aprendizaje", anios: "Años del pueblo", datos: "Nombre ____________________ Grupo ______ Fecha __________",
    instr: "Empieza por la columna de la historia, con el caso real. Completa la del pueblo en el laboratorio, con los datos de Vilanova. Acaba con la última pregunta.",
    cols: ["Etapa", "En la historia (fecha y hecho)", "En el pueblo (año y dato)"],
    filas: [["1. Antecedentes", "¿Qué se fue preparando?"], ["2. Detonante", "¿Qué la hizo estallar?"], ["3. Propagación", "¿Cómo llegó a los hogares?"], ["4. Respuesta", "¿Qué se hizo? ¿Quién lo decidió?"], ["5. Salida", "¿Cómo y cuándo acabó?"]],
    final: "¿Qué etapa no enseña el pueblo? ¿Por qué? ¿Cómo la estudiamos?", pie: "Observatorio · Oikos, Vilanova de l'Horta", generica: "Crisis: ______________________________" },
  va: { titulo: "La crisi en cinc etapes", sa: "Situació d'aprenentatge", anios: "Anys del poble", datos: "Nom ____________________ Grup ______ Data __________",
    instr: "Comença per la columna de la història, amb el cas real. Completa la del poble al laboratori, amb les dades de Vilanova. Acaba amb l'última pregunta.",
    cols: ["Etapa", "En la història (data i fet)", "Al poble (any i dada)"],
    filas: [["1. Antecedents", "Què s'anava preparant?"], ["2. Detonant", "Què la va fer esclatar?"], ["3. Propagació", "Com va arribar a les llars?"], ["4. Resposta", "Què es va fer? Qui ho va decidir?"], ["5. Eixida", "Com i quan va acabar?"]],
    final: "Quina etapa no ensenya el poble? Per què? Com l'estudiem?", pie: "Observatori · Oikos, Vilanova de l'Horta", generica: "Crisi: ______________________________" },
};
const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// una página (sa: 1-10, o null para la hoja en blanco)
export function paginaEtapas(sa, lang = "es") {
  const t = T[lang] || T.es, c = sa ? CRISIS_SA[sa] : null;
  const cab = c ? `<p class="sa">${t.sa} ${sa} · <b>${esc(c[lang] || c.es)}</b> · ${t.anios}: ${c.anios}</p>` : `<p class="sa">${t.sa} ____ · ${t.generica}</p>`;
  return `<section class="hoja"><h1>${t.titulo}</h1>${cab}<p class="datos">${t.datos}</p><p class="instr">${t.instr}</p>
<table><thead><tr>${t.cols.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${t.filas.map(([a, b]) => `<tr><th scope="row"><b>${a}</b><br><span>${b}</span></th><td></td><td></td></tr>`).join("")}</tbody></table>
<div class="final"><b>${t.final}</b></div><p class="pie">${t.pie}</p></section>`;
}
export function documentoEtapas(sas, lang = "es") {
  const t = T[lang] || T.es;
  return `<!doctype html><html lang="${lang === "va" ? "ca" : "es"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.titulo}</title><style>
@page{size:A4;margin:14mm}body{font:11pt/1.35 "IBM Plex Sans",Arial,sans-serif;color:#1c2024;background:#fff;margin:0}
.hoja{max-width:182mm;margin:0 auto 10mm;page-break-after:always;break-after:page}.hoja:last-child{page-break-after:auto;break-after:auto}
h1{font:600 20pt/1.1 "Archivo Narrow","Arial Narrow",Arial,sans-serif;color:#2F4F8A;margin:0 0 2mm}.sa{margin:0 0 2mm}.datos{margin:0 0 2mm;color:#333}.instr{margin:0 0 3mm;font-size:10pt;color:#444}
table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #8a94a0;vertical-align:top;padding:2mm}thead th{background:#e8edf5;text-align:left;font-size:10pt}
thead th:first-child{width:30%}tbody th{text-align:left;font-weight:400}tbody th span{font-size:9.5pt;color:#444}tbody tr{height:33mm}
.final{border:1px solid #8a94a0;border-top:3px solid #2F4F8A;min-height:26mm;margin-top:3mm;padding:2mm}.pie{font-size:8.5pt;color:#666;margin-top:2mm}
@media screen{body{background:#f3f4f6;padding:12px}.hoja{background:#fff;padding:12mm;box-shadow:0 1px 4px rgba(0,0,0,.12)}}
</style></head><body>${sas.map(sa => paginaEtapas(sa, lang)).join("")}</body></html>`;
}
