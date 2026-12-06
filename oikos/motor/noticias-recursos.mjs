// Noticias de recursos naturales (Fable, 04/12/2026), en el formato de noticias-ambiente.mjs. Solo usan piezas que el
// motor ya entiende (precioFuera y costes). «mueve» sale de medir-noticias.mjs: el pueblo de pueblo.json con la noticia
// el año 2, frente al mismo pueblo sin ella. Las claves [M…] son las del dosier
// (dosier-recursos-medeas-fable-oikos-2026-12-04.md, § Fuentes). Con un escenario del mundo activo, estas noticias se
// SUMAN a la senda del escenario: son las subidas de un año; la senda es la tendencia.
export const NOTICIAS_RECURSOS = [
  {
    id: "pico-petroleo", titulo: "Los pozos no dan más: el barril sube un 40 % en un año",
    // crudo +40 %: carburantes +12,5 % (1,4^0,35) y luz y gas +7,7 % (1,4^0,22) [M13, CÁLC]
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.077, sinCarburante: true }, { tipo: "precioFuera", grupo: "transporte", subida: 0.031 },
      { tipo: "costes", empresa: "logis", cv: 0.0049 }, { tipo: "costes", empresa: "fabrica", cv: 0.0049 }],
    mueve: "Ese año el IPC del pueblo sube un 3,0 % en vez de un 2,0 %. Cada hogar paga de media 132 € más de luz y gas y 61 € más de transporte, y gasta un 1,3 % menos de energía (un 2,5 % menos a los tres años). Los hogares que dedican más del 10 % de su renta a la energía pasan de 97 a 108. La fábrica de envases gana 803.000 € en vez de 983.000 (margen del 3,1 % al 2,6 %) y la logística, 402.000 en vez de 471.000. La renta real por persona baja un 1 % ese año y se recupera al siguiente, cuando los sueldos siguen al IPC.",
    ensena: "Cuando la oferta no puede crecer y la demanda apenas reacciona al precio, un hueco pequeño pide una subida grande. La demanda de energía es rígida a corto plazo y más flexible con los años. La subida es renta que sale del pueblo hacia quien tiene el recurso.",
    evidencia: "De 2005 a 2008 la producción mundial de crudo no creció y el Brent pasó de 55 a 97 dólares de media anual [M12b, M15]. Hamilton calcula que, con una elasticidad de −0,06, un hueco del 5,5 % explica una subida de 55 a 142 dólares [M12b]. En 1973-1974 faltó un 4 % de la oferta mundial y el precio subió un 41 % en el episodio; la media anual real pasó de 27 a 66 dólares de 2024 [M12b, M14, CÁLC]. Elasticidad a corto plazo de la oferta y de la demanda de petróleo: 0,08 y −0,08 [M12]. De cada 1 % que sube el Brent en euros, los carburantes suben un 0,35 % y la luz y el gas un 0,22 % en España (2006-2025) [M13, CÁLC]. Que el pico sea geológico es la lectura de Laherrère y de MEDEAS [M1]; la Agencia Internacional de la Energía no prevé un tope geológico antes de 2050 [M9].",
  },
  {
    id: "gas-2022", titulo: "Europa se queda sin el gas ruso: la luz y el gas suben un 21 % más que el resto de precios",
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.213, sinCarburante: true }, { tipo: "precioFuera", grupo: "transporte", subida: 0.033 },
      { tipo: "costes", empresa: "fabrica", cv: 0.0129 }, { tipo: "costes", empresa: "logis", cv: 0.0072 }, { tipo: "costes", empresa: "bolleria", cv: 0.0041 }],
    // al año siguiente el precio vuelve (2023: −29,8 % en términos reales) [M13, CÁLC]
    piezasDespues: [{ tipo: "precioFuera", grupo: "energia", subida: -0.298, sinCarburante: true }, { tipo: "precioFuera", grupo: "transporte", subida: -0.017 },
      { tipo: "costes", empresa: "fabrica", cv: -0.0129 }, { tipo: "costes", empresa: "logis", cv: -0.0072 }, { tipo: "costes", empresa: "bolleria", cv: -0.0041 }],
    mueve: "El año de la subida el IPC llega al 4,1 % (sin ella, 2,0 %). Cada hogar paga 365 € más de luz y gas y gasta un 3,1 % menos de energía. Los hogares con más del 10 % de la renta en energía pasan de 97 a 188. La fábrica gana 524.000 € en vez de 983.000 (margen del 3,1 % al 1,7 %) y la bollería, 115.000 en vez de 213.000. La renta real por persona baja un 2 %. Al año siguiente el precio vuelve: el IPC es del 0,0 % y los hogares en apuros bajan a 72.",
    ensena: "Una perturbación de oferta: sube el precio y baja la cantidad a la vez. Pesa más en quien gasta más parte de su renta en energía y en las empresas que más energía compran. Y enseña la diferencia entre una subida de un año y una tendencia (el agotamiento): la subida se deshace; la tendencia, no.",
    evidencia: "Precio del gas en Europa: 3,2 dólares por millón de BTU en 2020, 15,9 en 2021 y 37,5 en 2022; 12,9 en 2023 [M15]. IAPC de España, electricidad, gas y otros combustibles: +31,4 % en 2022 y −27,4 % en 2023; frente al IAPC general, +21,3 % y −29,8 % [M13, CÁLC]. Carburantes: +22,4 % en 2022. Compras de energía por euro vendido en España: papel y cartón, del 6,2 % en 2019 al 11,0 % en 2022; alimentación, del 2,0 % al 3,1 % [M16, CÁLC].",
  },
  {
    id: "litio", titulo: "El litio se multiplica por cinco en un año… y vuelve a caer",
    piezas: [],   // indicador: no mueve el motor (decisión de Jordi, 04/12: los minerales no frenan nada)
    mueve: "Nada en las cuentas del pueblo. En la pestaña de recursos se ve lo que pesa: la batería de un coche eléctrico lleva 2,75 kg de litio en las cifras de MEDEAS. Con el carbonato a 71.100 dólares por tonelada en vez de 14.200, eso son unos 830 dólares más por coche [CÁLC].",
    ensena: "Un mineral puede ser crítico y pesar poco en el precio final. El riesgo no está tanto en el precio como en que haya suministro: las minas tardan años en abrirse y están en pocos países. Y un precio alto llama a más oferta: dos años después había vuelto al punto de partida.",
    evidencia: "Carbonato de litio para baterías, media anual: 14.200 dólares por tonelada en 2021, 71.100 en 2022, 41.300 en 2023 y 14.000 en 2024. El 87 % del litio va a baterías. Producción de 2024: 240.000 toneladas; reservas: 30 millones; recursos: 115 millones [M6]. Para MEDEAS, el litio está entre los minerales que pedirían al menos una cuarta parte de las reservas en una transición al 100 % de electricidad renovable [M2]. 1 kg de litio son 5,32 kg de carbonato [CÁLC].",
  },
  {
    id: "cobre", titulo: "El cobre marca récord: cada placa y cada coche eléctrico piden más",
    piezas: [{ tipo: "costes", empresa: "constr", cv: 0.002 }],   // el cable y la fontanería de la obra [EST]
    mueve: "Muy poco: el margen de la constructora baja de 7,2 % a 7,0 % (15.000 € menos de beneficio). Lo que cambia es el indicador: cada kW de placas pide 2,2 kg de cobre y cada coche eléctrico, 23 kg en la batería.",
    ensena: "La transición cambia unos recursos por otros: menos petróleo y más cobre, aluminio y litio. Un recurso no renovable tiene reservas (lo que hoy sale a cuenta sacar) y recursos (lo que se sabe que hay): la frontera entre los dos la mueven el precio y la técnica.",
    evidencia: "El precio del cobre marcó un récord en mayo de 2024; media de 2024, 4,20 dólares por libra, un 9 % más que en 2023. Producción de las minas: 23 millones de toneladas; reservas: 980 millones; recursos identificados por extraer: 1.500 millones, y 3.500 más sin descubrir [M6]. MEDEAS cuenta con 720 millones de reservas y 2.100 de recursos; solo las placas, los molinos, las baterías y las redes pedirían del 10 al 25 % de las reservas hasta 2060 [M2, M3]. El coste para la constructora es [EST].",
  },
];
