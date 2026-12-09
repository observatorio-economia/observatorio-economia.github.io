// El Periòdic de l'Horta: el texto de las noticias del curso (08/12/2026; Jordi: «el texto de las noticias es muy pobre y casi
// no es informativo»). Hasta hoy, el cuerpo de la noticia era la frase de lo que enseña: pobre y, además, daba la conclusión.
// Aquí, cada noticia es un artículo: entradilla (qué ha pasado, quién, dónde, cuánto), uno o dos párrafos (cómo llega al pueblo,
// quién lo nota, qué dice cada parte) y, si viene al caso, una voz del pueblo y un dato real con su fuente.
// Reglas: las cifras del artículo son las de las piezas de la noticia (el tamaño del golpe), nunca lo que el motor calcula
// después (eso lo descubre la clase); cuando hay discusión, se dan las dos posturas; las voces son de vecinos y empresas
// inventados de Vilanova; los datos reales llevan fuente y están comprobados el 08/12 (lista al final de este archivo).
// Lo usa index.html (pasoNoticia). Las noticias de fondo salen como «También hoy». Formato:
//   id: { seccion, entradilla, texto: [párrafos], voz: { dice, quien }, dato: { t, fuente } }

export const PRENSA = {
  // ---------------- SA 1
  "cadena-escasez": { seccion: "Campo",
    entradilla: "Una primavera con heladas y un verano sin lluvia han dejado en media Europa una cosecha muy por debajo de lo normal. Los almacenes y los mayoristas pagan este año al agricultor un 30 % más que el año pasado por lo mismo.",
    texto: ["Hay menos fruta, menos verdura y menos cereal, y todos los compradores quieren lo mismo. En los mercados mayoristas se paga más por cada caja, y las tiendas empiezan a recibir las facturas nuevas.",
      "En la tienda, la subida llega después y repartida: el precio de lo que compramos incluye también el transporte, el envasado y el trabajo de quien lo vende. Los comercios de Vilanova no saben todavía cuánto tendrán que subir."],
    voz: { dice: "Cada caja que compro me cuesta más. Si lo subo todo, la gente se lleva menos; si no lo subo, pierdo yo.", quien: "La frutera de la plaza" } },
  // ---------------- SA 2
  "confinamiento": { seccion: "Vilanova",
    entradilla: "El Gobierno decreta el estado de alarma: cierran los bares, los restaurantes y las tiendas que no venden productos básicos, y los vecinos solo pueden salir a trabajar, a comprar comida o al médico. En Vilanova, la plaza amanece vacía.",
    texto: ["Los negocios que han tenido que cerrar pueden pedir un expediente de regulación temporal de empleo (ERTE): sus trabajadores dejan de trabajar sin perder el contrato y cobran una prestación mientras dure el cierre. Las empresas pueden pedir también préstamos con aval público para pagar el alquiler y las facturas.",
      "En el supermercado y en los hornos se hace cola en la puerta, de uno en uno. Quien sigue cobrando su sueldo apenas tiene en qué gastarlo: no hay cenas fuera, ni viajes, ni tiendas de ropa abiertas."],
    voz: { dice: "Hemos bajado la persiana y no sabemos hasta cuándo. Con el ERTE, al menos, nadie de la plantilla se va a la calle.", quien: "Lucía Martí, del bar de la plaza" },
    dato: { t: "En España, el estado de alarma se declaró el 14 de marzo de 2020. Ese año, los hogares ahorraron el 14,8 % de su renta disponible.", fuente: "INE, Contabilidad Nacional" } },
  "pandemia-fin": { seccion: "Vilanova",
    entradilla: "Termina el estado de alarma y reabren los bares, los restaurantes y las tiendas. Las terrazas de la plaza se llenan el primer fin de semana y los trabajadores en ERTE vuelven a su puesto.",
    texto: ["Durante meses, muchos hogares han guardado lo que no podían gastar. Los comerciantes esperan que una parte vuelva ahora a la calle; otros vecinos prefieren seguir ahorrando por si acaso.",
      "En la comarca, las empresas que habían parado vuelven a llamar a su gente."],
    voz: { dice: "La primera semana hemos hecho caja como en fiestas. Ahora hay que ver si dura.", quien: "La dueña de la horchatería de la avenida" },
    dato: { t: "En España, el último estado de alarma por la pandemia terminó el 9 de mayo de 2021.", fuente: "BOE" } },
  // ---------------- SA 3
  "fabrica": { seccion: "Empresas",
    entradilla: "Una cadena de supermercados de Francia deja de comprar cajas a la fábrica de envases de cartón del polígono: los pedidos bajan un 20 %. La fábrica da trabajo a 140 personas; 65 viven en Vilanova.",
    texto: ["La fábrica vende cajas para fruta y alimentación a cadenas de España y de Francia. El cliente que se va pedía una de cada cinco cajas. La dirección dice que buscará clientes nuevos y que, mientras tanto, ajustará los turnos.",
      "El comité de empresa pide que no haya despidos y que se repartan las horas que sobran."],
    voz: { dice: "Las máquinas cuestan lo mismo trabajen o no. Con menos cajas, cada una nos sale más cara.", quien: "Un portavoz de la fábrica de envases" } },
  "automatiza": { seccion: "Empresas",
    entradilla: "La fábrica de envases instala robots al final de la línea, donde las cajas se apilan en palés y se envuelven. Invierte 3,5 millones de euros: necesitará un 20 % menos de trabajo por cada caja.",
    texto: ["La empresa ha pedido un préstamo para pagar los robots y espera recuperarlo en unos años con lo que ahorra en sueldos y en roturas. Con ellos, cada caja le cuesta algo menos que a su competidor de fuera.",
      "Los sindicatos piden que la fábrica forme a quien hacía ese trabajo para manejar y mantener las máquinas, en lugar de despedirlo."],
    voz: { dice: "O automatizamos, o nos quita los clientes quien ya lo ha hecho.", quien: "Un portavoz de la fábrica de envases" } },
  // ---------------- SA 4
  "llegadas": { seccion: "Vivienda",
    entradilla: "València no encuentra piso. La ciudad gana población, pero cada año pierde más vecinos hacia los pueblos de l'Horta Nord. Este año, ocho hogares más llegan a Vilanova a buscar alquiler.",
    texto: ["En València hay pocos pisos libres y los alquileres de los contratos nuevos están en máximos. Parejas jóvenes y familias que trabajan en la ciudad buscan en los pueblos con metro o tren a veinte minutos, como Vilanova.",
      "Los propietarios que anuncian un piso en el pueblo dicen que reciben llamadas el mismo día."],
    voz: { dice: "Por lo que pagábamos en València por un piso pequeño, aquí tenemos uno con balcón. Y el tren nos deja en el trabajo.", quien: "Una vecina recién llegada" },
    dato: { t: "El saldo de València con el resto de municipios de España pasó de −4.347 personas en 2022 a −9.735 en 2025.", fuente: "INE, Estadística de Variaciones Residenciales" } },
  "turisticas-valencia": { seccion: "Vivienda",
    entradilla: "La ciudad de València suma en un año un 20 % más de viviendas de uso turístico. Una parte son pisos que antes se alquilaban a vecinos.",
    texto: ["El Ayuntamiento de València estudia limitar las licencias nuevas en los barrios con más pisos turísticos."] },
  "zona-tensionada": { seccion: "Vivienda",
    entradilla: "A petición del Ayuntamiento, la Generalitat declara Vilanova zona de mercado residencial tensionado. Durante tres años, quien firme un contrato de alquiler nuevo no podrá pagar más que el inquilino anterior, salvo la actualización anual.",
    texto: ["La medida no cambia los contratos que ya están en vigor: se nota cuando se renuevan o cuando entra un inquilino nuevo.",
      "La asociación de inquilinos pide que se vigile que se cumple. Los propietarios avisan de que algunos dueños preferirán vender el piso o dejarlo vacío antes que alquilarlo con tope."],
    voz: { dice: "Llevo dos renovaciones con subidas que no podía pagar. Esta vez, por lo menos, sé lo que me van a pedir.", quien: "Núria Bosch, de la asociación de inquilinos" },
    dato: { t: "La Ley 12/2023, de 24 de mayo, por el derecho a la vivienda, permite a las comunidades autónomas declarar zonas tensionadas. Cataluña fue la primera en aplicarla, en 2024.", fuente: "BOE; Generalitat de Catalunya" } },
  // (08/12, Jordi) la SA 4 estudia la regulación del alquiler sin aplicarla en Vilanova: la noticia del año 8, si el docente no la enciende
  "zona-estudio": { seccion: "Vivienda",
    entradilla: "La ley permite que la Generalitat declare zonas de mercado residencial tensionado, donde el alquiler de los contratos nuevos tiene tope. En Vilanova la asociación de inquilinos lo pide; los propietarios avisan de que habrá menos pisos en alquiler.",
    texto: ["El Ayuntamiento no ha pedido la declaración. El debate sigue en la calle y en el pleno.",
      "Los estudios sobre Cataluña, la primera comunidad que lo aplicó, coinciden en que baja el alquiler de los pisos regulados. No coinciden en si se alquilan menos pisos."],
    voz: { dice: "Si me ponen tope, yo vendo el piso y se acabó el alquiler. Pero entiendo a quien no puede pagar.", quien: "Un propietario del ensanche" },
    dato: { t: "Con la regulación catalana de 2020, el alquiler pagado bajó entre un 4 % y un 6 %, sin caída de la oferta, según Jofre-Monseny, Martínez-Mazza y Segú (2023). Otro estudio de la misma ley, de Monràs y García-Montalvo, mide un 5 % menos de alquiler y alrededor de un 10 % menos de contratos.", fuente: "Regional Science and Urban Economics (2023); EsadeEcPol (2023)" } },
  "gasolinera-segunda": { seccion: "Comercio",
    entradilla: "Abre una gasolinera nueva en la carretera, a la salida del pueblo, con lavado y tienda. Hasta ahora, la gasolinera de la avenida era la única del término municipal." },
  "bolsa-sube": { seccion: "Economía",
    entradilla: "La bolsa encadena un año de subidas: los índices ganan un 20 %. Los fondos de inversión de los hogares que tienen ahorros valen más que hace un año." },
  // ---------------- SA 5
  "crac-bolsa": { seccion: "Economía",
    entradilla: "Después de años de subidas, la bolsa se desploma: en pocas semanas, las acciones pierden un 35 % de su valor. Los hogares que tenían sus ahorros en fondos de inversión han perdido, de media, un tercio.",
    texto: ["En la oficina bancaria de la plaza no paran las consultas. Hay quien quiere vender ya y quien prefiere esperar a que se recupere.",
      "Las empresas de la comarca, de momento, siguen trabajando como siempre."],
    voz: { dice: "No he tocado nada, pero ya no me siento con el mismo dinero.", quien: "Un jubilado de la calle Sant Joan, cliente de la oficina" },
    dato: { t: "El jueves 24 de octubre de 1929 empezó el hundimiento de la bolsa de Nueva York. Entre 1929 y 1932, su índice principal perdió casi nueve de cada diez dólares de valor.", fuente: "Dow Jones Industrial Average" } },
  "se-compra-menos": { seccion: "Economía",
    entradilla: "Las ventas caen en toda España: se compra menos en las tiendas, se viaja menos y las empresas aplazan sus inversiones. La bollería de Vilanova pierde su mayor contrato y en los escaparates aparecen rebajas fuera de temporada.",
    texto: ["La bollería industrial da trabajo a 85 personas. La cadena de supermercados que reduce sus pedidos le compraba casi un tercio de lo que hacía.",
      "En la comarca, muchas empresas dicen lo mismo: tienen menos pedidos y prefieren esperar antes de contratar o de comprar maquinaria."],
    voz: { dice: "Bajo los precios para vender algo, pero la gente entra, mira y se va.", quien: "Vicent Castells, de la tienda de la calle Major" },
    dato: { t: "Entre 1929 y 1933, en Estados Unidos, la producción cayó más de una cuarta parte y los precios de consumo bajaron alrededor de un 25 %.", fuente: "Oficina de Análisis Económico y Oficina de Estadísticas Laborales de EE. UU." } },
  "bancos-cierran-1929": { seccion: "Economía",
    entradilla: "Con más impagos y menos confianza, los bancos endurecen el crédito: para una hipoteca piden ahora un 30 % de entrada, y a las empresas les exigen más garantías.",
    dato: { t: "Entre 1930 y 1933 quebraron en Estados Unidos más de 9.000 bancos.", fuente: "FDIC (fondo de garantía de depósitos de EE. UU.)" } },
  // ---------------- SA 6
  "clienta-cierra": { seccion: "Comarca",
    entradilla: "Una de las mayores empresas de la comarca cierra su planta. Con ella se quedan sin trabajo su plantilla y una parte de las empresas que le vendían: entre ellas, la bollería industrial de Vilanova, que ya había perdido su mayor contrato.",
    texto: ["La bollería, con 85 trabajadores, anuncia que cierra: sin sus dos principales clientes no le salen las cuentas. En la comarca se pierde uno de cada veinte empleos.",
      "Vecinos que trabajaban fuera vuelven a buscar trabajo en el pueblo. En la oficina de LABORA, las citas se dan ya para dentro de tres semanas."],
    voz: { dice: "Diecinueve años en la línea de producción. Ahora, a mi edad, ¿quién me contrata?", quien: "Una trabajadora de la bollería" } },
  "sueldos-bajan": { seccion: "Trabajo",
    entradilla: "La patronal y los sindicatos de la comarca firman un convenio que baja los sueldos un 5 %. Las empresas dicen que es la forma de no despedir; los sindicatos lo firman «con la soga al cuello».",
    texto: ["La bajada afecta a la industria, el almacén logístico, la construcción y los comercios con convenio en la comarca. Quien cobra 1.400 euros netos al mes cobrará unos 70 menos.",
      "Las dos partes no se ponen de acuerdo en lo que vendrá después. La patronal confía en que, con costes más bajos, las empresas vendan más y contraten. Los sindicatos temen que, con menos sueldo, se compre todavía menos."],
    voz: { dice: "Hemos firmado para que no cierre nadie más. Pero con 70 euros menos, en mi casa se compra menos.", quien: "Paco Ferrandis, del sindicato" },
    // (08/12) tarea 26: comprobado en el informe del Eurosistema (encuesta WDN, septiembre-diciembre de 2014)
    dato: { t: "En España, en la crisis, bajar el sueldo base fue raro: entre 2010 y 2013 lo hizo un 7,5 % de las empresas. Lo frecuente fue congelarlo: cerca del 15 % de las empresas en 2010 y casi el 20 % en 2011-2013, frente al 2 % de antes de la crisis. En 2013, tras la reforma laboral de 2012, un 3,4 % de las empresas se descolgó de su convenio.", fuente: "Izquierdo y Jimeno (2015), Banco de España, Documentos Ocasionales 1503 (encuesta WDN del Eurosistema)" } },
  "precios-fuera-normales": { seccion: "Economía",
    entradilla: "Tras dos años con los precios a la baja, el IPC de España vuelve a subir: un 2 % en el último año." },
  // ---------------- SA 7
  "recorte": { seccion: "Política",
    entradilla: "Con la deuda pública disparada y los inversores pidiendo intereses cada vez más altos, el Gobierno aprueba un plan de ajuste: menos inversión en obras, sueldos públicos más bajos y menos dinero para los ayuntamientos. El recorte equivale a 2 de cada 100 euros de lo que produce el país en un año.",
    texto: ["En Vilanova llega por tres caminos: los vecinos que trabajan para la Administración (maestros, sanitarios, administrativos) cobrarán menos; las obras que esperaba la comarca se aplazan, y el Ayuntamiento recibirá menos dinero del Estado. El pleno tendrá que decidir qué hace con su presupuesto.",
      "El Gobierno defiende que, sin el ajuste, el Estado tendría que pagar intereses aún más altos para pedir prestado. Los sindicatos y parte de la oposición avisan de que recortar ahora, con el paro alto, puede frenar todavía más la economía."],
    voz: { dice: "Me bajan el sueldo y me suben los alumnos por clase. Y en casa somos dos funcionarios.", quien: "Una maestra del colegio" },
    dato: { t: "En julio de 2012, el Gobierno de España subió el IVA general del 18 al 21 % y suprimió la paga extraordinaria de diciembre de los empleados públicos.", fuente: "Real Decreto-ley 20/2012, BOE" } },
  "deuda-bce": { seccion: "Europa",
    entradilla: "El presidente del Banco Central Europeo anuncia que el banco hará lo que haga falta para sostener la deuda de los países del euro. Los intereses que piden los inversores a España empiezan a bajar.",
    dato: { t: "Lo dijo Mario Draghi en Londres, el 26 de julio de 2012. Aquel mes, la prima de riesgo de España había pasado de 600 puntos.", fuente: "BCE; Banco de España" } },
  // ---------------- SA 8
  "cuellos-de-botella": { seccion: "Economía",
    entradilla: "Lo que llega de Asia llega tarde y caro. Faltan contenedores en los puertos, los barcos esperan días para descargar y el transporte marítimo cuesta varias veces más que hace un año. Muchos productos de fuera suben un 4 %.",
    texto: ["La carpintería de aluminio de Vilanova espera semanas por los perfiles y los herrajes, y los paga más caros. En la ferretería faltan piezas que antes llegaban en dos días.",
      "Algunos clientes de la fábrica de envases piden menos cajas mientras no les llega la mercancía que tienen que empaquetar."],
    voz: { dice: "Tengo tres obras paradas esperando una pieza que viene de China.", quien: "El encargado de la carpintería de aluminio" },
    dato: { t: "En marzo de 2021, el portacontenedores Ever Given quedó encallado seis días en el canal de Suez y bloqueó una de las rutas de comercio más usadas del mundo.", fuente: "Autoridad del Canal de Suez" } },
  "credito-normal": { seccion: "Economía",
    entradilla: "Los bancos vuelven a prestar con normalidad: las hipotecas vuelven a pedir la entrada de antes y las empresas encuentran crédito para invertir." },
  "energia-2022": { seccion: "Economía",
    entradilla: "Europa se queda sin buena parte del gas que compraba a Rusia. El precio del gas se dispara y, con él, el de la electricidad: la luz y el gas suben un 21 % más que el resto de precios.",
    texto: ["Los hogares lo notan en el recibo; las empresas, en sus costes. La fábrica de envases y el almacén logístico, que gastan mucha electricidad y combustible, calculan que cada caja y cada viaje les cuesta más.",
      "El transporte también sube, algo más de un 3 %."],
    voz: { dice: "Este invierno pondremos la calefacción lo justo. El recibo ya no es el de antes.", quien: "Manolo Ribes, de la asociación de pensionistas" },
    dato: { t: "En julio de 2022, los precios de consumo en España subieron un 10,8 % respecto al año anterior, la tasa más alta desde 1984.", fuente: "INE, IPC" } },
  "anuncio-tipos": { seccion: "Economía",
    entradilla: "En diciembre, el Banco Central Europeo anuncia que subirá los tipos de interés para frenar la subida de los precios. El euríbor, que marca lo que pagan muchas hipotecas, empieza a subir.",
    dato: { t: "El BCE subió los tipos en julio de 2022 por primera vez en once años.", fuente: "BCE" } },
  "bce-sube-tipos": { seccion: "Economía",
    entradilla: "El Banco Central Europeo sube los tipos de interés dos puntos para frenar los precios. El euríbor, el índice al que van ligadas la mayoría de las hipotecas variables, pasa del 2,2 % al 4,2 %.",
    texto: ["Quien tiene una hipoteca variable verá subir su cuota cuando el banco la revise, normalmente una vez al año. Quien tiene ahorros en el banco empezará a cobrar algo más de interés.",
      "Las empresas que necesitan crédito para invertir también lo pagarán más caro."],
    voz: { dice: "En nuestra hipoteca, dos puntos son más de cien euros al mes.", quien: "Laura Esteve, de la asociación de vecinos con hipoteca" },
    dato: { t: "En octubre de 2023, el euríbor a doce meses superó el 4 %. A principios de 2022 era negativo.", fuente: "Banco de España" } },
  // ---------------- SA 9
  "deslocalizacion-tanger": { seccion: "Empresas",
    entradilla: "La empresa del polígono que fabrica piezas para la planta de Ford en Almussafes traslada una de sus líneas a Tánger, en Marruecos, donde los sueldos son la cuarta parte. La línea que se va da trabajo a 120 personas.",
    texto: ["La dirección explica que sus clientes le piden bajar precios y que en Tánger, junto al puerto, ya trabajan otros proveedores del automóvil. La línea que se queda en Vilanova seguirá fabricando las piezas que necesitan más precisión.",
      "El comité de empresa negocia que los trabajadores afectados puedan recolocarse en la planta o cobrar una indemnización."],
    voz: { dice: "Nos dicen que no es culpa nuestra, que es el precio. Pero el precio lo pagamos nosotros.", quien: "Un trabajador de la línea que se traslada" },
    dato: { t: "Junto al puerto de Tanger Med funciona desde 2012 una gran fábrica de coches de Renault; a su alrededor se han instalado decenas de proveedores del automóvil.", fuente: "Grupo Renault" } },
  "bce-baja-2024": { seccion: "Economía",
    entradilla: "Con los precios ya más tranquilos, el Banco Central Europeo baja los tipos dos puntos. Las hipotecas variables se abaratan en la próxima revisión.",
    dato: { t: "En junio de 2024, el BCE bajó los tipos por primera vez desde 2019.", fuente: "BCE" } },
  "credito-facil": { seccion: "Vivienda",
    entradilla: "Los bancos compiten por dar hipotecas: algunos financian el piso entero, sin entrada, y alargan los plazos hasta cuarenta años.",
    // (08/12, noche) tarea 26: comprobado en el informe del Banco de España (sección 2.1.1)
    dato: { t: "En España, en 2006, el crédito de los bancos a las familias y el crédito para comprar vivienda crecían a tasas cercanas al 22 % al año, aunque en la segunda mitad del año empezaban a frenarse.", fuente: "Banco de España, Informe de Estabilidad Financiera, mayo de 2007" } },
  "euforia-vivienda": { seccion: "Vivienda",
    entradilla: "«Los pisos nunca bajan»: en la comarca se venden pisos sobre plano antes de empezar la obra, y hay quien compra un segundo piso para venderlo más caro dentro de un año." },
  "arancel-eeuu": { seccion: "Comercio exterior",
    entradilla: "Estados Unidos aplicará un arancel del 15 % a la mayoría de los productos que llegan de la Unión Europea. Los exportadores valencianos de cerámica, maquinaria y alimentación hacen cuentas.",
    texto: ["En Vilanova, la carpintería de aluminio vende una parte de su producción a un distribuidor de Estados Unidos. El resto de empresas del pueblo vende sobre todo en España y en Europa.",
      "La Comisión Europea defiende que el acuerdo evita aranceles más altos; una parte de los exportadores lo considera desequilibrado."],
    dato: { t: "En julio de 2025, Estados Unidos y la Unión Europea acordaron un arancel general del 15 % para la mayoría de los productos europeos.", fuente: "Comisión Europea" } },
  // ---------------- SA 10
  "bce-sube-2006": { seccion: "Economía",
    entradilla: "El Banco Central Europeo vuelve a subir los tipos dos puntos. Las hipotecas variables firmadas cuando el dinero estaba barato se encarecen en la próxima revisión: el euríbor vuelve al 4,2 %.",
    texto: ["En la comarca se han firmado en los últimos años muchas hipotecas a treinta y cuarenta años, algunas por todo el precio del piso.",
      "Las promotoras dicen que siguen vendiendo, aunque más despacio."],
    voz: { dice: "Cada mes vienen más clientes a preguntar si pueden alargar la hipoteca.", quien: "Isabel Montoro, directora de la oficina del banco" },
    dato: { t: "Entre diciembre de 2005 y junio de 2007, el BCE subió su tipo principal del 2 % al 4 %.", fuente: "BCE" } },
  "crisis-financiera": { seccion: "Economía",
    entradilla: "Estalla la burbuja. Los bancos, con miles de hipotecas sin pagar y pisos que ya nadie compra, cortan el crédito de golpe. Las obras se paran y la constructora de Vilanova pierde un tercio de sus encargos.",
    texto: ["En la comarca se pierde uno de cada diecisiete empleos, sobre todo en la construcción y en las empresas que le venden: materiales, carpintería, transporte.",
      "Los bancos piden más entrada y más garantías. Muchas familias que querían comprar ya no pueden, y quien tiene un piso en venta no encuentra comprador."],
    voz: { dice: "En el polígono hay tres naves de material de obra con el cartel de «se traspasa».", quien: "Un transportista del almacén logístico" },
    dato: { t: "El 15 de septiembre de 2008 quebró el banco estadounidense Lehman Brothers. En España, la tasa de paro pasó del 8 % en 2007 a casi el 27 % a principios de 2013.", fuente: "INE, EPA" } },
  "bolsa-se-hunde": { seccion: "Economía",
    entradilla: "La bolsa se hunde un 35 %: los fondos de inversión de los hogares pierden un tercio de su valor.",
    dato: { t: "El IBEX 35 perdió un 39 % en 2008, el peor año de su historia.", fuente: "Bolsas y Mercados Españoles" } },
  "bce-baja-tipos": { seccion: "Economía",
    entradilla: "El Banco Central Europeo baja los tipos dos puntos para frenar la caída de la economía. El euríbor baja y las hipotecas variables se abaratan en la próxima revisión.",
    texto: ["Quien conserva el empleo y tiene hipoteca pagará menos cada mes. Para quien quiere comprar, el problema ya no es el tipo de interés: los bancos siguen pidiendo mucha entrada y hay mucho paro.",
      "Las empresas tampoco se animan a invertir mientras no vuelvan los pedidos."],
    dato: { t: "Entre octubre de 2008 y mayo de 2009, el BCE bajó su tipo principal del 4,25 % al 1 %.", fuente: "BCE" } },
};
// Datos reales comprobados el 08/12/2026: estado de alarma 14/03/2020 y fin 09/05/2021 (BOE); ahorro 2020, 14,8 % (INE; ya en
// noticias-curso.mjs); saldo migratorio de València (INE, ya en index.html); Ley 12/2023 y Cataluña 2024; Dow Jones 1929-1932
// (−89 % del 3/9/1929 al 8/7/1932); PIB real de EE. UU. 1929-1933 (−26 %) e IPC (−24 %) [BEA, BLS]; más de 9.000 bancos
// quebrados en 1930-1933 (FDIC); RDL 20/2012 (IVA y paga extra); Draghi, 26/07/2012, y la prima por encima de 600 puntos en
// julio de 2012; Ever Given, 23-29/03/2021; IPC de julio de 2022, 10,8 % (INE); BCE, primera subida en once años en julio de
// 2022 y primera bajada desde 2019 en junio de 2024; euríbor de octubre de 2023 por encima del 4 % (Banco de España); Renault
// Tánger, 2012; acuerdo UE-EE. UU. del 15 %, julio de 2025; BCE 2005-2007 (2 → 4 %) y 2008-2009 (4,25 → 1 %); Lehman,
// 15/09/2008; EPA, 8,2 % en 2007 y 26,9 % en el primer trimestre de 2013; IBEX 35, −39,4 % en 2008.

