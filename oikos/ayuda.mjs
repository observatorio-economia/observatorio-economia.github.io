// Oikos 2 · textos de ayuda: guías del alumno y del docente, ayuda del momento, el panel explicado, atajos, recorrido
// de primeros pasos y glosario. Solo texto: la lógica está en index.html. Se puede editar sin tocar el juego.
// Formato de las guías: secciones { t: título, p: [párrafo | { lista: [...] } | { pasos: [...] } | { nota: "..." }] }.

export const GUIA_ALUMNO = [
  { t: "Qué es Oikos", p: [
    "Oikos es un pueblo de l'Horta, Vilanova de l'Horta, con 1.000 hogares, 48 empresas y comercios, un ayuntamiento y un banco. Las cifras del año 1 son las de 2025 y salen de fuentes oficiales (INE, Generalitat, Banco de España…). Desde ahí, un modelo de ordenador calcula qué pasa cada año.",
    "Cada alumno sigue un hogar del pueblo durante todo el curso. No es tu familia: es una familia inventada, pero con los ingresos, los gastos y la vivienda que tienen familias así en la realidad. Lo que pasa en el pueblo le afecta, y lo que pasa en el pueblo sale de lo que hacen los 1.000 hogares, las empresas, el ayuntamiento y lo que llega de fuera.",
    "La clase forma el pleno del ayuntamiento: votáis el gobierno del pueblo y las propuestas de los partidos. Lo que aprobáis cambia el pueblo de verdad (dentro del juego).",
  ]},
  { t: "Cómo entrar en la partida", p: [
    { pasos: [
      "Con el móvil: escanea el código QR que sale en el proyector.",
      "Con el portátil: entra en la dirección que sale en el proyector (…/oikos/) y escribe el código de la partida, cinco letras.",
      "Escribe tu número de lista y pulsa «Entrar». Tu número decide qué hogar sigues: usa siempre el mismo y nunca el de otra persona.",
      "Puede tardar hasta 30 segundos en conectar. Cuando lo hace, ves el nombre de tu hogar y su dirección.",
    ]},
    "Si recargas la página o se te apaga la pantalla, vuelves a entrar solo con el mismo número.",
  ]},
  { t: "Tu pantalla", p: [
    { lista: [
      "«Mi partida» (abajo): lo que toca hacer ahora. Si estás mirando otra cosa y llega algo nuevo, el botón avisa: «hay novedades».",
      "Algunas herramientas y datos se abren a lo largo del curso, a medida que los trabajéis en clase.",
      "«Mi hogar»: la ficha de tu hogar, con sus ingresos, impuestos, vivienda, gastos y ahorro. Desde la ficha, «← Volver a mi partida».",
      "«Datos»: las cifras del pueblo, de los hogares, de las empresas, del ayuntamiento, del banco y del exterior, año a año.",
      "La maqueta: puedes moverla con el dedo o el ratón, acercarte y pulsar casas, comercios y edificios para ver su ficha. El botón ⌂ te lleva a tu casa.",
      "«?»: esta ayuda. Te dice qué pasa en cada momento y te explica cada botón.",
    ]},
  ]},
  { t: "Un año en Oikos", p: [
    "Cada año tiene cuatro fases, y las marca el docente desde el proyector:",
    { pasos: [
      "El hecho. Lee el diario. El docente pasa el año y el cierre enseña las dos cifras del hecho, con el hecho y sin él. Apunta la cifra en tu hoja.",
      "En tu casa (o en la empresa, o en el ayuntamiento). Primero, «El año pasado, un año después»: ¿qué queda del hecho del año pasado? Apúntalo en la casilla 5 de la fila del año pasado. Después, tu ficha: qué le ha cambiado este año y de dónde viene.",
      "La causa. «El reto de hoy» abre la herramienta del hecho de este año. En tu hoja, la cadena en dos o tres pasos.",
      "El contraste. El dato real del diario: una cosa igual y una distinta entre Vilanova y la realidad. A veces, después, una segunda herramienta: «Antes y después» o un experimento.",
    ]},
    "Desde la SA 7 la clase elige el pleno y vota sus propuestas una vez por SA, en su último año de clase. Antes, el pleno no cambia nada del pueblo.",
  ]},
  { t: "Cómo votar", p: [
    "Elecciones. Hay siete candidaturas y once concejales. Debajo de cada nombre ves su familia política y quién encabeza la lista; en el proyector, lo que defiende cada una. Pulsa la tuya. Verás «Voto enviado» y puedes cambiarlo hasta que el docente cierre la votación. Los concejales se reparten con la ley D'Hondt, como en los ayuntamientos de verdad, y la candidatura que no llega al 5 % de los votos se queda sin concejales.",
    "El pleno. Cada propuesta tiene tres botones: sí, no y abstención. Debajo de cada una, el modelo te dice cuánto le cambiaría a tu hogar al año si solo se aprobara esa: es una ayuda para pensar, no te dice qué votar. Puedes votar algo que no le conviene a tu hogar porque crees que es bueno para el pueblo, o al revés.",
    "Tu voto cuenta dentro de tu grupo: los concejales de cada grupo votan lo que decide la mayoría de sus votantes de la clase. Se aprueba lo que tiene más síes que noes. Si dos propuestas cambian lo mismo, se avisa antes de votar y solo se aplica la que tenga más síes.",
    { nota: "Después de votar verás el resultado: qué se ha aprobado, con cuántos votos, y qué votaste tú." },
  ]},
  { t: "Cómo leer la ficha de tu hogar", p: [
    { lista: [
      "Ingresos brutos: todo lo que entra en casa antes de impuestos (sueldos, pensiones, prestaciones).",
      "Cotizaciones e IRPF: lo que se paga a la Seguridad Social y a Hacienda. Lo que queda es la renta neta.",
      "Vivienda: el alquiler o la cuota de la hipoteca. Si la hipoteca es variable, la cuota cambia con el euríbor.",
      "Lo que paga al ayuntamiento: el IBI (si la casa es suya), la tasa de la basura y el impuesto del coche.",
      "Gasto: comida, energía, transporte, bares y lo demás. Lo básico es lo que no se puede dejar de pagar.",
      "Ahorro: lo que sobra al final del año. Si es negativo, el hogar ha tenido que tirar de ahorros.",
      "Quiénes son: cada persona, con su nombre, su edad, lo que hace y las horas al día de trabajo de casa y de cuidados. Debajo, qué ha hecho cada una año a año (trabajar en el pueblo o fuera, y en qué rama; el paro; estudiar; la jubilación).",
    ]},
  ]},
  { t: "Las gasolineras (cuando toque)", p: [
    "En algunas sesiones jugaréis por equipos a llevar una gasolinera. Cada ronda, cada equipo pone un precio: el más barato se lleva más clientes, y si los dos ponéis un precio alto, ganáis más los dos.",
    { pasos: [
      "Elegid vuestra gasolinera (el docente os dice cuál).",
      "Si queréis, proponed un pacto a la otra gasolinera: «1. ¿Proponéis un pacto?». Nadie os obliga a cumplirlo.",
      "Elegid el precio de la ronda: «2. Vuestro precio». Queda marcado y podéis cambiarlo hasta que el docente resuelva la ronda.",
      "Si hay pacto y la CNMC vigila, podéis confesarlo: quien confiesa primero no paga multa.",
    ]},
    "Pactar precios es ilegal en la realidad. La CNMC (Comisión Nacional de los Mercados y la Competencia) investiga y multa los pactos.",
  ]},
  { t: "Buscar datos: el Observatorio", p: [
    "El Observatorio de Economía es la oficina de datos del pueblo (el edificio de la Calle Mayor). Desde ahí, o con la tecla «/», puedes:",
    { lista: [
      "Buscar un dato, una herramienta o un lugar: escribe «paro», «alquiler», «IBI», «euríbor», «LABORA» o el nombre de una empresa o de una familia y verás su valor, cuánto ha cambiado y cómo ha ido año a año, o la herramienta o el lugar que lo estudia.",
      "Lo que más ha cambiado en el año sale en el cierre de cada año, con las cifras clave.",
      "Los lugares del pueblo con rótulo (el ayuntamiento, el banco, LABORA, la Societat Musical, el supermercado, la fábrica, el proveedor de la Ford) tienen en su ficha el recuadro «Aquí se estudia»: las herramientas que se abren desde ese sitio.",
      "Comparar dos años.",
      "«¿Por qué ha pasado?»: la cadena del año, de la noticia a las empresas, el trabajo, los hogares y el comercio, y de dónde viene el cambio de tu hogar.",
      "«Laboratorio: ¿y si…?»: cambia una sola cosa (una propuesta, una noticia, el IBI) y mira qué habría pasado, sin tocar la partida. Debajo de cada propuesta del pleno tienes «Probar en el laboratorio».",
      "«Taller de gráficos» (en el Observatorio y en «Datos»): elige una pregunta (¿cómo cambia con los años?, ¿cuál cambia más?, ¿van juntos?, ¿cómo se reparte entre los hogares?) y unos datos del pueblo. El taller dibuja el gráfico. Escribe primero lo que ves y después compáralo con la lectura del programa. Cada gráfico trae una idea de estadística explicada (índice, tasa de variación, media y mediana, correlación…). Puedes guardar tus gráficos y descargarlos como imagen.",
      "«El flujo del año» (en el Observatorio y en «Datos»): el flujo circular de la renta del libro, con los euros que mueve el pueblo en un año. Primero las familias, las empresas y los dos mercados (el de bienes y servicios y el de factores); después, el sector público en el centro. El dinero va en un sentido y los bienes y el trabajo, en el otro (flechas finas). El lazo de trazos sobre las familias es el trabajo de casa y de cuidados: no pasa por ningún mercado ni lleva euros. Toca una flecha para ver de qué pagos está hecha. «El pueblo abierto» añade lo que el libro no dibuja: lo que entra y sale del pueblo, y el banco. «Leído como reproducción» enseña qué parte de lo que venden las empresas hay que reponer y quién se queda lo que sobra. Con «¿Y si el año que viene llega…?» ves qué flechas engordan o adelgazan con una noticia.",
      "«La frontera del pueblo» (en el Observatorio y en «Datos»): elige dos sectores del pueblo (la huerta y la fábrica, los bares y la residencia, dos fábricas…) y reparte entre ellos a las personas que hoy trabajan en los dos. La curva dice cuánto pueden producir a la vez. Mira cuánto cuesta cada unidad de uno en el otro (el coste de oportunidad), qué pasa cuando un sector llega al tope de su tierra, sus máquinas o sus locales, y dónde queda el punto con personas sin trabajo. La tabla te deja construirla tú en papel. «La relación entre los dos sectores» dice también cuántas horas de trabajo pide cada unidad.",
      "«¿Conviene a todas?» (en el Observatorio, en «Datos» y al final de «¿Por qué ha pasado?»): a cada empresa le conviene bajar los sueldos, porque le bajan los costes. Elige una empresa y mira qué pasa el año que viene si los baja ella sola, si los bajan todas las del pueblo y si los bajan también las de la comarca. Compara quién gana y quién pierde en cada caso.",
      "«De cada 100 € de comida» (en el Observatorio y en «Datos»): quién se queda cada euro de la comida que compras: el campo, la industria, la central de la cadena y la tienda, y lo que gana cada uno sobre lo que vende. Compara cada año con el anterior (también el año 1): cuando sube la comida, mira qué eslabón pasa la subida al siguiente y cuál se la come.",
      "«La bolsa y la tienda» (desde la SA 5): la bolsa y los fondos de los hogares, lo que gastan las familias, lo que presta el banco, los precios, las ventas de las tiendas y los bares y el paro, en fila: a quién le toca una caída de la bolsa y de dónde viene la caída del empleo del año siguiente.",
      "«Antes y después» (desde la SA 2): los hechos de la SA, desde dos años antes hasta hoy, con el mismo pueblo calculado otra vez sin ellos. ¿Cuándo se separan las dos líneas? ¿Vuelven a juntarse? Se abre al cerrar las SA 2, 3, 4, 5, 6 y 10.",
      "Tres vueltas a un hecho: «La fábrica, cinco años después» (SA 6), «El recorte, tres años después» (SA 8) y «Los tipos, un año después» (SA 9). Muchos efectos tardan en verse o cambian de signo: un año no basta.",
      "«Política fiscal» (en el Observatorio y en «Datos», en la situación de aprendizaje de política económica): la deuda del Estado, de la Generalitat y del ayuntamiento, la prima de riesgo y cómo están los servicios. Aquí el docente apunta lo que vota la clase como Congreso, como Corts y como Consejo de la Unión Europea (el respaldo del Banco Central Europeo y la deuda común). Vale cada año hasta que se cambie.",
      "«¿Y si recortan todos?» (en el Observatorio y en «Política fiscal»): el mismo recorte del Estado, en tres casos: sin recorte, si recorta uno solo y si recortan todos los gobiernos a la vez. Compara la deuda, el paro del pueblo y el consumo de las familias al cabo de cuatro años. La paradoja de la austeridad.",
      "«Más allá de la renta» (en el Observatorio, desde la SA 5): el bienestar del pueblo en partes (renta, empleo, pobreza, sanidad, escuela, vivienda y aire) frente al año 1, y aparte lo que se produce por persona.",
      "«Trabajo sin contrato» (desde la SA 7): quién trabaja sin contrato, lo que el Estado deja de ingresar y los repartidores de las plataformas. Noticias: la Inspección de Trabajo, más trabajo sin contrato en la crisis, la plataforma de reparto y la ley rider.",
      "«Quién llega al pueblo» y «La línea que se va» (desde la SA 9): de dónde llegan las familias nuevas y en qué trabajan; y el proveedor de la Ford que se lleva una línea a Tánger: su plantilla, sus cuentas y el sueldo de allí frente al de aquí. Noticias: la regularización y el proveedor de la Ford que se lleva una línea a Tánger.",
      "«Seguros y ahorro» (desde la SA 10): seguros de hogar, salud y vida, fondos y bolsa, criptomonedas y estafas. Noticias: se desborda el barranco del Carraixet, la bolsa se hunde o sube, estafas por internet, criptomonedas de moda y su hundimiento. En la ficha del hogar se ve si tiene seguro, fondos o trabajo sin contrato.",
      "Consultar el glosario: qué significa cada palabra.",
    ]},
  ]},
  { t: "Tu cuaderno", p: [
    "En «Mi partida», «Mi cuaderno» recoge tu hogar año a año, lo que votaste y dos preguntas por año: qué le ha pasado a tu hogar y por qué, y qué votaste y por qué.",
    "Lo que escribes se guarda en tu dispositivo: usa siempre el mismo. Al final, «Imprimir o guardar en PDF» o «Descargar» para entregarlo.",
  ]},
  { t: "Consejos", p: [
    { lista: [
      "Cuando toque votar (desde la SA 7), mira tu ficha y la cifra de debajo de cada propuesta. Después, mira también el pueblo: a veces lo que es bueno para un hogar no lo es para todos.",
      "Anota cada año tres cifras de tu hogar, al mes: renta neta, vivienda y lo que le queda después de la vivienda y lo básico. Es la cifra de tu panel y del cuaderno. Al final del curso verás su historia.",
      "Cada fase te pide una respuesta corta antes de «Listo»: la cifra del hecho, dos cifras de tu casa, la cadena de causas y una cosa igual y una distinta en la realidad. No se corrige en pantalla: se comenta en clase.",
      "Pregunta siempre por qué: si sube el paro, ¿qué empresa ha despedido? Si suben los precios, ¿qué ha subido?",
      "El modelo es una simplificación: sirve para pensar, no para adivinar el futuro.",
    ]},
  ]},
  { t: "Si algo falla", p: [
    { lista: [
      "No ves lo que toca: pulsa «Mi partida».",
      "«No encuentro la partida»: revisa el código del proyector y que el docente haya conectado la clase.",
      "Se queda en «Conectando…»: espera 30 segundos; si no entra, recarga la página.",
      "Has entrado con un número que no es el tuyo: recarga, borra el número y escribe el tuyo.",
      "La pantalla se ve en blanco o muy lenta: cierra otras pestañas y avisa al docente.",
    ]},
  ]},
];

