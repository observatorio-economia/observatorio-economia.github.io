// Catálogo de noticias de Oikos 2: ampliación (Fable, 1/12/2026). Encargo: encargo-fable-oikos-catalogo-noticias-2026-12-01.md.
// Mismo formato que noticias-censo48.mjs, noticias-vivienda.mjs, etc.: id, titulo, piezas, mueve, ensena, evidencia.
// Campos añadidos:
//   bloque     bloque de saberes del Decreto 108/2022 (1 a 5) al que sirve la noticia.
//   acuerdos   solo en «recorte-transferencias»: va en «acuerdos» de calcularAnio, no en «noticias» (como ACUERDOS_AMBIENTE).
//   prueba     cómo se ha medido «mueve» cuando no basta con «noticia el año 2»: { anio, base } (base = noticias del caso sin ella).
//   despues    la noticia del catálogo que deshace esta, si su efecto se queda para siempre en el motor.
//   auxiliar   true en las tres noticias que solo deshacen otra.
// «mueve» sale de hacer-noticias-catalogo.mjs (pueblo.json, noticia el año 2, frente al mismo pueblo sin ella), con la copia
// de motor2/ del 1/12/2026 a las 00:06 (motor.mjs, md5 386532ff…). Si el motor cambia, hay que volver a correr el script:
// deja las cifras en cifras-catalogo.json. Las claves [C…] son las del dosier (dosier-catalogo-noticias-fable-oikos-2026-12-01.md, § 7).
// [EST] = estimación propia. [SIN ABRIR] = fuente que no he podido leer.

