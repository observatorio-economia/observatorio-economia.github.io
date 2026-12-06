// Censo de 48 (Fable, 30/11/2026): reglas de entrada y salida con locales sueltos, y las cinco noticias nuevas.
// Son datos. Van dentro de empresas.json («reglas» y «noticias»). La versión programada de referencia está en
// prueba-reglas/ (fase2.mjs y motor.mjs), y el parche, en reglas.diff.

// ---------------------------------------------------------------- entrada y salida
export const REGLAS = {
  salida: {
    aniosDePerdidas: 3,                 // como estaba (P.aniosHastaCierre)
    aniosDePerdidasLocalNuevo: 2,       // si el local lleva abierto cinco años o menos cuando se decide [F63: sobrevive el 42 % a cinco años]
    localNuevoHasta: 5,                 // años abierto = antiguedad + año − 1
    primerAnioNoCuenta: true,           // el año de apertura no cuenta como año de pérdidas [EST]
    clientesQueSeVan: 0.3,              // de la clientela del local que cierra, el 30 % deja de comprar en el pueblo [EST]; el 70 % pasa a los demás de su grupo
    noCierranSolas: ["farmacia", "super", "gasolinera", "banco"],
  },
  entrada: {
    mercados: ["bares", "alimentacion", "comercio", "servicios"],
    margenExtra: 0.01,                  // el margen conjunto del mercado supera en un punto a su margen normal… (P.margenExtraEntrada)
    aniosSeguidos: 2,                   // …dos años seguidos
    quienCuenta: "las empresas abiertas del mercado, menos las de precio «fuera» (el supermercado)",
    unaPorAnioYMercado: true,
    costesFijosExtra: 0.10,             // alquiler de contrato nuevo y préstamo de la reforma [EST]
    capitalExtra: 0.50,                 // instalación nueva, sin amortizar [EST]
    rampa: [0.5, 0.75, 1],              // parte de la clientela de un local medio que tiene el primer, el segundo y el tercer año [EST]
    parteVecinos: 0.6,                  // de la plantilla nueva, la parte que se busca entre los vecinos en paro [EST]
  },
};
// nombre y sector del local que abre en cada mercado; las cifras las calcula construir-censo48.mjs (el local medio)
export const LOCAL_NUEVO = {
  bares: { nombre: "Bar nuevo", sector: "hosteleria", grupo: "hosteleria", de: "bar3" },
  alimentacion: { nombre: "Tienda de alimentación nueva", sector: "comercio", grupo: "alim", de: "comalim" },
  comercio: { nombre: "Comercio nuevo", sector: "comercio", grupo: "resto", de: "comresto" },
  servicios: { nombre: "Despacho nuevo", sector: "servicios", grupo: "resto", de: "servicios" },
};

