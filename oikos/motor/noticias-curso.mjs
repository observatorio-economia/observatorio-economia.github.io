// Las noticias de la línea de tiempo del curso, aterrizadas a 1.º de Bachillerato (Fable, 05/12: dosier de revisión, § 11;
// decisiones de Jordi del 05/12: 19 años, bajada de sueldos en la SA 6, ERTE y avales dentro del motor).
// Un mecanismo por año, titulares cotidianos. Lo técnico (ERTE, avales, euríbor de diciembre) va en las piezas para que el pueblo
// sea coherente; la clase no lo estudia. Formato de noticias-sectores.mjs. «mueve»: medido en el calendario del curso (calma).
// (07/12, noche) la pandemia también cierra media Europa: la zona del euro cae (2020: −5,3 puntos de brecha) y se recupera al año siguiente.
// «incluida»: lo que le llega a España ya va en el −2 % de empleo (con los ERTE); la zona del euro se mueve para que todo cuadre
const confinamiento = [{ tipo: "demandaRama", sector: "hosteleria", cambio: -0.30 }, { tipo: "demandaRama", sector: "comercio", cambio: -0.10 }, { tipo: "empleoComarca", cambio: -0.02 },
  { tipo: "zonaEuro", choque: -0.053, forma: "cierre", incluida: true },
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
  // SA 5 (07/12, Jordi): 1929 como crisis de demanda, fiel a cómo se formó: el año antes se cierra el crédito y se hunde la bolsa;
  // este año se compra menos en toda España y en Europa, y los precios bajan (en 1930-1932 la deflación fue internacional [VERIFICAR
  // cifras]). Los precios de fuera bajan un 3 % al año hasta que «precios-fuera-normales» los devuelve; el motor añade la caída por
  // la demanda floja (P_DIN.precios)
  { id: "se-compra-menos", sa: 5, titulo: "En toda España se compra menos: la bollería pierde su mayor contrato, las empresas de la comarca venden menos y los precios bajan",
    piezas: [{ tipo: "pedidos", empresa: "bolleria", cambio: -0.3 }, { tipo: "ciclo", choque: -0.03 }, { tipo: "inflacionFuera", valor: -0.01 }],
    mueve: "Unos 50 parados más. Los precios bajan (el IPC, −0,2 % este año y −0,9 % el siguiente) y las empresas recortan horas: quien conserva el empleo gana poder de compra y quien lo pierde, no. La bollería empieza a perder dinero.", ensena: "La producción depende de lo que se compra: si se compra menos, se produce menos y hay paro." },
  { id: "sueldos-bajan", sa: 6, titulo: "Las empresas de la comarca bajan los sueldos un 5 % «para salvar empleos»", piezas: [{ tipo: "salarios", cambio: -0.05, todas: true, comarca: true }],
    mueve: "No se crea empleo y los hogares pierden unos 320 € por persona.", ensena: "El salario es un coste para la empresa y un ingreso para el hogar: si todas lo bajan, se vende menos." },
  { id: "recorte", sa: 7, titulo: "El Estado gasta más de lo que ingresa y recorta: menos obras, sueldos públicos más bajos y menos dinero para los ayuntamientos",
    piezas: [], acuerdos: { fiscal: { estado: { ajuste: 0.02 } } },
    mueve: "Unos 20 parados más y unos 70 € menos por persona. Bajan los sueldos de quien trabaja en lo público, también fuera del pueblo (7 hogares de la clase), y el ayuntamiento recibe unos 94.000 € menos: decide el pleno.", ensena: "Ingresos y gastos públicos: si el Estado gasta más de lo que ingresa, tiene déficit y su deuda crece." },
  { id: "petroleo", sa: 8, titulo: "Los países que venden petróleo cortan el grifo: la gasolina y la luz suben un 25 %",
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.25 }, { tipo: "costes", empresa: "logis", cv: 0.0049 }, { tipo: "costes", empresa: "fabrica", cv: 0.0049 }],
    mueve: "Los precios suben un 5,7 % en vez de un 2,6 %: unos 460 € menos por persona. Lo notan todos los hogares.", ensena: "Inflación de costes: si sube lo que cuesta producir, sube todo." },
  // SA 4 (07/12, decisión de Jordi): hasta el año 7, una sola gasolinera en el pueblo (monopolio); el año 8 abre otra en la carretera
  // y compiten sin pactar (oligopolio). Si pactan o no lo decide el juego de las gasolineras de la clase (gasolineras-pueblo.mjs)
  { id: "gasolinera-segunda", sa: 4, auxiliar: true, titulo: "Abre una segunda gasolinera en la carretera", piezas: [{ tipo: "estacion", empresa: "gasolinera" }],
    mueve: "El litro baja un 3 % para los clientes de paso y las empresas, y en el pueblo se venden un tercio más de litros: hay quien deja de repostar en el pueblo de al lado. Cada gasolinera vende menos que la que estaba sola y gana mucho menos.",
    ensena: "Con una sola empresa en el mercado, el precio y el margen son más altos que con dos que compiten. Con dos, cada una tiene que pensar en lo que hará la otra." },
  // 07/12, tarde (decisiones de Jordi sobre el dosier de fidelidad de Fable): noticias del curso hechas con piezas que el motor ya entiende
  { id: "crac-bolsa", sa: 5, titulo: "La bolsa se hunde tras años de subidas: quien tenía ahorros en fondos pierde un tercio", piezas: [{ tipo: "bolsa", cambio: -0.35 }],
    mueve: "Los fondos de los hogares pierden valor; el empleo todavía no se mueve.", ensena: "El crac es el detonante: la riqueza de papel cae de golpe, y después llega la caída de las compras." },
  // id propio: el calendario no lo devuelve solo a los cinco años (la vuelta, «credito-normal», va de fondo el año 14)
  { id: "bancos-cierran-1929", sa: 5, auxiliar: true, titulo: "Los bancos, con impagos y sin confianza, dejan de prestar: piden un 30 % de entrada", piezas: [{ tipo: "credito", nivel: -1 }],
    mueve: "De fondo: el crédito se cierra y se queda cerrado hasta que los bancos vuelvan a prestar con normalidad.", ensena: "" },
  { id: "clienta-cierra", sa: 6, auxiliar: true, titulo: "Cierra una gran empresa de la comarca, una de las principales clientas de la bollería: el empleo de la comarca cae un 5 %", piezas: [{ tipo: "empleoComarca", cambio: -0.05, local: true }],
    mueve: "Vecinos que trabajan fuera pierden el empleo y la bollería se queda sin una de sus principales clientas: cierra.", ensena: "" },
  { id: "bce-baja-2024", sa: 9, auxiliar: true, titulo: "Pasada la subida de precios, el Banco Central Europeo baja los tipos dos puntos", piezas: [{ tipo: "euribor", valor: 0.00187 }],   // el calendario lee el valor como cambio sobre el 2,19 % de partida: «dos puntos menos»
    mueve: "De fondo: el euríbor baja y, con el crédito fácil, vuelve el dinero barato para comprar vivienda.", ensena: "" },
  { id: "bce-sube-2006", sa: 10, titulo: "El Banco Central Europeo vuelve a subir los tipos dos puntos: las hipotecas variables se encarecen", piezas: [{ tipo: "euribor", valor: 0.04187 }],
    mueve: "Sube la cuota de las hipotecas variables firmadas con el dinero barato: es el freno antes del estallido.", ensena: "Antes de estallar, la burbuja se frena: las cuotas suben y algunos ya no pueden pagar." },
  { id: "precios-fuera-normales", sa: 6, auxiliar: true, titulo: "Los precios dejan de bajar en el resto de España", piezas: [{ tipo: "inflacionFuera", valor: 0.02 }],
    mueve: "De fondo: lo que viene de fuera vuelve a subir un 2 % al año.", ensena: "" },
  // SA 8 (07/12, Jordi): la inflación de 2021-2023. La energía de 2022, como gas-2022 (noticias-recursos.mjs) sin la bollería, que
  // en el curso ya ha cerrado
  { id: "energia-2022", sa: 8, titulo: "Europa se queda sin el gas ruso: la luz y el gas suben un 21 % más que el resto de precios",
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.213, sinCarburante: true }, { tipo: "precioFuera", grupo: "transporte", subida: 0.033 },
      { tipo: "costes", empresa: "fabrica", cv: 0.0129 }, { tipo: "costes", empresa: "logis", cv: 0.0072 }],
    mueve: "La luz y el gas se disparan: los precios suben más de un 4 % y los hogares pierden unos 300 € por persona. El paro casi no se mueve.",
    ensena: "Inflación de costes: si sube lo que cuesta producir, suben los precios aunque nadie gaste más." },
  { id: "anuncio-tipos", sa: 8, auxiliar: true, titulo: "En diciembre, el Banco Central Europeo anuncia que subirá los tipos de interés", piezas: [{ tipo: "euribor", valor: 0.02187, diciembre: 0.04187 }],
    mueve: "De fondo: el euríbor de diciembre sube, y las cuotas suben en enero.", ensena: "" },
];
// la línea de tiempo del curso (calendario.mjs). La bollería cierra al empezar la SA 6, con la causa a la vista (perdió su contrato en la SA 5)
const cierre = { id: "nada", espera: { cierre: "bolleria", forzar: true } };
export const CURSO_1BAT = {
  nombre: "El curso de 1.º de Bachillerato (20 años de clase, uno a tres por SA)",
  tramos: [
    { sa: 1, titulo: "¿Qué es la economía? · Mala cosecha: la comida sube", anios: ["cadena-escasez"] },
    { sa: 2, titulo: "El comportamiento humano · Confinamiento: se gasta menos; reapertura", anios: ["confinamiento", "pandemia-fin"] },
    { sa: 3, titulo: "La producción · La fábrica pierde un cliente; automatiza", anios: ["fabrica", "automatiza"] },
    // 07/12 (Jordi): la SA 4 estudia la crisis del alquiler (un proceso de años: el alquiler sube cada año más que la renta);
    // la SA 5, 1929 como crisis de demanda; la SA 6, la bollería cierra porque cierra una de sus principales clientas de la comarca
    // tarde: la SA 4 con «València no encuentra piso» de clase (las fuentes dan al turismo un peso moderado); la SA 5 con el crac primero
    // y el crédito que se cierra después, con la caída de las compras (los bancos caen porque cae la demanda)
    { sa: 4, titulo: "El mercado · València no encuentra piso; Vilanova, zona tensionada (y abre otra gasolinera)", anios: [{ id: "llegadas", fondo: ["turisticas-valencia"] }, { id: "zona-tensionada", fondo: ["gasolinera-segunda", "bolsa-sube"] }] },
    { sa: 5, titulo: "Crecimiento y desarrollo · Se hunde la bolsa; se compra menos, los bancos cierran el grifo y bajan los precios", anios: ["crac-bolsa", { id: "se-compra-menos", fondo: ["bancos-cierran-1929"] }] },
    { sa: 6, titulo: "El mercado laboral · Cierra una gran clienta de la bollería, y la bollería; bajan los sueldos", anios: [{ ...cierre, fondo: ["clienta-cierra"] }, { id: "sueldos-bajan", fondo: ["precios-fuera-normales"] }] },
    // 07/12, noche (Jordi: «añadir recuperaciones reales»): de fondo el año del recorte, el BCE anuncia que sostendrá la deuda (julio de
    // 2012, el mismo año que los recortes de julio de 2012): la prima baja y el Estado vuelve a poder pedir prestado
    { sa: 7, titulo: "El Estado y sus cuentas · El Estado recorta; el BCE sostiene la deuda (y la historia 2008-2014 aparte)", anios: [{ id: "recorte", fondo: ["deuda-bce"] }] },
    // 07/12 (Jordi): la SA 8 estudia la inflación de 2021-2023. El crédito fácil y la euforia de la vivienda van de fondo el año 15:
    // preparan la burbuja de la SA 10 (cuatro años antes) después de que vuelva el crédito normal (año 14, cinco años tras la SA 5)
    // tarde: la SA 8 solo con 2021-2023 (el crédito vuelve a la normalidad de fondo el año 14); el dinero barato y el crédito fácil
    // pasan a la SA 9 (año 17), y la SA 10 sigue el orden de 2008: suben los tipos, estalla, el BCE responde (20 años de clase)
    { sa: 8, titulo: "El dinero · Faltan contenedores; la luz y el gas se disparan; el BCE sube los tipos", anios: [{ id: "cuellos-de-botella", fondo: ["credito-normal"] }, { id: "energia-2022", fondo: ["anuncio-tipos"] }, "bce-sube-tipos"] },
    { sa: 9, titulo: "Comercio internacional · El proveedor de la Ford se va a Tánger; arancel de EE. UU. (el Mercosur, en el juego del Consejo)", anios: [{ id: "deslocalizacion-tanger", fondo: ["bce-baja-2024", "credito-facil", "euforia-vivienda"] }, "arancel-eeuu"] },
    { sa: 10, titulo: "Las finanzas · El BCE vuelve a subir los tipos; estalla la burbuja; el BCE baja los tipos (y la historia 2005-2012 aparte)", anios: ["bce-sube-2006", { id: "crisis-financiera", fondo: ["bolsa-se-hunde"] }, "bce-baja-tipos"] },
  ],
};
// titulares más llanos para dos noticias del catálogo (la web los cambia solo dentro de este curso)
// Lo que mueve cada noticia en el curso de 20 años (medido el 07/12, y otra vez por la noche con los cambios del barrido de evidencia y la demanda guiada por los salarios, y el 08/12 con el pueblo autosuficiente (España y la zona del euro apagadas), con el calendario de CURSO_1BAT, en calma; «la noticia sola»: diferencia
// con el mismo año sin la noticia). El «mueve» de cada noticia es el de su catálogo, medido aparte; en el curso, la misma noticia cae
// sobre un pueblo distinto y mueve otra cosa. Oikos enseña los dos al docente.
export const MUEVE_CURSO = {
  "cadena-escasez": "Año 2 (SA 1): el IPC llega al 3,4 % y la renta real baja unos 155 € por persona.",
  "confinamiento": "Año 3 (SA 2): unos 30 parados más y 70 € menos por persona; cierra el bar de copas.",
  "pandemia-fin": "Año 4 (SA 2): unos 30 parados menos y 65 € más por persona.",
  "llegadas": "Año 7 (SA 4): el alquiler de los contratos nuevos sube unos 270 € al año más que sin la noticia. Del año 2 al 8, el alquiler sube un 13 % en términos reales y la renta por persona un 3 %.",
  "zona-tensionada": "Año 8 (SA 4), solo si el docente la enciende: lo que pagan de media los inquilinos baja un 1,2 % el primer año y un 5,4 % a los cinco años, frente a sin ella; el alquiler de los contratos nuevos, casi igual, y los pisos en alquiler no bajan en el modelo (medido el 09/12 por Fable). Las cifras de los demás años están medidas sin la zona.",
  "zona-estudio": "Año 8 (SA 4): en el pueblo no cambia nada; se estudia la regulación con los dos estudios sobre Cataluña. Si el docente enciende la zona, lo que pagan de media los inquilinos queda un 5,4 % por debajo cinco años después (medido el 09/12).",
  "crac-bolsa": "Año 9 (SA 5): los fondos de los hogares pierden un tercio; el empleo todavía no se mueve.",
  "se-compra-menos": "Año 10 (SA 5): unos 55 parados más; los precios bajan (IPC −0,8 %) y quien conserva el empleo gana algo de poder de compra.",
  "clienta-cierra": "Año 11 (SA 6): cierra la bollería y el paro llega al 17 %; los precios bajan un 1,5 %, las empresas recortan un 10 % de las horas y la renta real por persona baja un 2,4 %. Con el crédito cerrado desde el año anterior, la comarca pierde además algo de empleo.",
  "sueldos-bajan": "Año 12 (SA 6): unos 320 € menos por persona; el convenio también baja (−1,3 %) tras dos años de precios bajando. Con la demanda guiada por los salarios, la bajada resta demanda a la comarca los años siguientes.",
  "recorte": "Año 13 (SA 7): unos 30 parados más y 95 € menos por persona (en plena recesión, cada euro de recorte resta más: multiplicador 1,4); la deuda pública llega al 141 % del PIB. De fondo, el BCE anuncia que sostendrá la deuda.",
  "cuellos-de-botella": "Año 14 (SA 8): el IPC llega al 2,6 % y la renta real baja unos 180 € por persona.",
  "energia-2022": "Año 15 (SA 8): el IPC llega al 3,5 % y la renta real baja unos 310 € por persona; el paro casi no se mueve.",
  "bce-sube-tipos": "Año 16 (SA 8): el euríbor pasa del 2,2 % al 4,2 %; las cuotas suben al año siguiente.",
  "deslocalizacion-tanger": "Año 17 (SA 9): unos 4 parados más; de fondo, el BCE baja los tipos, el crédito se vuelve fácil y la vivienda empieza a subir deprisa.",
  "arancel-eeuu": "Año 18 (SA 9): casi nada en el pueblo (3 parados más, dentro del ruido): sus empresas venden muy poco a EE. UU.",
  "bce-sube-2006": "Año 19 (SA 10): el euríbor vuelve al 4,2 %; la vivienda llega a 259.000 €.",
  "crisis-financiera": "Año 20 (SA 10): unos 75 parados más; la vivienda baja de 259.000 a 221.000 €. El crédito cerrado se nota en el empleo de la comarca al año siguiente.",
  "bce-baja-tipos": "Año 21 (SA 10): el paro casi no se mueve el primer año; la vivienda sigue bajando (199.000 €).",
};
export const TITULARES_CURSO = {
  "credito-facil": "Los bancos dan hipotecas con más facilidad: ya no piden entrada",
  "bce-sube-tipos": "El Banco Central Europeo sube los tipos de interés dos puntos para frenar los precios: las hipotecas variables se encarecen",
};