export const GUIA_DOCENTE = [
  { t: "Oikos 2 en un minuto", p: [
    "Vilanova de l'Horta es un pueblo de 1.000 hogares, 48 empresas y comercios, un ayuntamiento y un banco. El año 1 son las cifras de 2025 (INE, Generalitat, Catastro, Banco de España, CONPREL…). Cada año entra una noticia del guion, el pleno de la clase vota y el motor calcula el año siguiente. Todo lo que se ve (fichas, datos, maqueta) sale del motor, y las cuentas cuadran: lo que paga uno lo cobra otro.",
    "Cada alumno sigue un hogar durante el curso. El reparto depende del número de alumnos y del curso y grupo: con los mismos datos, a cada número le toca siempre el mismo hogar.",
  ]},
  { t: "Antes de la primera sesión", p: [
    { pasos: [
      "Abre …/oikos/#docente en el ordenador del proyector, entra con tu usuario y tu clave (los de la web del Observatorio) y guárdalo en favoritos. Sin «#docente», la página muestra la entrada del alumnado.",
      "En la portada, «Docente: configurar la clase»: número de alumnos, curso y grupo, y tu número para la vista de prueba. Pulsa «Aplicar».",
      "En el panel del docente (a la izquierda), elige el guion: la noticia de cada año.",
      "Debajo, elige la situación de aprendizaje en la que estáis. Decide qué ve el alumnado en su dispositivo: cada herramienta se abre cuando la SA ha trabajado sus saberes (en la SA 1, la noticia y el hogar; en la SA 2, cuánto le cambia a su hogar cada propuesta; en la SA 3, el laboratorio y las empresas; en la SA 6, el paro y la pobreza; en la SA 7, los impuestos y el ayuntamiento; en la SA 8, el banco y la inflación; en la SA 9, el exterior; en la SA 10, las hipotecas). Tu proyector lo ve todo. «Todo abierto» quita el límite.",
      "Pulsa «Ensayo rápido ▸▸»: el pueblo juega solo los años que quedan, con votos simulados, y ves la tabla de cada año y cómo acabaría cada hogar. No cambia la partida.",
      "El calendario del pueblo no tiene que ir al ritmo de las sesiones. Si la SA necesita un año concreto (la crisis de 2008, la subida de tipos de 2022), abre «Motor del pueblo» y pulsa «Empezar ahí»: el pueblo vive solo los años reales de antes y el guion empieza en ese año. Durante el curso, «Avanzar ▸▸» pasa varios años de golpe, con las noticias del guion y sin pleno. Con «Capítulos» cada SA puede tener su propia partida y se pasa de una a otra sin perder ninguna.",
      "Prueba la conexión con tu móvil: «Conectar la clase», escanea el QR y entra con un número cualquiera.",
    ]},
    { nota: "Funciona en Chrome, Edge o Firefox actualizados. El ordenador del proyector necesita WebGL para la maqueta (casi todos lo tienen). La clase conectada necesita internet para que los dispositivos se encuentren." },
  ]},
  { t: "Conectar la clase", p: [
    "«Conectar la clase» abre una ventana con el código QR, la dirección y el código de la partida (cinco letras). Con móvil, el alumnado escanea el QR; con portátil, entra en la dirección y escribe el código y su número de lista.",
    "El cartel de arriba cuenta cuántos han entrado y tiene un botón «QR» para volver a abrir la ventana. «Copiar el enlace» copia la dirección con el código, para Aules o el correo.",
    "Si alguien no conecta: que revise el código y espere hasta 30 segundos; si no, que recargue. Si nadie conecta, es probable que la red del centro bloquee la conexión entre dispositivos: el juego sigue funcionando en el proyector. Entonces se vota a mano alzada: sin dispositivos conectados, las ventanas de las elecciones y del pleno enseñan directamente dónde escribir cuántos votan cada candidatura y qué decide cada grupo en cada propuesta. El juego no vota por la clase: sin votos no cuenta. «Simular los votos» es solo para que el docente pruebe el juego. Si solo se conectan algunos, los votos a mano alzada de los demás se suman a los de los dispositivos; y si han votado menos de la mitad, el juego avisa antes de contar.",
  ]},
  { t: "Un año de juego, paso a paso", p: [
    "«Siguiente ▸» (abajo o en el panel) avanza. Cada año tiene cuatro fases; desde la SA 7, una quinta, el pleno, en el último año de clase de cada SA:",
    { pasos: [
      "El hecho. El periódico del año: léelo en voz alta. Después, «Pasar el año»: el cierre enseña las dos cifras del hecho, con el hecho y sin él («Con el hecho y sin él»), y la casa testigo. Lo demás va plegado en «Más cifras del año».",
      "En tu casa (en la SA 7, el ayuntamiento; en la SA 9, la empresa). Primero se abre «El año pasado, un año después»: las cifras del hecho anterior un año más tarde, con y sin él. En la SA 8 (año 16) y la SA 9 (año 17), una vuelta a un hecho de otra SA. «Seguir ▸» lleva a las casas de la clase.",
      "La causa. Se abre la herramienta del hecho de este año («El reto de hoy»; se puede cambiar en el panel, solo para este año).",
      "El contraste. El dato real del diario. Después, «Y ahora: …» abre la segunda herramienta: «Antes y después» al cerrar las SA 2, 3, 4, 5, 6 y 10, o un experimento.",
      "El pleno (desde la SA 7, una vez por SA). El primer pleno trae elecciones: siete candidaturas, once concejales, ley D'Hondt con barrera del 5 %. Tres propuestas; se aprueba con más síes que noes; lo aprobado entra el año siguiente. Lo ya aprobado no vuelve. Antes de la SA 7 no hay pleno de fondo: nada cambia el pueblo además del hecho.",
    ]},
    "Si pulsas «Siguiente» con el pleno a medias, el juego pregunta antes de calcular el año sin pleno. «Volver al pleno» deja todo como estaba.",
    "Con cuidado: las casas se reparten por número y a algún alumno le puede tocar una casa que lo pasa mal (paro, sin ahorros), quizá parecida a la suya. No hace falta preguntar: en el panel, «Cambiar la casa de un alumno» le da otra sin explicaciones. Al comentar una casa en el proyector, hablad de la casa del pueblo, no del alumno.",
    "El curso de 1.º (guion «curso», el de partida): 19 años del pueblo escritos desde las situaciones de aprendizaje, uno o dos por SA. El panel dice de qué SA es cada año, la noticia que toca y lo que va de fondo.",
    "Antes de cada año, el panel avisa si la noticia no encaja con el pueblo de hoy (por ejemplo, una empresa que ya cerró) y pone sus cifras sobre el pueblo de hoy: «el euríbor sube un punto» lo sube un punto desde donde esté.",
    "«Años de clase en calma»: los años que juega la clase van sin las sacudidas del azar, para que lo que se ve sea lo que hace la noticia. Está marcado de partida.",
    "La maqueta sigue al motor año a año: coches en el aparcamiento del polígono (las plantillas), camiones en los muelles (las ventas), vapor en la chimenea de la fábrica (cuánto se usa), gente en la plaza (lo que se gasta en el pueblo), mayores en los bancos y niños en el patio (las edades), persianas bajadas en el colegio (alumnos de menos), baches y fachadas sucias (el mantenimiento de lo público), la cesta de la semana en el súper (el precio de la comida), placas solares, naranjas en los árboles (la cosecha), repartidores en bici, puertas metálicas en las viviendas del banco y ventanas apagadas de noche si hay pisos vacíos. Cada cosa tiene su ficha con la cifra del motor. La luz va con el mes del año: en invierno, el sol más bajo.",
    "«Ver en la maqueta los daños de una inundación»: si un año el guion trae una inundación, la maqueta enseña las casas afectadas (barro en la fachada, un contenedor con muebles, las calles mojadas). Está apagado de partida: tras la DANA de 2024 puede tocar de cerca a alguien de la clase. Las cifras del año salen igual.",
    "«Avanzar ▸▸» tiene dos modos: «Años de paso» (sin noticias; el guion espera) y «Con las noticias del guion, sin pleno».",
    "«Comprobar el curso» juega el curso entero en una copia y dice año a año qué mueve cada noticia y si algo no encaja. «Volver atrás» rehace la partida hasta un año cerrado; la partida de ahora se guarda antes como capítulo.",
    "Hasta la SA 7 el pleno vota solo, según el ideario de cada grupo, y lo aprobado sale en el diario del año siguiente. Desde la SA 7 hay una quinta fase, «El pleno»: el primer año, con elecciones; lo que aprueba se aplica el año siguiente. En la SA 4 la zona tensionada se estudia sin aplicarla; en «Preparar la partida» se puede aplicar.",
    "Con la clase conectada, «Cerrar la votación» pide pulsar otra vez si faltan votos. Mientras está abierta, cada alumno ve debajo de cada propuesta cuánto le cambiaría a su hogar, y el hemiciclo del proyector se va llenando con lo que decide cada grupo.",
    "El año se calcula en la fase 1, con «Pasar el año», después de leer el diario. Cada fase pide a cada alumno una respuesta corta; «Respuestas» las enseña sin nombres para la puesta en común. En el contraste, «¿Y si lo hicieran todas las casas?» repite el año como si las 1.000 casas hubieran decidido lo mismo.",
    "En la fase 2, el proyector enseña «Las casas de la clase»: una fila por casa, con el número de alumno y el apellido de la casa (nunca el nombre), y lo que la noticia le cambia a cada una. Se ordena pulsando una columna. La casa testigo es la de la clase a la que más le toca el hecho; si no le toca a ninguna, una casa del pueblo. También la ve el alumnado en su dispositivo. La decisión de la casa se abre en las SA 1, 2, 4 (el alquiler, solo para las casas de alquiler), 6 (el empleo, solo si alguien de la casa está en paro), 8 y 10.",
    "El periódico de cada año lleva una foto de la maqueta y los titulares del año anterior: lo que aprobó el pleno, las elecciones, las gasolineras y los cambios más grandes del pueblo (paro, cierres, pobreza, alquiler, precios, ayuntamiento).",
    "Al cerrar el año, la cámara recorre el pueblo por los cambios más grandes (una empresa que cierra o despide, la cola de la oficina de empleo, el polígono, el ayuntamiento), con una etiqueta en cada sitio. Después sale el resumen. «Ver el resumen ▸» o Esc lo saltan; en el panel se puede apagar. En pantallas anchas, la noticia, el pleno y el hogar se abren a la derecha y el pueblo se sigue viendo.",
    { nota: "El resultado de las elecciones se mantiene los años siguientes. Para repetirlas, usa «Repetir las elecciones» en el resultado del pleno." },
  ]},
  { t: "En el proyector", p: [
    { lista: [
      "Tecla P o botón «Proyector»: esconde el panel y los controles del docente. P otra vez para volver.",
      "En el proyector, «→» o la barra espaciadora avanzan al paso siguiente.",
      "Botón «A» de la maqueta: letra grande para el fondo de la clase.",
      "Botones de la maqueta: + y − acercan y alejan, ⟲ enseña todo el pueblo, ⌂ va a la casa de tu número, ☾ hace de noche.",
    ]},
  ]},
  { t: "Guardar y seguir otro día", p: [
    "La partida se guarda sola en este navegador cada vez que se cierra un año y cuando se elige el pleno. Al abrir el juego, la portada ofrece «Seguir la partida» o «Empezar de nuevo» (la anterior se guarda aparte por si acaso).",
    "Para seguir en otro ordenador, en el panel, «Partida → Descargar» guarda un archivo pequeño; en el otro ordenador, «Partida → Cargar archivo». El motor rehace los años y sale exactamente el mismo pueblo.",
    "La partida guarda también su código: al seguirla otro día, la clase entra con el mismo código y cada alumno encuentra su cuaderno en su dispositivo.",
    { nota: "Consejo: descarga la partida al acabar cada sesión y guárdala en tu carpeta del curso." },
  ]},
  { t: "Las gasolineras", p: [
    "«Gasolineras» (en el panel) abre el juego de mercados: dos gasolineras por carretera, rondas de precios, pactos y la CNMC. Cada equipo decide desde su dispositivo; quien no decide, lo hace el ordenador. El dado de la CNMC se tira en pantalla. Al acabar, lo que ha pasado (precios, beneficios y multas) entra en el pueblo el año siguiente.",
  ]},
  { t: "Datos y Observatorio", p: [
    { lista: [
      "«Datos»: siete pestañas (el pueblo, hogares, empresas, ayuntamiento, banco, exterior, datos y modelo), con series año a año y tablas que se pueden copiar.",
      "La maqueta: cada casa, finca, comercio y edificio tiene su ficha.",
      "El edificio del Observatorio (o la tecla «/»): buscar un dato, una herramienta o un lugar, «¿Por qué ha pasado?» (la cadena de causas del año), el laboratorio «¿y si…?», comparar dos años, la memoria del pueblo, el glosario y descargar las series para una hoja de cálculo.",
    ]},
  ]},
  { t: "El pueblo se mueve solo (motor dinámico)", p: [
    "El pueblo no se queda quieto cuando no hay noticias. La comarca, donde trabaja la mayoría de los vecinos, tiene años buenos y malos. Las empresas cambian de técnica cuando les sale más barato producir de otra forma, y el precio del cartón gira alrededor de su precio normal. El proveedor de la Ford renueva su contrato o lo pierde en un concurso. La gente cumple años, se jubila, acaba de estudiar, nace, muere y llega de fuera, si encuentra piso. Todo es determinista: con las mismas noticias y acuerdos sale siempre el mismo pueblo.",
    { lista: [
      "«Motor del pueblo» (en el panel): el motor dinámico se puede apagar. «El tiempo de fuera» puede ser inventado (siempre igual) o la historia real de la Comunitat Valenciana entre 2006 y 2025: el año 1 es 2005, el 2 es 2006, y el paro de la comarca, el euríbor, el crédito, las hipotecas firmadas, los tipos de los depósitos, los sueldos públicos (el recorte de 2010) y la población son los de cada año. «Fuerza del trabajo» es la parte de la productividad que llega al salario (SA 6). «El mundo» es el escenario de la energía y los recursos (modelo MEDEAS): «Como hasta ahora», con el petróleo que se agota y se encarece, o «Transición rápida», con más renovables; en la historia real, los precios de la energía de cada año. Sus cifras están en la estación de clima. Al aplicar, la partida se rehace desde el año 1 con las mismas noticias y acuerdos.",
      "Al cerrar el año, «El tiempo de fuera» cuenta cómo va la comarca y la Ford; el paro de la comarca junto al del pueblo (desde la SA 6); quién nace, muere, se jubila y llega; los cambios de técnica y los concursos (desde la SA 3); y «¿Y sin la noticia?»: el mismo año sin ella.",
      "En «Datos», la pestaña «El tiempo de fuera». En «Empresas», qué técnica es técnicamente eficiente (más unidades por trabajador) y cuál económicamente eficiente (más barata a los salarios de hoy); desde la SA 4, el precio de mercado del cartón frente a su precio normal.",
      "Los hogares que sigue el alumnado no pierden a nadie por muerte. Sí puede jubilarse alguien, o emanciparse un hijo.",
      "Las ramas de la comarca («El tiempo de fuera»): la ganancia de cada rama, su inversión y los vecinos que trabajan en ella; desde el 03/12, también quién entra y quién sale de cada rama cada año. El almacén logístico del pueblo sigue a la demanda de su rama, y si la comarca compra menos en las tiendas, los vecinos también.",
      "Mujeres y hombres («Datos» › «Hogares»): cada persona tiene sexo y nombre. Las proporciones salen de la EPA, el INE y la Seguridad Social; nadie cobra distinto por ser mujer u hombre: la diferencia de salarios (13,6 %) sale de quién trabaja en qué y con qué jornada. Cuando nace un bebé, el hogar lo cuida con una plaza de la escuela infantil (si el pleno la ha abierto), con una abuela o un abuelo, o reduciendo la jornada; reducen sobre todo mujeres, como en los datos (el 84,4 % de las excedencias por cuidado). Las horas de casa son una estimación con la Encuesta de Empleo del Tiempo del INE de 2009-2010.",
      "Los servicios públicos («Datos» › «El pueblo»): el colegio, el instituto compartido con los pueblos vecinos, el consultorio y, si el pleno la abre, la escuela infantil, con sus usuarios, su plantilla, los vecinos que trabajan en ellos y lo que cuestan. Desde la SA 4, el suelo: de qué está hecho el precio de una vivienda nueva (obra, beneficio y suelo) en dos zonas, la parte del alquiler que es precio de situación, las hectáreas de huerta que se cultivan y lo que gana quien tiene el suelo que el pleno recalifica (mitad vecinos, mitad de fuera). En «Banco» (SA 8), el crédito a las empresas: lo que el banco presta para invertir, que crea dinero, y la mora. Los descubiertos y las pólizas pagan intereses y tienen límite: el hogar que debe más de seis meses de su renta se muda a un piso más barato o se va, y la empresa que debe más de la cuarta parte de lo que vende cierra. Tras tres años sin pagar la hipoteca, el banco se queda la casa y la vende más barata.",
      "El comercio con el exterior (desde la SA 9, «Datos» › «Exterior»): cada empresa que vende fuera compite por precio en cuatro mercados (España, el resto de la UE, Estados Unidos y el resto del mundo), con el euro y los aranceles. Lo que se mira es el desequilibrio: el saldo de bienes del año y sumado desde el año 1, y el coste laboral del pueblo frente al de fuera. La cooperativa nota la competencia en el precio y en los kilos que no vende. El euro aparece desde la SA 9.",
    ] },
    { nota: "Un pueblo pequeño se parece a su comarca, pero no es igual: mirad siempre las dos líneas del paro, y medid el efecto de una noticia frente al mismo año sin ella." },
  ]},
  { t: "Evaluar", p: [
    { lista: [
      "«Partida → Participación»: quién ha votado en cada pleno (con la clase conectada), y un CSV con cada voto. Solo está en tu ordenador y en la partida guardada; no llega a los dispositivos.",
      "«Mi cuaderno» del alumnado: su hogar año a año, sus votos y sus respuestas a dos preguntas por año. Lo imprimen, lo guardan en PDF o lo descargan para entregarlo.",
      "«Partida → Memoria»: todos los años en una página, con noticias, plenos y gráficos. Para el informe final o para cerrar la última SA.",
    ]},
  ]},
  { t: "Qué hacer si…", p: [
    { lista: [
      "Un alumno se desconecta: que vuelva a entrar con el mismo número; si recarga la página, entra solo. Sus votos se conservan.",
      "Un alumno ha entrado con otro número: que recargue y entre con el suyo.",
      "El proyector va lento: cierra otras pestañas y pon la maqueta de día; el ensayo rápido y el cálculo de los efectos tardan unos segundos.",
      "No se ve la maqueta: el ordenador no tiene WebGL; el juego funciona igual con las ventanas y los datos.",
      "Te has equivocado de guion: cámbialo en el panel; afecta a los años que quedan.",
      "Se ha cerrado el navegador: vuelve a abrir …/oikos/#docente y pulsa «Seguir la partida».",
    ]},
  ]},
  { t: "A tener en cuenta", p: [
    { lista: [
      "El motor es un modelo: simplifica para que se vean los mecanismos. Sirve para razonar, no para predecir.",
      "Los hogares son inventados, pero sus cifras son las de hogares parecidos en las estadísticas oficiales.",
      "El voto es libre: el alumnado vota lo que quiere, no lo que le toca por su hogar. La cifra de cada propuesta es una ayuda para pensar.",
      "Deja tiempo para discutir antes de votar: es donde más se aprende.",
      "En la web, el panel del docente pide usuario y clave: los mismos de la web del Observatorio. No es seguridad de verdad (todo el juego está en el navegador), pero evita que el alumnado entre por error.",
    ]},
  ]},
];