export const NOTICIAS_CATALOGO = [
  // ------------------------------------------------------------ inflación e impuestos del Estado
  {
    id: "inflacion-importada", bloque: 4, titulo: "Todo lo que viene de fuera sube un 6 % este año",
    piezas: [{ tipo: "inflacionFuera", valor: 0.06 }], despues: "inflacion-vuelve",
    mueve: "El IPC del pueblo es del 5,3 % en vez del 2,0 %. Ese año nadie cobra más: los hogares gastan 467.000 € más (un 1,6 %) y ahorran un 15 % menos (2,63 millones en vez de 3,10). Los hogares que gastan más de lo que ingresan pasan de 197 a 280. Al año siguiente las pensiones suben el 5,3 % entero y los convenios, un 3,7 %. Los salarios tardan unos cuatro años en recuperar lo perdido.",
    ensena: "La inflación reparte: no todas las rentas la siguen igual de deprisa. Las pensiones se actualizan con el IPC al año siguiente; los salarios de convenio, solo en parte y poco a poco. Mientras tanto, los hogares tiran de ahorro. Hay que poner «inflacion-vuelve» al año siguiente: si no, el motor mantiene el 6 %.",
    evidencia: "El IPC de España subió un 5,7 % en diciembre de 2022 [C2]. Las pensiones contributivas se revalorizan con el IPC medio de diciembre a noviembre (Ley 21/2021): un 2,7 % en 2026 [C12]. La regla de los convenios (el IPC hasta el 3 %, una décima de lo que pase y medio punto de recuperación) es la del expediente de evidencia del motor (ficha 5).",
  },
  {
    id: "inflacion-vuelve", bloque: 4, auxiliar: true, titulo: "Los precios de fuera vuelven a subir un 2 %",
    piezas: [{ tipo: "inflacionFuera", valor: 0.02 }],
    mueve: "Deshace «inflacion-importada»: los precios de fuera vuelven a subir un 2 % al año. Lo que subieron no se devuelve: el nivel de precios se queda un 3,2 % más alto.",
    ensena: "Que la inflación baje no quiere decir que los precios bajen: suben más despacio.",
    evidencia: "Objetivo del Banco Central Europeo: una inflación del 2 % a medio plazo.",
  },
  {
    id: "irpf-sin-deflactar", bloque: 4, titulo: "La inflación afloja, pero Hacienda no actualiza los tramos del IRPF",
    piezas: [{ tipo: "inflacionFuera", valor: 0.02 }, { tipo: "deflactarIrpf", valor: false }], despues: "irpf-deflacta",
    prueba: { anio: 3, base: { 2: [{ tipo: "inflacionFuera", valor: 0.06 }], 3: [{ tipo: "inflacionFuera", valor: 0.02 }] } },
    mueve: "Puesta el año después de «inflacion-importada». Los sueldos y las pensiones suben con los precios, pero los tramos se quedan en los del año 1. El pueblo paga 528.000 € más de IRPF (5,51 millones en vez de 4,98: un 10,6 % más) sin que nadie haya votado una subida. La renta neta baja un 1,4 %. Por hogar: el 20 % con menos renta paga 92 € más (de 527 a 619 €); el 20 % del centro, 568 € más; el 20 % con más renta, 860 € más (de 10.165 a 11.025 €). Dos años después, la diferencia es de 880.000 €.",
    ensena: "Un impuesto progresivo sube solo cuando hay inflación: si el sueldo sube lo mismo que los precios, se compra lo mismo, pero una parte mayor del sueldo cae en tramos más altos. Se llama progresividad en frío. Deflactar (subir los tramos con los precios) es una decisión política, y no hacerlo también.",
    evidencia: "En España, si la renta de todos los hogares sube un 1 %, la recaudación del IRPF sube un 1,85 %. Cerca de la mitad de la subida del IRPF sobre el PIB entre 2019 y 2023 se explica por la progresividad en frío. El efecto es mayor en las rentas medias y medias-altas (Banco de España, Documentos Ocasionales 2422) [C1]. En el motor la respuesta es mayor (entre 2,5 y 3), porque el IRPF del pueblo solo tiene tres tramos [EST].",
  },
  {
    id: "irpf-deflacta", bloque: 4, auxiliar: true, titulo: "Hacienda actualiza los tramos del IRPF con la inflación",
    piezas: [{ tipo: "deflactarIrpf", valor: true }],
    mueve: "Deshace «irpf-sin-deflactar»: los tramos vuelven a subir con los precios acumulados desde el año 1.",
    ensena: "La misma recaudación se puede bajar de dos maneras: bajando los tipos o subiendo los tramos.",
    evidencia: "Banco de España, Documentos Ocasionales 2422 [C1].",
  },
  // ------------------------------------------------------------ desigualdad
  {
    id: "alimentos-suben", bloque: 3, titulo: "La cesta de la compra sube un 12 % en origen",
    piezas: [{ tipo: "precioFuera", grupo: "alim", subida: 0.12 }],
    mueve: "La alimentación sube un 9,4 % más que sin la noticia y el IPC es del 3,9 % en vez del 2,0 %. El 20 % de hogares con menos renta dedica a comer el 28 % de su renta; el 20 % con más renta, el 14 %. Los primeros ya gastaban más de lo que ingresaban (500 € al año) y pasan a 665 €; los segundos siguen ahorrando más de 8.000 €. Los hogares que gastan más de lo que ingresan pasan de 197 a 230. El supermercado vende un 4 % más en euros y su margen pasa del 2,5 % al 3,3 %; dos años después abre una tienda de alimentación nueva.",
    ensena: "La misma subida de precios no es la misma inflación para todos. Quien gasta casi toda su renta en lo básico no puede cambiar de producto ni tirar de ahorro. Por eso la inflación de los alimentos aumenta la desigualdad aunque el IPC sea uno solo.",
    evidencia: "Los alimentos subieron un 15,7 % en diciembre de 2022, la mayor subida desde 1994; el azúcar, un 50,6 %; la leche, un 37,2 %; los huevos, un 29,8 % (INE) [C2]. En 2021, la inflación de la cuarta parte de hogares con menos renta fue 2 puntos mayor que la de la cuarta parte con más renta (Banco de España, Documentos Ocasionales 2307) [C3]. Que la subida en origen sea del 12 % es [EST]: da un 9,4 % en la tienda.",
  },
  // ------------------------------------------------------------ dinero y crisis financieras
  {
    id: "bce-baja-tipos", bloque: 4, titulo: "El BCE baja los tipos y el euríbor pierde dos puntos",
    piezas: [{ tipo: "euribor", valor: 0.00187 }],
    mueve: "Entra en las cuotas al año siguiente. La cuota media de las 163 hipotecas variables baja de 7.076 a 5.923 € al año (un 16 % menos). Los depósitos a plazo pasan de pagar el 1,5 % al 0,7 %: los hogares cobran 39.000 € menos de intereses. El banco cobra 644.000 € menos por lo que presta y su margen baja de 1,28 a 0,68 millones. El precio de compra de la vivienda sube un 5,7 % más que sin la noticia al año siguiente, y un 10,7 % más cinco años después.",
    ensena: "Bajar los tipos es la forma que tiene el banco central de animar el gasto. Gana quien debe y pierde quien ahorra. Y el dinero barato sube el precio de los activos: la vivienda se encarece para quien todavía no la tiene.",
    evidencia: "El euríbor a doce meses estuvo por debajo de cero entre 2016 y principios de 2022; su mínimo fue cerca del −0,5 % en enero de 2021 (Banco de España) [C20, SIN ABRIR]. Los depósitos siguen al euríbor solo en parte (Banco de España, Documentos Ocasionales 2312, ya en el motor). Un punto menos en el tipo hipotecario sube el precio de la vivienda alrededor de un 5 % a los dos años en la zona del euro (dosier de vivienda, [V20]).",
  },
  {
    id: "crisis-financiera", bloque: 4, titulo: "Estalla la burbuja: los bancos cortan el crédito y las obras se paran",
    piezas: [{ tipo: "credito", nivel: -1 }, { tipo: "pedidos", empresa: "constr", cambio: -0.35 }, { tipo: "empleoComarca", cambio: -0.06 },
      { tipo: "zonaEuro", choque: -0.05, forma: "financiera", incluida: true }],   // (07/12, noche) la crisis también es europea (2009: −5,4 puntos); lo que le llega a España ya va en el −6 %
    mueve: "Ese año, 40 vecinos que trabajan fuera pierden el empleo. La constructora vende un 32 % menos, pasa de ganar 462.000 € a perder 6.500 y baja de 50 a 38 empleos. El paro pasa de 131 a 179 personas y tarda cuatro años en volver a su nivel. La renta de los vecinos baja un 0,9 %. Para comprar hace falta un 30 % de entrada: en seis años compran 2 hogares en vez de 11. El precio de la vivienda queda un 4,4 % por debajo del caso sin crisis a los dos años. La promoción de 20 viviendas se retrasa un año.",
    ensena: "Una crisis financiera empieza en el crédito y acaba en el empleo. Cuando el banco deja de prestar, se compra y se construye menos; quien pierde el trabajo gasta menos, y eso llega a otras empresas. Lo que se tarda años en construir con deuda se deshace en meses.",
    evidencia: "En 2008 las viviendas iniciadas en España cayeron un 46,8 % (dosier de vivienda, [V10]). El apoyo público a la banca española sumaba 60.613 millones netos (el 5,6 % del PIB) a finales de 2015, y los bancos habían provisionado hasta 298.500 millones (Banco de España, Informe sobre la crisis financiera y bancaria en España, 2008-2014) [C18]. Los tres tamaños de la noticia (−35 % de obra, −6 % de empleo en la comarca, crédito un nivel más cerrado) son [EST].",
  },
  // ------------------------------------------------------------ productividad y tecnología
  {
    id: "comercio-electronico", bloque: 5, titulo: "Cada vez más compras llegan en furgoneta",
    piezas: [
      { tipo: "clientes", empresas: ["com_ropa", "com_papeleria", "com_ferreteria", "com_optica", "com_floristeria"], cambio: -0.12, destino: "fuera" },
      { tipo: "pedidos", empresa: "logis", cambio: 0.05 }, { tipo: "pedidos", empresa: "fabrica", cambio: 0.02 },
    ],
    mueve: "Cinco tiendas del pueblo pierden el 12 % de sus clientes vecinos [EST] y venden entre un 3 % y un 5 % menos. La tienda de ropa pasa de ganar 500 € a perder 1.300; la floristería se queda en 400 € de beneficio. Ninguna cierra en seis años. El almacén logístico recibe un 5 % más de pedidos y pasa de 120 a 125 empleos; la fábrica de cajas de cartón, un 2 % más y de 140 a 142. El paro baja de 131 a 126 personas.",
    ensena: "Una tecnología nueva no destruye o crea empleo: lo cambia de sitio. Pierde la tienda de la calle Major y gana el almacén del polígono. En el pueblo el saldo sale positivo porque tiene almacén y fábrica de cajas; en un pueblo que solo tuviera tiendas, saldría negativo.",
    evidencia: "El comercio electrónico facturó en España más de 95.000 millones de euros en 2024, un 13,1 % más. En el cuarto trimestre, el 61,5 % de lo comprado desde España fue a webs de fuera (CNMC) [C6]. En 2025, el 59,6 % de las personas de 16 a 74 años compró por internet en los últimos tres meses; en la Comunitat Valenciana, el 59,5 % (INE) [C7]. Los porcentajes de clientes y de pedidos son [EST].",
  },
  {
    id: "horno-mecaniza", bloque: 1, titulo: "El horno de la calle Major cambia las manos por máquinas",
    piezas: [{ tipo: "tecnica", empresa: "horno1", tecnica: "B" }],
    mueve: "Invierte 400.000 € en amasadora, formadora y horno rotativo. Cada trabajador pasa de hacer 18.600 a 28.000 kilos de pan al año (un 51 % más) y la plantilla baja de siete a cinco. Pero el horno gana menos: de 30.800 € a 14.700 el primer año, y casi nada seis años después. Vende lo mismo que antes y ahora tiene que pagar las máquinas.",
    ensena: "Ser más productivo no es lo mismo que ganar más. La máquina baja el coste de cada kilo, pero sube el coste fijo: solo compensa si se vende bastante más. Con 130.000 kilos al año, al horno le salía más barato seguir como estaba. Sirve para calcular el punto a partir del cual compensa mecanizar.",
    evidencia: "Las tres técnicas del horno (artesano, mecanizado y masa congelada) y sus costes son las del censo del motor (datos-empresas.mjs, «tecnicas»), con cifras [EST] del expediente de evidencia. En las empresas industriales españolas que adoptan robots, la producción sube un 20-25 % en cuatro años y la parte del trabajo en los costes baja entre 5 y 7 puntos (Koch, Manuylov y Smolka, 2021) [C8]: son empresas grandes, que venden más después de invertir.",
  },
  {
    id: "compra-internet", bloque: 1, titulo: "Cada vez se compra más por internet: las tiendas de la comarca venden menos y los almacenes no dan abasto",
    piezas: [{ tipo: "demandaRama", sector: "comercio", cambio: -0.15 }, { tipo: "demandaRama", sector: "logistica", cambio: 0.25 }],
    mueve: "Desde este año, la comarca compra un 15 % menos en las tiendas y pide un 25 % más de reparto y almacenes. La ganancia del comercio cae por debajo de la normal y la de la logística sube muy por encima: el capital sale de una rama y entra en la otra, y con él los puestos de trabajo.",
    ensena: "Nadie reparte el trabajo. El trabajo va detrás de la inversión, y la inversión va detrás de la ganancia. Los precios y las ventas son el aviso. El trabajo cambia de rama; las personas, no siempre: los puestos nuevos de los almacenes los ocupa sobre todo quien ya estaba en paro, no quien sale de las tiendas.",
    evidencia: "Mecanismo de la competencia real (Shaikh, 2016, cap. 7) y del reparto del trabajo social por la distribución del capital (Rubin, cap. XVIII). Magnitudes [EST] del prototipo de Fable (03/12/2026); el peso del comercio electrónico en el comercio minorista, por comprobar con el INE [VERIFICAR].",
  },
  // ------------------------------------------------------------ globalización y comercio internacional
  {
    id: "fabrica-cliente-aleman", bloque: 3, titulo: "La fábrica de envases gana un cliente en Alemania",
    piezas: [{ tipo: "pedidos", empresa: "fabrica", cambio: 0.15 }],
    mueve: "Los pedidos suben un 15 %: la fábrica vende 36,1 millones en vez de 31,4, gana 1,74 millones en vez de 0,98 y pasa de 140 a 156 empleos. El paro del pueblo baja de 131 a 120 personas. La renta de los vecinos sube 260.000 € (un 0,7 %) y su gasto, 70.000 € el primer año y 114.000 el segundo. La cuenta del pueblo con el exterior mejora en 193.000 €.",
    ensena: "La demanda de fuera es el motor de una economía pequeña y abierta. Un pedido en Alemania se convierte en sueldos en el pueblo, y los sueldos en gasto. Pero solo una cuarta parte de ese gasto se queda en el pueblo: el efecto se multiplica poco, porque casi todo se compra fuera.",
    evidencia: "La fábrica del motor vende fuera de España el 25 % de lo que produce, el 70 % de eso a la Unión Europea (parametros.mjs, «destinos»; dato del INE para el cartón, 16 %, llevado a la parte alta) [EST]. La parte del gasto de los hogares que se queda en el pueblo (el 24 %) sale del motor. El tamaño del pedido es [EST].",
  },
  {
    id: "bolleria-pierde-contrato", bloque: 5, titulo: "La bollería industrial pierde su mayor contrato: la cadena comprará en otro país",
    piezas: [{ tipo: "pedidos", empresa: "bolleria", cambio: -0.30 }],
    mueve: "Los pedidos caen un 30 %. La bollería pasa de ganar 197.000 € a perder 666.000 y baja de 85 a 70 empleos. Aguanta tres años en pérdidas y cierra el cuarto: 85 empleos menos en el pueblo. Ese año el paro sube de 128 a 162 personas y la renta de los vecinos baja un 0,8 %. Dos años después del cierre aún hay 11 parados más que sin la noticia.",
    ensena: "La globalización reparte ganancias y pérdidas de forma desigual. Gana un poco cada comprador, porque el producto sale más barato. Pierde mucho un sitio concreto: el pueblo donde estaba la fábrica. Las ganancias no se ven y las pérdidas tienen nombre y apellidos.",
    evidencia: "Entre 1999 y 2007 las importaciones españolas desde China se multiplicaron por seis. Las provincias más expuestas perdieron más empleo industrial; la pérdida se compensó con empleo en otros sectores, en años de mucha construcción (Donoso, Martín y Minondo, 2015) [C9]. Las empresas que no adoptan robots pierden empleo frente a las que sí (Koch y otros, 2021) [C8]. El tamaño del contrato es [EST].",
  },
  {
    id: "cuellos-de-botella", bloque: 5, titulo: "Faltan contenedores: lo que viene de Asia llega tarde y caro",
    piezas: [{ tipo: "precioFuera", grupo: "resto", subida: 0.04 }, { tipo: "costes", empresa: "alu", cv: 0.02 }, { tipo: "pedidos", empresa: "fabrica", cambio: -0.03 }],
    mueve: "La ropa, los muebles y los aparatos suben un 3,3 % más y el IPC es del 3,3 % en vez del 2,0 %. A la carpintería de aluminio le cuestan más los perfiles: su margen baja del 3,7 % al 1,7 % (de 207.000 a 92.000 €) sin vender menos. La fábrica de envases vende un 3 % menos porque sus clientes producen menos, y pasa de 140 a 137 empleos.",
    ensena: "Las cadenas de producción son largas: una pieza que no llega para una fábrica entera. Lo barato de producir lejos tiene un coste que solo se ve cuando el transporte falla. Es un choque de oferta: suben los precios y baja la producción a la vez.",
    evidencia: "Por el canal de Suez pasa el 30 % del tráfico mundial de contenedores. Con la crisis del mar Rojo, el tráfico por esa ruta bajó un 40 %; el efecto sobre la inflación fue muy pequeño, porque la demanda era débil y no había atascos previos, al contrario que en 2021 (Banco de España, 31/1/2024) [C10]. Los tres tamaños de la noticia son [EST].",
  },
  // ------------------------------------------------------------ demografía y Estado del bienestar
  {
    id: "residencia-lista-espera", bloque: 5, titulo: "Lista de espera en la residencia: abre doce plazas más",
    piezas: [{ tipo: "pedidos", empresa: "resid", cambio: 0.15 }],
    mueve: "La residencia pasa de 80 a 92 plazas. Factura 2,0 millones en vez de 1,79 y pasa de 40 a 44 empleos en dos años. Su margen sube del 6 % al 8,6 %. El paro del pueblo baja en dos personas.",
    ensena: "El envejecimiento es un coste y un sector que crece. Cada plaza nueva es empleo, casi todo de mujeres y con sueldos cerca del salario mínimo. Quién paga la plaza (la familia, la Generalitat o la pensión) es la pregunta de fondo del Estado del bienestar.",
    evidencia: "En España, las personas de 65 años o más son hoy el 21,1 % y serán el 30,9 % en 2076. La Comunitat Valenciana es la que más crecerá en quince años: un 16,4 % (INE, Proyecciones de población 2026-2076) [C11]. Las plazas nuevas son [EST]. La lista de espera de la dependencia (IMSERSO) está [SIN ABRIR].",
  },
  // ------------------------------------------------------------ política fiscal y bienes públicos
  {
    id: "fondos-europeos", bloque: 4, titulo: "Llegan fondos europeos: rehabilitar viviendas y arreglar el polígono",
    piezas: [{ tipo: "pedidos", empresa: "constr", cambio: 0.20 }], despues: "fondos-europeos-fin",
    mueve: "La constructora del pueblo recibe un 20 % más de encargos: vende 8,7 millones en vez de 7,3, gana 725.000 € en vez de 462.000 y pasa de 50 a 57 empleos. El paro baja de 131 a 128 personas. La renta de los vecinos sube 63.000 € y su gasto, 17.000. El efecto dura mientras duran los fondos: hay que poner «fondos-europeos-fin» cuando se acaben.",
    ensena: "El gasto público crea actividad, pero cuánta depende de dónde se gasta la renta que genera. Aquí cada euro de sueldo nuevo mueve poco más: tres de cada cuatro euros se gastan fuera del pueblo. Y es un impulso que se acaba: sirve para discutir qué queda después (una vivienda que gasta menos energía, un polígono mejor) y qué no.",
    evidencia: "El Plan de Recuperación de España suma hasta 163.000 millones de euros entre 2021 y 2026, más del 12 % del PIB; hasta 83.000 millones son préstamos (La Moncloa, 2/10/2023) [C17]. La parte que llega a la constructora del pueblo es [EST].",
  },
  {
    id: "fondos-europeos-fin", bloque: 4, auxiliar: true, titulo: "Se acaban los fondos europeos",
    piezas: [{ tipo: "pedidos", empresa: "constr", cambio: -0.16667 }],
    mueve: "Deshace «fondos-europeos»: los encargos de la constructora vuelven a su nivel y la plantilla que entró sale en uno o dos años.",
    ensena: "Un impulso temporal deja empleo temporal. Lo que queda es lo que se construyó.",
    evidencia: "El plan acaba en 2026 [C17].",
  },
  {
    id: "recorte-transferencias", bloque: 4, titulo: "El Estado recorta un 10 % lo que transfiere al ayuntamiento",
    piezas: [], acuerdos: { ingresos: { pie: -56000 } },
    mueve: "El ayuntamiento ingresa 56.000 € menos (2,77 millones en vez de 2,83) y cierra el año con un déficit de 54.900 €. Ese año no pasa nada más: lo cubre con sus ahorros, que bajan de 775.000 a 720.000 €. Si el recorte se repite cada año, el pleno tiene que elegir: subir el IBI, gastar menos o seguir gastando ahorros. Dura un año: para repetirlo hay que volver a ponerla.",
    ensena: "Los servicios del pueblo (alumbrado, limpieza, biblioteca) se pagan en buena parte con dinero que decide otra administración. Un bien público no se puede cobrar a quien lo usa: se paga con impuestos, y si el ingreso baja hay que decidir entre impuestos, servicios o deuda.",
    evidencia: "La participación en los tributos del Estado es el 20 % de los ingresos del ayuntamiento del motor (558.000 € de 2,8 millones; liquidaciones de 2024 de cinco municipios de l'Horta Nord, dosier de presupuesto). Las liquidaciones de 2008 y 2009 salieron negativas: los ayuntamientos tuvieron que devolver dinero al Estado, y en 2014 el plazo para devolverlo se amplió en 120 mensualidades más (Ministerio de Hacienda) [C16]. El 10 % es [EST].",
  },

  // ============================================================ aparte: necesitan una pieza nueva (piezas: null)
  // «piezaPropuesta» describe la pieza; «piezasConPropuesta» son las piezas con las que se ha medido «mueve» en una copia
  // del motor con el parche piezas-nuevas.diff (43 líneas sobre motor.mjs). Con el parche pasan pruebas.mjs y pruebas-coherencia.mjs.
  {
    id: "iva-alimentos", bloque: 4, titulo: "El Gobierno baja el IVA de los alimentos",
    piezas: null,
    piezaPropuesta: "{ tipo: \"iva\", grupo, valor, traslado }: el tipo de IVA de un grupo de gasto pasa a «valor». El precio con IVA cambia ese año en la parte «traslado» (1 por defecto) y el Estado recauda con el tipo nuevo.",
    piezasConPropuesta: [{ tipo: "iva", grupo: "alim", valor: 0.04 }],
    variantes: { "IVA de la luz y el gas del 21 % al 10 %": [{ tipo: "iva", grupo: "energia", valor: 0.10 }] },
    mueve: "Con el parche: el IVA medio de la alimentación baja del 7 % al 4 %. Los alimentos bajan un 2,8 % y el IPC es del 1,4 % en vez del 2,0 %. El Estado recauda 150.000 € menos de IVA en el pueblo (un 4,2 %). Cada hogar del 20 % con menos renta se ahorra 103 € al año (el 0,7 % de su renta); cada hogar del 20 % con más renta, 190 € (el 0,35 %). Al año siguiente, los convenios y las pensiones suben algo menos, porque el IPC fue más bajo. Variante de la luz: la energía baja un 9,1 %, los hogares que gastan en energía más del 10 % de su renta pasan de 124 a 66 y el Estado recauda 184.000 € menos.",
    ensena: "El IVA es un impuesto regresivo: quien menos tiene paga más en proporción a su renta, porque lo gasta casi todo. Bajarlo ayuda más, en proporción, a quien menos tiene; pero en euros se ahorra más quien más compra. Sirve para comparar una bajada de IVA con una ayuda directa del mismo coste.",
    evidencia: "Desde el 1 de enero de 2023 el IVA de los alimentos básicos bajó del 4 % al 0 % y el del aceite y la pasta, del 10 % al 5 % (Real Decreto-ley 20/2022) [C5, SIN ABRIR]. En los supermercados la bajada pasó a los precios casi entera (Banco de España, Documentos de Trabajo 2417) [C4]. El 7 % de partida es la media del motor para toda la alimentación; el 4 % es [EST].",
  },
  {
    id: "pensiones-no-siguen-ipc", bloque: 5, titulo: "Las pensiones suben un 0,25 % en un año de precios altos",
    piezas: null,
    piezaPropuesta: "{ tipo: \"pensiones\", subida }: ese año las pensiones suben «subida» en vez del IPC del año anterior. La diferencia se queda para siempre.",
    piezasConPropuesta: [{ tipo: "inflacionFuera", valor: 0.02 }, { tipo: "pensiones", subida: 0.0025 }],
    prueba: { anio: 3, base: { 2: [{ tipo: "inflacionFuera", valor: 0.06 }], 3: [{ tipo: "inflacionFuera", valor: 0.02 }] } },
    mueve: "Con el parche, puesta el año después de «inflacion-importada» (precios +5,3 %). Los pensionistas del pueblo cobran 328.000 € menos que con la regla del IPC (6,49 millones en vez de 6,82: un 4,8 % menos). Los 267 hogares que viven sobre todo de una pensión pierden 775 € al año de media. Los hogares que gastan más de lo que ingresan pasan de 168 a 218 y los que cobran el ingreso mínimo vital, de 8 a 13. El gasto del pueblo baja 95.000 €.",
    ensena: "Las pensiones de hoy se pagan con las cotizaciones de hoy. Subirlas con el IPC protege a los mayores y cuesta dinero a quien trabaja; no hacerlo ahorra dinero y baja su nivel de vida para siempre, porque el año siguiente se sube desde más abajo. Es el debate del Estado del bienestar con una población que envejece.",
    evidencia: "Entre 2014 y 2017 las pensiones subieron un 0,25 % al año con el índice de revalorización de la Ley 23/2013 [C13, SIN ABRIR]. Desde 2022 suben con el IPC medio (Ley 21/2021): un 2,7 % en 2026, con una pensión media de jubilación de 1.552 € al mes [C12]. Las personas de 65 años o más pasarán del 21,1 % al 30,9 % de la población en 2076 (INE) [C11].",
  },
  {
    id: "imv-sube", bloque: 3, titulo: "El ingreso mínimo vital sube un 20 %",
    piezas: null,
    piezaPropuesta: "{ tipo: \"imv\", subida }: la renta garantizada del ingreso mínimo vital sube «subida» por encima de los precios. Convendría otra pieza para la parte de hogares que lo pide (hoy va fija en pueblo.json: pideIMV).",
    piezasConPropuesta: [{ tipo: "imv", subida: 0.20 }],
    mueve: "Con el parche: los hogares que lo cobran pasan de 7 a 22 y lo que el Estado paga en el pueblo, de 8.600 a 40.700 € al año. Es poco dinero para el pueblo (el 0,1 % de la renta), pero cada hogar que lo cobra recibe 1.850 € al año de media, y el 20 % de hogares con menos renta gana 160 € por hogar.",
    ensena: "Una prestación que depende de la renta llega a pocos hogares y cuesta poco, pero para quien la cobra es mucho. Y solo llega a quien la pide: en el pueblo, como en España, más de la mitad de los hogares con derecho no la solicita.",
    evidencia: "En 2023 cobraba el ingreso mínimo vital el 36 % de los hogares que podían cobrarlo (AIReF, julio de 2024; ya en el motor). La opinión de 2025 da un 55 % de hogares con derecho que no lo solicita [C14, SIN ABRIR: la web de la AIReF no se ha podido leer]. La subida del 20 % es [EST].",
  },
  {
    id: "cotizaciones-suben", bloque: 5, titulo: "Sube la cotización para pagar las pensiones: 1,2 puntos más",
    piezas: null,
    piezaPropuesta: "{ tipo: \"cotizaciones\", trabajador, empresa }: puntos que se suman a la cotización de cada parte.",
    piezasConPropuesta: [{ tipo: "cotizaciones", trabajador: 0.002, empresa: 0.01 }],
    mueve: "Con el parche: un punto más para la empresa y 0,2 para el trabajador. Los asalariados del pueblo cotizan 59.000 € más y su renta neta baja 39.000 € (quien cobra 25.000 € paga 50 € más al año). Las 48 empresas ganan 173.000 € menos entre todas (un 5,4 %). No se pierde empleo el primer año. Los precios del pueblo casi no se mueven.",
    ensena: "Una cotización es un impuesto sobre el trabajo. Sobre el papel la paga sobre todo la empresa; quién la paga de verdad (el beneficio, el sueldo o el precio) depende del mercado. En el motor, el primer año la paga el beneficio.",
    evidencia: "El Mecanismo de Equidad Intergeneracional añade 0,8 puntos de cotización en 2025 y llegará a 1,2 en 2029: un punto la empresa y 0,2 el trabajador (Real Decreto-ley 2/2023) [C15, SIN ABRIR].",
  },
  {
    id: "tasa-basura", bloque: 2, titulo: "La ley obliga a cobrar la basura a lo que cuesta",
    piezas: null,
    piezaPropuesta: "{ tipo: \"tasa\", concepto, importe, reparto }: una tasa municipal nueva que sale del presupuesto de cada hogar (por hogar, por persona o por consumo). Hoy un ingreso municipal nuevo con quienPaga: \"hogares\" cuadra en las cuentas, pero no cambia el gasto de ningún hogar.",
    piezasConPropuesta: null,
    mueve: "Sin medir: falta la pieza. Con «acuerdos: { ingresos: { tasaResiduos: 60000 }, quienPaga: { tasaResiduos: \"hogares\" } }» el ayuntamiento ingresa 60.000 € más y las cuentas cierran, pero ningún hogar nota la tasa.",
    ensena: "Quien genera el residuo paga lo que cuesta recogerlo y tratarlo. Es el principio de «quien contamina paga» aplicado a una externalidad de cada día. Se puede cobrar igual a todos o según lo que cada uno tira: sirve para discutir eficiencia y equidad.",
    evidencia: "La Ley 7/2022, de residuos, obliga a los ayuntamientos a tener desde abril de 2025 una tasa específica y no deficitaria, que permita cobrar según lo que se genera (artículo 11.3) [C19, SIN ABRIR hoy: el BOE no se ha podido leer]. En el motor, las tasas municipales suman 298.000 € al año.",
  },
];

