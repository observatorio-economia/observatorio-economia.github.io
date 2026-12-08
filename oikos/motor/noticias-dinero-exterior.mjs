// Noticias de las fases 4 (dinero y crédito) y 5 (sector exterior). Claude, 30/11/2026, valores [PROV].
// «mueve» sale del motor (pueblo.json, noticia el año 2, frente al mismo pueblo sin ella).
// Piezas: { tipo: "euribor", valor } · { tipo: "credito", nivel: −1…2 } · { tipo: "arancel", destino, valor }
//         { tipo: "naranja", cambio } · { tipo: "empleoComarca", cambio }
export const NOTICIAS_DINERO_EXTERIOR = [
  // (07/12, noche) dos noticias de la zona del euro (barrido T3, M1 y M4): la crisis financiera es lenta y el comercio cae más que la
  // producción; la de cierre (2020) se deshace en dos años. El tamaño, el de cada recesión de pico a valle (−5,7 % y −14,1 % trimestral;
  // aquí, la brecha anual: −5 y −8 puntos)
  {
    id: "europa-recesion", titulo: "La zona del euro entra en recesión: los bancos de media Europa dejan de prestar y las empresas europeas compran menos",
    piezas: [{ tipo: "zonaEuro", choque: -0.05, forma: "financiera" }],
    mueve: "Lo mide el motor (mueve-medido.mjs).",
    ensena: "Lo que pasa fuera llega a España sobre todo por lo que se le vende. En una crisis financiera el comercio cae mucho más que la producción, porque se dejan de comprar máquinas y bienes duraderos, y la recuperación es lenta.",
    evidencia: "Zona del euro, 2008-2009: la producción cayó un 5,7 % de pico a valle y tardó siete años en recuperar el nivel; las exportaciones de bienes de España cayeron entre dos y tres veces más que el PIB de sus socios (barrido de evidencia T3, M1 y M4).",
  },
  {
    id: "europa-cierra", titulo: "Una pandemia cierra media Europa: fábricas y tiendas paradas durante meses",
    piezas: [{ tipo: "zonaEuro", choque: -0.08, forma: "cierre" }],
    mueve: "Lo mide el motor (mueve-medido.mjs).",
    ensena: "Una crisis de cierre no es una crisis financiera: cae mucho y deprisa, pero cuando se reabre la actividad vuelve en uno o dos años.",
    evidencia: "Zona del euro, 2020: la producción cayó un 14,1 % en dos trimestres y recuperó el nivel en dos años (barrido de evidencia T3, M1).",
  },
  {
    id: "bce-sube-tipos", titulo: "El BCE sube los tipos y el euríbor gana dos puntos",
    piezas: [{ tipo: "euribor", valor: 0.04187 }],
    mueve: "Entra en las cuotas al año siguiente. La cuota media de las 163 hipotecas variables del pueblo pasa de 7.076 a 8.362 € al año (+18 %). Los depósitos a plazo solo pasan de pagar el 1,50 % al 2,30 %; como ahora compensa, la parte del ahorro a plazo sube del 14,5 % al 17 %. Entre todos los hogares cobran unos 50.000 € más de intereses. El banco cobra 650.000 € más a quien le debe y paga unos 60.000 € más a quien le presta: su margen pasa de 1,26 a 1,85 millones. El precio de compra baja un 5,7 % frente al caso sin subida.",
    ensena: "El tipo de interés es el precio del dinero en el tiempo. Una subida pasa renta de quien debe a quien ahorra, pero no a partes iguales: las hipotecas variables suben con todo el euríbor y los depósitos, con una tercera parte. El que más gana es el banco.",
    evidencia: "En España, entre diciembre de 2021 y abril de 2023, el tipo de los depósitos a plazo nuevos de los hogares subió el 32 % de lo que subió el euríbor a doce meses; en la zona del euro, bastante más (Banco de España, Documentos Ocasionales 2312, 2023). En octubre de 2025 los depósitos a plazo de los hogares pagaban un 1,54 % y eran el 15 % de sus depósitos (Banco de España y BCE; dosier de Fable).",
  },
  {
    id: "credito-facil", titulo: "Los bancos abren el grifo: hipotecas sin entrada",
    piezas: [{ tipo: "credito", nivel: 2 }],
    mueve: "La entrada pasa del 20 % a nada y la cuota puede llegar al 45 % de la renta. Ese año compran cuatro hogares en vez de uno y el precio de compra sube un 5,8 % más que sin la noticia; en cuatro años compran 19 en vez de 5 y el precio está un 9,4 % más alto. Las hipotecas nuevas del primer año suman 680.000 €: el banco crea ese dinero al prestarlo.",
    ensena: "El banco no presta solo lo que otros han ahorrado: al conceder una hipoteca apunta el préstamo y crea un depósito con el que se paga al vendedor. Más crédito permite comprar a más gente y, como hay pocas viviendas a la venta, sube el precio. Es lo que pasó antes de 2008.",
    evidencia: "El diseño del motor (§ 4.7) fija la regla del crédito muy fácil: sin entrada y cuota hasta el 45 % de la renta. Cuánto sube el precio por cada nivel de crédito (un 3 % real) es [EST].",
  },
  {
    id: "credito-cerrado", titulo: "Los bancos cierran el grifo: piden un 30 % de entrada",
    piezas: [{ tipo: "credito", nivel: -1 }],
    mueve: "La entrada sube al 30 % y la cuota no puede pasar del 30 % de la renta. Tres años después, el precio de compra está un 4,4 % por debajo del caso sin la noticia y los inquilinos que podrían comprar pasan de cuatro a tres; en cuatro años compra un hogar en vez de cinco.",
    ensena: "Con el crédito cerrado, el precio baja, pero comprar es más difícil: hace falta tener más ahorrado. Quien vive de alquiler y no tiene ahorros se queda de alquiler, baje o no el precio.",
    evidencia: "El Banco de España pregunta cada trimestre a los bancos si endurecen o relajan el crédito (Encuesta sobre Préstamos Bancarios): en el cuarto trimestre de 2025 la oferta se endureció ligeramente. Los niveles de entrada y cuota son los del diseño del motor (§ 4.7).",
  },
  {
    id: "arancel-eeuu", titulo: "Estados Unidos pone un arancel del 15 % a los productos europeos",
    piezas: [{ tipo: "arancel", destino: "eeuu", valor: 0.15, empresas: { alu: 0.50 } }, { tipo: "empleoComarca", cambio: -0.005 }],
    mueve: "Directamente, casi nada: la fábrica de envases vende fuera un 0,1 % menos y la carpintería de aluminio, que paga un 50 %, un 0,4 %. El golpe llega por la comarca: las empresas que sí venden a Estados Unidos recortan empleo y tres vecinos que trabajan fuera se quedan en paro.",
    ensena: "El arancel lo paga sobre todo el comprador de allí, que compra menos; el exportador asume una parte pequeña bajando su precio (en 2025, entre el 6 y el 14 %). A una empresa le afecta según lo que vende a ese país, y el pueblo casi no vende a Estados Unidos: lo que la Comunitat le vende es maquinaria, cerámica y química, que aquí no se fabrica. La noticia hace mucho ruido, pero el golpe directo es pequeño; el que cuenta en una economía pequeña llega por otro camino: el empleo de las empresas de la comarca que sí exportan allí.",
    evidencia: "Arancel general de Estados Unidos a la Unión Europea en 2025: 15 %; al acero y al aluminio, 50 %. El Ivie estima que los aranceles bajan un 5,2 % todas las exportaciones valencianas; cuánto empleo de la comarca es eso (un 0,5 %) es [EST]. La Comunitat Valenciana vende a Estados Unidos el 8,21 % de lo que exporta (2024; España, el 4,81 %): sobre todo maquinaria eléctrica, cerámica, maquinaria y química (Ivie, «Aranceles y economía valenciana», 2025). Con los aranceles de 2018, los precios de lo importado en Estados Unidos subieron con todo el arancel (Fajgelbaum y otros, 2020). Lo que exportan las empresas del pueblo es la parte alta del dato de España por sector (INE: cartón, 16 %; panadería industrial, 11 %); la elasticidad de 1,5 está dentro del rango de los estudios (0,8-2,5) [EST; dosier de Fable].",
  },
  {
    id: "naranja-baja", titulo: "La naranja se paga un 10 % menos en el campo",
    piezas: [{ tipo: "naranja", cambio: -0.10 }],
    mueve: "La cooperativa factura un 9 % menos, pero paga menos a sus socios por la fruta: su beneficio baja de 170.000 a 110.000 € y no despide a nadie. Los once agricultores socios del pueblo pierden un 20 % de su renta, porque el abono, el agua y los jornales cuestan lo mismo.",
    ensena: "En una cooperativa, la bajada del precio la notan sobre todo los socios. El agricultor no fija el precio: vende a pocos compradores grandes (cadenas y exportadores). Su renta cae más que el precio porque sus costes no bajan.",
    evidencia: "Precio en origen de la naranja Navel: 0,314 €/kg de media en la campaña 2024/25, un 4,1 % menos que en 2023/24 (Ministerio de Agricultura, Pesca y Alimentación, informe de campaña de cítricos 2024/25). Cuánto pasa a los socios y cuánto cae su renta son [EST].",
  },
  {
    id: "comarca-cierre", titulo: "Cierra una gran fábrica de la comarca: el empleo cae un 5 %",
    piezas: [{ tipo: "empleoComarca", cambio: -0.05, local: true }],
    mueve: "33 vecinos que trabajan fuera pierden el empleo: el paro del pueblo pasa de 131 a 164 personas. La mayoría encuentra otro trabajo en uno o dos años; dos años después hay 139 parados (130 sin la noticia). La renta de los vecinos baja un 0,6 %. La pobreza relativa baja, del 14,0 % al 13,3 %, porque baja la renta mediana y con ella el umbral.",
    ensena: "Siete de cada diez vecinos que trabajan lo hacen fuera: lo que pasa en la comarca pesa en el pueblo más que casi cualquier empresa del pueblo. Y una tasa de pobreza relativa puede bajar en un mal año: el umbral es el 60 % de la mediana, y si la mediana baja, el umbral también.",
    evidencia: "En el pueblo trabajan fuera unas 800 personas de 1.100 ocupadas (censo del motor). El umbral de pobreza es el 60 % de la renta mediana por unidad de consumo (INE, Encuesta de Condiciones de Vida). Cuántos pierden el empleo por cada punto que cae el de la comarca es [EST].",
  },
];