// ayuda del momento: lo que pasa ahora y qué hacer
export const AHORA_DOCENTE = {
  inicio: { t: "Antes de empezar", p: ["Configura la clase en la portada («Docente: configurar la clase»), elige el guion en el panel y, si vas a conectar los dispositivos, pulsa «Conectar la clase».", "Si ya habías jugado, «Seguir la partida» recupera el pueblo donde lo dejaste.", "«Siguiente ▸» empieza el año 2 con su noticia."] },
  noticia: { t: "Paso 1 de 4: la noticia", p: ["Lee la noticia en voz alta. «Lo que mueve en el motor» dice qué cambia en el modelo.", "Pregunta a la clase a quién le afectará y por qué antes de seguir.", "«Seguir: tu hogar ▸» pasa al paso 2."] },
  hogar: { t: "Paso 2 de 4: tu hogar", p: ["Cada alumno mira la ficha de su hogar en su dispositivo («Mi hogar»).", "Preguntas: ¿de dónde vienen sus ingresos?, ¿cuánto se va en vivienda?, ¿le afecta la noticia?", "«Siguiente ▸» abre el pleno."] },
  pleno: { t: "Paso 3 de 4: el pleno vota", p: ["El primer año, elecciones: el alumnado vota candidatura y se reparten once concejales (D'Hondt, barrera del 5 %).", "Después, tres propuestas: la presenta un personaje, responden los grupos y se vota sí, no o abstención. Los dispositivos enseñan cuánto le cambiaría a cada hogar.", "«Cerrar la votación» cuenta los votos (si faltan, pide pulsar otra vez). Luego, «Calcular el año ▸»."] },
  anio: { t: "Paso 4 de 4: cómo ha ido el año", p: ["El motor ha calculado el año. Comenta el pueblo y pide a algunos alumnos que lean las tres frases de su hogar.", "Las comparaciones ayudan a separar causas: el mismo año sin el acuerdo del pleno y en competencia perfecta. «¿Por qué ha pasado?» enseña la cadena del año.", "La partida se ha guardado. «Siguiente ▸» pasa al año siguiente."] },
};
export const AHORA_ALUMNO = {
  entrada: { t: "Entrar en la partida", p: ["Escribe el código de cinco letras del proyector y tu número de lista, y pulsa «Entrar».", "Usa siempre tu número: decide qué hogar sigues."] },
  espera: { t: "Esperando", p: ["Ahora no hay nada que votar: mira el proyector.", "Mientras tanto, abre «Mi hogar» o escribe en «Mi cuaderno»."] },
  eleccion: { t: "Elecciones", p: ["Elige una candidatura en «Mi partida». En el proyector está lo que defiende cada una.", "Puedes cambiar el voto hasta que se cierre la votación."] },
  pleno: { t: "El pleno vota", p: ["Vota sí, no o abstención en cada propuesta.", "Debajo de cada una ves cuánto le cambiaría a tu hogar si solo se aprobara esa. Piensa también en el pueblo.", "Tu voto cuenta dentro de tu grupo: sus concejales votan lo que decida la mayoría."] },
  resultado: { t: "El resultado", p: ["En «Mi partida» ves qué se ha aprobado y qué votaste.", "Cuando el docente calcule el año, verás cómo le ha ido a tu hogar."] },
  gas: { t: "Las gasolineras", p: ["1. Si queréis, proponed un pacto. 2. Elegid el precio de la ronda: queda marcado.", "Si hay pacto y vigila la CNMC, quien confiesa primero no paga multa."] },
};

