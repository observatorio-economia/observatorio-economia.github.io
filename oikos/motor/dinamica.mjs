// Motor 2 de Oikos · MOTOR DINÁMICO, capas 2 y 3: el reloj de fuera y el trabajo (decisiones de Jordi, 02/12, noche).
// Diseño: dosier de Fable del 02/12 y su anexo sobre Shaikh (con las fichas de RealEcon de Jordi). Todo detrás de
// P.din.activa (apagado de partida). Cifras [EST] salvo que se diga otra cosa.
//
// 1. EL RELOJ DE FUERA (la comarca). El circuito clásico de Shaikh (cap. 14) funciona siempre, de forma endógena:
//    - la participación de los salarios cambia con la productividad (lo que no recoge la «fuerza del trabajo») y con la
//      intensidad del paro (tasa × duración): con poco paro sube, con mucho baja (la curva clásica, pp. 913-914);
//    - la ganancia neta (menos salario y menos interés) mueve el ritmo de acumulación y, con él, la brecha de actividad
//      (cap. 13, ec. 13.24: gK = fK(r − i); la forma y los parámetros son nuestros: Shaikh no los da);
//    - la brecha mueve el paro de la comarca (Okun 0,75; sube deprisa y baja despacio).
//    Si el azar lleva a poco paro, los salarios ganan terreno, baja la ganancia y la acumulación se frena: el ciclo sale
//    solo. Las sacudidas de azar (semilla fija) y las noticias lo empujan. Parte de cada sacudida queda para siempre en
//    el nivel (escalón; pp. 893-895). El euríbor resta a la ganancia neta. La Ford tiene su propio reloj, ligado al general.
// 2. EL TRABAJO DE QUIEN TRABAJA FUERA, SIN SORTEO (Jordi: «para cada empleo, el funcionamiento de su sector»). Cada
//    vecino que trabaja fuera está en un sector de la comarca. Cada sector tiene sus puestos, que siguen a la brecha con
//    su propia sensibilidad. Una regla fija decide quién sale y quién entra:
//    - cada año acaban los contratos temporales más antiguos (la rotación normal);
//    - si el sector encoge, salen después los temporales más recientes y luego los fijos con menos antigüedad;
//    - los puestos libres se cubren con vecinos en paro: primero los del mismo sector, y antes quien lleva menos tiempo;
//    - quien encadena tres años de contrato temporal pasa a fijo.
//    El paro de larga duración sale solo: quien lleva más tiempo en paro es el último de la cola.
import { azarHogar } from "./azar.mjs";
import { aParo } from "./fase2.mjs";
import { contratoNuevo } from "./sumergida.mjs";
import { origenLlegada } from "./ampliaciones.mjs";
import { F as F_SEXO, nombreDe } from "./sexo.mjs";
import { sueldoEntrada } from "./desigualdad.mjs";

