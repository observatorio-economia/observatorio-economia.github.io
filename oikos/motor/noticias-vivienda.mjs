// Noticias de vivienda (dosier de Fable, § 6, 30/11/2026). Usan piezas que ya entiende la fase 3:
//   { tipo: "turismo", crecimiento }   { tipo: "llegadas", hogares }   { tipo: "euribor", valor }
//   { tipo: "zonaTensionada", activa } { tipo: "granTenedorCompra", viviendas }
// «mueve» sale del motor (pueblo.json, noticia el año 2, frente al mismo pueblo sin ella). Las claves [V…] son las del dosier
// (dosier-vivienda-fable-oikos-2026-11-30.md, § 9). Lo que es estimación propia va con [EST].
export const NOTICIAS_VIVIENDA = [
  {
    id: "turisticas-valencia", titulo: "València gana un 20 % de pisos turísticos en un año",
    piezas: [{ tipo: "turismo", crecimiento: 0.20 }],
    mueve: "Llegan seis hogares de València a buscar alquiler en vez de tres. El alquiler de los contratos nuevos sube un 2,5 % más que sin la noticia y el precio de compra, un 3,2 %. Lo notan solo los que renuevan ese año; tres años después, el alquiler medio que se paga está un 0,9 % por encima. Como el precio esperado sube, el suelo vale más y la constructora empieza una promoción de 20 viviendas.",
    ensena: "La vivienda es una necesidad y un activo. Una demanda que no es para vivir (alojar turistas en València) llega al alquiler de un pueblo a doce kilómetros: quien ya no encuentra piso en la ciudad busca fuera, y la oferta del pueblo no crece de un año para otro. El turismo pesa, pero no es la única causa: los estudios le dan un peso moderado.",
    evidencia: "Las viviendas turísticas de València pasaron de 5.125 en febrero de 2022 a 7.976 en agosto de 2024 (+56 %) [V7]. En València, un 1 % más de anuncios sube el alquiler del barrio un 0,057 %; sin Airbnb el alquiler de la ciudad sería un 3,3 % más bajo, y un 9-10 % en Ciutat Vella y Poblats Marítims [V16]. Barcelona: +1,9 % en el barrio medio y +7 % en los de más actividad [V14]. València pierde vecinos hacia otros municipios: −9.735 en 2025 [V11]. Los hogares que llegan al pueblo son [EST].",
  },
  {
    id: "moratoria-turisticas", titulo: "València frena las licencias y los pisos turísticos bajan",
    piezas: [{ tipo: "turismo", crecimiento: -0.15 }],
    mueve: "Si llega el año después de una subida del turismo, el alquiler no baja: dos años más tarde está igual que si no hubiera habido moratoria. Siguen llegando los tres hogares de cada año desde València. Lo único que cambia es que a los propietarios de cerca de la estación les compensa menos pasar el piso a turístico.",
    ensena: "Quitar una causa no deshace su efecto. Los precios de la vivienda bajan mucho menos de lo que suben, los contratos duran años y la presión de València sigue. Sirve para discutir si el turismo era la causa principal.",
    evidencia: "València aprobó una moratoria en mayo de 2024; el Ayuntamiento cuenta 1.459 apartamentos menos (de 10.516 a 9.057, −14 %) [V30]. El INE, con otra medida, da de 7.976 a 5.852 entre agosto de 2024 y noviembre de 2025 (−27 %) [V7]. En 2024 el alquiler subió un 5,9 % en València, la mayor subida entre las capitales [V8], y la salida de vecinos creció [V11].",
  },
  {
    id: "euribor-sube", titulo: "El euríbor sube un punto",
    piezas: [{ tipo: "euribor", valor: 0.03187 }],
    mueve: "Entra en las cuotas al año siguiente: la cuota media de las 163 hipotecas variables del pueblo (de 264) sube un 8,9 %, de 7.076 a 7.705 € al año. Las 101 fijas no cambian. El precio de compra baja un 2,9 % en términos reales frente al caso sin subida y el suelo vale menos. El alquiler no se mueve.",
    ensena: "El crédito mueve el precio de compra. La misma noticia perjudica a quien tiene hipoteca variable, no cambia nada a quien la tiene fija y abarata algo la vivienda para quien quiere comprar, aunque le pide una cuota más alta. La oferta nueva depende de lo que se espera vender dentro de dos años.",
    evidencia: "Zona del euro: un punto más en el tipo hipotecario baja el precio alrededor de un 5 % a los dos años, y un 9 % si se parte de tipos bajos [V20]. En España, en 2022-2023, el precio no bajó en euros: +5,1 % y +4,2 % en la Comunitat Valenciana [V25]. Hipotecas nuevas de 2025: 63,6 % fijas y 36,4 % variables en la Comunitat Valenciana [V23]. En 2008 las viviendas iniciadas cayeron un 46,8 % [V10].",
  },
  {
    id: "zona-tensionada", titulo: "La Generalitat declara Vilanova zona de mercado residencial tensionado",
    piezas: [{ tipo: "zonaTensionada", activa: true }],
    mueve: "Al renovar, la renta no puede superar la anterior actualizada. Tres años después, el alquiler medio que se paga está un 1,0 % por debajo del caso sin zona tensionada, y cinco años después, un 2,0 %. Los 47 caseros del pueblo cobran 1.850 € menos entre todos al quinto año. El alquiler de los contratos que se firman con quien llega de fuera no cambia. Con el interruptor salidaPorTope apagado, ningún casero saca el piso del alquiler.",
    ensena: "Una regla sobre el precio reparte de otra forma entre inquilinos y caseros. Si además reduce la oferta es una pregunta abierta: los estudios no coinciden, y el motor permite jugarla con los dos supuestos. Es el mejor ejemplo del curso de economía positiva (qué pasa) frente a normativa (qué se debe hacer).",
    evidencia: "Cataluña, regulación de 2020-2022: el alquiler pagado bajó entre un 4 % y un 6 %, sin reducción medible de contratos ni del parque [V17]. Otro estudio sobre la misma ley encuentra menos oferta [SIN ABRIR]. Con la Ley 12/2023, datos de la Generalitat de Catalunya: −3,7 % en un año en los 140 municipios declarados y −6,4 % en Barcelona [V18]. No hay ninguna zona declarada en la Comunitat Valenciana [V19].",
  },
  {
    id: "fondo-compra", titulo: "Un fondo compra doce pisos alquilados del ensanche",
    piezas: [{ tipo: "granTenedorCompra", viviendas: 12 }],
    mueve: "Doce contratos pasan de un particular o un multipropietario de fuera al gran tenedor, que pasa de 31 a 43 de los 156 pisos alquilados (del 20 % al 28 %). Al renovar, esos contratos se ponen del todo al alquiler de referencia. Tres años después, esos doce hogares pagan un 1,7 % más que si no se hubieran vendido los pisos, y cinco años después, un 2,1 %. En el pueblo, en conjunto, casi no se nota.",
    ensena: "Quién es el dueño cambia la velocidad a la que sube el alquiler, aunque el precio de referencia sea el mismo. La concentración crece con el tiempo. La diferencia es pequeña porque hoy los alquileres del pueblo están cerca del de referencia; con más presión de València, crece.",
    evidencia: "España: entre 2016 y 2023, las viviendas de caseros con una sola vivienda alquilada crecieron un 30,4 %, y las de caseros con dos o más, un 39,9 % [V1]. Empresas: el 8 % del alquiler de mercado [V5]. Los hogares con más de diez inmuebles pasaron de tener 138.000 a 626.000 entre 2008 y 2022 [V2]. Que el gran tenedor suba más deprisa es [EST]: no hay evidencia (dosier, § 2.4).",
  },
];