// (08/12, tarde) «El dato real» de tres noticias centrales que no lo tenían (la fase «El contraste» lo necesita). Comprobado el 08/12
PRENSA["cadena-escasez"].dato = { t: "Un caso reciente de comida que se encarece: en 2023 el aceite de oliva subió de media un 44,4 % en el IPC; los alimentos y bebidas no alcohólicas, un 11,7 %, y el IPC general, un 3,5 %.", fuente: "Ministerio de Agricultura, Pesca y Alimentación, con el IPC del INE (2023)" };
PRENSA["automatiza"].dato = { t: "En 2018, el 11 % de las empresas españolas de diez o más empleados usaba robots, la proporción más alta de la UE (la media era el 7 %; en las grandes empresas, el 25 %).", fuente: "Eurostat (2019)" };
PRENSA["clienta-cierra"].dato = { t: "En 1983 trabajaban algo más de 4.000 personas en Altos Hornos del Mediterráneo, en Sagunto. La cabecera cerró el 1 de octubre de 1984. En 1983 la zona ya tenía unos 8.000 parados, más del 40 %.", fuente: "González de Andrés (2011), Espacio, Tiempo y Forma, Serie V, n.º 23" };

// (09/12, Jordi: «ejecuta todo») las voces del diario: habla el vecino que pide el reto de la SA (pj: su retrato) y, donde hay
// discusión, las dos partes. voces[0] es la que lee la locutora. Lo que dice cada voz es opinión o experiencia, nunca una cifra
// del motor ni la respuesta del reto. Generado con gen-prensa.py (con el valenciano al lado)
const VOCES_09 = {"cadena-escasez": [{"dice": "Repartimos las mismas cajas que el año pasado, pero con menos fruta dentro: con el mismo dinero llega para menos.", "quien": "Tomás Bellver, de la despensa solidaria del barrio", "pj": "tomas"}, "keep"], "confinamiento": ["keep", {"dice": "Sigo cobrando lo mismo y este mes he gastado la mitad. No es que quiera ahorrar: es que no hay dónde gastar.", "quien": "Una vecina que trabaja desde casa"}], "pandemia-fin": [{"dice": "Hemos vuelto a llenar la terraza. Falta saber si es para quedarse o solo las ganas de los primeros días.", "quien": "Lucía Martí, del bar de la plaza", "pj": "lucia"}, {"dice": "Yo, de momento, sigo guardando. No sé qué pasará en otoño.", "quien": "Un vecino jubilado de la calle Major"}], "fabrica": [{"dice": "La fábrica es mi mejor cliente: le reparo las carretillas y la línea de corte. Si ellos trabajan menos, a mí me llaman menos.", "quien": "Andreu Rius, del Taller Rius", "pj": "andreu"}, "keep", {"dice": "Que repartan las horas entre todos antes de despedir a nadie.", "quien": "Una trabajadora del comité de empresa"}], "automatiza": [{"dice": "Me han pedido presupuesto para mantener los robots. A mí me trae trabajo; a los del final de la línea, no lo sé.", "quien": "Andreu Rius, del Taller Rius", "pj": "andreu"}, "keep", {"dice": "Que nos formen para las máquinas nuevas. Nadie conoce la línea mejor que nosotros.", "quien": "Un trabajador del final de la línea"}], "llegadas": ["keep", {"dice": "Los que llegan de València pagan lo que les piden. Los que ya vivíamos aquí lo notamos al renovar.", "quien": "Núria Bosch, de la asociación de inquilinos", "pj": "nuria"}], "zona-tensionada": ["keep", {"dice": "Tengo un piso alquilado y es mi pensión. Con el tope, me lo pensaré antes de volver a alquilarlo.", "quien": "Un propietario del ensanche"}], "zona-estudio": [{"dice": "Lo pedimos porque cada renovación es una subida. Que se estudie, pero que se decida.", "quien": "Núria Bosch, de la asociación de inquilinos", "pj": "nuria"}, "keep"], "crac-bolsa": [{"dice": "Hoy han venido más clientes que en todo el mes pasado. El dinero de la cuenta sigue ahí; lo que ha bajado es lo que vale su fondo.", "quien": "Isabel Montoro, directora de la oficina del banco", "pj": "isabel"}, "keep"], "se-compra-menos": ["keep", {"dice": "Ahora miramos dos veces cada préstamo. Llegan menos peticiones, y las que llegan tienen más riesgo.", "quien": "Isabel Montoro, directora de la oficina del banco", "pj": "isabel"}], "clienta-cierra": ["keep", {"dice": "Esta semana he atendido a once personas de la bollería. Cada una sabe hacer algo distinto; no todas buscarán en el mismo sitio.", "quien": "Inma Llopis, orientadora de LABORA", "pj": "inma"}], "sueldos-bajan": ["keep", {"dice": "Si no bajo los costes, el cliente se va a otro proveedor. Prefiero bajar el sueldo a cerrar.", "quien": "El gerente de una empresa de transporte del polígono"}], "recorte": [{"dice": "Nos dicen que la subvención del centro de día está «en estudio». Con cuarenta mayores y nueve trabajadoras, eso no puede estudiarse mucho tiempo.", "quien": "Amparo Sanchis, del centro de día", "pj": "amparo"}, "keep", {"dice": "Un Estado que cada año paga más intereses tiene menos para todo lo demás. Alguien tiene que empezar a cuadrar las cuentas.", "quien": "Mercè Gil, de la gestoría de la calle Major", "pj": "merce"}], "cuellos-de-botella": ["keep", {"dice": "Lo que más nos ha subido en la despensa es lo que viene de lejos.", "quien": "Tomás Bellver, de la despensa solidaria del barrio", "pj": "tomas"}], "energia-2022": ["keep", {"dice": "Nosotros compramos la electricidad en el mercado mayorista. Si allí sube, la factura sube: el precio no lo ponemos nosotros.", "quien": "Joan Puig, de la comercializadora eléctrica", "pj": "joan"}], "bce-sube-tipos": ["keep", {"dice": "Las cuotas subirán en la próxima revisión. A quien tiene ahorros, en cambio, ya le ofrecemos algo más de interés.", "quien": "Isabel Montoro, directora de la oficina del banco", "pj": "isabel"}], "deslocalizacion-tanger": [{"dice": "Nos dicen que no es culpa nuestra, que es el precio. Pero el precio lo pagamos nosotros.", "quien": "Ximo Peris, de la línea de montaje del proveedor de la Ford", "pj": "ximo"}, {"dice": "El cliente nos pide cada año un precio más bajo. Sin Tánger, perderíamos el contrato y con él la planta entera.", "quien": "El director de la planta del polígono"}], "arancel-eeuu": [{"dice": "Nuestro distribuidor de Estados Unidos ya ha llamado: quiere que paguemos nosotros una parte del arancel.", "quien": "La gerente de la carpintería de aluminio"}, {"dice": "En la planta vendemos a Almussafes, no a América. Aun así, en el turno todo el mundo pregunta.", "quien": "Ximo Peris, de la línea de montaje del proveedor de la Ford", "pj": "ximo"}], "bce-sube-2006": [{"dice": "Firmamos a treinta años y nos dijeron que el euríbor no se movería mucho. Ahora espero la carta del banco con miedo.", "quien": "Laura Esteve, de la asociación de vecinos con hipoteca", "pj": "laura"}, "keep"], "crisis-financiera": ["keep", {"dice": "En la asociación hay vecinos que han perdido el trabajo y siguen pagando la cuota. Algunos ya no pueden.", "quien": "Laura Esteve, de la asociación de vecinos con hipoteca", "pj": "laura"}], "bce-baja-tipos": [{"dice": "La cuota bajará en la próxima revisión, en enero. Hasta entonces, pagamos la de siempre.", "quien": "Laura Esteve, de la asociación de vecinos con hipoteca", "pj": "laura"}, {"dice": "Ahora el dinero es más barato, pero pedimos más garantías: con tanto paro, el riesgo es otro.", "quien": "Isabel Montoro, directora de la oficina del banco", "pj": "isabel"}]};
const PJ_YA = {"confinamiento": "lucia", "zona-tensionada": "nuria", "se-compra-menos": "vicent", "sueldos-bajan": "paco", "energia-2022": "manolo", "bce-sube-tipos": "laura", "bce-sube-2006": "isabel"};
for (const [id, vs] of Object.entries(VOCES_09)) { const P = PRENSA[id]; if (!P) continue; P.voces = vs.map(x => x === "keep" ? (P.voz ? { ...P.voz, ...(PJ_YA[id] ? { pj: PJ_YA[id] } : {}) } : null) : x).filter(Boolean); }
for (const [id, k] of Object.entries(PJ_YA)) { const P = PRENSA[id]; if (P && P.voz && !P.voces) P.voces = [{ ...P.voz, pj: k }]; }
const MAS_TEXTO = {"crac-bolsa": "Los analistas no se ponen de acuerdo en lo que vendrá. Unos creen que es una corrección después de años de subidas; otros temen que las familias y las empresas dejen de gastar.", "bce-sube-2006": "En la oficina del banco explican que la cuota de una hipoteca variable se recalcula con el euríbor del día de la revisión: una subida de hoy se nota en la cuota del año que viene. Los promotores creen que la demanda seguirá; hay quien piensa que los precios dejarán de subir."};
for (const [id, x] of Object.entries(MAS_TEXTO)) PRENSA[id].texto = [...(PRENSA[id].texto || []), x];
// comprobado el 09/12: Ministerio de Economía, Comercio y Empresa, nota de prensa del 19/02/2024 (la UE, el 62,7 % de las exportaciones de 2023)
PRENSA["fabrica"].dato = {"t": "En 2023, el 62,7 % de lo que España vendió fuera fue a la Unión Europea.", "fuente": "Ministerio de Economía, Comercio y Empresa (nota del 19 de febrero de 2024)"};

