// Noticias de los sectores nuevos y de la crisis de deuda (dosieres de Fable del 05/12; decisiones de Jordi del 05/12, por voz).
// Formato de noticias-recursos.mjs. Las cifras de «mueve» salen de los dosieres (pruebas-sectores.mjs y pruebas-deuda.mjs),
// medidas el año 3 con el motor como lo enciende la web.
export const NOTICIAS_SECTORES = [
  // --- la cadena agroalimentaria (cadena.mjs) ---
  {
    id: "cadena-costes", titulo: "Suben los abonos, el gasóleo y la luz: al campo le cuesta un 25 % más producir",
    piezas: [{ tipo: "cadena", eslabon: "campo", coste: 0.25 }, { tipo: "cadena", eslabon: "industria", coste: 0.15 }, { tipo: "cadena", eslabon: "central", coste: 0.08 }],
    mueve: "La comida sube un 9 %. La industria y la central de la cadena recuperan su margen en tres años; el campo se queda vendiendo por debajo de lo que le cuesta. El súper del pueblo pierde algo de margen el primer año y lo recupera después.",
    ensena: "De cada 100 € de comida, unos 30 son del campo, 38 de la industria, 7 de la central de la cadena y 24 de la tienda. Cuando suben los costes, cada eslabón pasa la subida al siguiente como puede: quien pone el precio la pasa entera; quien no, se la come.",
  },
  {
    id: "cadena-ley", titulo: "Se aplica la ley de la cadena alimentaria: nadie puede pagar al campo por debajo de su coste",
    piezas: [{ tipo: "cadena", ley: true }],
    mueve: "Con costes altos en el campo, su margen pasa de −8,9 % a 0 % y la renta de los socios de la cooperativa sube; la comida sube 2,5 puntos más.",
    ensena: "Una ley que protege la renta del campo la paga quien compra. Es un buen caso para separar el dato (quién gana y quién paga) de la valoración (si está bien).",
  },
  {
    id: "cadena-escasez", titulo: "Una mala cosecha en media Europa: el precio en el campo sube un 30 % este año",
    piezas: [{ tipo: "cadena", eslabon: "campo", precio: 0.30, dura: 1 }],
    mueve: "La comida sube un 8,7 %, no un 30 %: el campo es solo el 30 % del precio. Cuando el campo vuelve a su precio, la comida tarda años en bajar y mientras tanto el margen de la central se dobla.",
    ensena: "Los precios suben deprisa y bajan despacio [supuesto del modelo; hay estudios de transmisión asimétrica de precios, VERIFICAR]. Ese margen se queda en la central de la cadena, fuera del pueblo.",
  },
  {
    id: "cadena-aprieta", titulo: "La cadena de supermercados paga un 10 % menos a los agricultores",
    piezas: [{ tipo: "cadena", eslabon: "central", aprieta: "campo", cambio: -0.10 }],
    mueve: "Al público el precio baja un 3 % en cuatro años; la renta de los socios cae a 0,81 y la cooperativa vende 632.000 € menos. El margen de la central sube del 3 al 4,6 %.",
    ensena: "Muchos vendedores y pocos compradores: quien compra pone el precio.",
  },
  // --- turismo: dos noticias sueltas ligadas al turismo de València (Jordi, 05/12) ---
  {
    id: "turismo-visitantes", titulo: "València bate su récord de turistas y una ruta de la huerta trae visitantes de un día al pueblo",
    piezas: [{ tipo: "turismo", crecimiento: 0.10 }, { tipo: "visitantes", excursionistas: 20000 }],
    mueve: "Los visitantes gastan en bares y tiendas, pero poco: alrededor del 1,4 % de lo que venden los bares. Lo que más se nota es el alquiler, que sube con el turismo de València.",
    ensena: "El turismo de la ciudad llega al pueblo sobre todo por la vivienda: pisos que pasan a ser turísticos y alquileres que suben. El gasto de los visitantes es pequeño.",
  },
  {
    id: "turismo-hostal", titulo: "Abre un hostal de 60 plazas en el pueblo",
    piezas: [{ tipo: "alojamiento", plazas: 60 }],
    mueve: "Llegan huéspedes que gastan en los bares y las tiendas. El efecto en el pueblo es pequeño.",
    ensena: "Un negocio nuevo crea demanda para otros (bares, tiendas), pero el tamaño importa: en un pueblo así, el turismo es una parte pequeña de las ventas.",
  },
  // --- la planta solar (solar.mjs): en secano por defecto; la huerta, como «¿y si cambiara la ley?» (Jordi, 05/12) ---
  {
    id: "solar-fuera", titulo: "Una empresa de fuera instala una planta solar de 10 MW en 20 hectáreas de secano",
    piezas: [{ tipo: "plantaSolar", hectareas: 20, suelo: "secano", promotor: "fuera" }],
    mueve: "Vende unos 761.000 € de luz al año, pero en el pueblo se queda el 12,7 %: la renta del suelo, el IBI y un empleo. El 80 % paga el capital, que es de fuera.",
    ensena: "Quién pone el capital decide quién se queda la renta. Al dueño del suelo le conviene (cobra más que arrendando para cítricos); al pueblo, no tanto.",
  },
  {
    id: "solar-vecinos", titulo: "Una cooperativa de vecinos instala la planta solar de 10 MW en secano",
    piezas: [{ tipo: "plantaSolar", hectareas: 20, suelo: "secano", promotor: "vecinos" }],
    mueve: "Se queda en el pueblo el 27,7 % de lo que vende, el doble que con una empresa de fuera. Pero baja con los años: quien se queda la renta se queda también el riesgo.",
    ensena: "La misma planta, con otro dueño, reparte la renta de otra manera. La propiedad cambia el resultado.",
  },
  {
    id: "solar-cubiertas", titulo: "Las naves del polígono se llenan de placas solares para gastar su propia luz",
    piezas: [{ tipo: "plantaSolar", mw: 2, suelo: "cubiertas", promotor: "vecinos" }],
    mueve: "Se queda en el pueblo el 64,9 %: la luz que se consume en el sitio vale lo que paga el consumidor (unos 150 € el MWh), y la que se vende, unos 48.",
    ensena: "La diferencia entre el precio al por mayor y lo que paga quien consume. Producir donde se consume deja más renta en el pueblo.",
  },
  {
    id: "solar-huerta", titulo: "¿Y si cambiara la ley? La huerta protegida se abre a una planta solar de 10 MW",
    piezas: [{ tipo: "plantaSolar", hectareas: 20, suelo: "huerta", promotor: "fuera" }],
    mueve: "La planta deja lo mismo que en secano, pero la cooperativa de cítricos vende 773.000 € menos y hay 3 empleos menos. Una hectárea con placas vende lo mismo que una de naranjos con la quinta parte del empleo.",
    ensena: "La Ley 5/2018 de la Huerta de València no permite renovables en la huerta protegida (art. 24.3). El Decreto-ley 4/2025 del Consell modificó esa ley y el plan territorial de la huerta [VERIFICAR si permite placas solares: lo comprobado es que abrió suelo protegido a otros usos]. Sirve para debatir: ¿quién gana y quién pierde si cambia el uso del suelo?",
  },
  // --- la crisis de deuda (deuda-publica.mjs): las decisiones se votan en la SA de política económica (acuerdos.fiscal) ---
  {
    id: "deuda-nervios", titulo: "Los mercados se ponen nerviosos con la deuda pública y el Banco Central Europeo no interviene: sube la prima de riesgo",
    piezas: [{ tipo: "fiscal", nervios: true, bce: false }],
    mueve: "Sube lo que paga el Estado por su deuda. Si nadie la respalda y la prima pasa de un umbral, el Estado no puede pedir prestado y llega un plan de ajuste obligado: sueldos públicos, plantillas, inversión y transferencias a los ayuntamientos.",
    ensena: "Si nadie decide, el ajuste llega solo y lo diseña quien presta.",
  },
  {
    id: "deuda-bce", titulo: "El Banco Central Europeo anuncia que hará lo que haga falta para sostener la deuda de los países del euro",
    piezas: [{ tipo: "fiscal", bce: true }],
    mueve: "La prima baja a una cuarta parte: el Estado vuelve a poder pedir prestado sin un plan de ajuste obligado.",
    ensena: "El margen de un país para decidir su política fiscal depende de quién le presta y de quién le respalda.",
  },
];