// Guiones de ejemplo: uno por bloque del Decreto 108/2022. Cinco años (del 2 al 6). Los ids que no están en este archivo son
// los de las noticias que ya existían: las del prototipo (fabrica, energia, euribor, smi, turismo, llegadas, automatiza, nada)
// y las de noticias-censo48, -vivienda, -dinero-exterior, -ambiente y -micro.
export const GUIONES_CATALOGO = {
  bloque1: { nombre: "Bloque 1 · Producir: técnica, costes y productividad", anios: ["horno-mecaniza", "automatiza", "fabrica-cliente-aleman", "comercio-electronico", "nada"] },
  bloque2: { nombre: "Bloque 2 · Mercados y fallos de mercado", anios: ["alimentos-suben", "gasolineras-pacto", "gasolinera-automatica", "co2-carburantes", "super-vecino"] },
  bloque3: { nombre: "Bloque 3 · Macroeconomía, trabajo y comercio", anios: ["fabrica-cliente-aleman", "arancel-eeuu", "smi", "comarca-cierre", "bolleria-pierde-contrato"] },
  bloque4: { nombre: "Bloque 4 · Políticas: impuestos, dinero y crisis", anios: ["inflacion-importada", "irpf-sin-deflactar", "bce-sube-tipos", "crisis-financiera", "fondos-europeos"] },
  bloque5: { nombre: "Bloque 5 · Retos: globalización, digital, envejecimiento y clima", anios: ["cuellos-de-botella", "comercio-electronico", "residencia-lista-espera", "llegadas", "sequia-turia"] },
};

