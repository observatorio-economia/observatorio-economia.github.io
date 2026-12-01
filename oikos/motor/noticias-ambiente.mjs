// Noticias de medio ambiente (Fable, 30/11/2026), enganchadas al motor (fase6.mjs) por Claude con las decisiones de Jordi.
// El módulo de clima convierte sequía, calor y precio del CO2 en piezas del motor para el año siguiente; la DANA la
// aplica el motor el mismo año, por los pedidos de los clientes de l'Horta Sud.
//   { tipo: "sequia", aportacion }  { tipo: "olaCalor", diasAviso }  { tipo: "precioCO2", valor }
//   { tipo: "dana", clientes: { empresa: parte }, obra }. Los acuerdos del pleno van aparte, en ACUERDOS_AMBIENTE.
// «mueve» sale de correr el motor y el módulo acoplados (pueblo.json, noticia el año 2, frente al mismo pueblo sin ella;
// datos/mueve.mjs). Muchos parámetros del módulo son [EST]: las cifras de «mueve» valen como orden de magnitud.
// Las claves [A…] son las del dosier (dosier-medio-ambiente-fable-oikos-2026-11-30.md, § Fuentes).
export const NOTICIAS_AMBIENTE = [
  {
    id: "sequia-turia", titulo: "Segundo año de sequía: los embalses del Turia, al 10 %",
    piezas: [{ tipo: "sequia", aportacion: 0.4 }],   // dos años seguidos (años 2 y 3)
    mueve: "El primer año no pasa nada: el embalse aguanta y la reserva baja del 60 % al 30 %. El segundo año la reserva cae al 8 % y se recorta el riego: la cosecha baja un 7 %. El año peor es el siguiente, cuando ya llueve normal: con el embalse vacío, la dotación es menos de la mitad, la cosecha cae un 24 %; al año siguiente la cooperativa vende un 23 % menos, pierde dinero (de ganar 180.000 € a perder 14.000 €) y pasa de 50 a 41 empleos. La cosecha tarda cuatro años en volver al 98 %. Con riego por goteo en toda la huerta (acuerdo riegoEficiente), la misma sequía no llega a recortar el riego.",
    ensena: "Un stock amortigua y retrasa. El embalse separa la lluvia de la cosecha: la sequía no se nota cuando empieza y hace más daño cuando ya ha pasado. Por eso las decisiones sobre el agua se toman con el embalse medio lleno, no vacío. El árbol es otro stock: una cosecha se pierde en un año; un huerto, en varios.",
    evidencia: "Clementina de Nules en Moncada, 1995-1998: con la mitad de agua todo el año, un 20 % menos de cosecha de media; si el recorte cae en primavera, mucho más [A21]. Las aportaciones del Júcar bajarán un 11 % de media en 2010-2040 y un 24 % en 2040-2070; en la cabecera ya han bajado cerca de un 40 % [A20]. L'Horta Nord riega con la Real Acequia de Moncada, del Turia, que no es del Tribunal de las Aguas [A22]. El tamaño del embalse, la regla de recorte y el daño al árbol son [EST].",
  },
  {
    id: "dana-horta-sud", titulo: "Una DANA arrasa l'Horta Sud: las empresas de allí dejan de comprar",
    piezas: [{ tipo: "dana", clientes: { fabrica: 0.06, logis: 0.08 }, obra: 0.10 }],
    mueve: "Vilanova no se inunda, pero sus clientes de l'Horta Sud sí. Ese año la fábrica de envases vende un 6 % menos y la logística un 8 % menos: la fábrica gana 666.000 € en vez de 983.000, la logística 223.000 en vez de 442.000, y entre las dos salen 13 personas. La constructora del pueblo trabaja en la reparación y vende un 9 % más (tres empleos). El paro pasa de 131 a 137. Al año siguiente los pedidos vuelven y se recupera el empleo.",
    ensena: "Una catástrofe a veinte kilómetros llega al pueblo por la cadena de pedidos: las empresas no viven solas, venden a otras. Y reconstruir también es actividad: la misma DANA quita trabajo a unos y se lo da a otros. El bucle del clima se cierra así: lo que emite el mundo entero llega en forma de riesgo extremo a una comarca concreta.",
    evidencia: "DANA del 29 de octubre de 2024: 771 l/m² en 24 horas en Turís y 185 l/m² en una hora, récord de España [A8]; 229 muertes en la Comunitat Valenciana y 78 municipios afectados [A32]; el Consorcio de Compensación de Seguros había pagado más de 4.000 millones por 250.000 solicitudes en noviembre de 2025 [A33]. L'Horta Nord no se inundó. Cuánto compraban en l'Horta Sud las empresas del pueblo es [EST].",
  },
  {
    id: "co2-carburantes", titulo: "Europa pone precio al CO2 de la gasolina y la calefacción: 45 € por tonelada",
    piezas: [{ tipo: "precioCO2", valor: 45 }],
    mueve: "Al año siguiente el IPC del pueblo sube medio punto más (del 2,0 % al 2,5 %): a cada hogar le cuesta unos 130 € al año. El margen de la fábrica baja de 3,1 % a 3,0 % y el de la logística, de 3,8 % a 3,4 %. Las emisiones bajan poco al principio (−2,2 % el primer año) y más con el tiempo (−7,4 % a los ocho años), a medida que se cambian coches, calderas y máquinas.",
    ensena: "Un precio corrige una externalidad: quien emite paga un coste que antes pagaban otros. El efecto llega con retraso porque depende de un stock (coches, calderas, máquinas) que se renueva despacio: a corto plazo sube el coste y a largo bajan las emisiones. Y es regresivo si no se devuelve: pesa más en quien gasta más parte de su renta en energía.",
    evidencia: "El segundo mercado europeo (ETS2) cubre los carburantes de carretera y los combustibles de edificios; obliga a los distribuidores; empieza en 2028, un año más tarde de lo previsto; si el precio pasa de 45 € (a precios de 2020) se sacan más derechos [A24, A25]. Un litro de gasolina emite 2,37 kg de CO2 y uno de gasóleo, 2,68 [A15, CÁLC]: 45 €/t son 10,7 y 12,1 céntimos por litro antes de IVA. El derecho de emisión de la industria y la electricidad valió 74 € de media en 2025 [A26]. España recibirá 9.100 millones del Plan Social para el Clima (2026-2032), en borrador [A28]. La velocidad de cambio de los equipos es [EST].",
  },
  {
    id: "ola-calor", titulo: "Veinte días de aviso naranja: las obras paran a mediodía",
    piezas: [{ tipo: "olaCalor", diasAviso: 20 }],
    mueve: "Con aviso naranja o rojo, la constructora y la cooperativa tienen que adaptar la jornada. Al año siguiente el beneficio de la constructora baja de 752.000 a 720.000 € (su margen, de 9,1 % a 8,7 %) y la cooperativa vende un 3,9 % menos por la fruta dañada. Un año después todo vuelve a su sitio.",
    ensena: "El calor es un coste de producción: baja lo que se puede trabajar al aire libre. No afecta igual a todos los sectores ni a todos los trabajadores. Es un daño pequeño cada año, pero se repite cada vez más.",
    evidencia: "Con aviso naranja o rojo de la AEMET es obligatorio adaptar las condiciones de trabajo, incluida la jornada (Real Decreto-ley 4/2023) [A30]. El verano de 2026 tuvo 61 días de ola de calor en la Península, récord; el de 2022, 41 [A6]. En el mundo, el calor quitará en 2030 un 2,2 % de las horas de trabajo; el 60 % en la agricultura y el 19 % en la construcción [A29]. Muertes atribuibles al calor en España en el verano de 2025: 3.832, el 96 % mayores de 65 años [A31]. Las horas perdidas por día de aviso y el daño a la fruta son [EST].",
  },
];