const acotar = (x, a, b) => Math.min(b, Math.max(a, x));
function normal(semilla, anio) {
  const u1 = Math.max(1e-9, (azarHogar(semilla, 1, anio) + 1) / 2), u2 = (azarHogar(semilla, 2, anio) + 1) / 2;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// Tasa de paro de la Comunitat Valenciana, media anual (%). 2006-2023: INE, EPA, tabla 4966, serie EPA153528 (consultada
// el 02/12/2026). 2024 y 2025: Generalitat Valenciana, «EPA anual 2025» (resumen de la EPA del INE). El INE no da 2005.
// Modo «historia»: el euríbor y el crédito reales (Jordi, 04/12: «la crisis de 2008, completa»). Antes el euríbor se quedaba en
// el de partida y el banco solo cerraba el grifo por la mora del pueblo: no había burbuja ni caída de la vivienda.
// Euríbor a 12 meses de la zona del euro, media del año y diciembre (Eurostat, irt_st_a e irt_st_m, IRT_M12, bajados el
// 04/12/2026). Con el de diciembre se revisan las cuotas de enero (como en las noticias de euríbor).
export const EURIBOR_HIST = { 2005: [2.33, 2.78], 2006: [3.44, 3.92], 2007: [4.45, 4.79], 2008: [4.83, 3.45], 2009: [1.61, 1.24], 2010: [1.35, 1.53],
  2011: [2.01, 2.00], 2012: [1.11, 0.55], 2013: [0.54, 0.54], 2014: [0.48, 0.33], 2015: [0.17, 0.06], 2016: [-0.03, -0.08], 2017: [-0.15, -0.19],
  2018: [-0.17, -0.13], 2019: [-0.22, -0.26], 2020: [-0.31, -0.50], 2021: [-0.49, -0.50], 2022: [1.10, 3.02], 2023: [3.87, 3.68], 2024: [3.27, 2.44], 2025: [2.22, 2.27] };
// Hipotecas sobre viviendas constituidas en la Comunitat Valenciana, número al año (INE, Estadística de Hipotecas, tabla
// 13896, suma de los doce meses, bajada el 04/12/2026): de 2006 a 2013 caen un 90 %. Se enseñan con la facilidad de crédito.
// La facilidad de cada año: muy fácil en 2006 y 2007; normal en 2008; cerrado de 2009 a 2013 (los bancos endurecieron las
// condiciones cada año: Banco de España, Encuesta sobre Préstamos Bancarios: en 2013 los criterios para comprar vivienda dejaron de endurecerse; Méndez Escandón,
// Boletín Económico, noviembre de 2013 [VERIFICAR el trimestre en que empezó el endurecimiento]); normal desde 2014.
// No se saca del número de hipotecas, porque también cae cuando hay menos compradores [EST]
export const HIPOTECAS_CV = { 2006: 191072, 2007: 179062, 2008: 105091, 2009: 83357, 2010: 70256, 2011: 43552, 2012: 28092, 2013: 19905, 2014: 21717,
  2015: 25390, 2016: 29441, 2017: 32854, 2018: 37970, 2019: 40592, 2020: 37307, 2021: 47867, 2022: 53616, 2023: 43531, 2024: 49715, 2025: 60543 };
// Los depósitos de los hogares en España, cada año (BCE, estadísticas MIR y BSI, descargadas el 04/12/2026):
// [tipo de las cuentas a la vista, tipo medio de los depósitos a plazo (saldos), parte de los depósitos que está a plazo (diciembre)]
// Series MIR.M.ES.B.L21.A.R.A.2250.EUR.N, MIR.M.ES.B.L22.A.R.A.2250.EUR.O y BSI.M.ES.N.A.L21/L22/L23.A.1.U2.2250.Z01.E. Medias del año, en %.
export const DEPOSITOS_HIST = { 2005: [0.50, 2.02, 0.439], 2006: [0.47, 2.38, 0.471], 2007: [0.64, 3.24, 0.544], 2008: [0.76, 4.17, 0.604], 2009: [0.45, 3.31, 0.560],
  2010: [0.29, 2.36, 0.577], 2011: [0.30, 2.71, 0.576], 2012: [0.25, 2.72, 0.579], 2013: [0.19, 2.46, 0.558], 2014: [0.19, 1.72, 0.510], 2015: [0.15, 1.04, 0.422],
  2016: [0.08, 0.49, 0.335], 2017: [0.04, 0.20, 0.252], 2018: [0.03, 0.14, 0.204], 2019: [0.03, 0.11, 0.166], 2020: [0.01, 0.08, 0.122], 2021: [0.02, 0.05, 0.083],
  2022: [0.02, 0.07, 0.066], 2023: [0.11, 1.10, 0.130], 2024: [0.18, 2.09, 0.165], 2025: [0.15, 1.73, 0.148] };
// Población de la Comunitat Valenciana a 1 de enero (Eurostat, demo_r_d2jan, ES52; descargada el 04/12/2026). En el modo
// historia, el pueblo crece (o pierde gente) como la Comunitat: llegan más en 2006-2008 y menos, o nadie, en 2012-2016.
export const POBLACION_CV = { 2005: 4567163, 2006: 4681033, 2007: 4801628, 2008: 4928095, 2009: 4981284, 2010: 4989631, 2011: 4999192, 2012: 5009650,
  2013: 4988365, 2014: 4960213, 2015: 4945092, 2016: 4939888, 2017: 4943821, 2018: 4958584, 2019: 4989308, 2020: 5046482, 2021: 5067911, 2022: 5108127,
  2023: 5216195, 2024: 5319285, 2025: 5425182, 2026: 5425182 * 1.0099 };
// Subida de los sueldos públicos cada año, en % (leyes de Presupuestos Generales del Estado). 2010: −5 % de media desde junio
// (Real Decreto-ley 8/2010): −2,9 % en la media de 2010 y −2,1 % más en 2011; 2012: sin la paga extra de diciembre (Real
// Decreto-ley 20/2012), un 7,1 % menos en el año, que vuelve en 2013; congelados de 2011 a 2015 [SIMPLIFICADO: la paga de 2012
// se devolvió en 2015-2016 y aquí no se cuenta]. Las subidas de mitad de año, en media del año. 2025: 2,5 % (Real Decreto-ley 14/2025) [VERIFICAR 2015]
export const SALARIO_PUBLICO_HIST = { 2005: 2.0, 2006: 2.0, 2007: 2.0, 2008: 2.0, 2009: 2.0, 2010: -2.9, 2011: -2.1, 2012: -7.1, 2013: 7.7, 2014: 0, 2015: 0,
  2016: 1.0, 2017: 1.0, 2018: 1.6, 2019: 2.4, 2020: 2.0, 2021: 0.9, 2022: 3.5, 2023: 2.6, 2024: 2.5, 2025: 2.5 };
// Turismo: pernoctaciones en alojamientos turísticos de la Comunitat Valenciana (hoteles, campings y apartamentos; Eurostat,
// tour_occ_nin2, ES52, I551-I553; bajado el 04/12/2026). En el modo historia, el turismo de València crece como ellas.
// [SIMPLIFICADO] 2020 y 2021 (la covid: 18,3 y 31,5 millones) se sustituyen por la recta de 2019 a 2022, para que el rebote
// de 2021-2022 no cuente como un aumento del turismo. No incluye las viviendas de uso turístico de particulares.
export const TURISMO_CV = { 2004: 35862548, 2005: 37125458, 2006: 39048464, 2007: 39787171, 2008: 38105312, 2009: 35821372, 2010: 36491056, 2011: 37740672,
  2012: 37417806, 2013: 39034198, 2014: 40331819, 2015: 43152517, 2016: 47431219, 2017: 49881433, 2018: 49773882, 2019: 50063663,
  2020: 49825954, 2021: 49588245, 2022: 49350534, 2023: 52449694, 2024: 53662343, 2025: 54740020 };
// Subida salarial de los convenios, en % (Ministerio de Trabajo, Estadística de Convenios Colectivos de Trabajo, anuarios
// 2015, 2017, 2019, 2021 y 2023, tabla CCT-5: variación salarial media revisada, total de convenios). En el modo historia
// manda desde 2014: con la regla del motor, de 2014 a 2019 los convenios se quedaban casi a cero y el sueldo real caía un
// 14 % hasta 2025 (en España, mucho menos). De 2009 a 2013 sigue la regla del motor, calibrada con la EES (04/12)
export // El salario mínimo (14 pagas) entre la ganancia media anual por trabajador. SMI: reales decretos de cada año (BOE), en
// euros al mes: 2005 513,00; 2006 540,90; 2007 570,60; 2008 600,00; 2009 624,00; 2010 633,30; 2011 y 2012 641,40; 2013 y 2014
// 645,30; 2015 648,60; 2016 655,20; 2017 707,60; 2018 735,90; 2019 900; 2020 950; 2021 965; 2022 1.000; 2023 1.080;
// 2024 1.134; 2025 1.184. Ganancia media anual: INE, Encuesta Anual de Estructura Salarial (2008: 21.883; 2013-2024 de la
// serie publicada: 22.698, 22.858, 23.106, 23.156, 23.647, 24.009, 24.396, 25.166, 25.897, 26.949, 28.050, 29.540);
// 2005-2007 y 2009-2012 [VERIFICAR con el INE: 19.828, 19.680, 20.390; 22.511, 22.790, 22.899, 22.726]; 2025 [EST]: 2024 +4 %.
// El mínimo pasa del 36 % del sueldo medio en 2005 al 54 % en 2025: la subida de 2019 (+22 %) es la que más lo acerca.
const SMI_RATIO = { 2005: 0.362, 2006: 0.385, 2007: 0.392, 2008: 0.384, 2009: 0.388, 2010: 0.389, 2011: 0.392, 2012: 0.395, 2013: 0.398, 2014: 0.395,
  2015: 0.393, 2016: 0.396, 2017: 0.419, 2018: 0.429, 2019: 0.516, 2020: 0.528, 2021: 0.522, 2022: 0.520, 2023: 0.539, 2024: 0.537, 2025: 0.540 };
const CONVENIO_HIST = { 2014: 0.50, 2015: 0.80, 2016: 1.01, 2017: 1.50, 2018: 1.73, 2019: 2.26, 2020: 1.74, 2021: 1.69, 2022: 3.21, 2023: 3.71 };
export const CREDITO_HIST = { 2005: 2, 2006: 2, 2007: 2, 2008: 0, 2009: -1, 2010: -1, 2011: -1, 2012: -1, 2013: -1 };
export const facilidadHistoria = anio => CREDITO_HIST[anio] ?? 0;
export const PARO_CV = { 2006: 8.33, 2007: 8.74, 2008: 11.99, 2009: 20.76, 2010: 22.86, 2011: 23.99, 2012: 27.19, 2013: 28.05, 2014: 25.82,
  2015: 22.78, 2016: 20.61, 2017: 18.17, 2018: 15.59, 2019: 14.11, 2020: 16.19, 2021: 15.92, 2022: 13.18, 2023: 12.6, 2024: 12.6, 2025: 11.6 };

export const P_DIN = {
  activa: false,
  reloj: {
    rho: 0.7,                // inercia de la brecha de actividad [EST]
    kappa: 0.5,              // cuánto mueve la ganancia neta (desviación) a la brecha del año siguiente [EST]
    sigma: 0.012,            // sacudidas de cada año (dosier de Fable, § 2.6)
    semilla: "ciclo-general",
    // puntos de paro por punto de brecha. España tiene el coeficiente de Okun más alto de 20 economías avanzadas: −0,85
    // (Ball, Leigh y Loungani, 2017, «Okun's Law: Fit at 50?», Journal of Money, Credit and Banking; NBER WP 18668, tabla 5,
    // datos anuales 1980-2011, en niveles); −0,89 con la serie de España (Cutanda, 2018, Dirección General de Presupuestos,
    // documento de trabajo D-2018-01, tabla 3), que en el panel de comunidades autónomas lo encuentra mayor en las recesiones.
    okun: 0.85,
    paroNormal: 0.11,        // paro de la comarca de partida [EST]
    subePronto: 0.9, bajaDespacio: 0.5,   // el paro sube deprisa y baja despacio (asimetría de Cutanda, 2018); la velocidad, [EST]
    durInercia: 0.6,         // duración media del paro: 0,6 de la del año anterior y 0,4 del paro del año (anexo de Fable)
    tipos: 0.5,              // la ganancia neta baja medio punto por cada punto que sube el euríbor (cap. 13: r − i) [EST]
    queda: 0.3,              // parte de cada sacudida que queda para siempre en el nivel (escalón) [EST]
    ford: { beta: 2.5, rho: 0.6, sigma: 0.06, semilla: "ford-almussafes", enComarca: 0.15 },
    modo: "semilla",         // «semilla» (azar fijo, circuito endógeno) o «historia» (el paro real de la Comunitat, 2006-2025)
    // modo «historia»: el año 1 del juego es 2006. La brecha sale del paro real: brecha = (paro normal − paro) / coeficiente.
    // En España el paro se mueve más que la producción: 2,5 puntos de paro por punto de brecha y un paro normal del 15 %
    // dan una brecha de +2,7 % en 2006 y de −5,2 % en 2013 [EST]
    // en el modo historia el pueblo empieza en 2005 con la vivienda ya cara: un 30 % por encima de lo que se puede pagar y
    // subiendo (un 12 % y un 9 % reales en 2004 y 2005). El 30 % está en lo que estimó el Banco de España: la relación entre
    // precio y alquiler, entre un 24 % y un 32 % por encima de su equilibrio en 2004 (Ayuso y Restoy, 2006, «House prices and
    // rents in Spain: does the discount factor matter?», Documento de Trabajo 0609) [VERIFICAR los crecimientos de 2004 y 2005
    // con el valor tasado del Ministerio de Vivienda]. Así la burbuja sigue unos años y se pincha cuando el crédito se cierra
    // pirámide de partida (decisión de Jordi, 04/12): el pueblo se construyó con la de 2025 y la historia lo envejecía 20 años.
    // Población de la Comunitat por edad, en % (Eurostat, demo_r_pjangroup, ES52, 1 de enero), por tramos que empiezan en
    // 0, 15, 25, 40, 55, 65 y 80 años:
    //   2005: 14,6 · 12,2 · 25,9 · 20,4 · 10,8 · 12,1 · 3,8      2025: 13,2 · 11,1 · 17,4 · 23,7 · 14,1 · 14,7 · 5,8
    // El pueblo de 2005 es el de 2025 con cada tramo multiplicado por la razón 2005 / 2025 de la Comunitat (motor.mjs ›
    // piramide2005): hogares sin negocio cambian por copias de otros hasta acercarse a esa pirámide
    historia: { primerAnio: 2006, paroNormal: 0.15, coeficiente: 2.5, sobrevaloracion: 0.30, crecPrecios0: [0.12, 0.09], deudaInicial: 1.5, plazoExtra: 5,
      piramide2005: { tramos: [15, 25, 40, 55, 65, 80], cv2005: [14.6, 12.2, 25.9, 20.4, 10.8, 12.1, 3.8], cv2025: [13.2, 11.1, 17.4, 23.7, 14.1, 14.7, 5.8] } },
  },
  // el convenio (Shaikh, cap. 14; anexo de Fable, § 1.4): inflación con suelo + fuerza · productividad + respuesta · ln(intensidad)
  // indexacionParo [CÁLC]: con mucho paro, los convenios dejan de seguir a los precios. En España la ganancia media anual por
  // trabajador pasó de 22.511 € en 2009 a 22.698 € en 2013: casi quieta en euros, mientras los precios subían (INE, Encuesta
  // de Estructura Salarial) [VERIFICAR las cifras en la tabla del INE]; en 2010 se recortó un 5 % el sueldo público y se
  // congeló hasta 2014 (Real Decreto-ley 8/2010). Calibrado en el modo historia para que de 2009 a 2013 los sueldos nominales
  // del pueblo suban poco y la renta real de los vecinos caiga
  salario: { fuerza: 0.7, respuesta: -0.007, productividad: 0.008, suelo: 0.015, indexacionParo: 6 },   // con 6: de 2009 a 2013 los sueldos del pueblo suben un 4,2 % en euros y bajan un 3,7 % en términos reales (antes, +10,2 % y +1,1 %)
  // Cuánto se separa el empleo de cada sector del empleo total cuando cambia la brecha (peso relativo = e^(s · brecha)).
  // Calibrado con la EPA de la Comunitat Valenciana (INE, tabla 4228, ocupados por sector; medias anuales), 2008 → 2013:
  // construcción −64 %, industria −28 %, servicios −9 %, total −20 %, con la brecha del modo «historia» de +1,2 % a −5,2 %.
  // Elasticidades de cada sector: construcción 16, industria 5,2, servicios 1,5 y total 3,5; aquí, menos la del total.
  // Los servicios (calibrado el 04/12): Eurostat, ocupados por rama en la Comunitat (lfst_r_lfe2en2, ES52), 2008 → 2013:
  // comercio, transporte y hostelería (G-I) −12,8 %; administración, educación y sanidad (O-Q) +2,5 %; resto de servicios
  // privados (J, K, L, M-N, R-U) −12,5 %; total −20,2 % (elasticidad 3,52, la misma que con el INE). G-I se parte en sus tres
  // ramas con la EPA de España (lfsa_egan2): comercio −11,7 %, transporte y almacén −14,1 %, hostelería −8,6 %, escaladas a
  // la caída de la Comunitat. Elasticidades: comercio 2,22, logística 2,72, hostelería 1,60, servicios 2,09, público −0,38
  // (O-Q incluye la educación y la sanidad privadas) [CÁLC]; aquí, menos la del total
  sectores: { construccion: 12.5, industria: 1.7, logistica: -0.8, comercio: -1.3, hosteleria: -1.9, servicios: -1.4, publico: -3.9 },
  // pedidos de fuera de las empresas del pueblo que no tienen rama propia (capa 1): siguen a la brecha (dosier de Fable)
  pedidos: { alu: 2.0, logis: 1.5, bolleria: 0.5, constr: 2.0 },
  // pesoDuracion: cuánto pesa en el reparto de los puestos quien lleva 0, 1 y 2 o más años en paro. La probabilidad mensual
  // de encontrar empleo cae un 53 % en los doce primeros meses (del 16,3 al 7,7 %) y otra vez a la mitad en los doce
  // siguientes (al 3,8 %): 1 / 0,47 / 0,23 (Bentolila, García-Pérez y Jansen, 2017, «Are the Spanish long-term unemployed
  // unemployable?», SERIEs 8; IZA DP 10580, § 4.4.1 y conclusiones; MCVL, recesión)
  demo: null,               // se rellena con P_DEMO al crear el pueblo (más abajo)
  protegidos: [],           // hogares que sigue el alumnado: nadie muere en ellos (decisión de Jordi)
  // finTemporal: parte de los contratos temporales de fuera que acaban cada año. 0,36 desde el 04/12 [CÁLC]: con 0,30 la mitad
  // de los parados llevaba un año o más (50 %); con 0,36, un 35 % sin noticias (España, 2025: Eurostat une_ltu_a, en realismo.mjs)
  trabajo: { finTemporal: 0.36, aniosHastaFijo: 3, edadMaxContrata: 64, pesoDuracion: [1, 0.5, 0.25],
    // sensParo: cuánto sigue el empleo de fuera de los vecinos al de la comarca: puestos ∝ ((1 − paro) / (1 − paro de partida))^1,5.
    // [CÁLC] Calibrado para que, en el modo historia, el paro del pueblo llegue al de la comarca en la crisis (2013: 28 % y
    // 28 %, EPA de la Comunitat Valenciana). Con 1, el pueblo se quedaba en el 22-23 %. Decisión de Jordi (03/12): «que llegue al 28 %».
    sensParo: 1.5 },
  // Escala salarial por edad (decisión de Jordi, 03/12): quien trabaja como asalariado sube de sueldo con los años, además
  // del convenio. Forma: salario medio anual por edad, Encuesta Anual de Estructura Salarial 2023, en la nota del Instituto
  // de Estadística de Extremadura (ambos sexos): menos de 25 años, 12.861 €; 25-34, 19.254 €; 35-44, 22.002 €; 45-54, 24.858 €;
  // 55 o más, 28.362 € (España, 55 o más: 31.114 €). Se usa la forma, no el nivel, y se toma como perfil de cada persona [EST:
  // el corte transversal mezcla generaciones y empleos; VERIFICAR con la tabla de España por edad del INE]
  escalaEdad: [[22, 12861], [30, 19254], [40, 22002], [50, 24858], [60, 28362]],
};


// ================================================================ EL CAPITAL SE MUEVE ENTRE RAMAS (Fable, 03/12/2026; Jordi lo aprueba el 03/12)
// Encendido con el motor dinámico desde el 03/12 (P.din.ramas = { activa: false } lo apaga). Idea (Shaikh, cap. 7, pp. 408 y 452 de la ed. del FCE;
// Rubin, cap. XVIII): en cada rama de la comarca la tasa de ganancia del capital regulador se separa de la normal cuando
// la demanda no coincide con la capacidad; la inversión de la rama sigue a esa diferencia; el empleo sigue primero al uso
// de la capacidad y después a la capacidad. La suma de puestos la sigue dando el reloj; las ramas dan el reparto.
// Todas las cifras son [EST] de Fable: es un prototipo para ver la forma, no una calibración.
export const P_RAMAS = {
  activa: true,
  tasaNormal: 0.055,        // la misma de reguladores.mjs
  beta: 0.5,                // puntos de tasa de ganancia por punto de uso de la capacidad por encima de lo normal [EST]
  betaRama: { construccion: 0.25 },   // la construcción se mueve mucho con el ciclo (EPA 2008-2013): con 0,5 tocaba los topes [EST]
  ajuste: 1.0,              // crecimiento de la capacidad por punto de ganancia sobre la normal [EST]
  gMin: -0.08, gMax: 0.15,  // como en el cartón
  usoMax: 1.10, usoMin: 0.5,
  retraso: 1,               // años que tarda la capacidad nueva en entrar [EST]
  // P.din.sectores guarda la sensibilidad de cada sector MENOS la del empleo total (3,5): aquí se le vuelve a sumar, para
  // tener la demanda de la rama y no solo su peso
  elasticidadTotal: 3.5,
  // el sector público no entra: sus puestos no siguen a ninguna ganancia, los decide un presupuesto
  fuera: ["publico"],
  // pieza B (decisión de Jordi, 03/12: «unirlo a las empresas del pueblo»). Las empresas del pueblo que trabajan para una
  // rama de la comarca siguen a la demanda de esa rama (con las noticias de la rama), no solo a la brecha:
  empresasRama: { logis: "logistica" },
  // y lo que pasa a una rama de servicios a los hogares mueve también la parte del gasto de los vecinos que se queda en el
  // pueblo: si la comarca compra un 15 % menos en las tiendas, los vecinos también, sobre todo en «resto» (ropa, aparatos,
  // hogar) y poco en alimentación [EST]
  enlacePueblo: { comercio: { resto: 1, alim: 0.3 }, hosteleria: { hosteleria: 1 } },
};
function pasoRamas(est, noticias) {
  const D = est.P.din, RM = { ...P_RAMAS, ...(D.ramas || {}) }, d = est.din;
  if (!RM.activa) return;
  d.ramas ||= Object.fromEntries(Object.keys(d.puestos0).filter(s => !RM.fuera.includes(s)).map(s => [s, { K: 1, cola: Array(RM.retraso).fill(1), desplaza: 1 }]));
  for (const n of noticias) if (n.tipo === "demandaRama" && d.ramas[n.sector]) {
    d.ramas[n.sector].desplaza *= 1 + n.cambio;
    // pieza B (03/12): las tiendas del pueblo notan lo mismo que las de la comarca. Una parte del gasto de los vecinos en
    // cada grupo deja de quedarse en el pueblo (o vuelve), y las tiendas del grupo se lo reparten como siempre (moverClientes)
    const enlace = RM.enlacePueblo?.[n.sector];
    if (enlace) for (const [g, peso] of Object.entries(enlace)) if (est.P.local[g] != null) est.P.local[g] *= 1 + peso * n.cambio;
  }
  for (const r of Object.values(d.ramas)) r.DAnt = r.D ?? 1;
  for (const [s, r] of Object.entries(d.ramas)) {
    r.K = r.cola.shift();                                           // la capacidad que se decidió antes
    r.Dref = Math.exp(((D.sectores[s] ?? 0) + RM.elasticidadTotal) * d.x);   // la demanda de la rama según el ciclo
    r.D = r.Dref * r.desplaza;                                      // y según las noticias de la rama
    r.uso = acotar(r.D / r.K, RM.usoMin, RM.usoMax);                // primero responde el uso de la capacidad
    r.Q = r.K * r.uso;                                              // lo que se produce: de aquí salen los puestos
    r.tasa = acotar(RM.tasaNormal + (RM.betaRama?.[s] ?? RM.beta) * (r.D / r.K - 1), -0.10, 0.25);   // ganancia del capital regulador de la rama
    r.g = acotar(RM.ajuste * (r.tasa - RM.tasaNormal), RM.gMin, RM.gMax);     // la inversión sigue a la ganancia frente a la normal
    r.cola.push((r.cola.length ? r.cola[r.cola.length - 1] : r.K) * (1 + r.g));
  }
}

// ocupados de cada sexo y cuántos tienen jornada parcial o reducida por cuidado (como lo cuenta sexo.mjs; la EPA es de todos los ocupados)
function contarJornada(est) {
  const J = { ocupados: { M: 0, H: 0 }, parcial: { M: 0, H: 0 } };
  for (const h of est.hogares) for (const p of h.personas) if ((p.situacion === "asalariado" && p.jornada) || p.situacion === "autonomo") { const s = p.sexo === "H" ? "H" : "M"; J.ocupados[s]++; if (p.jornada === "parcial" || p.cuida) J.parcial[s]++; }
  return J;
}
// ---------------------------------------------------------------- al acabar de crear el pueblo
export function iniciarDinamica(est) {
  const D = est.P.din, R = D.reloj;
  est.din = { x: 0, xAnt: 0, sh: 0, u: R.paroNormal, uAnt: R.paroNormal, dur: 1, L: 1, LAnt: 1, z: 0, a: 0, aAnt: 0,
      euribor0: est.euribor, puestos0: {}, temporales0: {}, flujos: {}, historia: [] };
  const anio = est.anio;
  if (R.modo === "historia" && est.viv && R.historia.sobrevaloracion) { est.viv.precio *= 1 + R.historia.sobrevaloracion; est.viv.crecPrecios = [...R.historia.crecPrecios0]; }
  // y con más deuda que en 2025: en 2005 los hogares debían el 111 % de su renta y en 2025, el 68 % (Eurostat, nasa_10_ki,
  // DIR_S14_S15). El pueblo sale de 2025, así que en el modo historia las hipotecas de partida se multiplican (auditoría, 04/12)
  if (R.modo === "historia" && R.historia.deudaInicial && R.historia.deudaInicial !== 1)
    for (const h of est.hogares) if (h.vivienda.tenencia === "hipoteca") {
      const hip = h.vivienda.hipoteca; hip.capital *= R.historia.deudaInicial;
      hip.plazo = Math.min(R.historia.plazoMax ?? 35, hip.plazo + (R.historia.plazoExtra ?? 0));   // entonces se firmaban a más años [EST]
    }
  est.hogares.forEach(h => h.personas.forEach((p, i) => {
    // antigüedad de partida (fija, sale del hogar y la persona, no cambia de un año a otro)
    if (p.situacion === "asalariado" && p.lugar === "fuera") {
      const t = (azarHogar(h.id, 900 + i, 0) + 1) / 2;
      p.alta = p.contrato === "temporal" ? anio - Math.floor(t * 3) : anio - Math.max(1, Math.min(p.edad - 18, Math.round(2 + t * 25)));
      est.din.puestos0[p.sector] = (est.din.puestos0[p.sector] || 0) + 1;
      if (p.contrato === "temporal") est.din.temporales0[p.sector] = (est.din.temporales0[p.sector] || 0) + 1;
    }
    // los parados de partida entran en la cola: casi la mitad lleva más de un año (EPA) [EST]
    if (p.situacion === "parado" && !p.paro) {
      const t = (azarHogar(h.id, 950 + i, 0) + 1) / 2;
      p.paro = { desde: anio - (t < 0.55 ? 0 : t < 0.75 ? 1 : 2), salario: (p.ingresoBase || 0) > 0 ? p.ingresoBase * 1.6 : sueldoEntrada(est, p, est.P.smi * 1.1), empresa: null, sector: null, inicial: true };
    }
  }));
  // el pueblo es una muestra de la comarca: los que buscan empleo fuera (ocupados fuera y parados) de partida
  est.din.disponibles0 = disponiblesFuera(est); est.din.empleoFuera0 = Object.values(est.din.puestos0).reduce((a, b) => a + b, 0);
  if (D.demo && D.demo.activa) iniciarDemografia(est);
}

// ---------------------------------------------------------------- 1. el reloj de fuera (al empezar el año, tras las noticias)
export function pasoReloj(est, noticias) {
  const D = est.P.din, R = D.reloj, S = D.salario, d = est.din, anio = est.anio;
  // participación de los salarios de la comarca (desviación): lo que la fuerza del trabajo no recoge de la productividad,
  // y la curva clásica con la intensidad del paro del año pasado
  const intensidad = d.u * d.dur / (R.modo === "historia" ? R.historia.paroNormal : R.paroNormal);
  d.sh += (S.fuerza - 1) * S.productividad + S.respuesta * Math.log(intensidad);
  // ganancia neta (desviación): menos salario y menos interés
  const neta = -d.sh - R.tipos * (est.euribor - d.euribor0);
  // sacudida del año: azar fijo y noticias
  // pieza «calma» (temporalización, Fable 05/12): los años que juega la clase van sin las sacudidas del azar
  const calma = noticias.some(n => n.tipo === "calma"), azarAnio = calma ? 0 : R.sigma * normal(R.semilla, anio);
  let sacudida = azarAnio, choqueFord = 0;
  for (const n of noticias) {
    if (n.tipo === "ciclo") sacudida += n.choque;
    if (n.tipo === "empleoComarca") sacudida += n.cambio / R.okun * 0.75;        // −5 % de empleo en la comarca ≈ −5 puntos de brecha
    if (n.tipo === "ford") { choqueFord += n.cambio; sacudida += R.ford.enComarca * n.cambio; }   // «la Ford cierra una línea» arrastra a la comarca
  }
  const Hh = R.historia, anioReal = Hh.primerAnio + anio - 2, real = R.modo === "historia" ? PARO_CV[anioReal] : null;
  d.xAnt = d.x; d.uAnt = d.u; d.LAnt = d.L;
  if (real != null) {
    // la historia real: el paro de la Comunitat de ese año; la brecha sale de él; las noticias empujan además
    d.anioReal = anioReal;
    // el euríbor y el crédito de ese año (si no hay una noticia de euríbor o de crédito que mande)
    if (EURIBOR_HIST[anioReal] && !noticias.some(n => n.tipo === "euribor")) { [est.euribor, est.euriborDic] = EURIBOR_HIST[anioReal].map(x => x / 100); }
    const mandaCredito = noticias.some(n => n.tipo === "credito");
    if (est.banco && !mandaCredito) { est.banco.facilidad = facilidadHistoria(anioReal); }
    // las hipotecas de relevo: las que se firmaron de verdad ese año en la Comunitat (si no hay una noticia de crédito que mande)
    est.relevoHipHist = !mandaCredito && HIPOTECAS_CV[anioReal] ? HIPOTECAS_CV[anioReal] : null;
    // los depósitos: tipos y parte a plazo reales de ese año (si no hay una noticia de euríbor que mande)
    est.depHist = !noticias.some(n => n.tipo === "euribor") && DEPOSITOS_HIST[anioReal] ? DEPOSITOS_HIST[anioReal] : null;
    // el turismo de València de ese año (si no hay una noticia de turismo que mande)
    est.turismoHist = !noticias.some(n => n.tipo === "turismo") && TURISMO_CV[anioReal] && TURISMO_CV[anioReal - 1] ? TURISMO_CV[anioReal] / TURISMO_CV[anioReal - 1] - 1 : null;
    // la subida de los convenios de ese año, desde 2014 (si no hay una noticia de salarios que mande)
    est.convenioHist = CONVENIO_HIST[anioReal] != null && !noticias.some(n => n.tipo === "convenio" || n.tipo === "salarios") ? CONVENIO_HIST[anioReal] / 100 : null;
    // los sueldos públicos de ese año (recorte de 2010, paga de 2012)
    est.subidaPublicaHist = SALARIO_PUBLICO_HIST[anioReal] != null ? SALARIO_PUBLICO_HIST[anioReal] / 100 : null;
    // el salario mínimo de ese año, frente al sueldo medio (05/12): el pueblo empieza con los sueldos de 2025, así que el mínimo
    // no puede ser el de 2025 en euros; se pone en la misma proporción del sueldo medio que tenía ese año en España
    est.smiHist = SMI_RATIO[anioReal] != null && !noticias.some(n => n.tipo === "smi") ? SMI_RATIO[anioReal] / SMI_RATIO[2025] : null;
    d.u = acotar(real / 100 - R.okun * sacudida * 0, 0.04, 0.35);
    d.x = (Hh.paroNormal - d.u) / Hh.coeficiente + (sacudida - R.sigma * normal(R.semilla, anio));
    d.L *= 1 + R.queda * (d.x - d.xAnt);
    d.dur = R.durInercia * d.dur + (1 - R.durInercia) * d.uAnt / Hh.paroNormal;
  } else {
    d.x = R.rho * d.x + R.kappa * neta + sacudida;
    d.L *= 1 + R.queda * sacudida;
    // el paro de la comarca: sube deprisa y baja despacio
    const objetivo = R.paroNormal - R.okun * d.x;
    d.u = acotar(d.u + (objetivo > d.u ? R.subePronto : R.bajaDespacio) * (objetivo - d.u), 0.04, 0.35);
    d.dur = R.durInercia * d.dur + (1 - R.durInercia) * d.uAnt / R.paroNormal;
  }
  // la Ford: su propio reloj, ligado a la brecha
  // (en el modo «historia», sin sacudidas propias: no hay serie oficial de la producción de Almussafes)
  d.z = R.ford.rho * d.z + (real != null || calma ? 0 : R.ford.sigma * normal(R.ford.semilla, anio)) + choqueFord;
  d.aAnt = d.a; d.a = acotar(R.ford.beta * d.x + d.z, -1.2, 0.6);
  est.cicloGeneral = Math.exp(d.x); est.produccionFord = Math.exp(d.a);
  // pedidos de fuera de las empresas del pueblo sin rama propia
  const enlazadas = (D.ramas?.activa ?? P_RAMAS.activa) ? { ...P_RAMAS.empresasRama, ...(D.ramas?.empresasRama || {}) } : {};
  for (const [id, s] of Object.entries(D.pedidos)) {
    const e = est.empresas.find(k => k.id === id); if (!e || e.cerrada || e.regulado || enlazadas[id]) continue;
    e.pedidos *= Math.max(0.2, (1 + s * d.x) * d.L) / Math.max(0.2, (1 + s * d.xAnt) * d.LAnt);
  }
  d.intensidad = intensidad;
  pasoRamas(est, noticias);
  for (const [id, rama] of Object.entries(enlazadas)) {   // pieza B: los pedidos siguen a la demanda de su rama
    const e = est.empresas.find(k => k.id === id), r = d.ramas?.[rama]; if (!e || e.cerrada || e.regulado || !r) continue;
    e.pedidos *= r.D / (r.DAnt || 1);
  }
}

// ---------------------------------------------------------------- pieza C: la historia de cada persona, año a año
// Al cerrar el año se anota qué hace cada persona: trabaja en el pueblo o fuera (y en qué rama), está en paro, estudia,
// está jubilada o no trabaja fuera de casa. Con eso se cuenta el trasvase: quién pasa de una rama a otra (directamente o
// tras un tiempo en paro) y quién entra y sale de cada rama. «El trabajo cambia de rama; las personas, no siempre.»
export function codigoPersona(p) {
  if (p.situacion === "asalariado" || p.situacion === "autonomo") return `${p.lugar === "fuera" ? "fuera" : "dentro"}:${p.sector || "otros"}`;
  return { parado: "paro", estudiante: "estudia", menor: "estudia", pensionista: "jubilada", inactivo: "casa" }[p.situacion] || p.situacion;
}
export function anotarHistorias(est) {
  const anio = est.anio, t = { cambian: {}, entran: {}, salen: {}, personas: 0 };
  const ramaDe = c => c && c.includes(":") ? c.split(":")[1] : null;
  for (const h of est.hogares) h.personas.forEach((p, k) => {
    if (!p.pid) p.pid = `${h.id}-${k}-${anio}`;
    const c = codigoPersona(p); p.hist = p.hist || []; p.desde = p.desde ?? anio;
    const antes = p.hist.length ? p.hist[p.hist.length - 1] : null; p.hist.push(c);
    const ra = ramaDe(antes), rn = ramaDe(c);
    // la última rama en la que trabajó (para contar a quien cambia de rama tras pasar por el paro)
    if (rn) { if (p.ultimaRama && p.ultimaRama !== rn) { const key = `${p.ultimaRama}→${rn}`; t.cambian[key] = (t.cambian[key] || 0) + 1; t.personas++; } p.ultimaRama = rn; }
    if (antes && ra !== rn) { if (ra) t.salen[ra] = (t.salen[ra] || 0) + 1; if (rn) t.entran[rn] = (t.entran[rn] || 0) + 1; }
  });
  return t;
}

// vecinos que trabajan fuera o buscan empleo (los que viven del mercado de trabajo de la comarca)
function disponiblesFuera(est) {
  let n = 0;
  for (const h of est.hogares) for (const p of h.personas) if ((p.situacion === "asalariado" && p.lugar === "fuera") || (p.situacion === "parado" && p.edad < est.P.din.trabajo.edadMaxContrata)) n++;
  return n;
}
// ---------------------------------------------------------------- 2. el trabajo de quien trabaja fuera (en el plan de las empresas)
export function trabajoFuera(est, flujos) {
  const D = est.P.din, T = D.trabajo, d = est.din, anio = est.anio;
  const f = { finContrato: 0, despidosSector: 0, contratadosFuera: 0, aFijo: 0 };
  const porSector = {};
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.situacion === "asalariado" && p.lugar === "fuera") (porSector[p.sector] ||= []).push(p); }));
  const cola = [];
  est.hogares.forEach(h => h.personas.forEach(p => { if (p.situacion === "parado" && p.paro && p.paro.desde < anio && p.edad < T.edadMaxContrata && p.edad >= 16) cola.push(p); }));
  // Puestos de la comarca para los vecinos: el pueblo es una muestra de la comarca. El empleo de fuera crece con los
  // vecinos que lo buscan (jóvenes que acaban de estudiar, gente que llega) y sigue a la tasa de paro de la comarca; se
  // reparte entre los sectores según su peso de partida y su sensibilidad a la brecha.
  const R = D.reloj, total = d.empleoFuera0 * (disponiblesFuera(est) / d.disponibles0) * Math.pow((1 - d.u) / (1 - (d.u0 ?? R.paroNormal)), T.sensParo ?? 1);
  const pesosRef = Object.fromEntries(Object.entries(d.puestos0).map(([s, n0]) => [s, n0 * Math.exp((D.sectores[s] ?? 0) * d.x)]));
  // PROTOTIPO ramas: los puestos de cada rama siguen a lo que produce (capacidad × uso); la suma, al reloj
  const eT = { ...P_RAMAS, ...(D.ramas || {}) }.elasticidadTotal;
  const pesos = d.ramas ? Object.fromEntries(Object.entries(d.puestos0).map(([s, n0]) => [s, d.ramas[s] ? n0 * d.ramas[s].Q * Math.exp(-eT * d.x) : pesosRef[s]])) : pesosRef;
  const sumaPesos = Object.values(pesosRef).reduce((a, b) => a + b, 0);
  const vacantes = {};
  for (const [s, n0] of Object.entries(d.puestos0)) {
    const objetivo = Math.max(0, Math.round(total * pesos[s] / sumaPesos));
    if (d.ramas && d.ramas[s]) d.ramas[s].puestos = objetivo;
    const ps = porSector[s] || [];
    // quien encadena tres años de temporal pasa a fijo, pero el sector conserva su parte de temporales de partida
    // (en España la temporalidad es de cada sector: la hostelería y el comercio la mantienen)
    { const parte0 = (d.temporales0[s] || 0) / n0, nTemp = ps.filter(p => p.contrato === "temporal").length;
      let pueden = Math.max(0, nTemp - Math.round(parte0 * ps.length));
      for (const p of ps.filter(p => p.contrato === "temporal").sort((a, b) => (a.alta ?? 0) - (b.alta ?? 0))) {
        if (pueden <= 0) break;
        if (anio - (p.alta ?? anio) >= T.aniosHastaFijo) { p.contrato = "indefinido"; f.aFijo++; pueden--; }
      } }
    let temp = ps.filter(p => p.contrato === "temporal").sort((a, b) => (a.alta ?? 0) - (b.alta ?? 0));
    let fijos = ps.filter(p => p.contrato !== "temporal");
    // rotación normal: acaban los contratos temporales más antiguos
    const acaban = temp.slice(0, Math.round(T.finTemporal * temp.length));
    for (const p of acaban) { aParo(p, anio); f.finContrato++; }
    temp = temp.slice(acaban.length);
    let quedan = temp.length + fijos.length;
    // si el sector encoge: salen los temporales más recientes y después los fijos con menos antigüedad
    if (quedan > objetivo) {
      let sobra = quedan - objetivo;
      // pieza «erte» (Fable, 05/12): ese año, una parte de quien sobra en la comarca no va al paro: queda en suspensión (los fijos primero)
      if (est.erteNoticia && est.erteNoticia.anio === anio) { let enErte = Math.round(sobra * est.erteNoticia.parte); sobra -= enErte;
        for (const p of [...fijos, ...temp]) { if (enErte <= 0) break; p.erte = { anio }; f.erteFuera = (f.erteFuera || 0) + 1; enErte--; } }
      const orden = [...temp.slice().reverse(), ...fijos.slice().sort((a, b) => (b.alta ?? 0) - (a.alta ?? 0))].filter(p => !(p.erte && p.erte.anio === anio));
      for (const p of orden) { if (sobra <= 0) break; aParo(p, anio); f.despidosSector++; sobra--; quedan--; }
    }
    vacantes[s] = Math.max(0, objetivo - quedan);
  }
  // los puestos libres se reparten entre los grupos de duración del paro (0, 1, 2 o más años), cada uno según cuántos
  // son y su peso (quien lleva más tiempo pesa menos), por restos mayores: sin sorteo. Dentro de cada grupo, primero quien
  // viene del mismo sector y después el más joven.
  const usado = new Set();
  const grupoDe = p => Math.min(2, anio - 1 - p.paro.desde);
  const tomar = (s, n) => {
    const libres = cola.filter(p => !usado.has(p));
    const W = T.pesoDuracion, cuenta = [0, 1, 2].map(g => libres.filter(p => grupoDe(p) === g).length);
    const tot = cuenta.reduce((a, c, g) => a + c * W[g], 0); if (!tot) return;
    const exacto = cuenta.map((c, g) => Math.min(c, n * c * W[g] / tot)), cupo = exacto.map(Math.floor);
    let resto = Math.min(n, libres.length) - cupo.reduce((a, b) => a + b, 0);
    for (const g of [0, 1, 2].sort((a, b) => (exacto[b] - cupo[b]) - (exacto[a] - cupo[a]))) { if (resto <= 0) break; if (cupo[g] < cuenta[g]) { cupo[g]++; resto--; } }
    const elegidos = [];
    for (const g of [0, 1, 2]) elegidos.push(...libres.filter(p => grupoDe(p) === g).sort((a, b) => ((b.paro.sector === s) - (a.paro.sector === s)) || (a.edad - b.edad)).slice(0, cupo[g]));
    for (const p of elegidos) {
      usado.add(p);
      const salario = p.paro.salario * (p.paro.inicial ? 1 : est.P.salarioRecolocacion);
      Object.assign(p, { situacion: "asalariado", lugar: "fuera", sector: s, contrato: "temporal", alta: anio, ingresoBase: salario / est.idx.salario, ingreso: salario });
      delete p.paro; f.contratadosFuera++; contratoNuevo(est, p, p.id || p.nombre || s + f.contratadosFuera);
    }
  };
  for (const [s, n] of Object.entries(vacantes)) if (n > 0) tomar(s, n);
  flujos.recolocados = (flujos.recolocados || 0) + f.contratadosFuera;
  flujos.despidosComarca = (flujos.despidosComarca || 0) + f.despidosSector;
  d.flujos = f;
}