// ---------------------------------------------------------------- las cinco noticias
// Cada noticia es una lista de piezas con el formato del motor ({ tipo, … }). Piezas que ya existen: cierre, pedidos,
// precioFuera. Piezas nuevas (cuatro): «clientesFuera» en cierre; clientes; costes; precioVenta; abono.
//   { tipo: "cierre", empresa, clientesFuera }      clientesFuera: parte de su clientela que deja de comprar en el pueblo (por defecto, 0,3)
//   { tipo: "clientes", empresas: [ids], cambio, otros, destino }   cambio: de la clientela de hogares (−0,2 = pierde un 20 %);
//        otros: lo mismo para sus otros clientes del pueblo; destino: "fuera" (baja la parte del gasto que se queda en el pueblo) o "pueblo" (pasa a las demás de su grupo)
//   { tipo: "costes", empresa, cv, cf }             cv: puntos que se suman al coste variable por euro vendido; cf: cambio de los costes fijos (0,1 = +10 %)
//   { tipo: "precioVenta", empresa, cambio, parte } cambia el precio de una parte de lo que vende, sin cambiar la cantidad ni la plantilla
//   { tipo: "abono", cambioMensual, parteUsuarios } € al mes de más (o de menos) por cada usuario del tren
export const NOTICIAS = [
  {
    id: "cierra-banco", titulo: "La entidad cierra la oficina del pueblo",
    piezas: [{ tipo: "cierre", empresa: "banco", clientesFuera: 1 }],
    mueve: "Tres empleos menos (uno, de un vecino). Los hogares dejan de gastar en el pueblo lo que pagaban en la oficina: la parte del gasto en «resto» que se queda baja del 12,0 % al 11,6 %. El valor añadido de las empresas baja en unos 288.000 € (el 0,8 %). El IBI no cambia: el local sigue ahí.",
    ensena: "Una decisión que se toma fuera, con las cuentas de toda la entidad, deja al pueblo sin un servicio. No lo decide el pleno: solo puede pedir un cajero o una oficina móvil, y pagarlos.",
    evidencia: "A finales de 2024, 2.638 municipios (el 32,4 %) no tenían ningún punto de acceso presencial; el 96 % de ellos, con menos de 500 habitantes. Sin acceso queda el 0,9 % de la población [N1]. A finales de 2021, la mitad de los municipios valencianos no tenía oficina [M7].",
  },
  {
    id: "gasolinera-automatica", titulo: "Abre una gasolinera automática en la carretera",
    piezas: [
      { tipo: "pedidos", empresa: "gasolinera", cambio: -0.20 },
      { tipo: "clientes", empresas: ["gasolinera"], cambio: -0.20, otros: -0.15, destino: "fuera" },
      { tipo: "costes", empresa: "gasolinera", cv: 0.004 },
      { tipo: "precioFuera", grupo: "transporte", subida: -0.006 },
    ],
    mueve: "La gasolinera del pueblo pierde el 20 % de los clientes de paso y de los vecinos, y el 15 % de los demás clientes del pueblo [EST]. Baja su precio un 0,4 % para no perder más: su coste por euro vendido sube de 0,910 a 0,914. El carburante de los hogares baja en torno a un 2,4 % (el transporte, un 0,6 %). La parte del gasto en transporte que se queda en el pueblo baja del 12,0 % al 11,0 %. En el motor: vende un 17,8 % menos, su margen baja del 1,5 % al 0,4 % y pierde un puesto de siete.",
    ensena: "Entra una empresa con una técnica más barata (sin personal). El precio baja para todos, ganan los que repostan y pierde la gasolinera que tiene plantilla.",
    evidencia: "CNMC (2019): en Madrid, las automáticas independientes vendieron hasta un 16,9 % más barato el gasóleo y un 12,3 % la gasolina que las atendidas de las grandes marcas; las gasolineras cercanas bajaron sus precios un 0,5 % y un 0,21 % [N2]. El 14,3 % de las gasolineras funciona sin personal o casi [M6]. Los porcentajes de clientes perdidos son [EST].",
  },
  {
    id: "super-vecino", titulo: "Abre un supermercado grande en el pueblo vecino",
    piezas: [
      { tipo: "clientes", empresas: ["super"], cambio: -0.20, otros: -0.10, destino: "fuera" },
      { tipo: "clientes", empresas: ["ali_carniceria", "ali_fruteria", "ali_pescaderia", "ali_comestibles", "ali_herbolario"], cambio: -0.08, destino: "fuera" },
      { tipo: "clientes", empresas: ["horno1", "horno2"], cambio: -0.05, destino: "fuera" },
      { tipo: "precioFuera", grupo: "alim", subida: -0.01 },
    ],
    mueve: "El supermercado del pueblo pierde el 20 % de sus clientes vecinos; las tiendas, el 8 %; los hornos, el 5 % [EST]. La parte del gasto en alimentación que se queda en el pueblo baja del 45 % al 38,5 %: unos 373.000 € al año, con IVA. Los alimentos bajan un 1 % [EST]. En el motor (revisado el 03/12 con el motor dinámico): el supermercado vende un 13,6 % menos y pasa del 2,5 % al −0,8 % el primer año; al año siguiente reduce plantilla (de 14 a 13) y vuelve al 1,0 %, y con los años, a cerca del 1,5-1,9 % (sin la noticia, entre el 2,2 y el 3 %). La tienda de comestibles pierde dinero tres años, pero no cierra.",
    ensena: "El pueblo está dentro de una economía mayor. Los hogares ganan (precios más bajos y más donde elegir) y el comercio del pueblo pierde ventas y empleo. El pleno no puede impedirlo: la licencia la da otro ayuntamiento.",
    evidencia: "Estados Unidos, entrada de una cadena de descuento: los márgenes de los supermercados que ya estaban bajan un 7 % [N3]. No he encontrado un estudio español sobre el pequeño comercio: los porcentajes son [EST].",
  },
  {
    id: "abono-cercanias", titulo: "Cambia el abono de Cercanías",
    piezas: [{ tipo: "abono", cambioMensual: 30, parteUsuarios: 0.15 }],
    variantes: { "se acaba el descuento (de 20 a 50 € al mes) [EST el precio sin descuento]": 30, "abono gratuito": -20, "solo queda el abono único estatal (60 € al mes)": 40 },
    mueve: "Pagan los hogares que usan el tren: el 15 % de quienes trabajan o estudian fuera [EST], unas 130 personas. Con +30 € al mes, cada usuario paga 360 € más al año: 46.440 € en todo el pueblo (129 usuarios en 114 hogares), el 0,17 % del consumo. Esos hogares recortan el resto de su gasto. El IPC del pueblo casi no se mueve (menos de 0,2 puntos; el motor no lo cuenta).",
    ensena: "Un precio público lo decide el Estado y lo paga quien usa el servicio o el presupuesto de todos. En el agregado es poco; para el hogar que coge el tren cada día, mucho.",
    evidencia: "En 2025 y 2026, el abono mensual de Cercanías cuesta 20 € [M13], [N4]. Desde el 19/1/2026 hay además un abono único estatal de 60 € al mes (30 € para menores de 26 años) [N4]. El Gobierno cifra las ayudas al transporte de 2026 en 1.371 M€ [N4b: solo el titular].",
  },
  {
    id: "precio-residencia", titulo: "La Generalitat no sube este año el precio público de las plazas de residencia",
    piezas: [{ tipo: "precioVenta", empresa: "resid", congelar: true, parte: 0.6 }],
    mueve: "El 60 % de las plazas son públicas [EST]. Si su precio no sube un año en que los precios suben un 2 %, la residencia ingresa unos 21.000 € menos (un 1,2 %) con los mismos residentes y la misma plantilla. Su margen baja del 6,0 % al 4,9 % y ahí se queda: cinco años después sigue en el 4,9 %. Si además el salario mínimo sube un 10 %, baja al 2,5 %.",
    ensena: "Cuando el precio lo fija quien compra casi todas las plazas, el margen de la empresa lo decide el regulador. Si el precio se queda quieto mientras suben los salarios y lo demás, lo que no llega por el precio sale de los salarios, de la calidad o del beneficio. Y una congelación no se recupera sola: el año siguiente el precio sube desde más abajo.",
    evidencia: "Lo habitual es que el módulo se quede quieto unos años y suba de golpe: en 2026 la Generalitat lo ha subido un 4,7 %, con efectos desde el 1/1/2026 [N5]. El precio por plaza y día está [SIN ABRIR]. Decisión de Jordi (30/11): «no sube» en lugar de «baja un 5 %».",
  },
];