// el panel, botón a botón
export const PANEL_DOCENTE = [
  ["Guion", "La lista de noticias, una por año. Se puede cambiar en cualquier momento: afecta a los años que quedan."],
  ["Situación de aprendizaje", "La SA en la que está la clase: decide qué se abre en el dispositivo del alumnado. El proyector lo ve todo."],
  ["Lista de años", "Resaltado, el año que toca; en gris, los ya jugados."],
  ["Siguiente ▸", "Avanza un paso: noticia, tu hogar, pleno, cómo ha ido el año."],
  ["Proyector", "Esconde los controles del docente (tecla P). En el proyector, → o espacio avanzan."],
  ["♪ Sonido", "Sonidos breves en el proyector: la noticia, los votos, las propuestas aprobadas o rechazadas y el cierre del año. Empieza apagado."],
  ["Alumno", "La vista de prueba del alumno en este ordenador."],
  ["Ensayo rápido ▸▸", "Juega solo los años que quedan, con votos simulados, sin tocar la partida."],
  ["Avanzar ▸▸", "Pasa varios años de golpe (de 2 a 10), con las noticias del guion y sin pleno. Cambia la partida y enseña el resumen de esos años."],
  ["Capítulos", "Partidas con nombre (por ejemplo, una por SA): «Guardar la partida como capítulo», «Abrir» para volver a una, y «Capítulo nuevo desde» el pueblo de 2025 o un año de la historia real. Abrir otro capítulo guarda antes el abierto. El motor no corre entre sesiones: cada capítulo está como se dejó."],
  ["Motor del pueblo › Empezar ahí", "Empieza una partida nueva en un año de la historia real (de 2007 a 2025): el pueblo vive solo los años de antes y el guion empieza ahí."],
  ["Conectar la clase", "Abre la partida para los dispositivos: QR, dirección y código."],
  ["Gasolineras", "El juego de mercados por equipos (SA de los mercados)."],
  ["Partida", "Se guarda sola. «Descargar» la lleva a un archivo; «Cargar archivo» la recupera en otro ordenador. «Participación»: quién votó qué. «Memoria»: todos los años en una página."],
  ["Votación a mano alzada", "En las ventanas de elecciones y del pleno: sin dispositivos, es la forma de votar; con ellos, para quien no tenga."],
  ["Motor del pueblo", "Si el pueblo se mueve solo (encendido de partida): la comarca tiene años buenos y malos, las empresas cambian de técnica, la gente cumple años, se jubila, nace y llega de fuera. «El tiempo de fuera»: inventado (siempre igual) o la historia real de la Comunitat Valenciana, 2006-2025. «Fuerza del trabajo»: la parte de la productividad que llega al salario (SA 6). Al aplicar, la partida se rehace desde el año 1 con las mismas noticias y acuerdos."],
  ["Barra de arriba", "Las cifras clave del pueblo al cierre del último año."],
  ["Pie", "El año y el paso en el que estáis; «Datos», «Mi hogar», «?» y «Siguiente ▸»."],
  ["Maqueta", "+ y − acercan; ⟲ todo el pueblo; ⌂ tu casa; ☾ noche; A letra grande; ▦ capas de datos (hogares que no llegan, esfuerzo de vivienda, paro desde la SA 6, y la clase: cómo le va a cada hogar). Pulsa cualquier edificio para ver su ficha."],
];
export const PANEL_ALUMNO = [
  ["Mi partida", "Lo que toca ahora: votar, el resultado del pleno, las gasolineras y el resumen de tu hogar. Avisa si hay novedades."],
  ["Mi hogar", "La ficha de tu hogar: ingresos, impuestos, vivienda, gastos y ahorro."],
  ["Mi cuaderno", "En «Mi partida»: tu hogar año a año, tus votos y tus respuestas, para entregar."],
  ["Datos", "Las cifras del pueblo año a año."],
  ["Maqueta", "Muévela, acércate y pulsa los edificios. ⌂ te lleva a tu casa. ▦ pinta el pueblo con datos: dónde están los hogares que no llegan a fin de mes, por ejemplo, o cómo le va a tu casa."],
  ["?", "Esta ayuda."],
];
export const ATAJOS = [
  ["?", "Ayuda"], ["/", "Buscar un dato"], ["Esc", "Cerrar la ventana"], ["P", "Proyector (docente)"], ["→ o espacio", "Avanzar, en el proyector"],
];