// ---------------------------------------------------------------- 3. el convenio con la curva clásica (Shaikh, cap. 14)
export function convenioDinamico(est, convenioBase) {
  const S = est.P.din.salario, d = est.din;
  // con mucho paro, la parte del convenio que sigue a los precios (y su suelo) se debilita: con el doble del paro normal,
  // a la mitad (decisión de Jordi, 03/12, 23:32: sueldos en la crisis). Ver «indexacionParo» en P_DIN.salario
  const int = Math.max(0.2, d.intensidad ?? 1), fi = 1 / (1 + (S.indexacionParo ?? 0) * Math.max(0, int - 1));
  const c = fi * Math.max(S.suelo, convenioBase) + S.fuerza * S.productividad + S.respuesta * Math.log(int);
  return Math.max(0, c);   // el salario nominal no baja
}

// ---------------------------------------------------------------- lo que se enseña
export function resumenDinamica(est) {
  const d = est.din; if (!d) return null;
  return { anioReal: d.anioReal ?? null, brecha: d.x, nivel: d.L, paroComarca: d.u, duracion: d.dur, participacionSalarial: d.sh, ford: Math.exp(d.a), ...d.flujos, demo: d.demoAnio || null,
    ramas: d.ramas ? Object.fromEntries(Object.entries(d.ramas).map(([s, r]) => [s, { demanda: r.D, capacidad: r.K, uso: r.D / r.K, tasa: r.tasa, inversion: r.g, puestos: r.puestos }])) : null };
}