// «Un año después»: en la portada del año siguiente, lo que se dice en la calle de un hecho del año pasado. Sin cifras del
// motor: las cifras las busca la clase en la fase 2 («El año pasado, un año después»)
export const DESPUES = {
"cadena-escasez": {
"titular": "Un año después de la mala cosecha",
"texto": "Los mayoristas dicen que la cosecha de este año es normal. En las tiendas, cada comercio cuenta una cosa: unos ya han bajado algún precio y otros dicen que la bajada todavía no ha llegado a sus facturas.",
"voz": {
"dice": "Lo sabré cuando las familias me digan que con lo que tienen les llega para la semana.",
"quien": "Tomás Bellver, de la despensa solidaria del barrio",
"pj": "tomas"
}
},
"confinamiento": {
"titular": "Un año después del cierre",
"texto": "Hace un año bajaban las persianas. Unos negocios no han vuelto a abrir y en su lugar han abierto otros. En el banco, los vecinos tienen más ahorrado que antes del confinamiento; los comerciantes esperan que una parte vuelva a la calle.",
"voz": {
"dice": "Hace un año no sabía si volvería a abrir. Ahora la pregunta es otra: ¿cuánto de lo que no se gastó entonces se gastará ahora?",
"quien": "Lucía Martí, del bar de la plaza",
"pj": "lucia"
}
},
"pandemia-fin": {
"titular": "Un año después de la reapertura",
"texto": "Las terrazas siguen llenas los fines de semana, aunque menos que las primeras semanas. En la plaza se discute si aquel gasto fue un rebote o ha venido para quedarse.",
"voz": {
"dice": "Las primeras semanas fueron como unas fiestas. Ahora es un año normal, y un año normal es lo que yo quiero.",
"quien": "Lucía Martí, del bar de la plaza",
"pj": "lucia"
}
},
"fabrica": {
"titular": "Un año después de perder el cliente",
"texto": "La fábrica de envases no ha encontrado todavía un cliente que sustituya al que se fue. La dirección estudia cambiar la forma de trabajar; el comité pide información antes de que se decida nada.",
"voz": {
"dice": "Me han preguntado cuánto costaría mantener una línea automática. No me han dicho para qué.",
"quien": "Andreu Rius, del Taller Rius",
"pj": "andreu"
}
},
"automatiza": {
"titular": "Un año después de los robots",
"texto": "Los robots ya trabajan al final de la línea. Una parte de quienes apilaban cajas maneja ahora las máquinas; otros han dejado la fábrica. La empresa dice que vuelve a ganar clientes por precio; el comité, que se trabaja con más presión.",
"voz": {
"dice": "Yo sigo sin decidir lo de la máquina del taller. Ahora, por lo menos, tengo un ejemplo al lado.",
"quien": "Andreu Rius, del Taller Rius",
"pj": "andreu"
}
},
"llegadas": {
"titular": "Un año después de las llegadas",
"texto": "Los hogares que llegaron de València ya están empadronados y sus hijos van al colegio del pueblo. Los propietarios dicen que los pisos se alquilan antes; los inquilinos, que al renovar les piden más.",
"voz": {
"dice": "La asociación ha pasado de veinte socios a sesenta en un año.",
"quien": "Núria Bosch, de la asociación de inquilinos",
"pj": "nuria"
}
},
"zona-tensionada": {
"titular": "Un año con la zona tensionada",
"texto": "Los contratos nuevos llevan un año con tope. Los inquilinos dicen que, por primera vez, saben lo que pagarán al renovar; los propietarios, que algunos pisos han salido a la venta en lugar de alquilarse. Las cifras del año todavía no se conocen.",
"voz": {
"dice": "Ahora queremos saber si hay menos pisos o los mismos. Eso lo dirán los datos, no la asociación.",
"quien": "Núria Bosch, de la asociación de inquilinos",
"pj": "nuria"
}
},
"zona-estudio": {
"titular": "Un año después del debate del alquiler",
"texto": "El Ayuntamiento sigue sin pedir la declaración de zona tensionada. Los alquileres de los contratos nuevos siguen siendo el tema de cada asamblea de la asociación de inquilinos.",
"voz": {
"dice": "Cada mes que pasa es otra renovación sin tope.",
"quien": "Núria Bosch, de la asociación de inquilinos",
"pj": "nuria"
}
},
"crac-bolsa": {
"titular": "Un año después del hundimiento de la bolsa",
"texto": "La bolsa no ha recuperado lo que perdió. En la cola de la oficina, los clientes que vendieron sus fondos y los que esperaron discuten quién hizo bien.",
"voz": {
"dice": "Hace un año la pregunta era si vender. Ahora es otra: si pedir o no el préstamo para la reforma.",
"quien": "Isabel Montoro, directora de la oficina del banco",
"pj": "isabel"
}
},
"se-compra-menos": {
"titular": "Un año después de la caída de las ventas",
"texto": "En la calle Major, los comerciantes no se ponen de acuerdo: unos dicen que lo peor ya ha pasado y otros que todavía no ha llegado.",
"voz": {
"dice": "Yo lo sabré en Navidad. Si en diciembre no se vende, no se vende nunca.",
"quien": "Vicent Castells, de la tienda de la calle Major",
"pj": "vicent"
}
},
"clienta-cierra": {
"titular": "Un año después del cierre de la bollería",
"texto": "La nave de la bollería sigue cerrada. De sus 85 trabajadores, unos han encontrado empleo en la comarca, otros han empezado un curso y otros siguen buscando.",
"voz": {
"dice": "Cada semana veo a alguien de la bollería. Siempre pregunto lo mismo: qué sabes hacer y dónde lo piden.",
"quien": "Inma Llopis, orientadora de LABORA",
"pj": "inma"
}
},
"sueldos-bajan": {
"titular": "Un año después de la bajada de sueldos",
"texto": "El convenio con los sueldos más bajos lleva un año en vigor. La patronal dice que ha evitado cierres; los sindicatos, que en el pueblo se compra menos. Las dos partes esperan las cifras del paro.",
"voz": {
"dice": "Firmamos para un año. Ahora toca negociar el siguiente, y cada parte trae sus números.",
"quien": "Paco Ferrandis, del sindicato",
"pj": "paco"
}
},
"recorte": {
"titular": "Un año después del ajuste",
"texto": "El Ayuntamiento ha cerrado su primer presupuesto con menos dinero del Estado. El Gobierno insiste en que el ajuste era necesario para bajar los intereses; los sindicatos, en que ha frenado la economía. Las dos partes esperan las cifras de la deuda.",
"voz": {
"dice": "Este año hemos aprendido lo que es esperar una subvención. El próximo, ya veremos.",
"quien": "Amparo Sanchis, del centro de día",
"pj": "amparo"
}
},
"cuellos-de-botella": {
"titular": "Un año después del atasco de los puertos",
"texto": "Los contenedores vuelven a llegar, aunque más caros que antes. La carpintería de aluminio ha terminado las obras que tenía paradas; ahora la preocupación es otra: la factura de la luz.",
"voz": {
"dice": "Lo que subió el año pasado no ha bajado. Las familias siguen pidiendo lo mismo.",
"quien": "Tomás Bellver, de la despensa solidaria del barrio",
"pj": "tomas"
}
},
"energia-2022": {
"titular": "Un año después de la subida de la luz",
"texto": "El gas se ha abaratado algo, pero los recibos siguen por encima de los de hace dos años. En la asociación de vecinos con hipoteca, la preocupación es otra: el euríbor no deja de subir.",
"voz": {
"dice": "Este invierno ya sabemos lo que es. Lo que no sabemos es cuánto costará el siguiente.",
"quien": "Manolo Ribes, de la asociación de pensionistas",
"pj": "manolo"
}
},
"bce-sube-tipos": {
"titular": "Un año después de la subida de tipos",
"texto": "Las cuotas de las hipotecas variables ya se han revisado. En la oficina del banco hay vecinos que piden alargar el plazo; otros han adelantado pagos con sus ahorros.",
"voz": {
"dice": "La subida no llegó el día del anuncio: llegó con la carta de la revisión.",
"quien": "Laura Esteve, de la asociación de vecinos con hipoteca",
"pj": "laura"
}
},
"deslocalizacion-tanger": {
"titular": "Un año después de la línea de Tánger",
"texto": "La línea ya funciona en Tánger. Una parte de los trabajadores se ha recolocado en la planta de Vilanova; otros cobraron la indemnización y buscan trabajo en la comarca.",
"voz": {
"dice": "Yo me quedé, en la línea de precisión. De los de mi turno, muchos ya no están.",
"quien": "Ximo Peris, de la línea de montaje del proveedor de la Ford",
"pj": "ximo"
}
},
"arancel-eeuu": {
"titular": "Un año después del arancel",
"texto": "La carpintería de aluminio ha repartido el arancel con su distribuidor y sigue vendiendo en Estados Unidos, aunque menos. En el pueblo se sigue discutiendo si aquello fue mucho o poco.",
"voz": {
"dice": "Nos ha costado clientes al otro lado del Atlántico. Hemos buscado otros en Francia.",
"quien": "La gerente de la carpintería de aluminio"
}
},
"bce-sube-2006": {
"titular": "Un año después de la segunda subida",
"texto": "Las cuotas revisadas ya han llegado a las casas con hipoteca variable. Las promotoras siguen vendiendo, aunque los pisos tardan más en venderse.",
"voz": {
"dice": "Este año nos hemos quedado sin vacaciones para pagar la cuota. Y todo el mundo dice que los pisos siguen subiendo.",
"quien": "Laura Esteve, de la asociación de vecinos con hipoteca",
"pj": "laura"
}
},
"crisis-financiera": {
"titular": "Un año después del estallido",
"texto": "En el polígono siguen las naves con el cartel de «se traspasa». Los bancos tienen pisos que no consiguen vender y siguen pidiendo mucha entrada a quien quiere comprar.",
"voz": {
"dice": "Hay vecinos que deben más de lo que hoy vale su piso. Venderlo no los saca del problema.",
"quien": "Laura Esteve, de la asociación de vecinos con hipoteca",
"pj": "laura"
}
}
};
