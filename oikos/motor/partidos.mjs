// Partidos de Vilanova de l'Horta (dosieres de Fable, 30/11/2026: dosier-partidos-fable-oikos-2026-11-30.md y
// dosier-derecha-radical-fable-oikos-2026-11-30.md). Siete familias políticas con nombres inventados; las fuentes están en los dosieres.
// Sin el baremo de arraigo de Ley y Costumbre (decisión de Jordi, 01/12: poco contenido económico). Datos, no código: se generan desde partidos.json, partido7.json, propuestas7.json y respuestas-a-los-seis.json
// (con la pieza de la bonificación del IBI a familias numerosas añadida por Claude el 30/11).
export const PARTIDOS = {
 "nota": "Generado con el dosier dosier-partidos-fable-oikos-2026-11-30.md. Las fuentes [P…] están en el dosier. Los importes marcados [EST] en «falta» son provisionales.",
 "palancas": [
  {
   "id": "ibi",
   "enunciado": "Bajar el tipo del IBI",
   "baseLegal": "Tipo entre el 0,4 % y el 1,10 % en urbana; recargo a viviendas desocupadas; bonificaciones a familias numerosas (hasta el 90 %), por placas (hasta el 50 %) y a pisos con alquiler limitado (hasta el 95 %) [P1, arts. 72 y 74]."
  },
  {
   "id": "tasas",
   "enunciado": "Que cada tasa cubra el coste de su servicio",
   "baseLegal": "La tasa no puede superar el coste del servicio y puede graduarse por capacidad económica [P1, art. 24.2 y 24.4]. La tasa de basura debe tender al pago por generación [P9]."
  },
  {
   "id": "viviendaProtegida",
   "enunciado": "Ceder suelo municipal para pisos de alquiler protegido",
   "baseLegal": "Competencia propia [P2, art. 25.2.a]. El patrimonio público de suelo se destina a vivienda protegida; reserva mínima del 30 % en suelo nuevo [P7, arts. 33 y 105]."
  },
  {
   "id": "zonaTensionada",
   "enunciado": "Pedir a la Generalitat la declaración de zona tensionada",
   "baseLegal": "La declara la administración competente en vivienda, que aquí es la Generalitat; dura tres años y exige una memoria con datos. El pleno solo puede pedirla [P3, art. 18]."
  },
  {
   "id": "solar",
   "enunciado": "Poner placas en los edificios municipales y crear una comunidad energética",
   "baseLegal": "Competencia propia desde 2023 [P2, art. 25.2.p]. La ley valenciana manda fomentar las comunidades energéticas [P5, art. 54]. Autoconsumo compartido hasta 2.000 m si las placas están en cubiertas, según la guía del IDAE de 2024 [P27]."
  },
  {
   "id": "transporte",
   "enunciado": "Pagar con dinero municipal parte del abono de transporte",
   "baseLegal": "El transporte urbano solo es obligatorio con más de 50.000 habitantes [P2, art. 26.1.d]. El tren y el metro no son municipales: el pueblo puede subvencionar a sus vecinos, no cambiar el servicio."
  },
  {
   "id": "comercio",
   "enunciado": "Dar ayudas directas al comercio del pueblo",
   "baseLegal": "Ferias, mercados y comercio ambulante son competencia propia [P2, art. 25.2.i]. Bonificaciones posibles en IBI e IAE por fomento del empleo [P1, arts. 74.2 quáter y 88.2]."
  },
  {
   "id": "sueloIndustrial",
   "enunciado": "Recalificar suelo para ampliar el polígono",
   "baseLegal": "El planeamiento general exige mayoría absoluta del pleno [P2, art. 47.2.ll] y aprobación autonómica. En l'Horta no se admiten reclasificaciones que afecten a la huerta protegida [P6]."
  },
  {
   "id": "agua",
   "enunciado": "Que el ayuntamiento gestione directamente el agua potable",
   "baseLegal": "El abastecimiento es servicio obligatorio en todos los municipios [P2, art. 26.1.a]; puede prestarse de forma directa o indirecta, la más sostenible y eficiente [P2, art. 85]. El riego no es municipal: es de las comunidades de regantes [P28]."
  },
  {
   "id": "ayudasSociales",
   "enunciado": "Dar una ayuda municipal a los hogares con menos renta",
   "baseLegal": "La atención inmediata a personas en riesgo de exclusión es competencia propia [P2, art. 25.2.e]."
  },
  {
   "id": "escuelaInfantil",
   "enunciado": "Ampliar la escuela infantil municipal de 0 a 3 años",
   "baseLegal": "Las administraciones deben aumentar las plazas públicas de 0 a 3 y pueden hacerlo por convenio con los ayuntamientos [P10, art. 15]. No es competencia propia municipal: necesita convenio con la Generalitat [EST]."
  },
  {
   "id": "serviciosPublicos",
   "enunciado": "Sacar a concurso los servicios que una empresa pueda dar más barato",
   "baseLegal": "Los servicios se gestionan de la forma más sostenible y eficiente, directa o indirecta [P2, art. 85]. El ayuntamiento debe cerrar en equilibrio y respetar la regla de gasto [P8, arts. 11 y 12]."
  }
 ],
 "partidos": [
  {
   "id": "vo",
   "nombre_es": "Vilanova Abierta",
   "nombre_va": "Vilanova Oberta",
   "familia": "liberal",
   "color": "#1F7A8C",
   "colorNombre": "verde azulado (petróleo)",
   "votantes": "Autónomos y pequeños empresarios, profesionales que trabajan en València, propietarios con hipoteca y jóvenes con estudios que quieren menos trámites.",
   "valores": [
    "La libertad de cada persona para decidir sobre su vida y su dinero.",
    "Competencia y mercados abiertos, con reglas que impidan los monopolios, sean públicos o privados.",
    "Igualdad de oportunidades, sobre todo con la educación, y cuentas públicas sin deuda excesiva."
   ],
   "fuentesFamilia": "[P14]",
   "representante": {
    "nombre": "Neus Climent",
    "edad": 38,
    "oficio": "Asesora fiscal; lleva las cuentas de tiendas y autónomos del pueblo",
    "rasgos": {
     "piel": "#E8C4A0",
     "pelo": "media melena lisa",
     "colorPelo": "#3B2A20",
     "gafas": true,
     "ropa": "americana sobre camiseta lisa",
     "colorRopa": "#1F7A8C",
     "objeto": "tableta con un gráfico de barras"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "a favor",
     "frase": "El dinero rinde más en el bolsillo de quien lo gana; un IBI bajo obliga al ayuntamiento a gastar con cuidado.",
     "fuente": "[P14]; [P1, art. 72]"
    },
    "tasas": {
     "voto": "a favor",
     "frase": "Quien usa un servicio debe ver lo que cuesta; a quien no pueda pagarlo se le ayuda directamente, sin esconder el precio.",
     "fuente": "[P14]; [P1, art. 24]"
    },
    "viviendaProtegida": {
     "voto": "matiz",
     "frase": "Hacen falta más pisos, también protegidos; mejor ceder el suelo en concurso a quien los construya y gestione que hacerlo el ayuntamiento.",
     "fuente": "[P25]; [P7, art. 105]"
    },
    "zonaTensionada": {
     "voto": "en contra",
     "frase": "El tope frena la subida a quien ya tiene contrato, pero retira pisos del mercado; lo que baja el precio es que haya más oferta.",
     "fuente": "[P24]; [P25]"
    },
    "solar": {
     "voto": "matiz",
     "frase": "Sí, si las cuentas salen: placas donde se amorticen y bonificaciones para que cada vecino decida, sin crear una empresa municipal.",
     "fuente": "[P14]; [P1, arts. 74.5 y 103.2]"
    },
    "transporte": {
     "voto": "en contra",
     "frase": "El tren y el metro no son del ayuntamiento; si el pueblo paga el abono, lo pagan también los vecinos que no lo usan.",
     "fuente": "[P2, art. 26.1.d]; [P14]"
    },
    "comercio": {
     "voto": "matiz",
     "frase": "Mejor bajar tasas y trámites a todas las tiendas que repartir subvenciones a unas pocas; el ayuntamiento no debe elegir ganadores.",
     "fuente": "[P14]"
    },
    "sueloIndustrial": {
     "voto": "a favor",
     "frase": "Más suelo para empresas es más empleo y más ingresos sin subir impuestos, dentro de lo que permita la ley de la Huerta.",
     "fuente": "[P21]; [P6]"
    },
    "agua": {
     "voto": "en contra",
     "frase": "Lo importante es un buen contrato y competencia al adjudicarlo, no quién lleva la gestión; cambiarla tiene costes y riesgos.",
     "fuente": "[P23]; [P14]"
    },
    "ayudasSociales": {
     "voto": "matiz",
     "frase": "Una ayuda directa y sencilla es mejor que diez programas, pero temporal y pagada recortando otro gasto, no con más impuestos.",
     "fuente": "[P14]"
    },
    "escuelaInfantil": {
     "voto": "matiz",
     "frase": "Mejor un cheque para que cada familia elija centro, público o privado, que más plazas de un solo tipo.",
     "fuente": "[P14]"
    },
    "serviciosPublicos": {
     "voto": "a favor",
     "frase": "Si una empresa da el mismo servicio por menos, el ahorro es de los vecinos; eso sí, el concurso tiene que ser competido de verdad.",
     "fuente": "[P14]; [P23]"
    }
   }
  },
  {
   "id": "aif",
   "nombre_es": "Raíces y Futuro",
   "nombre_va": "Arrels i Futur",
   "familia": "conservadora y democristiana",
   "color": "#7B3F4C",
   "colorNombre": "burdeos apagado",
   "votantes": "Familias con hijos, mayores, agricultores y comerciantes de toda la vida, propietarios que ya han pagado su casa.",
   "valores": [
    "La familia y la comunidad cercana como primera red de apoyo; lo que pueden hacer ellas no debe hacerlo la administración (subsidiariedad).",
    "Propiedad, ahorro y cuentas saneadas: no gastar hoy lo que pagarán los hijos.",
    "Economía social de mercado: libre empresa con responsabilidad hacia los demás y hacia lo heredado."
   ],
   "fuentesFamilia": "[P15]",
   "representante": {
    "nombre": "Vicent Ballester",
    "edad": 58,
    "oficio": "Agricultor y socio de la cooperativa de cítricos",
    "rasgos": {
     "piel": "#C99A72",
     "pelo": "corto, con entradas",
     "colorPelo": "#8A8A86",
     "gafas": false,
     "ropa": "camisa de cuadros y chaleco acolchado",
     "colorRopa": "#7B3F4C",
     "objeto": "libreta de tapas negras con las cuentas de la cosecha"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "a favor",
     "frase": "La casa es el ahorro de toda una vida; hay que aliviar a las familias, sobre todo a las numerosas, sin endeudar al pueblo.",
     "fuente": "[P15, § 212]; [P1, art. 74.4]"
    },
    "tasas": {
     "voto": "matiz",
     "frase": "Las cuentas han de cuadrar, pero con rebajas para familias con hijos y mayores con pensiones bajas.",
     "fuente": "[P15, § 205]; [P1, art. 24.4]"
    },
    "viviendaProtegida": {
     "voto": "matiz",
     "frase": "Sí, si una parte es en venta protegida para que los jóvenes del pueblo puedan ser propietarios y formar aquí su familia.",
     "fuente": "[P15, §§ 137 y 211]; [P7, art. 33]"
    },
    "zonaTensionada": {
     "voto": "en contra",
     "frase": "Casi todos los caseros de aquí son vecinos con un piso; mejor premiar con menos IBI a quien alquile barato que limitar su propiedad.",
     "fuente": "[P15, § 137]; [P1, art. 74.6]"
    },
    "solar": {
     "voto": "a favor",
     "frase": "Ahorrar en la factura del ayuntamiento es administrar bien; con subvención y sin deuda.",
     "fuente": "[P15, § 139]; [P8]"
    },
    "transporte": {
     "voto": "matiz",
     "frase": "Ayuda para estudiantes y mayores, sí; pero aquí el coche hace falta para trabajar, y también hay que cuidar el aparcamiento y los caminos.",
     "fuente": "[P15, § 212]; [EST]"
    },
    "comercio": {
     "voto": "a favor",
     "frase": "Las tiendas y los bares de siempre dan trabajo y vida a la plaza; merecen menos tasas y un empujón.",
     "fuente": "[P15, § 337]"
    },
    "sueloIndustrial": {
     "voto": "matiz",
     "frase": "El empleo es lo primero, pero la huerta es herencia; antes de recalificar, llenar las naves vacías y pagar un precio justo al labrador.",
     "fuente": "[P15, § 109]; [P6]"
    },
    "agua": {
     "voto": "matiz",
     "frase": "Si la concesión funciona y es barata, no se toca; lo que hay que proteger son las acequias y a los regantes.",
     "fuente": "[P15, § 129]; [P28]"
    },
    "ayudasSociales": {
     "voto": "matiz",
     "frase": "Ayudar, sí, pero cerca de la persona: con servicios sociales, parroquia y asociaciones, y primero a familias con hijos y mayores solos.",
     "fuente": "[P15, §§ 129 y 207]"
    },
    "escuelaInfantil": {
     "voto": "matiz",
     "frase": "Que cada familia elija: plaza pública, guardería privada o ayuda a quien cuida en casa.",
     "fuente": "[P15, §§ 211 y 212]"
    },
    "serviciosPublicos": {
     "voto": "a favor",
     "frase": "No gastar más de lo que entra: concurso para lo que salga más barato y servicios compartidos con los pueblos vecinos.",
     "fuente": "[P8, arts. 11 y 12]; [P15, § 205]"
    }
   }
  },
  {
   "id": "pib",
   "nombre_es": "Progreso y Bienestar",
   "nombre_va": "Progrés i Benestar",
   "familia": "socialdemócrata",
   "color": "#9A6F1E",
   "colorNombre": "mostaza oscuro",
   "votantes": "Asalariados, empleados públicos, pensionistas con pensiones medias y bajas, familias que usan mucho los servicios municipales.",
   "valores": [
    "Libertad, justicia social y solidaridad: la libertad real necesita un mínimo de seguridad material.",
    "Economía mixta: el mercado produce, y el poder público lo regula y reparte para que nadie quede fuera.",
    "Servicios públicos de calidad pagados entre todos según lo que tiene cada uno."
   ],
   "fuentesFamilia": "[P16]",
   "representante": {
    "nombre": "Empar Sanchis",
    "edad": 49,
    "oficio": "Enfermera en el centro de salud",
    "rasgos": {
     "piel": "#D9A982",
     "pelo": "rizado, por los hombros",
     "colorPelo": "#5A3A22",
     "gafas": true,
     "ropa": "jersey de punto y pañuelo al cuello",
     "colorRopa": "#9A6F1E",
     "objeto": "carpeta con el presupuesto municipal"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "en contra",
     "frase": "Con el IBI se pagan la limpieza, la biblioteca y las ayudas; bajarlo a todos beneficia más a quien más propiedades tiene.",
     "fuente": "[P16, § 64]; [P22]"
    },
    "tasas": {
     "voto": "matiz",
     "frase": "Que la tasa se acerque al coste, pero graduada por renta: la ley permite tener en cuenta la capacidad económica.",
     "fuente": "[P1, art. 24.4]; [P16, § 86]"
    },
    "viviendaProtegida": {
     "voto": "a favor",
     "frase": "El mercado solo no da pisos asequibles; el suelo público debe servir para alquiler protegido.",
     "fuente": "[P16, § 64]; [P7, arts. 33 y 105]"
    },
    "zonaTensionada": {
     "voto": "a favor",
     "frase": "Como medida de tres años mientras llegan los pisos protegidos: da un respiro a quien renueva contrato.",
     "fuente": "[P3, art. 18]; [P24]"
    },
    "solar": {
     "voto": "a favor",
     "frase": "Baja la factura municipal y, con plazas reservadas, la de los hogares que peor lo pasan.",
     "fuente": "[P5, art. 54]; [P16]"
    },
    "transporte": {
     "voto": "a favor",
     "frase": "Un abono más barato es un sueldo que llega más lejos para quien trabaja o estudia en València.",
     "fuente": "[P16, § 86]; [P2, art. 25.2.g]"
    },
    "comercio": {
     "voto": "matiz",
     "frase": "Sí a bonos de compra que lleguen a las familias y se gasten en el pueblo; no a ayudas sin condiciones.",
     "fuente": "[P16, § 64]; [EST]"
    },
    "sueloIndustrial": {
     "voto": "matiz",
     "frase": "Sí, si es suelo ya degradado junto al polígono y hay empresas y empleos comprometidos; no para especular.",
     "fuente": "[P21]; [P6]"
    },
    "agua": {
     "voto": "matiz",
     "frase": "La gestión pública es preferible, pero se decide con un estudio de costes cuando venza la concesión; tarifa social en todo caso.",
     "fuente": "[P16, § 59]; [P23]"
    },
    "ayudasSociales": {
     "voto": "a favor",
     "frase": "Nadie del pueblo debe quedarse sin lo básico; lo pagamos entre todos según lo que tiene cada uno.",
     "fuente": "[P16, §§ 57 y 86]; [P2, art. 25.2.e]"
    },
    "escuelaInfantil": {
     "voto": "a favor",
     "frase": "Iguala oportunidades desde pequeños y permite trabajar a madres y padres; precio según renta.",
     "fuente": "[P16, § 57]; [P10, art. 15]"
    },
    "serviciosPublicos": {
     "voto": "matiz",
     "frase": "Los servicios esenciales, mejor directos; lo demás puede contratarse con cláusulas sociales y control.",
     "fuente": "[P16, § 59]; [P23]"
    }
   }
  },
  {
   "id": "tic",
   "nombre_es": "Tierra y Clima",
   "nombre_va": "Terra i Clima",
   "familia": "ecologista",
   "color": "#6E7F3A",
   "colorNombre": "verde oliva",
   "votantes": "Jóvenes, familias con niños pequeños, agricultores de huerta y de venta directa, vecinos que van a trabajar en tren o en bici.",
   "valores": [
    "Vivir dentro de los límites del planeta: lo que se gasta hoy no puede quitárselo a quien venga después.",
    "No hay justicia social sin justicia ambiental: quien contamina paga, y quien menos tiene no carga con el coste.",
    "Decidir cerca: energía, comida y servicios producidos en el lugar siempre que se pueda."
   ],
   "fuentesFamilia": "[P17]",
   "representante": {
    "nombre": "Pau Navarro",
    "edad": 33,
    "oficio": "Técnico instalador de placas solares; hijo de labradores",
    "rasgos": {
     "piel": "#B98660",
     "pelo": "corto y revuelto, barba de pocos días",
     "colorPelo": "#1F1A17",
     "gafas": false,
     "ropa": "forro polar con cremallera",
     "colorRopa": "#6E7F3A",
     "objeto": "casco de bicicleta colgado del brazo"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "matiz",
     "frase": "No bajarlo a todos: rebajarlo a quien pone placas y recargarlo a los pisos vacíos de quien tiene muchos.",
     "fuente": "[P17, § 8.9]; [P1, arts. 72.4 bis y 74.5]"
    },
    "tasas": {
     "voto": "a favor",
     "frase": "Quien más residuos genera y más agua gasta debe pagar más: una tasa bien hecha enseña a derrochar menos.",
     "fuente": "[P17, § 8.9]; [P9]"
    },
    "viviendaProtegida": {
     "voto": "matiz",
     "frase": "Sí, pero rehabilitando casas vacías y solares del casco; ni un bancal de huerta para construir.",
     "fuente": "[P17, § 8.8]; [P6]"
    },
    "zonaTensionada": {
     "voto": "matiz",
     "frase": "A favor si va con un plan para sacar al alquiler los pisos vacíos y rehabilitar; el tope solo no basta.",
     "fuente": "[P3, art. 18.4]; [P17]"
    },
    "solar": {
     "voto": "a favor",
     "frase": "Energía hecha aquí, en tejados que ya existen, y compartida entre vecinos.",
     "fuente": "[P17, § 3.5]; [P5, art. 54]; [P2, art. 25.2.p]"
    },
    "transporte": {
     "voto": "a favor",
     "frase": "Cada viaje en tren o en bici es un coche menos; primero el transporte público y después el aparcamiento.",
     "fuente": "[P17, § 8.8]"
    },
    "comercio": {
     "voto": "matiz",
     "frase": "Sí al comercio de proximidad y al producto de la huerta; ayudas ligadas a ahorrar energía y envases.",
     "fuente": "[P17, § 4.7]"
    },
    "sueloIndustrial": {
     "voto": "en contra",
     "frase": "La huerta no se recupera una vez asfaltada; hay naves vacías y la ley ya protege este suelo.",
     "fuente": "[P6, art. 1]; [P17]"
    },
    "agua": {
     "voto": "a favor",
     "frase": "El agua es un bien común: gestión pública, tarifa por tramos y riego tradicional bien cuidado.",
     "fuente": "[P17, §§ 5.2 y 7.2]"
    },
    "ayudasSociales": {
     "voto": "a favor",
     "frase": "Ayuda, y además aislar las casas que más gastan en calentarse: así la factura baja todos los años.",
     "fuente": "[P17, principios]"
    },
    "escuelaInfantil": {
     "voto": "a favor",
     "frase": "Un servicio de proximidad al que se va andando, en un edificio que ya exista y gaste poco.",
     "fuente": "[P17]; [EST]"
    },
    "serviciosPublicos": {
     "voto": "matiz",
     "frase": "Depende de las condiciones: se puede contratar si el pliego exige criterios ambientales y luego se controla.",
     "fuente": "[P17]; [P23]"
    }
   }
  },
  {
   "id": "bif",
   "nombre_es": "Barrio y Trabajo",
   "nombre_va": "Barri i Faena",
   "familia": "izquierda transformadora",
   "color": "#4B5A6A",
   "colorNombre": "gris pizarra",
   "votantes": "Inquilinos, trabajadores con contrato temporal o salario bajo, jóvenes que no pueden emanciparse, hogares con un solo adulto e hijos.",
   "valores": [
    "La vivienda, el agua, la energía y los cuidados son derechos, no mercancías.",
    "Lo que es de todos debe ser de propiedad y gestión públicas o cooperativas, con control de los vecinos.",
    "Repartir la riqueza: que aporte más quien más patrimonio tiene."
   ],
   "fuentesFamilia": "[P18]",
   "representante": {
    "nombre": "Rosa Giménez",
    "edad": 44,
    "oficio": "Operaria de almacén en la empresa de logística y delegada de personal",
    "rasgos": {
     "piel": "#C08A64",
     "pelo": "recogido en coleta",
     "colorPelo": "#2B211C",
     "gafas": false,
     "ropa": "chaqueta vaquera sobre sudadera",
     "colorRopa": "#4B5A6A",
     "objeto": "libreta de espiral con recibos del alquiler"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "en contra",
     "frase": "Bajar el IBI es recortar servicios; al contrario: recargo a los pisos vacíos de quien tiene cuatro o más.",
     "fuente": "[P18]; [P1, art. 72.4 bis]"
    },
    "tasas": {
     "voto": "en contra",
     "frase": "El agua y la basura son necesidades: un mínimo garantizado, y el resto con impuestos según lo que se tiene.",
     "fuente": "[P18]; [P1, art. 24.4]"
    },
    "viviendaProtegida": {
     "voto": "a favor",
     "frase": "Vivienda pública de alquiler, y pública para siempre: es un derecho, no un negocio.",
     "fuente": "[P18]; [P7, art. 105]"
    },
    "zonaTensionada": {
     "voto": "a favor",
     "frase": "Sin tope, cada renovación puede echar a una familia; pedimos la zona ya, y que cuente como gran propietario quien tenga cinco pisos.",
     "fuente": "[P18]; [P3, arts. 3.k y 18]"
    },
    "solar": {
     "voto": "a favor",
     "frase": "Sí, y que las placas sean del pueblo o de una cooperativa de vecinos, no una concesión a una eléctrica.",
     "fuente": "[P18]"
    },
    "transporte": {
     "voto": "a favor",
     "frase": "Abono gratis para jóvenes y parados: ir a trabajar no puede costar un día de sueldo.",
     "fuente": "[P18]"
    },
    "comercio": {
     "voto": "matiz",
     "frase": "Ayudas, sí, a las tiendas pequeñas y a cambio de empleo estable; ni un euro para las cadenas.",
     "fuente": "[P18]; [EST]"
    },
    "sueloIndustrial": {
     "voto": "matiz",
     "frase": "Solo si el suelo sigue siendo público y se alquila a empresas que firmen empleo de calidad; recalificar para vender es regalar la plusvalía.",
     "fuente": "[P18]; [P7, art. 105]"
    },
    "agua": {
     "voto": "a favor",
     "frase": "Lo que es de todos lo gestionamos entre todos: agua municipal, sin beneficio privado y con un mínimo vital.",
     "fuente": "[P18]"
    },
    "ayudasSociales": {
     "voto": "a favor",
     "frase": "Es un derecho, no una limosna: más cuantía, y que llegue sola a quien le toca, sin papeleo.",
     "fuente": "[P18]"
    },
    "escuelaInfantil": {
     "voto": "a favor",
     "frase": "Pública y gratuita: la crianza no puede depender del sueldo.",
     "fuente": "[P18]"
    },
    "serviciosPublicos": {
     "voto": "en contra",
     "frase": "El ahorro de las contratas suele salir del sueldo de quien limpia; gestión directa y empleo público.",
     "fuente": "[P18]; [P23]"
    }
   }
  },
  {
   "id": "sic",
   "nombre_es": "Acequia y Campanario",
   "nombre_va": "Séquia i Campanar",
   "familia": "valencianista y municipalista (regionalista)",
   "color": "#A65A3C",
   "colorNombre": "terracota",
   "votantes": "Vecinos de toda la vida de cualquier ideología, regantes, socios de la banda y de las fiestas, comerciantes, familias jóvenes que quieren quedarse.",
   "valores": [
    "Lo que se pueda decidir en el pueblo, que se decida en el pueblo; y lo que no, que se financie como toca.",
    "La lengua, la huerta y las acequias como patrimonio vivo, no como museo.",
    "Economía de proximidad: comercio, cooperativas y agricultura de la comarca."
   ],
   "fuentesFamilia": "[P19]; [P20]",
   "representante": {
    "nombre": "Batiste Roig",
    "edad": 66,
    "oficio": "Maestro jubilado, regante y presidente de la banda de música",
    "rasgos": {
     "piel": "#D2A07A",
     "pelo": "blanco, peinado hacia atrás, bigote",
     "colorPelo": "#E6E2DA",
     "gafas": true,
     "ropa": "chaqueta de pana y jersey de cuello redondo",
     "colorRopa": "#A65A3C",
     "objeto": "estuche de clarinete"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "matiz",
     "frase": "Ni subir ni bajar a ciegas: congelarlo y reclamar a la Generalitat y al Estado la financiación que nos toca.",
     "fuente": "[P19]"
    },
    "tasas": {
     "voto": "matiz",
     "frase": "Primero, compartir el servicio con los pueblos vecinos para abaratarlo; después se habla de la tasa.",
     "fuente": "[P2, art. 26.2]; [P19]"
    },
    "viviendaProtegida": {
     "voto": "a favor",
     "frase": "Para que los hijos del pueblo no tengan que irse; con criterios de adjudicación claros y legales.",
     "fuente": "[P19]; [EST]"
    },
    "zonaTensionada": {
     "voto": "matiz",
     "frase": "La presión viene de València: tiene sentido pedirla con toda la comarca, no solos; y cuidando al casero que es vecino.",
     "fuente": "[P3, art. 18]; [P19]"
    },
    "solar": {
     "voto": "a favor",
     "frase": "Energía del pueblo para el pueblo, en cooperativa, como la de la naranja; y no macroplantas sobre la huerta.",
     "fuente": "[P19]; [P5, art. 54]"
    },
    "transporte": {
     "voto": "matiz",
     "frase": "Antes que pagar el abono, exigir más frecuencias y una lanzadera a la estación: ese servicio no es municipal.",
     "fuente": "[P2, art. 26.1.d]; [P19]"
    },
    "comercio": {
     "voto": "a favor",
     "frase": "Cada tienda que cierra es una persiana y un poco menos de pueblo; bonos para comprar aquí.",
     "fuente": "[P19]"
    },
    "sueloIndustrial": {
     "voto": "en contra",
     "frase": "La huerta y las acequias son lo que somos; y el polígono actual tiene naves por llenar.",
     "fuente": "[P6]; [P19]"
    },
    "agua": {
     "voto": "matiz",
     "frase": "Gestión cercana y compartida con los pueblos vecinos; y respeto a la Séquia y a sus regantes.",
     "fuente": "[P28]; [P19]"
    },
    "ayudasSociales": {
     "voto": "matiz",
     "frase": "Sí, gestionada por los servicios sociales del pueblo, que conocen cada caso, y no solo con un umbral de renta.",
     "fuente": "[P2, art. 25.2.e]; [EST]"
    },
    "escuelaInfantil": {
     "voto": "a favor",
     "frase": "Sin escoleta, las parejas jóvenes se van; y que sea en valenciano.",
     "fuente": "[P19]; [P10, art. 15]"
    },
    "serviciosPublicos": {
     "voto": "matiz",
     "frase": "Pública o contratada, pero que el trabajo y las compras se queden en la comarca en lo que la ley permita.",
     "fuente": "[P19]; [EST]"
    }
   }
  },
  {
   "id": "lic",
   "nombre_es": "Ley y Costumbre",
   "nombre_va": "Llei i Costum",
   "familia": "derecha radical",
   "color": "#3E4491",
   "colorNombre": "añil",
   "votantes": "Asalariados de oficios, de la construcción, la industria, el transporte y el comercio; autónomos y agricultores; más hombres que mujeres y más menores de 45 años que jubilados; vecinos que necesitan el coche para ir a trabajar fuera.",
   "valores": [
    "La comunidad y sus costumbres son una herencia que hay que conservar: quien llega debe hacerlo por la vía legal y sumarse a ella, y el arraigo y el esfuerzo deben contar.",
    "Ley y orden: sin seguridad en la calle, en casa y en el campo no hay libertad; las normas se cumplen y quien las incumple responde.",
    "El dinero público es de los vecinos: menos impuestos, menos gasto en cargos y propaganda, y más voz para la gente corriente frente a quienes deciden lejos del pueblo."
   ],
   "fuentesFamilia": "[R1]; [R2]; [R5]; [R6]; [R7]",
   "representante": {
    "nombre": "Javier Molina",
    "edad": 43,
    "oficio": "Encargado de obra en la constructora del pueblo; padre de dos hijos",
    "rasgos": {
     "piel": "#D4A57E",
     "pelo": "corto, con canas en las sienes",
     "colorPelo": "#4A3B30",
     "gafas": false,
     "ropa": "camisa lisa remangada",
     "colorRopa": "#3E4491",
     "objeto": "manojo de llaves"
    }
   },
   "posturas": {
    "ibi": {
     "voto": "a favor",
     "frase": "El IBI se paga aunque ese año haya ido mal el trabajo; hay que bajarlo, y más a las familias con hijos, recortando antes cargos y publicidad que servicios.",
     "fuente": "[R5, medida 153]; [R6]; [P1, arts. 72 y 74.4]"
    },
    "tasas": {
     "voto": "en contra",
     "frase": "Antes de subir una tasa, que se revise el contrato y se quite el gasto que no llega al vecino; la basura y el agua no deben ser otra forma de recaudar.",
     "fuente": "[R5, medida 154]; [R6]"
    },
    "viviendaProtegida": {
     "voto": "matiz",
     "frase": "Sí, si hay pisos con opción a compra y el baremo da puntos, iguales para todos, por los años que se lleva empadronado en el pueblo.",
     "fuente": "[R5, medida 69]; [R11, art. 11]; aviso legal en el dosier, § 6"
    },
    "zonaTensionada": {
     "voto": "en contra",
     "frase": "El tope asusta al vecino que alquila su piso; lo que protege a inquilino y casero es que haya más vivienda y que los contratos se cumplan.",
     "fuente": "[R5, medidas 64 y 65]; [P24]"
    },
    "solar": {
     "voto": "matiz",
     "frase": "Si las placas bajan la factura del ayuntamiento, adelante; como ahorro, no como obligación climática, y sin cargar el coste a quien no participa.",
     "fuente": "[R5, medidas 248 y 300]"
    },
    "transporte": {
     "voto": "matiz",
     "frase": "Que el tren lo mejore quien lo gestiona; y que nadie castigue al vecino que necesita el coche o la furgoneta para trabajar.",
     "fuente": "[R6]; [P2, art. 26.1.d]"
    },
    "comercio": {
     "voto": "a favor",
     "frase": "La tienda de siempre da trabajo y, con la persiana subida, cuida la calle; ayudas directas y menos trámites para el pequeño comercio.",
     "fuente": "[R6]"
    },
    "sueloIndustrial": {
     "voto": "matiz",
     "frase": "Más industria, sí, pero en suelo que no sea huerta en cultivo; el campo que da de comer se defiende y al labrador se le paga lo justo.",
     "fuente": "[R5, medida 65]; [P6]"
    },
    "agua": {
     "voto": "matiz",
     "frase": "Pública o privada, lo que cuenta es que el recibo baje y que no falte agua al campo; que decidan los números.",
     "fuente": "[R5, medida 226]; [P23]"
    },
    "ayudasSociales": {
     "voto": "matiz",
     "frase": "Ayudar a quien lo pasa mal, sí: por un tiempo, con seguimiento, y con reglas iguales y comprobadas para todos los empadronados.",
     "fuente": "[R5, medida 204]; [R10, art. 14]; aviso legal en el dosier, § 6"
    },
    "escuelaInfantil": {
     "voto": "a favor",
     "frase": "Guardería gratuita y con horario largo, para que tener hijos no obligue a dejar el trabajo; apoyar a las familias es lo primero.",
     "fuente": "[R5, apartado de familia]; [P10, art. 15]"
    },
    "serviciosPublicos": {
     "voto": "a favor",
     "frase": "Si una contrata lo hace igual de bien por menos, se contrata; y lo ahorrado vuelve al vecino en forma de menos impuestos.",
     "fuente": "[R2]; [R6]; [EST]"
    }
   }
  }
 ],
 "propuestas": [
  {
   "id": "vo-bajar-ibi",
   "partido": "vo",
   "palanca": "ibi",
   "titulo": "Bajar el IBI del 0,60 % al 0,57 %",
   "bocadillo_es": "Vecinos, cada casa paga IBI. Propongo bajarlo del 0,60 al 0,57 % y ajustar 50.000 € de gasto. Ese dinero está mejor en vuestra casa.",
   "bocadillo_va": "Veïns, cada casa paga IBI. Propose baixar-lo del 0,60 al 0,57 % i ajustar 50.000 € de despesa. Eixos diners estan millor a casa vostra.",
   "respuestas": {
    "aif": "De acuerdo; y que la rebaja sea mayor para las familias numerosas.",
    "pib": "Son unos 17 € por casa y 50.000 € menos para servicios: ¿qué se recorta?",
    "tic": "Bajarlo a todos, no; a quien ponga placas, sí.",
    "bif": "Quien más casas tiene, más ahorra; quien vive de alquiler, nada.",
    "sic": "Me abstengo mientras no diga qué gasto se ajusta.",
    "lic": "A favor; y que los 50.000 € salgan de cargos y publicidad, no de la limpieza."
   },
   "piezas": {
    "acuerdos": {
     "ibiTipo": 0.0057,
     "gastos": {
      "ajusteGasto": -50000
     }
    }
   },
   "falta": "Funciona con lo que hay (en el prototipo: est.ayto.ibiTipo − 0.0003). Pero el motor solo resta los 50.000 € y no enseña qué servicio empeora: haría falta ligar el gasto municipal a algún indicador visible (horas de biblioteca, limpieza)."
  },
  {
   "id": "vo-poligono",
   "partido": "vo",
   "palanca": "sueloIndustrial",
   "titulo": "Ampliar el polígono cuatro hectáreas",
   "bocadillo_es": "Faltan naves y sobran currículums. Propongo ampliar el polígono junto a la autovía: más empresas, más empleo y más ingresos sin subir impuestos.",
   "bocadillo_va": "Falten naus i sobren currículums. Propose ampliar el polígon al costat de l'autovia: més empreses, més faena i més ingressos sense apujar impostos.",
   "respuestas": {
    "aif": "Sí al empleo; pero primero las naves vacías y un precio justo al labrador.",
    "pib": "Solo con empresas y empleos firmados antes de recalificar.",
    "tic": "No: es huerta protegida y, una vez asfaltada, no vuelve.",
    "bif": "Solo si el suelo sigue siendo del pueblo y se alquila.",
    "sic": "No: sin huerta somos un polígono con casas.",
    "lic": "Empleo, sí; pero no sobre huerta en cultivo. Primero, las naves vacías."
   },
   "piezas": {
    "acuerdos": {
     "poligono": {
      "hectareas": 4
     }
    }
   },
   "falta": "Hecho (Claude, 01/12, poligono.mjs): urbanización de 59 € por m² pagada por los dueños del suelo [Aldaia 2023], 4 de las 200 ha de cítricos dejan de cultivarse, y cada año, desde que acaba la obra, una probabilidad del 50 % [SUPUESTO] de que llegue una empresa como la carpintería de aluminio (45 empleos), que paga IBI e IAE. Falta el indicador de huerta en la maqueta."
  },
  {
   "id": "aif-familias-numerosas",
   "partido": "aif",
   "palanca": "ibi",
   "titulo": "IBI a la mitad para las familias numerosas",
   "bocadillo_es": "Criar tres hijos cuesta mucho y nos beneficia a todos. Propongo rebajar a la mitad el IBI de las familias numerosas.",
   "bocadillo_va": "Criar tres fills costa molt i ens beneficia a tots. Propose rebaixar a la mitat l'IBI de les famílies nombroses.",
   "respuestas": {
    "vo": "A favor de bajar impuestos, aunque prefiero bajarlos a todos que por categorías.",
    "pib": "Mejor por renta: hay familias numerosas con buenos ingresos y parejas con un hijo que no llegan.",
    "tic": "Me abstengo: prefiero bonificar a quien ahorra energía.",
    "bif": "No ayuda a quien vive de alquiler, que es quien peor está.",
    "sic": "A favor: hacen falta niños para que no cierre la escuela.",
    "lic": "A favor: es lo que defendemos, y la ley deja llegar hasta el 90 %."
   },
   "piezas": {
    "acuerdos": {
     "ibiBonificacion": {
      "condicion": "familiaNumerosa",
      "parte": 0.5
     }
    }
   },
   "falta": "Aplicado por Claude (30/11): pieza `ibiBonificacion`. Familia numerosa con la definición de la Ley 40/2003 (tres hijos, o dos con una sola persona progenitora; hijos hasta 21 años, 25 si estudian) [APROX]. Dura hasta que el pleno la quite."
  },
  {
   "id": "aif-tasas-bares",
   "partido": "aif",
   "palanca": "comercio",
   "titulo": "Media tasa de terraza y de basura a bares y tiendas este año",
   "bocadillo_es": "El bar de la plaza abre a las seis y cierra a las doce. Propongo cobrarle este año la mitad de las tasas: 20.000 € menos de ingresos para que no baje ninguna persiana.",
   "bocadillo_va": "El bar de la plaça obri a les sis i tanca a les dotze. Propose cobrar-li enguany la mitat de les taxes: 20.000 € menys d'ingressos perquè no s'abaixe cap persiana.",
   "respuestas": {
    "vo": "A favor: menos tasas para todos los negocios, sin elegir cuáles.",
    "pib": "¿Y si el bar no contrata ni baja precios? Pido que se evalúe al año.",
    "tic": "En terrazas, de acuerdo; en basura, no: la que no se paga se genera igual.",
    "bif": "Solo a los pequeños y si mantienen la plantilla.",
    "sic": "A favor.",
    "lic": "A favor; y que alcance también al autónomo con taller o furgoneta."
   },
   "piezas": {
    "acuerdos": {
     "ingresos": {
      "rebajaTasasComercio": -20000
     },
     "quienPaga": {
      "rebajaTasasComercio": "empresas"
     }
    },
    "noticias": [
     {
      "tipo": "costes",
      "empresa": "bar1",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar2",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_estacion",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_pizzeria",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_horchateria",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_tapas",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_musical",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_almuerzos",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_major",
      "cf": -0.0281
     },
     {
      "tipo": "costes",
      "empresa": "bar_copas",
      "cf": -0.0281
     }
    ]
   },
   "falta": "Se aproxima con la noticia `costes`, pero esa pieza es permanente y la rebaja dura un año: falta que caduque. El −2 % de costes fijos es [EST]: hay que calcularlo para que la suma de lo que ahorran los locales sean los 20.000 €."
  },
  {
   "id": "pib-ayuda-600",
   "partido": "pib",
   "palanca": "ayudasSociales",
   "titulo": "Ayuda de 600 € a los hogares con menos renta",
   "bocadillo_es": "Hay vecinos que no llegan a fin de mes. Propongo 600 € al año para los hogares con menos renta, pagados subiendo el IBI del 0,60 al 0,63 %: unos 17 € por casa.",
   "bocadillo_va": "Hi ha veïns que no arriben a final de mes. Propose 600 € a l'any per a les llars amb menys renda, pagats apujant l'IBI del 0,60 al 0,63 %: uns 17 € per casa.",
   "respuestas": {
    "vo": "Ayuda directa, bien; subir impuestos para pagarla, no: recortemos otro gasto.",
    "aif": "Mejor caso a caso, con servicios sociales y las asociaciones, que un cheque igual para todos.",
    "tic": "A favor; y además aislar esas casas para que gasten menos.",
    "bif": "A favor, pero 600 € se quedan cortos y muchos no la pedirán: que sea automática.",
    "sic": "Me abstengo: quiero saber cuántos hogares son y quién lo comprueba.",
    "lic": "Ayudar, sí; subir el IBI para pagarlo, no. Y que sea temporal y con seguimiento."
   },
   "piezas": {
    "acuerdos": {
     "ayuda": {
      "importe": 600,
      "umbralUC": 10000
     },
     "ibiTipo": 0.0063
    }
   },
   "falta": "Funciona con lo que hay, pero las cuentas no cuadran del todo: en el motor la ayuda llega a 108 hogares y cuesta 64.800 €, y la subida del IBI da 51.100 €. Faltan 13.700 €. O el IBI sube al 0,638 %, o la ayuda baja a unos 470 €, o la propuesta dice de dónde sale el resto."
  },
  {
   "id": "pib-alquiler-protegido",
   "partido": "pib",
   "palanca": "viviendaProtegida",
   "titulo": "24 pisos de alquiler protegido en un solar municipal",
   "bocadillo_es": "El alquiler sube más que los sueldos. Propongo ceder un solar municipal, que vale unos 450.000 €, para 24 pisos de alquiler protegido un 40 % más baratos. Tardan dos años.",
   "bocadillo_va": "El lloguer puja més que els sous. Propose cedir un solar municipal, que val uns 450.000 €, per a 24 pisos de lloguer protegit un 40 % més barats. Tarden dos anys.",
   "respuestas": {
    "vo": "A favor de construir; que lo haga y lo gestione quien gane un concurso.",
    "aif": "Sí, si la mitad son en venta para jóvenes del pueblo.",
    "tic": "Sí, si el solar es del casco y no huerta.",
    "bif": "A favor, y que no puedan venderse nunca.",
    "sic": "A favor.",
    "lic": "Sí, si una parte es con opción a compra y el baremo valora los años de empadronamiento."
   },
   "piezas": {
    "acuerdos": {
     "viviendaProtegida": {
      "viviendas": 24
     }
    }
   },
   "falta": "Funciona con lo que hay. En el motor, ceder el suelo cuesta 450.600 € el año en que se aprueba (el 17 % del presupuesto) y no se dice cómo se paga: el ayuntamiento cierra ese año con déficit. La propuesta debería llevar su financiación, o el motor tratar el solar como un bien que ya es del ayuntamiento y deja de poder venderse."
  },
  {
   "id": "tic-placas",
   "partido": "tic",
   "palanca": "solar",
   "titulo": "Placas en el colegio y el polideportivo, y comunidad energética",
   "bocadillo_es": "El sol sale gratis y los tejados ya están hechos. Propongo placas en el colegio y el polideportivo, y compartir la luz con 40 hogares. Cuesta 208.000 € este año.",
   "bocadillo_va": "El sol ix debades i les teulades ja estan fetes. Propose plaques a l'escola i al poliesportiu, i compartir la llum amb 40 llars. Costa 208.000 € enguany.",
   "respuestas": {
    "vo": "Si se amortiza en pocos años, adelante; sin crear una empresa municipal.",
    "aif": "A favor si llega subvención y no hay que endeudarse.",
    "pib": "A favor, si los 40 hogares son los que menos renta tienen.",
    "bif": "A favor si las placas son del pueblo y no de una eléctrica.",
    "sic": "A favor: en cooperativa, como siempre se ha hecho aquí.",
    "lic": "Las placas del colegio, sí, si se amortizan; la comunidad energética, que la pague quien entre."
   },
   "piezas": {
    "acuerdos": {
     "placasKWp": 100,
     "comunidadEnergetica": {
      "kWp": 60,
      "hogares": 40
     },
     "gastos": {
      "placas": 130000,
      "comunidadEnergetica": 78000
     }
    }
   },
   "falta": "Funciona con la fase 6 (fase6.mjs), que se añadió al motor el 30/11 hacia las 19 h, mientras se escribía este dosier. Importes a 1.300 € por kW, como en ACUERDOS_AMBIENTE [EST]. El motor mete en la comunidad a los hogares con menos renta; no hay versión de socios que pagan su parte, que es la que pediría Vilanova Oberta."
  },
  {
   "id": "tic-abono",
   "partido": "tic",
   "palanca": "transporte",
   "titulo": "El ayuntamiento paga 10 € al mes del abono de tren",
   "bocadillo_es": "Cada mañana salen cientos de coches hacia València. Propongo que el ayuntamiento pague 10 € al mes del abono a quien vaya en tren.",
   "bocadillo_va": "Cada matí ixen centenars de cotxes cap a València. Propose que l'ajuntament pague 10 € al mes de l'abonament a qui vaja amb tren.",
   "respuestas": {
    "vo": "No: el tren no es municipal y lo pagarían también quienes no lo usan.",
    "aif": "Solo para estudiantes y mayores; y arreglar el aparcamiento de la estación.",
    "pib": "A favor.",
    "bif": "A favor; y gratis para jóvenes y parados.",
    "sic": "Antes hay que exigir más trenes: un abono barato sin frecuencias no sirve.",
    "lic": "Me abstengo: a quien no tiene tren a su hora y va en coche a trabajar, esta ayuda no le llega."
   },
   "piezas": {
    "noticias": [
     {
      "tipo": "abono",
      "cambioMensual": -10,
      "parteUsuarios": 0.15,
      "pagaAyto": true
     }
    ]
   },
   "falta": "Funciona con la noticia `abono` y «pagaAyto» (02/12): el ayuntamiento paga cada año 120 € por cada usuario del tren, lo mismo que se ahorran. El motor no pasa a nadie del coche al tren: la parte de usuarios es fija, así que el argumento ecologista no puede comprobarse."
  },
  {
   "id": "bif-zona-tensionada",
   "partido": "bif",
   "palanca": "zonaTensionada",
   "titulo": "Pedir la declaración de zona tensionada",
   "bocadillo_es": "A muchos vecinos les suben el alquiler al renovar más de lo que pueden pagar. Propongo pedir la zona tensionada: el alquiler nuevo no podrá superar al anterior.",
   "bocadillo_va": "A molts veïns els apugen el lloguer en renovar més del que poden pagar. Propose demanar la zona tensionada: el lloguer nou no podrà superar l'anterior.",
   "respuestas": {
    "vo": "No: habrá menos pisos en alquiler y más en venta.",
    "aif": "No: mejor rebajar el IBI al casero que alquile barato.",
    "pib": "A favor, tres años, mientras se construyen los protegidos.",
    "tic": "A favor si va con un plan para los pisos vacíos.",
    "sic": "Solo si la piden también los pueblos de al lado; si no, el problema se muda.",
    "lic": "No: el vecino que alquila un piso lo retirará. Mejor más vivienda y contratos que se cumplan."
   },
   "piezas": {
    "acuerdos": {
     "zonaTensionada": true
    }
   },
   "falta": "Funciona con lo que hay. Dos avisos: en la realidad el pleno solo la pide y la declara la Generalitat [P3, art. 18]; y el interruptor `salidaPorTope` está a 0, de modo que el motor no puede dar nunca la razón a quien teme que se retiren pisos del alquiler. Para que el debate esté abierto, convendría darle un valor con rango."
  },
  {
   "id": "bif-agua-publica",
   "partido": "bif",
   "palanca": "agua",
   "titulo": "Agua de gestión municipal con un mínimo garantizado",
   "bocadillo_es": "El agua es de todos y no debe dejar beneficio a nadie. Propongo que la gestione el ayuntamiento cuando venza el contrato, con los primeros litros garantizados.",
   "bocadillo_va": "L'aigua és de tots i no ha de deixar benefici a ningú. Propose que la gestione l'ajuntament quan vença el contracte, amb els primers litres garantits.",
   "respuestas": {
    "vo": "No: lo que importa es un buen concurso; los estudios no encuentran que una forma sea siempre más barata que la otra.",
    "aif": "Si funciona, no se toca. Me abstengo hasta ver números.",
    "pib": "Con un estudio de costes delante, sí.",
    "tic": "A favor, con tarifa por tramos.",
    "sic": "A favor si se gestiona junto con los pueblos vecinos.",
    "lic": "Me abstengo hasta ver el recibo: si baja, bien; si es solo por principio, no."
   },
   "piezas": {
    "acuerdos": {
     "aguaMunicipal": {
      "minimoLitros": 100,
      "pagaElMinimo": "presupuesto"
     }
    }
   },
   "falta": "Aplicado por Claude (01/12): pieza `aguaMunicipal` (dosier de presupuesto de Fable, § 4). 100 litros por persona y día sin cuota de consumo, pagados por la caja común: el recibo medio baja de 271 a 205 € y al ayuntamiento le cuesta unos 50.000 € al año."
  },
  {
   "id": "sic-bonos-comercio",
   "partido": "sic",
   "palanca": "comercio",
   "titulo": "Bonos para comprar en las tiendas del pueblo",
   "bocadillo_es": "Cada tienda que cierra es un poco menos de pueblo. Propongo 60.000 € en bonos: por cada 20 € que gastes en una tienda de aquí, el ayuntamiento pone 5.",
   "bocadillo_va": "Cada botiga que tanca és un poc menys de poble. Propose 60.000 € en bons: per cada 20 € que gastes en una botiga d'ací, l'ajuntament en posa 5.",
   "respuestas": {
    "vo": "Me abstengo: prefiero bajarles las tasas a todos que subvencionar ventas.",
    "aif": "A favor.",
    "pib": "A favor si el bono es mayor para las rentas bajas.",
    "tic": "A favor si entran la frutería y el horno y no el supermercado de cadena.",
    "bif": "A favor solo para tiendas pequeñas; ojo, que el bono lo aprovecha más quien más puede gastar.",
    "lic": "A favor: una tienda abierta también da seguridad a la calle."
   },
   "piezas": {
    "acuerdos": {
     "gastos": {
      "bonosComercio": 60000
     }
    },
    "noticias": [
     {
      "tipo": "clientes",
      "empresas": [
       "horno1",
       "horno2",
       "ali_carniceria",
       "ali_fruteria",
       "ali_pescaderia",
       "ali_comestibles",
       "ali_herbolario",
       "com_ferreteria",
       "com_estanco",
       "com_papeleria",
       "com_ropa",
       "com_floristeria",
       "com_optica",
       "com_peluqueria",
       "com_peluqueria2",
       "com_barberia",
       "com_estetica"
      ],
      "cambio": 0.05,
      "destino": "fuera"
     }
    ]
   },
   "falta": "Se aproxima con la noticia `clientes` (+5 % de clientela que antes compraba fuera [EST]). Falta que el efecto dure solo el año del bono y que los 60.000 € lleguen a los hogares como descuento en su compra."
  },
  {
   "id": "sic-escoleta",
   "partido": "sic",
   "palanca": "escuelaInfantil",
   "titulo": "Escuela infantil municipal: 41 plazas de 0 a 3 años",
   "bocadillo_es": "Sin escoleta, las parejas jóvenes se van a vivir a otro sitio. Propongo abrir una escuela infantil municipal: tres aulas, 41 plazas de 0 a 3 años. La plaza es gratuita, la paga la Generalitat; el ayuntamiento pone el resto.",
   "bocadillo_va": "Sense escoleta, les parelles jóvens se'n van a viure a un altre lloc. Propose obrir una escola infantil municipal: tres aules, 41 places de 0 a 3 anys. La plaça és gratuïta, la paga la Generalitat; l'ajuntament posa la resta.",
   "respuestas": {
    "vo": "Ya hay un bono para ir a una escuela privada: con eso basta, y cada familia elige centro.",
    "aif": "A favor si también se ayuda a quien cuida en casa.",
    "pib": "A favor.",
    "tic": "A favor, en un edificio que ya exista.",
    "bif": "A favor, y con el comedor a precio social.",
    "lic": "A favor, y con horario largo. La lengua, la que elijan las familias."
   },
   "piezas": {
    "acuerdos": {
     "escuelaInfantil": true
    }
   },
   "falta": "Pieza `escuelaInfantil` (escuela.mjs, 02/12): tres aulas, personal y módulo de la Generalitat con fuentes oficiales; contrata vecinos en paro. Las familias no pagan la escolarización (gratuita en la Comunitat Valenciana, Orden 14/2024), así que no ahorran cuota: ganan una plaza en el pueblo. No se modela el comedor ni que un adulto del hogar pase a trabajar (en el pueblo, todos los hogares con menores de 3 años ya tienen a sus adultos ocupados)."
  },
  {
   "id": "lic-guarda-rural",
   "partido": "lic",
   "palanca": "seguridad",
   "titulo": "Un guarda rural y cámaras en los accesos, sin subir impuestos",
   "bocadillo_es": "Hay robos en los campos y en los trasteros, y la patrulla tarda en llegar. Propongo un guarda rural y cámaras en los accesos: 45.000 € al año, sacados de cargos y publicidad.",
   "bocadillo_va": "Hi ha robatoris als camps i als trasters, i la patrulla tarda a arribar. Propose un guarda rural i càmeres als accessos: 45.000 € a l'any, trets de càrrecs i publicitat.",
   "respuestas": {
    "vo": "De acuerdo si antes vemos cuántos robos hay; y mejor compartir el guarda con los pueblos vecinos, que sale más barato.",
    "aif": "A favor: a quien le roban la cosecha no le sirve una patrulla que llega una hora después.",
    "pib": "Seguridad, sí; pero diga qué 45.000 € recorta: de esas partidas cobran también la banda y el club de fútbol.",
    "tic": "Me abstengo: antes que cámaras, alumbrado y caminos cuidados; y grabar la vía pública necesita autorización.",
    "bif": "No con recortes a ciegas. Miremos las denuncias: si no han subido, este dinero hace más falta en empleo y vivienda.",
    "sic": "A favor del guarda rural, que aquí siempre lo hubo; las cámaras, solo donde las pidan los regantes."
   },
   "piezas": {
    "acuerdos": {
     "gastos": {
      "guardaRuralYCamaras": 45000,
      "ajusteGasto": -45000
     }
    }
   },
   "falta": "Funciona con lo que hay: el motor suma 45.000 € de gasto y resta otros 45.000 €; el saldo no cambia (comprobado con pueblo.json). Importes [EST]. El motor no tiene robos ni ningún indicador de seguridad, así que no puede decir si la medida sirve: haría falta, como mínimo, un dato fijo en la ficha del pueblo (denuncias al año) para comparar el coste con el problema. Igual que en vo-bajar-ibi, no se ve qué empeora al recortar. Palanca nueva: «seguridad» no está entre las doce."
  },
  {
   "id": "pib-ayuda-paro",
   "partido": "pib",
   "palanca": "ayudasSociales",
   "titulo": "Ayuda de 900 € este año a los hogares con menos renta",
   "bocadillo_es": "Con la crisis hay familias del pueblo que se han quedado sin ningún sueldo. Propongo una ayuda de 900 € este año para los hogares con menos renta, pagada con el ahorro que el ayuntamiento tiene en el banco.",
   "bocadillo_va": "Amb la crisi hi ha famílies del poble que s'han quedat sense cap sou. Propose una ajuda de 900 € enguany per a les llars amb menys renda, pagada amb l'estalvi que l'ajuntament té al banc.",
   "respuestas": {
    "vo": "Una ayuda directa y temporal, bien; pero que no se convierta en un gasto fijo que acaben pagando los hijos.",
    "aif": "Mejor que la reparta servicios sociales caso a caso, empezando por las familias con hijos y los mayores solos.",
    "tic": "A favor; y que una parte sirva para bajar la factura de la luz de esas casas.",
    "bif": "A favor, y que llegue sola, sin papeleo: quien está en paro no puede perder meses en ventanillas.",
    "sic": "Sí, pero gestionada por los servicios sociales del pueblo, que conocen cada caso.",
    "lic": "Ayudar a quien lo pasa mal, sí: por un tiempo, con seguimiento y con las mismas reglas para todos los empadronados."
   },
   "piezas": {
    "acuerdos": {
     "ayuda": {
      "importe": 900,
      "umbralUC": 9000
     }
    }
   },
   "falta": "(08/12) Se paga con la tesorería del ayuntamiento: el saldo del año empeora en lo que cueste. Umbral de renta por unidad de consumo [EST]."
  },
{
   "id": "vo-recortar-gasto",
   "partido": "vo",
   "palanca": "serviciosPublicos",
   "titulo": "Recortar 80.000 € de gasto sin subir impuestos",
   "bocadillo_es": "Si entra menos dinero, hay que gastar menos, como hace cualquier familia. Propongo recortar 80.000 € en publicidad, cargos de confianza y contratos que se pueden renegociar, sin subir ningún impuesto.",
   "bocadillo_va": "Si entren menys diners, cal gastar menys, com fa qualsevol família. Propose retallar 80.000 € en publicitat, càrrecs de confiança i contractes que es poden renegociar, sense apujar cap impost.",
   "respuestas": {
    "aif": "A favor: no gastar más de lo que entra es lo que haría cualquier casa del pueblo.",
    "pib": "Revisar contratos, sí; pero si el recorte toca la limpieza o la biblioteca, lo pagan quienes menos tienen.",
    "tic": "Depende de dónde se recorte: cambiar el alumbrado por uno eficiente ahorra; cerrar servicios, no.",
    "bif": "En contra: detrás de cada contrato que se recorta hay un sueldo de alguien del pueblo.",
    "sic": "Antes de recortar, compartir servicios con los pueblos vecinos; y que no paguen la banda ni las fiestas.",
    "lic": "A favor: primero los cargos y la publicidad, y después lo demás."
   },
   "piezas": {
    "acuerdos": {
     "gastos": {
      "ajusteGasto": -80000
     }
    }
   },
   "falta": "(08/12) El motor resta 80.000 € de gasto del año; no sabe qué servicio se deja de dar ni a quién afecta."
  },
{
   "id": "pib-subir-ibi",
   "partido": "pib",
   "palanca": "ibi",
   "inversa": true,
   "titulo": "Subir el IBI del 0,60 % al 0,66 % para mantener los servicios",
   "bocadillo_es": "Con menos dinero del Estado, o subimos un poco el IBI o cerramos servicios. Propongo pasar del 0,60 al 0,66 %: unos 35 € al año por casa, y mantenemos la limpieza, la biblioteca y las ayudas.",
   "bocadillo_va": "Amb menys diners de l'Estat, o apugem una mica l'IBI o tanquem serveis. Propose passar del 0,60 al 0,66 %: uns 35 € a l'any per casa, i mantenim la neteja, la biblioteca i les ajudes.",
   "respuestas": {
    "vo": "En contra: el dinero rinde más en el bolsillo de quien lo gana; antes hay que gastar mejor.",
    "aif": "En contra: la casa es el ahorro de toda una vida; que se ajuste el ayuntamiento antes que las familias.",
    "tic": "Mejor un recargo a los pisos vacíos de quien tiene muchos que subirlo a todos por igual.",
    "bif": "A favor de mantener los servicios; y que pague más quien tiene cuatro o más pisos.",
    "sic": "Ni subir ni bajar a ciegas: primero, reclamar a la Generalitat y al Estado lo que nos toca.",
    "lic": "En contra: el IBI se paga aunque el año haya ido mal; recortad cargos antes."
   },
   "piezas": {
    "acuerdos": {
     "ibiTipo": 0.0066
    }
   },
   "falta": "(08/12) Unos 35 € por casa: el doble de lo que calcula pib-ayuda-600 para 0,03 puntos [CÁLC aproximado]. La propuesta va en contra de la palanca «Bajar el tipo del IBI» (inversa): quien está a favor de bajarlo vota en contra."
  },
{
   "id": "tic-bono-energia",
   "partido": "tic",
   "palanca": "ayudasSociales",
   "titulo": "250 € para la factura de la luz y el gas a los hogares con menos renta",
   "bocadillo_es": "Este invierno hay vecinos que tendrán que elegir entre comer o calentarse. Propongo 250 € para la factura de los hogares con menos renta, y el año que viene, aislar sus casas para que gasten menos.",
   "bocadillo_va": "Este hivern hi ha veïns que hauran de triar entre menjar o escalfar-se. Propose 250 € per a la factura de les llars amb menys renda i, l'any que ve, aïllar les seues cases perquè gasten menys.",
   "respuestas": {
    "vo": "Mejor una ayuda sencilla y temporal que diez programas; pero que se pague recortando otro gasto.",
    "aif": "Que llegue primero a los mayores solos y a las familias con hijos, a través de servicios sociales.",
    "pib": "A favor: nadie del pueblo debería pasar frío en su casa.",
    "bif": "A favor, y que el año que viene la energía sea del pueblo, con placas y una cooperativa.",
    "sic": "Sí, si la reparten los servicios sociales, que conocen cada caso.",
    "lic": "Por un tiempo y con seguimiento, sí; que no se convierta en una paga para siempre."
   },
   "piezas": {
    "acuerdos": {
     "ayuda": {
      "importe": 250,
      "umbralUC": 10000
     }
    }
   },
   "falta": "(08/12) El motor la trata como una ayuda municipal de 250 € (no sabe en qué se gasta). El aislamiento del año siguiente no está en el motor."
  }
 ]
};