// ================================================================ 4. LA DEMOGRAFÍA (capa 4; decisiones de Jordi, 02/12)
// Sin sorteo cada año: cada persona tiene fijada desde el principio la edad a la que morirá (según la tabla de mortalidad)
// y la edad a la que acaba de estudiar; los nacimientos se acumulan hogar a hogar. Los hogares que sigue el alumnado no
// pierden a nadie por muerte (P.din.protegidos). Población real con inmigración: el pueblo sigue la proyección del INE
// para la Comunitat Valenciana (+19,0 % de 2024 a 2039; INE, Proyecciones de Población 2024-2074, nota de prensa), más
// en los años buenos de la comarca. Quien llega necesita un piso libre de alquiler; si no lo hay, presiona el alquiler.
// Cuando una casa se queda vacía: entra un joven del pueblo que se emancipa o, si no lo hay, un hogar que llega de fuera,
// con la casa y los ahorros que había (herencia; decisión de Jordi).
export const P_DEMO = {
  activa: true,
  // probabilidad de morir en un año, por edad (ambos sexos). INE, Tablas de mortalidad por comunidad autónoma, Comunitat
  // Valenciana, 2025: «riesgo de muerte» de cada tramo de cinco años (series TM6910 a TM37478), pasado a un año con
  // 1 − (1 − q5)^(1/5). Los tramos de 45-49 y 55-59 están interpolados; menos de 40 años y 95 o más, [EST]
  mortalidad: [[40, 0.0005], [45, 0.0009], [50, 0.0015], [55, 0.0024], [60, 0.0040], [65, 0.0064], [70, 0.0095], [75, 0.0151],
    [80, 0.0255], [85, 0.0452], [90, 0.0890], [95, 0.1630], [200, 0.30]],
  // acabar de estudiar: probabilidad por año según la edad (se convierte en una edad fija para cada estudiante) [EST]
  finEstudios: [[18, 0], [22, 0.12], [26, 0.35], [200, 0.6]],
  // Edad de jubilación: la legal es de 66 años y 10 meses en 2026 y de 67 desde 2027, o 65 con una carrera larga (38 años
  // y 3 meses cotizados en 2026; 38 y 6 meses desde 2027) (Ley 27/2011, hoy disposición transitoria 7.ª de la LGSS)
  // [VERIFICAR en el BOE: no se pudo abrir el texto consolidado el 03/12]. En el pueblo, 66 años: un punto medio entre
  // quienes se jubilan a los 65 con carrera larga y a la edad legal [EST]
  edadJubilacion: 66,
  // Pensiones del año 1 (2025), que suben con el IPC. Real Decreto 35/2025 (BOE, 22/01/2025), art. 3.1 y anexo I: máxima,
  // 45.746,40 € al año; mínima de jubilación con 65 años y cónyuge no a cargo, 11.620,00 € (sin cónyuge, 12.241,60; con
  // cónyuge a cargo, 15.786,40). Para 2026, Real Decreto 39/2026: 47.034,40; 12.441,80; 13.106,80 y 17.592,40.
  // Tasa de sustitución: la pensión mediana de 65 a 74 años es 0,75 o más del salario mediano de 50 a 59 en España (0,58 en
  // la UE), 2022 (Comisión Europea y Comité de Protección Social, Pension Adequacy Report 2024, vol. I, p. 43).
  // Viudedad: el 52 % de la base reguladora, con carácter general (La Moncloa, «Pensión de viudedad», 2026); aquí, de la
  // pensión o el salario de quien muere [EST]
  tasaSustitucion: 0.75, pensionMin: 11620, pensionMax: 45746.4, viudedad: 0.52,
  // Pensión según la carrera (decisión de Jordi, 03/12, 23:32: «construye todo»). La tasa de sustitución de arriba es la de
  // una carrera completa. Con menos años cotizados, la pensión es un porcentaje de ella: el 50 % con 15 años y el 100 % con
  // 36,5 años (Ley General de la Seguridad Social, art. 210; desde 2027, 37 años) [APROX: aquí, en línea recta]. Con menos de
  // 15 años no hay pensión contributiva: pensión no contributiva, 7.905,80 € al año en 2025 (564,70 € × 14; IMSERSO,
  // resumen de las pensiones no contributivas de 2025, comprobado el 04/12). Cuentan como cotizados los años trabajados (también a jornada parcial o con reducción
  // por cuidado de un hijo) y los de paro con prestación. Los años de antes del año 1 se estiman: desde los 20 años, menos
  // un hueco (paro sin prestación, empleo sin contrato) que para las mujeres es mayor cuanto antes nacieron [EST, calibrado con la brecha de las altas]. Así la pensión nueva de las mujeres queda por debajo de
  // la de los hombres: en las altas de jubilación de 2025, un 17,5 % (y un 30,4 % en las que se cobran) (Devesa y otros,
  // 2026, «La pensión de jubilación en España desde una perspectiva de género», Universitat de València, Estudios de
  // Actualidad EA-2026-1, con datos de eSTADISS, Seguridad Social).
  carrera: { activa: true, inicio: 22, hueco: { M: [[1955, 20], [1965, 16], [1980, 12], [9999, 8]], H: [[9999, 4]] }, minimoAnios: 15, pctMinimo: 0.5, aniosCompleta: 36.5, noContributiva: 7905.80 },
  // hijos por año en un hogar con dos adultos, alguno de 25 a 39 años, y menos de 3 menores. Ajustado para que el pueblo
  // tenga la natalidad de la Comunitat Valenciana: 6,61 nacimientos por 1.000 habitantes en 2024 (6,72 en 2023) (INE, en
  // CES de la Comunitat Valenciana, Memoria 2025, cuadro 13.12). Mortalidad de la Comunitat en 2024: 8,6 a 8,9 por 1.000.
  nacimiento: 0.065,
  crecimientoINE: 0.0117,             // (1,19)^(1/15) − 1: población de la Comunitat Valenciana, 2024-2039
  sensCiclo: 3,                       // la inmigración sigue al empleo: un 3 % más por cada punto de brecha [EST]
};
const tabla = (t, edad) => t.find(([lim]) => edad < lim)[1];
// salario de referencia a una edad: interpolación lineal en la escala (plano por debajo de la primera y por encima de la última)
function escala(t, e) { if (e <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (e <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (e - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; }
const u0 = (id, k) => (azarHogar(id, k, 0) + 1) / 2;          // número fijo de cada hogar y persona, del año 0
function edadDeMorir(edad, u, M) { let S = 1; for (let a = edad; a < 125; a++) { S *= 1 - tabla(M.mortalidad, a); if (S < u) return a + 1; } return 125; }
function edadDeAcabar(edad, u, M) { let S = 1; for (let a = edad; a < 40; a++) { S *= 1 - tabla(M.finEstudios, a); if (S < u) return a + 1; } return 40; }
function destinos(est, h, p, k) {
  const M = est.P.din.demo;
  if (p.vida == null) p.vida = edadDeMorir(p.edad, u0(h.id, 1000 + k), M);
  if (p.finEstudios == null && (p.situacion === "estudiante" || p.situacion === "menor")) p.finEstudios = Math.max(16, edadDeAcabar(Math.max(16, p.edad), u0(h.id, 1100 + k), M));
}
export function iniciarDemografia(est) {
  est.hogares.forEach(h => { h.personas.forEach((p, k) => destinos(est, h, p, k)); h.fert = u0(h.id, 1200); });
  est.din.demo = { nuevos: 0, acumLlegadas: 0, poblacion0: est.hogares.reduce((s, h) => s + h.personas.length, 0) };
}

const SECTORES_LLEGAN = ["hosteleria", "construccion", "servicios", "logistica", "comercio", "servicios"];   // [EST]
const FORMAS = [[30, 28, 3], [27], [36, 34, 7, 10], [26, 25], [41, 38, 12], [33]];   // edades de los hogares que llegan [EST]

export function pasoDemografia(est) {
  const D = est.P.din, M = D.demo, d = est.din, anio = est.anio, k = est.idx.ipcAcum;
  if (!M || !M.activa) return;
  const protegidos = new Set(D.protegidos || []);
  let jornadaPueblo = null;   // asalariados y jornadas parciales de cada sexo (se cuentan la primera vez que hacen falta)
  const fl = { muertes: 0, jubilados: 0, nuevosActivos: 0, nacimientos: 0, emancipados: 0, llegan: 0, sinPiso: 0, personasLlegan: 0, reducen: { M: 0, H: 0 }, escuela: 0, abuelos: 0, vuelven: 0 };
  const dejaPuesto = p => { const e = p.empresa && est.empresas.find(x => x.id === p.empresa); if (e && !e.cerrada) { e.empleo = Math.max(0, e.empleo - 1); if (p.contrato === "temporal") e.temporales = Math.max(0, e.temporales - 1); } };
  const vacias = [];
  for (const h of est.hogares) {
    const quedan = []; let viudedad = 0;
    h.personas.forEach((p, i) => {
      if (M.carrera && M.carrera.activa) sumarCotizado(p, anio, M.carrera);   // años cotizados (pensión según la carrera)
      p.edad += 1;
      if (p.situacion === "asalariado" && p.ingresoBase > 0 && D.escalaEdad) p.ingresoBase *= escala(D.escalaEdad, p.edad) / escala(D.escalaEdad, p.edad - 1);   // escala salarial por edad
      if (p.edad >= p.vida && !protegidos.has(h.id) && !p.local) {          // muere (los dueños de un local, [SIMPLIFICADO], siguen)
        fl.muertes++; dejaPuesto(p);
        viudedad = Math.max(viudedad, M.viudedad * (p.situacion === "pensionista" ? (p.ingreso || 0) : 0.6 * (p.ingreso || 0)));
        return;
      }
      if (p.situacion === "menor" && p.edad >= 16) p.situacion = "estudiante";
      if (p.situacion === "estudiante" && p.edad >= (p.finEstudios ?? 22)) {    // acaba de estudiar y busca su primer empleo
        Object.assign(p, { situacion: "parado", ingreso: 0, ingresoBase: 0, paro: { desde: anio - 1, salario: sueldoEntrada(est, p, 1.15 * est.idx.smi), empresa: null, sector: null, sinPrestacion: true } });
        fl.nuevosActivos++;
      }
      if (p.edad >= M.edadJubilacion && !p.local && ["asalariado", "autonomo", "parado", "inactivo"].includes(p.situacion)) {   // se jubila (también quien estaba inactivo, con sus años cotizados)
        const ultimo = p.situacion === "parado" ? (p.paro ? p.paro.salario : 0) : p.situacion === "inactivo" ? (p.ultimoSalario || 0) * (est.idx.salario / (p.ultimoIdx || est.idx.salario)) : (p.ingreso || 0);
        dejaPuesto(p);
        const C = M.carrera && M.carrera.activa ? M.carrera : null, anios = C ? p.cot ?? 0 : Infinity;
        const pct = !C ? 1 : anios < C.minimoAnios ? 0 : Math.min(1, C.pctMinimo + (1 - C.pctMinimo) * (anios - C.minimoAnios) / (C.aniosCompleta - C.minimoAnios));
        const pension = pct === 0 ? C.noContributiva * k : Math.min(M.pensionMax * k, Math.max(M.pensionMin * k, M.tasaSustitucion * ultimo * pct));
        p.pensionNueva = { anio, anios, pct };
        for (const c of ["empresa", "lugar", "contrato", "sector", "paro", "erte", "alta", "cuida", "jornada"]) delete p[c];
        Object.assign(p, { situacion: "pensionista", ingresoBase: pension / (k * (est.idx.pensiones ?? 1)), ingreso: pension });
        fl.jubilados++;
      }
      quedan.push(p);
    });
    // pensión de viudedad: la cobra quien queda con 60 años o más, si es pensionista o inactivo [SIMPLIFICADO]
    if (viudedad > 0 && quedan.length) {
      const v = quedan.filter(p => p.edad >= 60 && ["pensionista", "inactivo"].includes(p.situacion))[0];
      if (v) { const extra = viudedad / (k * (est.idx.pensiones ?? 1)); v.ingresoBase = (v.situacion === "pensionista" ? (v.ingresoBase || 0) : 0) + extra; v.ingreso = v.ingresoBase * k * (est.idx.pensiones ?? 1); v.situacion = "pensionista"; }
    }
    h.personas = quedan;
    // jornada de quien ha entrado a trabajar este año. Desde el 04/12, a jornada parcial mientras la parte de asalariados de su
    // sexo con jornada parcial (o reducida por cuidado) esté por debajo de la de la EPA (sexo.mjs): los contratos a tiempo
    // parcial se acaban más a menudo, y con la parte de la EPA en las altas la jornada parcial iba bajando (del 20 al 14 % en 20 años)
    for (const p of quedan) { if (p.situacion === "asalariado" && !p.jornada) { const s = p.sexo === "H" ? "H" : "M";
        const J = jornadaPueblo || (jornadaPueblo = contarJornada(est));
        if (J.parcial[s] < F_SEXO.parcial[s] * J.ocupados[s]) { p.jornada = "parcial"; J.parcial[s]++; } else p.jornada = "completa"; J.ocupados[s]++; }
      else if (p.situacion !== "asalariado" && p.jornada) delete p.jornada; }
    // quien redujo la jornada para cuidar vuelve a la jornada completa cuando el menor cumple los años de la regla
    for (const p of quedan) if (p.cuida && (anio >= p.cuida.hasta || p.situacion !== "asalariado")) { delete p.cuida; fl.vuelven = (fl.vuelven || 0) + 1; }
    // nacimientos: cada hogar que puede tenerlos los acumula; cuando llega a uno, nace un niño
    const adultos = quedan.filter(p => p.edad >= 18), menores = quedan.filter(p => p.edad < 18).length;
    if (adultos.length >= 2 && menores < 3 && adultos.some(p => p.edad >= 25 && p.edad <= 39)) {
      h.fert = (h.fert ?? 0) + M.nacimiento;
      if (h.fert >= 1) { h.fert -= 1; const p = { edad: 0, situacion: "menor", ingreso: 0, ingresoBase: 0 }; ponerSexo(est, h, p, "nace"); destinos(est, h, p, 5000 + anio); h.personas.push(p); fl.nacimientos++; cuidarBebe(est, h, fl); }
    }
    if (!h.personas.length) { vacias.push(h); h.fondos = 0; }   // los fondos de quien muere van a sus herederos (fila «fondosMudanza»)
  }
  // casas vacías: primero se emancipa un joven del pueblo que vive con sus padres; si no lo hay, llega un hogar de fuera
  for (const h of vacias) {
    let joven = null;
    for (const o of est.hogares) { if (joven || o === h || o.personas.length < 3) continue; const mayor = Math.max(...o.personas.map(p => p.edad));
      const c = o.personas.find(p => p.edad >= 25 && p.edad <= 38 && p.edad <= mayor - 16 && (p.situacion === "asalariado" || p.situacion === "autonomo") && !p.local); if (c) joven = { o, c }; }
    if (joven) { joven.o.personas = joven.o.personas.filter(p => p !== joven.c); h.personas = [joven.c]; h.antes = { nombre: h.nombre, anio, motivo: "la casa queda vacía y se emancipa un joven del pueblo" }; h.nombre = "Casa de " + (joven.o.nombre || "una familia del pueblo").replace(/^(Los |Casa )/, ""); fl.emancipados++; }
    else { llenarConLlegada(est, h, fl, true); }
  }
  // inmigración: lo que haga falta para seguir la proyección del INE, más con la comarca en auge
  const pob = est.hogares.reduce((s, h) => s + h.personas.length, 0);
  const objetivo = d.demo.poblacion0 * Math.pow(1 + M.crecimientoINE, anio - 1);
  // modo historia: la población real de la Comunitat (ya lleva dentro el ciclo: en la crisis apenas llega nadie; 04/12)
  const real = d.anioReal != null && POBLACION_CV[d.anioReal + 1] ? d.demo.poblacion0 * POBLACION_CV[d.anioReal + 1] / POBLACION_CV[2006] : null;
  const ritmo = real != null ? 1 : Math.max(0, 1 + M.sensCiclo * d.x);
  // personas que hacen falta este año (no se arrastra lo de años anteriores: quien no encontró piso se fue a otro pueblo)
  let falta = Math.max(0, ((real ?? objetivo * (1 + M.crecimientoINE)) - pob) * ritmo) + (d.demo.resto || 0);
  const V = est.viv;
  let n = 0;
  while (falta >= 2.5 && n < 30) {
    // un piso: de alquiler libre, o de obra nueva en venta que su dueño alquila
    const hayAlquiler = !V || V.vacantes > 0, hayNueva = V && V.enVenta > 0;
    if (!hayAlquiler && !hayNueva) {          // no hay piso: presiona el alquiler (como mucho, 6 hogares al año: el rango de «llegadas»)
      fl.sinPiso++; falta -= 2.5; n++; continue;
    }
    const forma = FORMAS[d.demo.nuevos % FORMAS.length];
    const plantilla = est.hogares.find(x => x.vivienda.tenencia === "alquiler" && x.vivienda.contrato && x.personas.length === forma.length) || est.hogares.find(x => x.vivienda.tenencia === "alquiler" && x.vivienda.contrato);
    if (!plantilla) break;
    const h = structuredClone(plantilla);
    h.fondos = 0; delete h.ejecucion; delete h.sobreLimite; delete h.ejecutar; h.impagos = 0; h.id = `L${anio}-${d.demo.nuevos + 1}`; h.direccion = "Vivienda de alquiler del ensanche"; delete h.alquilaA; delete h.antes;
    est.hogares.push(h);
    if (V) { if (V.vacantes > 0) V.vacantes--; else { V.enVenta--; V.parque++; } }
    llenarConLlegada(est, h, fl, false);
    falta -= h.personas.length; n++;
  }
  d.demo.resto = Math.min(2.5, Math.max(0, falta));
  if (V && fl.sinPiso) V.llegadasExtra = (V.llegadasExtra || 0) + Math.min(6, fl.sinPiso);
  Object.assign(d.flujos, { demo: fl });
  d.demoAnio = fl;
}
// sexo de quien nace o llega siendo menor: reparto por restos con la proporción de niñas al nacer (sin sorteo)
function ponerSexo(est, h, p, motivo) {
  const d = est.din.demo;
  d.acumNinas = (d.acumNinas ?? 0) + F_SEXO.ninas; d.ninas = d.ninas ?? 0;
  if (Math.round(d.acumNinas) > d.ninas) { p.sexo = "M"; d.ninas++; } else p.sexo = "H";
  if (motivo === "nace") p.nombre = nombreDe(p.sexo, 2024 + est.anio, `${h.id}·n${est.anio}·${h.personas.length}`, h.personas.map(q => q.nombre));
}

// ---------------------------------------------------------------- 5. LOS CUIDADOS (decisión de Jordi, 03/12: «como en los datos»)
// Regla de Fable (dosier v2, 2.5), sin sorteos. Cuando nace un niño, el hogar tiene que cubrir unas horas hasta que cumple
// 3 años. Por este orden: una plaza de la escuela infantil municipal, si el pleno la ha abierto y quedan plazas; una abuela
// o un abuelo de la casa de 55 a 74 años que no trabaja fuera; si no, una persona adulta con empleo asalariado reduce la
// jornada (reducción por cuidado de un menor: a 1.000 h al año de 1.760, [SUPUESTO de Fable]) y cobra en proporción.
// Quién reduce: en la proporción de las excedencias por cuidado (el 84,4 % las piden mujeres; Seguridad Social, 2023,
// en el Grupo de Investigación en Pensiones de la Universitat de València, EA-2026-1), repartida por restos; dentro de
// cada hogar, de ese sexo, quien gana menos o tiene contrato temporal (regla A de Fable para elegir dentro del grupo).
// [SIMPLIFICADO] Solo reducción de jornada, no excedencia; los mayores dependientes suben las horas de casa, pero no
// hacen reducir jornada todavía; la pensión no cambia por los años de jornada reducida.
export const P_CUIDADOS = { activa: true, parteMujeres: 0.844, aniosHasta: 3, factor: 1000 / 1760 };
function cuidarBebe(est, h, fl) {
  const C = est.P.din.cuidados || P_CUIDADOS; if (!C.activa) return;
  const anio = est.anio, d = est.din, c = d.cuidados = d.cuidados || { acumM: 0, mujeres: 0, total: 0, conPlaza: [] };
  // 1. escuela infantil: plazas de las tres aulas (escuela.mjs) menos los niños que ya tienen una
  c.conPlaza = c.conPlaza.filter(x => anio - x < C.aniosHasta);
  if (est.escuela && c.conPlaza.length < (est.escuela.plazasCuidado ?? 41)) { c.conPlaza.push(anio); fl.escuela++; return; }
  // 2. una abuela o un abuelo de la casa
  if (h.personas.some(p => p.edad >= 55 && p.edad < 75 && ["pensionista", "inactivo"].includes(p.situacion))) { fl.abuelos++; return; }
  // 3. reduce la jornada una persona adulta con empleo asalariado (si alguien ya cuida o trabaja a tiempo parcial, ya está cubierto)
  const adultos = h.personas.filter(p => p.edad >= 18 && p.edad < 66);
  if (adultos.some(p => p.cuida || (p.situacion === "asalariado" && p.jornada === "parcial") || ["parado", "inactivo"].includes(p.situacion))) return;
  const pueden = adultos.filter(p => p.situacion === "asalariado");
  if (!pueden.length) return;
  const orden = (a, b) => ((b.contrato === "temporal") - (a.contrato === "temporal")) || (a.ingreso - b.ingreso);
  let quien;
  const sexos = new Set(pueden.map(p => p.sexo));
  if (sexos.size === 2) {   // pareja de distinto sexo: el sexo sale de la cuota
    c.acumM += C.parteMujeres; const toca = Math.round(c.acumM) > c.mujeres ? "M" : "H"; if (toca === "M") c.mujeres++;
    c.total++;
    quien = pueden.filter(p => p.sexo === toca).sort(orden)[0];
  } else quien = pueden.sort(orden)[0];
  quien.cuida = { desde: anio, hasta: anio + C.aniosHasta, factor: C.factor };
  fl.reducen[quien.sexo === "H" ? "H" : "M"]++;
}

// un hogar que llega de fuera a la casa h: viene a trabajar en la comarca (los puestos crecen con él: es inmigración que
// sigue al empleo); si el paro de la comarca está alto, alguien llega sin empleo
function llenarConLlegada(est, h, fl, herencia) {
  const d = est.din, anio = est.anio, V = est.viv;
  const forma = FORMAS[d.demo.nuevos % FORMAS.length]; d.demo.nuevos++;
  const salarioDe = s => { const xs = est.hogares.flatMap(o => o.personas).filter(p => p.situacion === "asalariado" && p.lugar === "fuera" && p.sector === s).map(p => p.ingreso).sort((a, b) => a - b); return xs.length ? xs[Math.floor(xs.length / 2)] * 0.9 : 1.2 * est.idx.smi; };
  h.personas = forma.map((edad, j) => {
    if (edad < 18) return { edad, situacion: edad >= 16 ? "estudiante" : "menor", ingreso: 0, ingresoBase: 0 };
    const s = SECTORES_LLEGAN[(d.demo.nuevos + j) % SECTORES_LLEGAN.length];
    d.demo.parados = (d.demo.parados || 0) + d.u;          // la parte que llega sin empleo es la tasa de paro de la comarca
    if (d.demo.parados >= 1) { d.demo.parados -= 1; return { edad, situacion: "parado", ingreso: 0, ingresoBase: 0, paro: { desde: anio - 1, salario: salarioDe(s), empresa: null, sector: s, sinPrestacion: true } }; }
    const w = salarioDe(s);
    return { edad, situacion: "asalariado", sector: s, lugar: "fuera", contrato: "temporal", alta: anio, ingreso: w, ingresoBase: w / est.idx.salario };
  });
  // sexo y nombre de quien llega: los dos primeros adultos son pareja de distinto sexo (se alterna quién va primero); los menores, por la proporción al nacer
  const adultosLl = h.personas.filter(p => p.edad >= 18);
  // quien llega a España es mitad hombres y mitad mujeres: las mujeres son el 50,2 % de las inmigraciones en 2022, el 48,7 % en
  // 2023 y el 47,1 % en 2024 (Eurostat, migr_imm1ctz, comprobado el 04/12); aquí, mitad y mitad [APROX]
  adultosLl.forEach((p, j) => { if (j === 1 && adultosLl.length >= 2) { p.sexo = adultosLl[0].sexo === "H" ? "M" : "H"; return; } d.demo.adultosLlegan = (d.demo.adultosLlegan ?? 0) + 1; p.sexo = d.demo.adultosLlegan % 2 ? "H" : "M"; });
  h.personas.filter(p => p.edad < 18).forEach(p => ponerSexo(est, h, p, "llega"));
  { const usados = []; h.personas.forEach((p, k) => { p.nombre = nombreDe(p.sexo, 2024 + anio - p.edad, `${h.id}·${anio}·${k}`, usados); usados.push(p.nombre); }); }
  for (const p of h.personas) if (p.situacion === "asalariado") p.jornada = "completa";
  // su sitio en la escala de sueldos (desigualdad.mjs): el sueldo de su sector por su factor
  for (const p of h.personas) { if (p.situacion === "asalariado") { const w = sueldoEntrada(est, p, p.ingreso); p.ingresoBase *= w / p.ingreso; p.ingreso = w; } else if (p.situacion === "parado" && p.paro) p.paro.salario = sueldoEntrada(est, p, p.paro.salario); }
  h.personas.forEach((p, k) => destinos(est, h, p, 7000 + k));
  h.nombre = herencia ? "Casa nueva (llegan el año " + anio + ")" : "Hogar llegado el año " + anio;
  h.descripcion = forma.length === 1 ? `Persona sola (${forma[0]}) llegada de fuera` : `Hogar de ${forma.length} llegado de fuera (${forma.join(", ")} años)`;
  h.llegoEn = anio; h.llegado = true; h.roles = []; h.factor = 1;
  origenLlegada(est, h);   // de dónde llega (ampliaciones.mjs, 05/12)
  h.pideIMV = true; h.pideInfancia = forma.some(e => e < 18);
  h.otrasPrestaciones = 0; h.rentasCapital = 0; h.alquilerCobrado = 0; h.base = { otrasPrestaciones: 0, rentasCapital: 0, alquilerCobrado: 0 };
  if (!herencia) {
    const mercado = V ? (est.hogares.filter(x => x.vivienda.contrato).map(x => x.vivienda.contrato.valor0).sort((a, b) => a - b)[Math.floor(est.hogares.filter(x => x.vivienda.contrato).length / 2)] || 7000) * V.refIdx : 7000 * est.idx.alquiler;
    h.vivienda = { tenencia: "alquiler", alquiler: mercado, alquilerActual: mercado, contrato: { anios: 0, valor0: mercado / (V ? V.refIdx : 1), esfuerzo0: null, cercaEstacion: false, casero: "particular" } };
    h.depositos = 1000 * est.nivel;                         // los ahorros con los que llegan (cuentan como «migración»)
  }
  fl.llegan++; fl.personasLlegan += h.personas.length;
}

// Relevo de los autónomos (03/12, auditoría; decisión de Jordi «que siga repartido»). Antes, cuando un autónomo que no tiene
// local en el pueblo (fontanero, electricista, transportista, profesional) se jubilaba, nadie ocupaba su sitio: de 112 se
// pasaba a 12 en 40 años, y con ellos se iba buena parte de la desigualdad de la renta. Ahora el número de autónomos de cada
// sector sigue al de vecinos ocupados (la parte de partida se mantiene) y, si falta alguno, se establece por su cuenta un
// parado de 25 a 59 años: primero quien ya era autónomo de ese sector, después quien viene de ese sector, después quien lleva
// menos tiempo en paro y el más joven (sin sorteo). Cobra lo que cobra la mitad de los autónomos de su sector, por su factor de
// la escala de sueldos. La agricultura no entra: hacerse socio de la cooperativa pide tierra (se hereda) [EST].
export function relevoAutonomos(est, sueldoEntrada) {
  const P = est.hogares.flatMap(h => h.personas.map(p => ({ p, f: h.factor || 1 })));
  const esAut = x => x.p.situacion === "autonomo" && !x.p.local && x.p.sector !== "agricultura";
  const ocupados = P.filter(x => x.p.situacion === "asalariado" || x.p.situacion === "autonomo").reduce((s, x) => s + x.f, 0);
  if (!est.autonomos0) { est.autonomos0 = { ocupados }; for (const x of P.filter(esAut)) est.autonomos0[x.p.sector] = (est.autonomos0[x.p.sector] || 0) + x.f; }
  const A0 = est.autonomos0; let entran = 0;
  for (const s of Object.keys(A0).filter(k => k !== "ocupados")) {
    const hay = P.filter(x => esAut(x) && x.p.sector === s);
    let falta = Math.round(A0[s] * ocupados / A0.ocupados - hay.reduce((a, x) => a + x.f, 0)); if (falta <= 0) continue;
    const bases = hay.map(x => x.p.ingresoBase).filter(v => v > 0).sort((a, b) => a - b);
    const base = bases.length ? bases[Math.floor(bases.length / 2)] : 20000;
    const cola = P.map(x => x.p).filter(p => p.situacion === "parado" && p.paro && p.edad >= 25 && p.edad < 60)
      .sort((a, b) => ((!!b.paro.autonomo && b.paro.sector === s) - (!!a.paro.autonomo && a.paro.sector === s)) || ((b.paro.sector === s) - (a.paro.sector === s)) || ((b.paro.desde ?? 0) - (a.paro.desde ?? 0)) || (a.edad - b.edad));
    for (const p of cola.slice(0, falta)) {
      const ingresoBase = sueldoEntrada(est, p, base);
      for (const c of ["empresa", "contrato", "erte", "jornada", "paro"]) delete p[c];
      Object.assign(p, { situacion: "autonomo", lugar: "fuera", sector: s, alta: est.anio, ingresoBase, ingreso: ingresoBase * est.idx.salario });
      entran++;
    }
  }
  return entran;
}

// años cotizados de cada persona: los de antes del año 1 se estiman la primera vez; después, uno por cada año trabajado o de
// paro con prestación (pensión según la carrera)
function sumarCotizado(p, anio, C) {
  if (p.cot == null) {
    const nacio = 2024 + anio - p.edad, h = (C.hueco[p.sexo] || C.hueco.H).find(([hasta]) => nacio < hasta)[1];
    p.cot = Math.max(0, p.edad - C.inicio - h);
    return;
  }
  if ((p.situacion === "asalariado" && !p.sumergido) || p.situacion === "autonomo" || (p.situacion === "parado" && p.paro && !p.paro.sinPrestacion)) p.cot += 1;   // sin contrato no suma (sumergida.mjs)
}

// Salir del mercado de trabajo antes de la jubilación (auditoría, 04/12; Jordi: «vamos a trabajar los completos»). Antes nadie
// dejaba de buscar trabajo antes de los 66 años: los inactivos de partida (sobre todo mujeres de 45 a 64 años) se iban
// muriendo y la actividad subía del 83 % al 91 % en 40 años. Con todos trabajando, la renta de los hogares se iba igualando
// (el índice de Gini bajaba de 26,3 a 21). Ahora, en cada tramo de edad y sexo, la parte de personas inactivas que no estudian
// tiende a la de la EPA: cada año se cierra una parte de la distancia (ritmo). Salen primero los parados que llevan más tiempo
// (y los mayores); en el tramo de 60 a 65 años, también los asalariados con más años cotizados. Una parte sale con pensión
// (jubilación anticipada con 33 años cotizados o más, con el 85 % de su pensión; si no, incapacidad, con el 55 % de su último
// sueldo) y el resto sin ingresos (labores del hogar y otras). Si sobran inactivos, los más jóvenes vuelven a buscar empleo.
// Sin sorteo.
// Fuente de los objetivos: INE, EPA, segundo trimestre de 2026, España, tabla 65256 (inactivos por clase principal de
// inactividad, sexo y grupo de edad) y tabla 65080 (activos), bajadas el 04/12/2026: inactivos que no son estudiantes sobre la
// población de cada tramo. 25-49 años: media de los tramos de cinco años. «conPension»: parte de esos inactivos que son
// jubilados o prejubilados, incapacitados permanentes o perceptores de otra pensión.
export const P_INACTIVIDAD = {
  activa: true, ritmo: 0.3,
  tramos: [[25, 49], [50, 54], [55, 59], [60, 65]],
  objetivo: { H: [0.060, 0.092, 0.144, 0.342], M: [0.118, 0.162, 0.260, 0.427] },
  conPension: { H: [0.30, 0.53, 0.60, 0.75], M: [0.17, 0.30, 0.28, 0.41] },
  aniosAnticipada: 33, anticipada: 0.85, incapacidad: 0.55,   // [EST] la reducción por anticipar. Incapacidad permanente total: el 55 % de la base reguladora (LGSS, Real Decreto Legislativo 8/2015, art. 196.2)
};
export function pasoInactividad(est) {
  const I = est.P.inactividad; if (!I || !I.activa || !est.din) return null;
  const M = est.P.din.demo, k = est.idx.ipcAcum, C = M.carrera && M.carrera.activa ? M.carrera : null;
  const P = est.hogares.flatMap(h => h.personas.map(p => ({ p, f: h.factor || 1 })));
  const esInactivo = p => p.situacion === "inactivo" || (p.situacion === "pensionista" && p.edad < M.edadJubilacion);
  const sale = { pension: 0, sinIngresos: 0, vuelven: 0 };
  const dejaPuesto = p => { const e = p.empresa && est.empresas.find(x => x.id === p.empresa); if (e && !e.cerrada) { e.empleo = Math.max(0, e.empleo - 1); if (p.contrato === "temporal") e.temporales = Math.max(0, e.temporales - 1); } };
  const acc = est.inactividadAcc = est.inactividadAcc || {};
  for (const sx of ["H", "M"]) I.tramos.forEach(([a0, a1], t) => {
    const enTramo = P.filter(x => x.p.sexo === sx && x.p.edad >= a0 && x.p.edad <= a1 && !["estudiante", "menor"].includes(x.p.situacion) && !x.p.local);
    const pob = enTramo.reduce((s, x) => s + x.f, 0); if (pob < 1) return;
    const inact = enTramo.filter(x => esInactivo(x.p)).reduce((s, x) => s + x.f, 0);
    const hueco = I.objetivo[sx][t] * pob - inact;
    if (hueco >= 1) {
      let n = Math.max(1, Math.round(hueco * I.ritmo));
      const parados = enTramo.map(x => x.p).filter(p => p.situacion === "parado").sort((a, b) => ((a.paro?.desde ?? 0) - (b.paro?.desde ?? 0)) || (b.edad - a.edad));
      const asal = a0 >= 60 ? enTramo.map(x => x.p).filter(p => (p.situacion === "asalariado" || p.situacion === "autonomo") && !p.escuela && !p.cuida).sort((a, b) => ((b.cot ?? 0) - (a.cot ?? 0)) || (b.edad - a.edad)) : [];
      // quien sale sin ingresos (labores del hogar y otras) vive con alguien que tiene ingresos: si no, solo puede salir con
      // pensión (auditoría monetaria, 04/12: un hogar de una persona sin ningún ingreso vivía del descubierto del banco)
      const conIngresos = new Set(est.hogares.filter(h => h.personas.some(q => (q.situacion === "asalariado" || q.situacion === "autonomo" || q.situacion === "pensionista") && q.ingreso > 0)).flatMap(h => h.personas));
      const hogarDe = new Map(est.hogares.flatMap(h => h.personas.map(q => [q, h])));
      const acompanado = p => { const h = hogarDe.get(p); return !!h && h.personas.some(q => q !== p && conIngresos.has(q) && q.ingreso > 0 && ["asalariado", "autonomo", "pensionista"].includes(q.situacion)); };
      const cola = [...parados, ...asal]; let hechos = 0;
      for (const p of cola) {
        if (hechos >= n) break;
        const clave = sx + t, conP = (acc[clave] || 0) + I.conPension[sx][t] >= 1;
        if (!conP && !acompanado(p)) continue;
        hechos++;
        acc[clave] = (acc[clave] || 0) + I.conPension[sx][t];
        const ultimo = p.situacion === "parado" ? (p.paro ? p.paro.salario : 0) : (p.ingreso || 0);
        dejaPuesto(p);
        for (const c of ["empresa", "lugar", "contrato", "sector", "paro", "erte", "alta", "cuida", "jornada"]) delete p[c];
        if (acc[clave] >= 1) {
          acc[clave] -= 1;
          const anios = p.cot ?? 0;
          let pension;
          if (a0 >= 60 && anios >= I.aniosAnticipada && C) { const pct = Math.min(1, C.pctMinimo + (1 - C.pctMinimo) * (anios - C.minimoAnios) / (C.aniosCompleta - C.minimoAnios)); pension = I.anticipada * Math.min(M.pensionMax * k, Math.max(M.pensionMin * k, M.tasaSustitucion * ultimo * pct)); }
          else pension = Math.max((C ? C.noContributiva : M.pensionMin) * k, I.incapacidad * ultimo);
          Object.assign(p, { situacion: "pensionista", ingresoBase: pension / (k * (est.idx.pensiones ?? 1)), ingreso: pension, pensionNueva: { anio: est.anio, anios, pct: null, antes: true } });
          sale.pension++;
        } else {
          Object.assign(p, { situacion: "inactivo", ingreso: 0, ingresoBase: 0, ultimoSalario: ultimo, ultimoIdx: est.idx.salario });
          sale.sinIngresos++;
        }
      }
    } else if (hueco <= -1 && a1 < 60) {
      const n = Math.max(1, Math.round(-hueco * I.ritmo));
      const vuelven = enTramo.map(x => x.p).filter(p => p.situacion === "inactivo").sort((a, b) => a.edad - b.edad).slice(0, n);
      for (const p of vuelven) { Object.assign(p, { situacion: "parado", paro: { desde: est.anio, salario: p.ultimoSalario || sueldoEntrada(est, p, 1.15 * est.idx.smi), empresa: null, sector: null, sinPrestacion: true } }); sale.vuelven++; }
    }
  });
  return sale;
}
