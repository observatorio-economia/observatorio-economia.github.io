// Las noticias de la línea de tiempo del curso, aterrizadas a 1.º de Bachillerato (Fable, 05/12: dosier de revisión, § 11;
// decisiones de Jordi del 05/12: 19 años, bajada de sueldos en la SA 6, ERTE y avales dentro del motor).
// Un mecanismo por año, titulares cotidianos. Lo técnico (ERTE, avales, euríbor de diciembre) va en las piezas para que el pueblo
// sea coherente; la clase no lo estudia. Formato de noticias-sectores.mjs. «mueve»: medido en el calendario del curso (calma).
const confinamiento = [{ tipo: "demandaRama", sector: "hosteleria", cambio: -0.30 }, { tipo: "demandaRama", sector: "comercio", cambio: -0.10 }, { tipo: "empleoComarca", cambio: -0.02 },
  { tipo: "ahorroForzoso", parte: 0.25 }, { tipo: "erte", parte: 0.75 }, { tipo: "avalIco" }];
export const NOTICIAS_CURSO = [
  { id: "confinamiento", sa: 2, titulo: "Confinamiento: la gente se queda en casa y gasta una cuarta parte menos", piezas: confinamiento,
    mueve: "Los bares y las tiendas venden menos y sube el paro (unos 30 parados más). Los hogares guardan lo que no gastan: el ahorro pasa del 10 % al 17 % (España, 2020: 14,8 %, INE). Con los ERTE y los avales no cierra ningún bar por la pandemia.",
    ensena: "Lo que una familia ahorra es lo que otra no vende. Las decisiones dependen de lo que se espera." },
  { id: "confinamiento-sin-ayudas", sa: 2, titulo: "Confinamiento, sin ERTE ni avales", piezas: confinamiento.filter(p => !["erte", "avalIco"].includes(p.tipo)),
    mueve: "Igual que el confinamiento, pero sin ayudas: al año siguiente cierran tres bares.", ensena: "Para comparar en el laboratorio: ¿qué hacen los ERTE y los avales?" },
  { id: "pandemia-fin", sa: 2, titulo: "Reabren bares y tiendas", piezas: [{ tipo: "demandaRama", sector: "hosteleria", cambio: 1 / 0.70 - 1 }, { tipo: "demandaRama", sector: "comercio", cambio: 1 / 0.90 - 1 }, { tipo: "empleoComarca", cambio: 0.02 }],
    mueve: "Vuelve el gasto: unos 30 parados menos.", ensena: "Lo que se dejó de gastar vuelve cuando se puede gastar." },
  { id: "sequia", sa: 5, titulo: "Sequía: falta agua para regar y la cosecha de naranja es una quinta parte menor",
    piezas: [{ tipo: "sequia", aportacion: 0.4 }, { tipo: "cosecha", nivel: 0.8, cambio: -0.2 }, { tipo: "precioFuera", grupo: "energia", subida: 0.00519, sinCarburante: true }], despues: "cosecha-normal",
    mueve: "Los agricultores de la cooperativa cobran menos y el agua de casa sube un poco. Lo nota sobre todo la familia que vive de la huerta.", ensena: "Los recursos naturales tienen límite: sin agua no hay cosecha." },
  { id: "se-compra-menos", sa: 5, titulo: "En toda España se compra menos: la bollería pierde su mayor contrato y las empresas de la comarca venden menos",
    piezas: [{ tipo: "pedidos", empresa: "bolleria", cambio: -0.3 }, { tipo: "ciclo", choque: -0.03 }],
    mueve: "Unos 50 parados más y unos 200 € menos por persona. La bollería empieza a perder dinero.", ensena: "La producción depende de lo que se compra: si se compra menos, se produce menos y hay paro." },
  { id: "sueldos-bajan", sa: 6, titulo: "Las empresas de la comarca bajan los sueldos un 5 % «para salvar empleos»", piezas: [{ tipo: "salarios", cambio: -0.05, todas: true, comarca: true }],
    mueve: "No se crea empleo y los hogares pierden unos 350 € por persona: lo notan 19 de los 28 hogares de la clase.", ensena: "El salario es un coste para la empresa y un ingreso para el hogar: si todas lo bajan, se vende menos." },
  { id: "recorte", sa: 7, titulo: "El Estado gasta más de lo que ingresa y recorta: menos obras, sueldos públicos más bajos y menos dinero para los ayuntamientos",
    piezas: [], acuerdos: { fiscal: { estado: { ajuste: 0.02 } } },
    mueve: "Unos 20 parados más y unos 190 € menos por persona. Bajan los sueldos de quien trabaja en lo público, también fuera del pueblo (7 hogares de la clase), y el ayuntamiento recibe unos 94.000 € menos: decide el pleno.", ensena: "Ingresos y gastos públicos: si el Estado gasta más de lo que ingresa, tiene déficit y su deuda crece." },
  { id: "petroleo", sa: 8, titulo: "Los países que venden petróleo cortan el grifo: la gasolina y la luz suben un 25 %",
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.25 }, { tipo: "costes", empresa: "logis", cv: 0.0049 }, { tipo: "costes", empresa: "fabrica", cv: 0.0049 }],
    mueve: "Los precios suben un 5,7 % en vez de un 2,6 %: unos 460 € menos por persona. Lo notan todos los hogares.", ensena: "Inflación de costes: si sube lo que cuesta producir, sube todo." },
  { id: "anuncio-tipos", sa: 8, auxiliar: true, titulo: "En diciembre, el Banco Central Europeo anuncia que subirá los tipos de interés", piezas: [{ tipo: "euribor", valor: 0.02187, diciembre: 0.04187 }],
    mueve: "De fondo: el euríbor de diciembre sube, y las cuotas suben en enero.", ensena: "" },
];
// la línea de tiempo del curso (calendario.mjs). La bollería cierra al empezar la SA 6, con la causa a la vista (perdió su contrato en la SA 5)
const cierre = { id: "nada", espera: { cierre: "bolleria", forzar: true } };
export const CURSO_1BAT = {
  nombre: "El curso de 1.º de Bachillerato (19 años, uno o dos por SA)",
  tramos: [
    { sa: 1, titulo: "¿Qué es la economía? · Mala cosecha: la comida sube", anios: ["cadena-escasez"] },
    { sa: 2, titulo: "El comportamiento humano · Confinamiento: se gasta menos; reapertura", anios: ["confinamiento", "pandemia-fin"] },
    { sa: 3, titulo: "La producción · La fábrica pierde un cliente; automatiza", anios: ["fabrica", "automatiza"] },
    { sa: 4, titulo: "El mercado · La luz y el gas suben; el Gobierno baja el IVA", anios: ["gas-2022", "iva-luz"] },
    { sa: 5, titulo: "Crecimiento y desarrollo · La sequía; se compra menos", anios: ["sequia", "se-compra-menos"] },
    { sa: 6, titulo: "El mercado laboral · La bollería cierra; bajan los sueldos", anios: [cierre, "sueldos-bajan"] },
    { sa: 7, titulo: "El Estado y sus cuentas · El Estado recorta (y la historia 2008-2014 aparte)", anios: ["recorte"] },
    { sa: 8, titulo: "El dinero · Los bancos prestan más; el petróleo sube los precios; el BCE sube los tipos", anios: [{ id: "credito-facil", fondo: ["euforia-vivienda"] }, { id: "petroleo", fondo: ["anuncio-tipos"] }, "bce-sube-tipos"] },
    { sa: 9, titulo: "Comercio internacional · Arancel de EE. UU.; acuerdo con el Mercosur", anios: ["arancel-eeuu", "mercosur"] },
    { sa: 10, titulo: "Las finanzas · Estalla la burbuja; el BCE baja los tipos (y la historia 2005-2012 aparte)", anios: [{ id: "crisis-financiera", fondo: ["bolsa-se-hunde"] }, "bce-baja-tipos"] },
  ],
};
// titulares más llanos para dos noticias del catálogo (la web los cambia solo dentro de este curso)
export const TITULARES_CURSO = {
  "credito-facil": "Los bancos dan hipotecas con más facilidad: ya no piden entrada",
  "bce-sube-tipos": "El Banco Central Europeo sube los tipos de interés dos puntos para frenar los precios: las hipotecas variables se encarecen",
};
