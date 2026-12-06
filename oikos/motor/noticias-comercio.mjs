// Noticias de comercio internacional (SA 9). Propuestas de Fable (dosier de comercio, 03/12, parte 5) con las decisiones de
// Jordi del 03/12: la capa de comercio en el motor, el foco en el desequilibrio, la naranja por precio y por cantidad, el
// proveedor de la Ford puede cerrar y la crisis hilo llega a 2025-2026 con fuentes oficiales.
// «mueve» sale de medir-comercio.mjs (motor de motor2/ del 03/12 por la noche: capa de comercio, motor dinámico, ramas y
// precio normal en diez ramas más; noticia el año 2 frente al mismo pueblo sin ella). Si el motor cambia, hay que volver a correrlo (cifras-comercio.json).
// Mismo formato que noticias-catalogo.mjs. «sa»: situación de aprendizaje a la que sirve. [EST] = estimación propia.

export const NOTICIAS_COMERCIO = [
  {
    id: "euro-sube", bloque: 3, sa: 9, titulo: "El euro sube un 12 % frente al dólar",
    piezas: [{ tipo: "euro", cambio: 0.12 }, { tipo: "precioFuera", grupo: "energia", subida: -0.04 }],
    mueve: "Lo del pueblo sale más caro fuera de Europa, y lo de Turquía o China entra más barato en Europa. La carpintería de aluminio vende un 2,6 % menos el primer año y un 5,9 % menos a los cinco; pierde dos empleos. La fábrica de envases, un 2,2 % menos a los cinco años y tres empleos. La cooperativa vende un 5,4 % menos: parte en precio y parte en kilos que no se venden. A cambio, la energía baja. La renta por persona queda un 0,6 % por debajo.",
    ensena: "Una subida del euro actúa como un arancel en todos los mercados de fuera a la vez, y además abarata a los competidores de fuera dentro de Europa. Nadie la ha votado, y el pueblo no puede devaluar: dentro del euro, solo puede competir con sus costes.",
    evidencia: "De enero a septiembre de 2025 el euro pasó de 1,035 a 1,173 dólares (BCE, tipos de cambio de referencia; abierto por Fable el 03/12/2026). Las elasticidades del comercio: 0,76 a un año y cerca de 2 a largo plazo (Boehm, Levchenko y Pandalai-Nayar, 2023, American Economic Review). El peso de los competidores de fuera de la UE de cada empresa es [EST].",
  },
  {
    id: "naranja-egipto", bloque: 3, sa: 9, titulo: "Naranja de Egipto y Sudáfrica: llega más y más barata",
    piezas: [{ tipo: "competidor", empresa: "coop", cambio: -0.15 }],
    mueve: "Las cadenas de Europa aprietan el precio y compran parte de la fruta a otros países. La cooperativa vende un 2,6 % menos el primer año y un 6,3 % menos a los cinco: la mitad es precio y la otra mitad son kilos que se quedan sin vender (un 3 % de la cosecha a los cinco años). Hace falta una persona menos en el almacén y menos jornales de campaña. Como es una cooperativa, casi toda la pérdida la notan los socios: cobran menos por la fruta (su beneficio solo baja en unos 30.000 € al quinto año).",
    ensena: "El agricultor no pierde el mercado de un día para otro: pierde precio y, poco a poco, kilos. Y el competidor no es «más barato porque sí»: tiene otros salarios, otra moneda y otras normas.",
    evidencia: "La UE importó 933.719 toneladas de naranja en la campaña 2023/24; más de la mitad, de Egipto (Comisión Europea, panel de cítricos, 15/10/2024; abierto por Fable). El tratamiento de frío a la naranja sudafricana (Reglamento de Ejecución (UE) 2022/959) [VERIFICAR]. La rebaja del 15 % y el reparto mitad precio, mitad cantidad son [EST].",
  },
  {
    id: "helada", bloque: 3, sa: 9, titulo: "Una helada se lleva una quinta parte de la cosecha de naranja", despues: "cosecha-normal",
    piezas: [{ tipo: "cosecha", nivel: 0.8, cambio: -0.2 }],
    mueve: "La cooperativa vende un 19,6 % menos ese año y su beneficio cae de unos 166.000 € a unos 26.000 €. Contrata a ocho personas menos para la campaña. Los socios cobran menos por la fruta. Hay cuatro parados más en el pueblo y la renta por persona baja un 0,3 %. Al año siguiente, con la cosecha normal, se recupera.",
    ensena: "La cantidad también cuenta: la naranja depende del tiempo y del agua. Y el precio no sube para compensar, porque las cadenas compran a otro país.",
    evidencia: "El tamaño de la pérdida es [EST]. La sequía, con su efecto sobre la cosecha, está en las noticias de medio ambiente (fase 6: con la mitad de agua todo el año, un 20 % menos de cosecha; clementina, Moncada, 1995-1998). Un caso de helada en la Comunitat Valenciana con cifra oficial [VERIFICAR].",
  },
  {
    id: "cosecha-normal", bloque: 3, sa: 9, auxiliar: true, titulo: "La cosecha de naranja vuelve a ser normal",
    piezas: [{ tipo: "cosecha", nivel: 1, cambio: 0.25 }],
    mueve: "La cooperativa vuelve a vender lo de siempre y recupera la plantilla de campaña.", ensena: "", evidencia: "Deshace la noticia «helada».",
  },
  {
    id: "mercosur", bloque: 3, sa: 9, titulo: "Entra en vigor el acuerdo de la UE con el Mercosur",
    piezas: [{ tipo: "arancelUE", empresa: "coop", cambio: -0.05 }, { tipo: "ford", cambio: 0.03 }, { tipo: "precioFuera", grupo: "alim", subida: -0.005 }],
    mueve: "La planta de la Ford fabrica algo más y el proveedor del polígono, con ella: seis empleos más el primer año. La fábrica de envases y el almacén logístico también venden algo más. La cooperativa pierde un 2 % de ventas a los cinco años. La cesta de la compra baja unas décimas.",
    ensena: "Un acuerdo comercial no es bueno o malo para «el pueblo»: es bueno para unos vecinos y malo para otros. La pregunta es quién compensa a quién.",
    evidencia: "Aplicación provisional desde el 01/05/2026; reglamento de salvaguardias agrícolas del 05/03/2026 (Consejo de la UE; abierto por Fable). Qué rebaja tienen los cítricos y el zumo, y cuándo [VERIFICAR]. Las piezas son [EST].",
  },
  {
    id: "ford-marruecos", bloque: 3, sa: 9, titulo: "Un proveedor de la Ford abre planta en Marruecos, con costes un 12 % más bajos",
    piezas: [{ tipo: "regulador", rama: "piezas", cambio: -0.12 }],
    mueve: "En el concurso siguiente, la Ford baja el precio del contrato. El proveedor del polígono pierde dinero varios años. En el segundo concurso (año 10) necesita 45 € por pieza y la planta de fuera ofrece 41: pierde el 40 % del volumen, cambia de técnica tarde y cierra al año siguiente. Se pierden unos 180 empleos; en el pueblo hay entre 20 y 30 parados más y los bares venden un 2,5 % menos. Con una rebaja del 6 % en vez del 12 %, el proveedor aguanta.",
    ensena: "La deslocalización no hace falta que ocurra en el pueblo: basta con que exista una planta más barata para que el cliente fije su precio. Es la competencia por costes (el capital regulador) a escala internacional.",
    evidencia: "Las exportaciones valencianas del automóvil cayeron un 12,6 % en 2025 y la producción de la provincia, un 12,9 % (CES de la Comunitat Valenciana, Memoria 2025; abierto por Fable). Un caso concreto de proveedor trasladado [VERIFICAR]. La rebaja del 12 % es [EST].",
  },
  {
    id: "ue-represalia", bloque: 3, sa: 9, titulo: "La UE responde con aranceles a productos de Estados Unidos",
    piezas: [{ tipo: "costes", empresa: "bolleria", cv: 0.005 }, { tipo: "precioFuera", grupo: "alim", subida: 0.005 }],
    mueve: "Poco. La bollería industrial paga algo más por la almendra y la soja, y la cesta de la compra sube unas décimas.",
    ensena: "El arancel propio lo paga sobre todo quien compra aquí. No entero: los exportadores de Estados Unidos afectados por represalias en 2018 bajaron algo sus precios.",
    evidencia: "Cavallo, Gopinath, Neiman y Tang (2021), AER: Insights 3(1) (abierto por Fable). Las frutas y los frutos secos son cerca del 20 % de lo que la Comunitat importa de Estados Unidos (IvieLAB, 2025). La lista europea de contramedidas de 2025 quedó suspendida tras la declaración conjunta del 21/08/2025 [VERIFICAR la fecha de la suspensión].",
  },
  {
    id: "supremo-eeuu", bloque: 3, sa: 9, titulo: "El Supremo de Estados Unidos anula los aranceles de emergencia; el Gobierno pone un recargo del 10 % durante 150 días",
    piezas: [{ tipo: "arancel", destino: "eeuu", valor: 0.10, empresas: { alu: 0.50, coop: 0 } }],
    mueve: "Casi nada directo: el pueblo vende muy poco a Estados Unidos. El aluminio sigue pagando el 50 % y la naranja queda fuera del recargo. Si antes había un arancel del 15 %, las empresas recuperan algo de ventas allí, poco a poco.",
    ensena: "La política comercial también depende de jueces y parlamentos. Una empresa no puede planificar con un arancel que cambia cada pocos meses: la incertidumbre es un coste.",
    evidencia: "Tribunal Supremo de Estados Unidos, Learning Resources, Inc. v. Trump (n.º 24-1287, con Trump v. V.O.S. Selections, n.º 25-250), 20/02/2026: la ley de poderes económicos de emergencia (IEEPA) no autoriza al presidente a poner aranceles. Proclamación 11012, de 20/02/2026 (Federal Register, 25/02/2026): recargo del 10 % a las importaciones del 24/02/2026 al 24/07/2026 (sección 122 de la Ley de Comercio de 1974), sin las mercancías con aranceles de la sección 232 y sin, entre otras, las naranjas y los turismos y sus piezas. El 50 % al acero y al aluminio sigue (Proclamación 10947, de 03/06/2025, Federal Register, 09/06/2025). Lo que vino después del 24/07/2026 [VERIFICAR].",
  },
];