// ---------------------------------------------------------------- IVA y pensiones (Claude, 01/12)
// Jordi (01/12, por voz): el IVA y las pensiones entran en versión ligera, como políticas de redistribución; el ingreso
// mínimo vital, las cotizaciones y la tasa de la basura se quedan fuera. Las piezas «iva» y «pensiones» ya están en el
// motor; las cifras de «mueve» son las de Fable con la pieza, comprobadas por Claude con el motor del 01/12.
{
  const iva = NOTICIAS_CATALOGO.find(n => n.id === "iva-alimentos");
  if (iva) {
    iva.piezas = [{ tipo: "iva", grupo: "alim", valor: 0.04 }];
    iva.mueve = "El IVA medio de la alimentación baja del 7 % al 4 %. Los alimentos bajan un 2,8 % y el IPC es del 1,4 % en vez del 2,0 %. El Estado recauda 150.000 € menos de IVA en el pueblo (un 4,2 %). Cada hogar del 20 % con menos renta se ahorra 103 € al año (el 0,7 % de su renta); cada hogar del 20 % con más renta, 190 € (el 0,35 %). Al año siguiente, los convenios y las pensiones suben algo menos, porque el IPC fue más bajo.";
    NOTICIAS_CATALOGO.push({ ...iva, id: "iva-luz", titulo: "El Gobierno baja el IVA de la luz y el gas del 21 % al 10 %", piezas: [{ tipo: "iva", grupo: "energia", valor: 0.10 }],
      mueve: "La energía baja un 9,1 % y el IPC es del 1,3 % en vez del 2,0 %. Los hogares que gastan en energía más del 10 % de su renta pasan de 124 a 66. El Estado recauda 184.000 € menos.",
      ensena: "Bajar el IVA de la luz ayuda a todos, pero pesa más en los hogares que dedican más parte de su renta a la energía, que suelen ser los de menos renta. Es más barato de aplicar que una ayuda, pero llega también a quien no la necesita.",
      variantes: undefined, piezaPropuesta: undefined, piezasConPropuesta: undefined });
  }
  // Jordi (01/12, cuestionario): el ingreso mínimo vital, las cotizaciones y la tasa de la basura salen del catálogo
  for (const id of ["imv-sube", "cotizaciones-suben", "tasa-basura"]) { const i = NOTICIAS_CATALOGO.findIndex(n => n.id === id); if (i >= 0) NOTICIAS_CATALOGO.splice(i, 1); }
  const pen = NOTICIAS_CATALOGO.find(n => n.id === "pensiones-no-siguen-ipc");
  if (pen) {
    pen.piezas = [{ tipo: "pensiones", subida: 0.0025 }];
    pen.mueve = "Puesta el año después de una subida fuerte de precios (+5,3 %): los pensionistas del pueblo cobran 328.000 € menos que con la regla del IPC (6,49 millones en vez de 6,82: un 4,8 % menos). Los 267 hogares que viven sobre todo de una pensión pierden 775 € al año de media, y la pérdida se queda los años siguientes.";
  }
}