// Acuerdos del pleno sobre clima y energía (palancas, no noticias). «acuerdos» va tal cual a calcularAnio.
export const ACUERDOS_AMBIENTE = [
  {
    id: "placas-ayuntamiento", titulo: "Placas solares en los tejados municipales (500 kW)",
    acuerdos: { placasKWp: 500, gastos: { placas: 650000 } },
    mueve: "Cuesta 650.000 € el año que se aprueba. Desde el año siguiente producen unos 764.000 kWh al año y el ayuntamiento paga unos 124.000 € menos de luz: se recupera en algo más de cinco años. Las emisiones del pueblo bajan 83 toneladas, un 1,2 %, porque la electricidad de la red ya emite poco.",
    ensena: "La misma medida puede ser muy buena para el bolsillo y pequeña para el clima, o al revés. Las placas ahorran dinero; las emisiones del pueblo están sobre todo en el transporte y en la industria.",
    evidencia: "Un kW de placas produce 1.592 kWh al año en l'Horta Nord [A17]. La electricidad generada en España en 2025 emitió 0,108 kg de CO2e por kWh [A16]. El ayuntamiento puede bonificar hasta el 50 % del IBI y el 95 % del ICIO a quien instale energía solar [A55]. Coste de 1.300 € por kW y precio de 0,15 €/kWh: [EST].",
  },
  {
    id: "comunidad-energetica", titulo: "Comunidad energética: placas compartidas con los 100 hogares con menos renta",
    acuerdos: { comunidadEnergetica: { kWp: 150, hogares: 100 }, gastos: { comunidadEnergetica: 195000 } },
    mueve: "Cuesta 195.000 € el año que se aprueba. Desde el año siguiente, cada uno de los 100 hogares paga unos 350 € menos de luz al año (de 1.236 a 885 € de media). Los hogares que gastan más del 10 % de su renta en energía bajan de 114 a 14.",
    ensena: "Una política puede atacar a la vez un problema ambiental y uno social. La pobreza energética depende de la renta y del precio de la energía: aquí se actúa sobre el precio que pagan los que menos tienen.",
    evidencia: "El autoconsumo compartido se admite por la red hasta 5 km [A55]. Producción: 1.592 kWh por kW en l'Horta Nord [A17]. El indicador de gasto desproporcionado en energía (más del 10 % de la renta) es el de la Estrategia Nacional contra la Pobreza Energética, simplificado. Costes y reparto: [EST].",
  },
];