// recorrido de primeros pasos: [selector del elemento, título, texto]
export const RECORRIDO = {
  docente: [
    ["#escena", "La maqueta", "El pueblo en 3D. Muévelo, acércate y pulsa cualquier edificio para ver su ficha. Cambia con lo que pasa: carteles de alquiler y venta, cola en la oficina de empleo, locales que cierran."],
    ["#cifras", "Las cifras clave", "Al cierre del último año: habitantes, paro, inflación, renta…"],
    ["#docente-panel", "Tu panel", "El guion, «Siguiente», el proyector, el ensayo rápido, la conexión de la clase y la partida guardada."],
    ["#b-sig", "Siguiente", "Avanza el año paso a paso: noticia, tu hogar, pleno y cómo ha ido el año."],
    ["#b-datos", "Datos", "Todas las series del pueblo. El Observatorio (tecla «/») busca cualquier dato."],
    ["#b-ayuda", "Ayuda", "Qué toca ahora, el panel explicado, las guías completas y el glosario."],
  ],
  alumno: [
    ["#b-partida", "Mi partida", "Lo que toca ahora: votar, resultados y el resumen de tu hogar."],
    ["#b-hogar", "Mi hogar", "La ficha de tu hogar: lo que entra, lo que paga y lo que ahorra."],
    ["#b-datos", "Datos", "Las cifras del pueblo. Con «Buscar un dato» encuentras cualquier cifra."],
    ["#escena", "La maqueta", "Muévela y pulsa los edificios. ⌂ te lleva a tu casa."],
    ["#b-ayuda", "Ayuda", "Si no sabes qué hacer, pulsa aquí."],
  ],
};

// glosario: [término, definición, palabras para buscarlo]
export const GLOSARIO = [
  ["El tiempo de fuera", "Cómo va la economía de la comarca, donde trabaja la mayoría de los vecinos. Tiene años buenos y malos aunque no haya noticias. En «Datos» se ve junto al paro del pueblo: un pueblo pequeño se parece a su comarca, pero no es igual.", "comarca ciclo actividad"],
  ["Precio normal", "Lo que cuesta producir algo en la mejor forma de producirlo que hay, pagando salarios, materiales y un beneficio normal. El precio de mercado gira a su alrededor: si lo pasa, se invierte más y baja; si queda por debajo, se invierte menos y sube.", "precio de mercado coste"],
  ["Eficiencia técnica y eficiencia económica", "Una técnica es técnicamente eficiente si produce más con cada trabajador; es económicamente eficiente si produce más barato con los salarios y los precios de hoy. No siempre coinciden: depende de lo que cuesta el trabajo y de cuánto se produce.", "técnica tecnología coste"],
  ["Ahorro", "Lo que le queda a un hogar al final del año después de pagar impuestos, vivienda y gastos. Si es negativo, el hogar tira de ahorros o se endeuda.", "ahorrar"],
  ["Arancel", "Impuesto que paga un producto al entrar en otro país. Encarece lo que vendemos fuera y puede hacer perder clientes.", "aranceles exportar"],
  ["Ayuda municipal", "Dinero que el ayuntamiento da a los hogares que cumplen unas condiciones (por ejemplo, poca renta). Sale del presupuesto municipal.", "ayudas"],
  ["Beneficio", "Lo que gana una empresa: ventas menos costes (personal, compras, alquiler, intereses…).", "ganancia"],
  ["Coste fijo y coste variable", "El coste fijo no cambia con lo que se produce (el alquiler del local); el variable sí (la materia prima de cada unidad).", "costes"],
  ["Competencia perfecta", "Un mercado ideal con muchas empresas, todas precio-aceptantes. En Oikos se calcula el mismo año con esas reglas para comparar con lo que pasa en el pueblo.", "perfecta"],
  ["CNMC", "Comisión Nacional de los Mercados y la Competencia. Vigila que las empresas no pacten precios y multa a las que lo hacen. Con el programa de clemencia, quien confiesa primero no paga multa.", "clemencia cartel pacto"],
  ["Concejal", "Miembro del pleno del ayuntamiento. En Vilanova hay once, elegidos por listas con la ley D'Hondt.", "concejales pleno"],
  ["Consumo", "Lo que gastan los hogares en bienes y servicios: comida, energía, transporte, bares y lo demás.", "gasto"],
  ["Cotizaciones sociales", "Lo que se paga a la Seguridad Social por cada sueldo, una parte el trabajador y otra la empresa. Pagan las pensiones, el paro y la sanidad.", "seguridad social"],
  ["D'Hondt", "La regla que reparte los concejales según los votos de cada lista. La lista que no llega al 5 % de los votos se queda sin concejales.", "dhondt reparto escaños"],
  ["Depósitos", "El dinero que hogares y empresas tienen en el banco. El banco paga un interés por ellos y los usa para prestar.", "cuenta banco"],
  ["Deuda del ayuntamiento", "Lo que el ayuntamiento debe a los bancos. Crece si gasta más de lo que ingresa.", "deuda municipal"],
  ["Esfuerzo de vivienda", "La parte de la renta de un hogar que se va en alquiler o hipoteca. Más del 30 % se considera sobreesfuerzo; más del 40 %, un esfuerzo muy alto.", "sobreesfuerzo"],
  ["Euríbor", "El tipo de interés al que se prestan los bancos europeos. Las hipotecas variables se revisan con el euríbor: si sube, sube la cuota.", "tipos de interes bce"],
  ["Exterior (entradas y salidas)", "El dinero que entra en el pueblo (sueldos de fuera, pensiones, ventas a fuera) y el que sale (compras fuera, impuestos al Estado). Si entra más del que sale, el saldo es positivo.", "exportaciones importaciones saldo"],
  ["Hipoteca variable", "Préstamo para comprar una vivienda con un interés que se revisa cada año según el euríbor del año anterior.", "cuota"],
  ["IAE", "Impuesto de actividades económicas. Lo cobra el ayuntamiento, y solo lo pagan las empresas que facturan más de un millón de euros al año.", "impuesto actividades"],
  ["IBI", "Impuesto sobre bienes inmuebles. Lo cobra el ayuntamiento cada año al propietario de una vivienda o un local: valor catastral por el tipo que fija el pleno.", "contribucion catastro"],
  ["ICIO", "Impuesto sobre construcciones, instalaciones y obras. Lo cobra el ayuntamiento sobre el coste de cada obra.", "obras"],
  ["Impuesto del coche", "Impuesto sobre vehículos de tracción mecánica. Lo cobra el ayuntamiento al propietario de cada vehículo.", "ivtm vehiculos"],
  ["Inflación (IPC)", "Cuánto suben los precios en un año. Se mide con el índice de precios de consumo (IPC), el precio de una cesta de lo que compran los hogares.", "ipc precios"],
  ["IRPF", "Impuesto sobre la renta de las personas físicas. Lo pagan los ingresos de cada persona; cuanto más se gana, mayor es el porcentaje (es progresivo).", "hacienda renta"],
  ["IVA", "Impuesto sobre el valor añadido. Va dentro del precio de lo que compramos: el general es del 21 %, el reducido del 10 % y el superreducido del 4 % (pan, leche, fruta).", "impuesto consumo"],
  ["Margen", "La parte del precio que queda como beneficio después de pagar los costes de cada unidad.", "margen"],
  ["Mediana", "El valor del medio: la mitad tiene menos y la otra mitad más. Para la renta es más justa que la media, porque no la tuercen los que ganan mucho.", "media"],
  ["Morosidad", "Préstamos que no se devuelven a tiempo. En Oikos, un hogar es moroso si lleva dos años sin poder pagar la hipoteca.", "mora impago"],
  ["Oligopolio", "Mercado con pocas empresas. Cada una tiene en cuenta lo que hará la otra, y les puede convenir pactar precios (aunque sea ilegal).", "pocas empresas cartel"],
  ["Paro (tasa de paro)", "Personas que quieren trabajar y no encuentran trabajo. La tasa de paro es parados entre población activa (ocupados más parados).", "desempleo parados"],
  ["PIB del pueblo", "El valor de lo que se produce en el pueblo en un año: ventas menos compras a otras empresas (valor añadido), sumado para todas las empresas.", "valor añadido produccion"],
  ["Pleno", "La reunión de los concejales del ayuntamiento. Aprueba los impuestos municipales, las ayudas y los gastos.", "ayuntamiento votacion"],
  ["Pobreza (umbral)", "Una persona está bajo el umbral de pobreza si la renta de su hogar por unidad de consumo es menor que el 60 % de la mediana. Es la definición del INE.", "pobres riesgo"],
  ["Pobreza energética", "En Oikos, hogares que gastan más del 10 % de su renta neta en energía (luz, gas, agua).", "energia luz"],
  ["Presupuesto municipal", "Lo que el ayuntamiento ingresa (impuestos, tasas, transferencias del Estado y la Generalitat) y gasta (personal, servicios, ayudas, inversiones) en un año.", "ingresos gastos ayuntamiento"],
  ["Renta bruta", "Todo lo que entra en un hogar antes de impuestos y cotizaciones: sueldos, ganancias de autónomos, pensiones, prestaciones y otros.", "ingresos"],
  ["Renta neta", "La renta bruta menos cotizaciones e IRPF: lo que el hogar tiene para gastar y ahorrar.", "renta disponible"],
  ["Renta real", "La renta descontando la subida de precios (dividida por el nivel de precios). Dice si se puede comprar más o menos que antes.", "a precios del año 1 poder adquisitivo"],
  ["Salario mínimo (SMI)", "El sueldo más bajo que se puede pagar por una jornada completa. Lo fija el Gobierno cada año.", "smi"],
  ["Tasa", "Lo que se paga por un servicio público concreto: la basura, una terraza en la calle.", "basura terrazas"],
  ["Tasa de ahorro", "La parte de la renta neta que se ahorra.", "ahorro"],
  ["Unidad de consumo", "Forma de comparar hogares de distinto tamaño: el primer adulto cuenta 1; los demás de 14 años o más, 0,5; los menores de 14, 0,3 (escala del INE).", "uc"],
  ["Valor catastral", "El valor que el Catastro da a una vivienda o un local. Sobre él se calcula el IBI.", "catastro"],
  ["Vivienda protegida", "Vivienda con precio o alquiler limitado por ley, para hogares con ingresos por debajo de un máximo.", "vpo"],
  ["Zona tensionada", "Zona donde el alquiler es muy caro para los ingresos de la gente. La Ley de vivienda de 2023 permite limitar allí los alquileres.", "alquiler limite"],
];
