// Motor 2 de Oikos: parámetros del año de partida (año 1 = cifras de 2025).
// Fuentes: diseño de Fable (§ 2, 4.2, 4.6, 4.7) y su anexo (§ A.2). [EST] = estimación de Fable.

export const GRUPOS = ["alim", "energia", "transporte", "hosteleria", "resto"];
export const NOMBRE_GRUPO = { alim: "Alimentación", energia: "Energía y suministros", transporte: "Transporte", hosteleria: "Hostelería y ocio", resto: "Resto" };

export const P = {
  anioPartida: 2025,
  // --- Exterior (modo base, diseño § 4.0; anexo § A.2) ---
  inflacionFuera: 0.02,        // los precios de fuera suben un 2 % al año sin noticias
  inflacionPrevia: 0.02,       // IPC del «año 0», para la primera subida de convenio y pensiones
  euribor: 0.02187,            // octubre de 2025 (Banco de España)
  diferencialHipoteca: 0.008,  // euríbor + 0,8 puntos

  // --- Salarios y Estado (diseño § 2.3 y 4.6; anexo § A.2) ---
  smi: 16576,                  // 1.184 €/mes × 14 (RD 87/2025)
  topeConvenio: 0.03,          // los salarios suben el IPC del año anterior hasta un 3 % (lo que pase, ver convenioExceso)
  cotTrab: 0.065, cotEmp: 0.32, cuotaAutonomo: 3900,
  // tres tramos sobre (bruto − cotización) [SIMPLIFICADO]. El segundo, al 33 % (diseño § 6.2, prueba 7: con el 30 %
  // el pueblo pagaba el 15,9 % de su renta bruta en IRPF y cotizaciones; los municipios de referencia, del 17 al 20 %; con el 34 %, el 17,x %)
  irpf: [[15500, 0], [35000, 0.34], [Infinity, 0.40]],
  // ingreso mínimo vital y complemento de infancia (motor, prestacionesRenta)
  imv: { activo: true, adulto: 7905.72, porMiembro: 0.30, tope: 2.2, umbralInfancia: 3 },
  deflactarIrpf: true,         // los tramos suben con los precios; si no, hay «progresividad en frío» (SA 8)
  tipoCapital: 0.19, alquilerTributa: 0.4 * 0.30,
  iva: { alim: 0.07, energia: 0.21, transporte: 0.18, hosteleria: 0.10, resto: 0.18 },

  // --- Mercado de bienes (diseño § 4.2) ---
  partePreciosFuera: { alim: 0.80, energia: 1.00, transporte: 0.90, hosteleria: 0.40, resto: 0.85 },
  basico: { alim: 2150, energia: 800, transporte: 500, resto: 900 },           // € por unidad de consumo, precios de partida [EST]
  recorteComidaMax: 0.3,       // quien no llega ni con sus ahorros compra hasta un 30 % menos de su comida básica [EST] (Jordi, 02/12)
  reparto: { alim: 0.10, energia: 0.04, transporte: 0.18, hosteleria: 0.27, resto: 0.41 }, // lo que queda [EST]
  sens: { alim: -0.3, energia: -0.2, transporte: -0.3, hosteleria: -1.0, resto: -0.7 },   // % de cantidad por 1 % de precio [EST]
  local: { alim: 0.45, energia: 0.0, transporte: 0.12, hosteleria: 0.45, resto: 0.12 },   // parte que se compra en el pueblo [EST]
  // parte de lo que queda que se gasta, según la renta por unidad de consumo (diseño § 4.7, regla 1) [EST]
  propension: [[14000, 0.97], [22000, 0.88], [30000, 0.80], [Infinity, 0.72]],

  // --- Vivienda (anexo § A.2) ---
  alquilerMedio: 7200,         // 600 €/mes (Jordi, 30/11; mediana de l'Horta Nord en 2024: 575 €/mes, dosier de vivienda [V9])
  alquilerNuevo: 9120,         // 760 €/mes, contrato nuevo (dosier de vivienda, cálculo con [V5])
  topeSubidaAlquiler: 0.03,
  margenMaximo: 0.09,
  // --- Cambios del expediente de evidencia (Fable, 29/11), § 8.1 ---
  colchon: 0.5,                 // el gasto ajusta la mitad del cambio el primer año (R6, R7, R9)
  choqueTransitorio: { asalariado: 0.08, autonomo: 0.20 },  // ingresos irregulares de cada año, de media cero [EST]
  convenioExceso: 0.10,         // de la inflación por encima del 3 %, los convenios recuperan una décima parte (R4)
  convenioRecuperacion: 0.005,  // y medio punto más al año mientras quede pérdida
  energiaIndirecta: 0.025,      // la energía de fuera encarece el resto al año siguiente: 0,025 por cada 1 de subida (R2)
  carburanteEnTransporte: 0.25, // el carburante, una cuarta parte del gasto en transporte [EST] (R1)
  sensEnergiaLargo: -0.6,
  // gastos imprevistos (una avería, el dentista, un electrodoméstico): uno de cada cuatro hogares tiene uno cada año,
  // del 10 % de su renta neta, y lo paga con sus ahorros si los tiene [EST]. Hace que haya años en que se gasta más
  // de lo que se ingresa (expediente de evidencia, R9: un tercio de los hogares en España)
  imprevistos: { probabilidad: 0.25, parteRenta: 0.10 },

  // --- Fase 2: empresas y empleo (expediente de evidencia, fichas 11-24) ---
  // --- Competencia dentro de cada mercado (censo de Fable, § 5) ---
  recuperacionMargen: 0.3,      // cada año se recupera el 30 % de lo que falta para el margen normal (persistencia 0,7)
  elasticidadCuota: -1.5,       // un local un 10 % más caro que la media pierde ese año un 13 % de su clientela [EST]
  margenExtraEntrada: 0.01,     // abre un local si el mercado gana un punto más que su margen normal dos años seguidos [EST]
  cuotaLocalNuevo: 0.5,         // el local nuevo empieza con la mitad de la clientela de un local medio [EST]
  clientesQueSeVan: 0.3,        // de un local que cierra, el 30 % de su clientela se va fuera del pueblo [EST]
  noCierranSolas: ["farmacia", "super", "gasolinera", "banco"],   // estas solo cierran por noticia (o nunca)
  parteObraLocal: 0.3,          // de una obra en el pueblo, la parte que hace la constructora del pueblo [EST]
  automatizaGanaPedidos: true,  // interruptor (expediente, ficha 27): la empresa que baja costes gana pedidos a su competidor
  // --- Modo del laboratorio: "datos" (lo que dicen los datos) o "perfecta" (competencia perfecta, expediente § 6.1) ---
  modo: "datos",
  ofertaElasticidad: 2, demandaElasticidad: -0.5,     // mercado del producto de la fábrica en competencia perfecta [EST]
  ofertaTrabajo: 0.2, demandaTrabajo: -0.5,           // mercado de trabajo en competencia perfecta [EST]
  trasladoCostes: 0.75,         // de una subida de costes por encima de lo normal, pasa a precios el 75 % (ficha 8)
  capacidadInicial: 0.78,       // capacidad utilizada de partida (industria española, 2021-2025)
  estructura: 0.25,             // parte de la plantilla que no depende de lo que se produce [EST]
  ajusteIndefinidos: 1 / 3,     // del hueco que queda tras los temporales, un tercio al año [EST]
  temporales: { resto: 0.15, bar: 0.35, coop: 0.35, constr: 0.30 },   // parte temporal de cada plantilla (2025)
  erte: false, erteParte: 0.5, erteSalario: 0.70,                      // interruptor: apagado de partida (Jordi, 29/11)
  paro: { parteSalario: 0.70, min: 560, minConHijos: 749, max: 1225, maxConHijos: 1575, subsidio: 480 }, // €/mes (SEPE)
  recolocacion: { joven: 0.75, medio: 0.65, mayor: 0.45 },             // encontrar empleo en un año: <30, 30-49, 50+ [EST]
  salarioRecolocacion: 0.95,    // el empleo nuevo paga algo menos que el anterior [EST]
  smiEmpleo: 0.01,              // interruptor del salario mínimo: 0, 0,01 o 0,04 de los afectados por cada 10 % (posición −1)
  congelacion: true,            // una empresa con pérdidas congela los salarios un año
  umbralPerdidas: -0.02,        // un año cuenta como «de pérdidas» si pierde más del 2 % de lo que vende [EST; Jordi, 30/11]
  // dueños de los locales pequeños (Jordi, 30/11): su renta es la de partida más lo que su local gana por encima (o por
  // debajo) de su margen normal el año anterior. Si pierde, cobra menos, pero no menos de la mitad: el resto lo pone de sus
  // ahorros o con crédito [EST]. Si el local cierra, pasa al paro con la prestación por cese de actividad
  duenos: { suelo: 0.5, deSuLocal: true, parteMaxCf: 0.75 },   // deSuLocal: la renta del dueño es lo que gana su local (decisión de Jordi, 30/11)
  // cese de actividad de los autónomos: el 70 % de la base de cotización (la mayoría cotiza cerca de la mínima,
  // unos 1.000 €/mes en 2025) durante un año [EST: la duración real va de 4 a 24 meses según lo cotizado]; después, nada
  ceseActividad: { base: 1000, parte: 0.70, anios: 1 },
  aniosHastaCierre: 3,          // tres años seguidos de pérdidas y cierra [EST]
  // la cooperativa solo cierra con una crisis grave y larga: cinco años seguidos perdiendo más del 5 % de lo que vende.
  // Sus socios absorben las bajadas de precio en la liquidación (decisión de Jordi, 30/11) [EST]
  cierreCooperativa: { empresas: ["coop"], anios: 5, perdida: 0.05 },
  // --- censo de 48: cada local es una empresa (Fable, 30/11) ---
  aniosHastaCierreNuevo: 2,     // un local que lleva abierto cinco años o menos cierra con dos años de pérdidas
  localNuevoHasta: 5,
  entradaLocales: true,         // interruptor: abren locales nuevos cuando el mercado gana más de lo normal
  rampaLocalNuevo: [0.5, 0.75, 1],   // parte de la clientela de un local medio el primer, el segundo y el tercer año [EST]
  parteVecinosLocalNuevo: 0.6,  // de la plantilla de un local que abre, la parte que se busca entre los vecinos en paro [EST]
  usuariosTren: 0.15,           // de quienes trabajan o estudian fuera, los que van en Cercanías [EST]
  ampliarSi: 0.90, ampliacion: 0.10, costeAmpliacion: 0.30,           // inversión: amplía un 10 % si gana y usa más del 90 %
  capitalSobreVentas: { industria: 0.6, transporte: 0.5, comercio: 0.25, hosteleria: 0.5, construccion: 0.3, agroalmacen: 0.5, sanidad: 1.0, servicios: 0.6 }, // [EST] hasta el censo de Fable       // a partir del tercer año con la energía cara (R3)          // si con el gasto real de los hogares una empresa ganara más, se suben sus costes fijos (calibración)
  // --- Fase 3: vivienda (decisiones de Jordi, 30/11). [PROV] = provisional hasta el dosier de Fable ---
  viv: {
    // Valores del dosier de Fable (dosier-vivienda-fable-oikos-2026-11-30.md, § 5) y decisiones de Jordi (30/11).
    // [V…] = fuente del dosier; [EST] = estimación sin cifra con fuente.
    activa: true,
    // --- la presión de València (demanda externa, la causa principal): llegadas y desplazamiento ---
    // València pierde cada vez más vecinos hacia los pueblos (saldo de −4.347 personas en 2022 y −9.735 en 2025) y los pueblos
    // con tren del norte de la comarca ganan entre 1,1 y 3,6 personas por cada 100 viviendas al año [V11, V13]
    llegadasBase: 3,                // hogares que llegan cada año a buscar alquiler, sin noticias. Rango 0-6 [EST sobre V11]
    // --- el turismo, una pieza más, con su peso real: en València, +1 % de anuncios → +0,057 % de alquiler en el barrio [V16]
    turismoCrecimientoBase: 0,
    desplazadosPorTurismo: 0.001,   // hogares desplazados por punto de crecimiento turístico, sobre el parque de alquiler. Rango 0,0005-0,002 [EST con V7]
    arrastreValencia: 0.05,         // parte del crecimiento turístico que pasa al alquiler y al precio del pueblo. Rango 0,02-0,10 [V15, V16]
    sensibilidadTension: 0.8,       // % que sube el alquiler de referencia por cada 1 % de demanda que sobra sobre el parque. Rango 0,3-1,5 [V14, V16]
    bajadaRigida: 0.3,              // si sobran pisos, baja solo un 30 % de lo que subiría [EST]
    turisticasIniciales: 2, rentabilidadTuristica0: 0.9, elasticidadTuristica: 1, primaConversion: 0.25, ritmoConversion: 0.03, zonaEstacion: 0.15,   // [V7; EST]
    // --- caseros y contratos. La referencia la marca el alquiler de València y su entorno (contagio documentado: +36,4 % en
    // València y +32,0 % en Massamagrell de 2015 a 2024 [V8]); los caseros solo se diferencian en lo deprisa que se acercan
    sensCredito: 0.03,             // fase 4: cada nivel más de facilidad de crédito sube el precio de compra un 3 % real [EST]
    duracionContrato: 5,            // Ley de Arrendamientos Urbanos
    finAnticipado: 0.12,            // contratos no vencidos que acaban cada año (el inquilino se va): renueva cerca del 30 % [V6]
    reparto: { granTenedor: 0.20, multipropietario: 0.37 },   // el resto, particulares con un solo piso (43 %) [V1, V4, V5; dato de España]
    callesGranTenedor: ["Av. de l'Horta", "C/ de la Font", "Av. del Polígon", "C/ del Mestre Serrano", "C/ de Blasco Ibáñez"],
    convergencia: { granTenedor: 1, multipropietario: 0.7, particular: 0.4, vecino: 0.4 },   // al renovar, parte del hueco con la referencia que se cierra [EST]
    zonaTensionada: false,          // palanca del pleno (SA de vivienda): la renta nueva no supera a la anterior actualizada
    salidaPorTope: 0,               // con zona tensionada, parte de los pisos que sale del alquiler al acabar el contrato: 0 [V17]; hasta 0,10 [EST] (los estudios discrepan)
    // --- hogares que no pueden pagar: piso más barato → irse → apretarse ---
    esfuerzoMax: 0.40, margenEsfuerzo: 0.05, alquilerBarato: 0.82, probIrse: 0.5, vacantesIniciales: 0.03,   // [V9; EST]
    viviendasVacias: 90,            // viviendas vacías del pueblo (el 6-10 % del parque; Massamagrell, 9,5 %) [EST sobre V13]
    // --- compra ---
    precioVivienda: 150000, enVentaInicial: 8, entrada: 0.20, gastosCompra: 0.11, cuotaMax: 1 / 3, plazo: 25, probCompra: 0.15, tipoVariable: 0.36,   // [V23, V24; EST]
    // --- expectativas y oferta nueva ---
    expectativa: 0.5,               // peso de la subida real de los dos últimos años en la que se espera (Case y Shiller) [EST]
    sensEuribor: -3.0,              // % del precio real por punto de euríbor. Rango −2 a −5 [V20, V25]
    sensTensionCompra: 1.2,         // rango de los estudios 1,5-4 [V14, V15]; bajado porque aquí se suma a las expectativas: con 1,2, sin noticias el
                                    // precio sube un 2,5-3 % real al año, cerca del índice del INE de la Comunitat de 2015-2025 (+75 % nominal) [V25]
    primaObraNueva: 1.13,           // la vivienda nueva se vende un 13 % más cara que la usada (provincia de València, 2025) [V23]
    costeObra: 0.70, margenPromotor: 0.18,   // sobre el precio de la vivienda nueva [V28, V23; margen por comprobar en la Orden ECO/805/2003]
    promocion: 20, aniosObra: 2, umbralSuelo: 0.02, parteNuevaAlquiler: 0.2, parteConstructoraLocal: 0.6,   // [EST]
    // --- vivienda protegida (palanca del pleno) ---
    viviendasProtegidas: 24, alquilerProtegido: 0.6, costeSuelo: 0.12,   // [V27; EST]
  },
  hipotecasEstacionarias: true, // la muestra representa a cohortes: las hipotecas del pueblo no se acaban (ver motor, paso 7)
  // --- Fase 4: dinero y crédito (diseño de Fable, § 4.7). Valores [PROV] de Claude, 30/11, a falta de que Jordi decida ---
  banco: {
    activa: true,
    tipoPlazo0: 0.015,        // depósitos a plazo de los hogares, octubre de 2025: 1,54 % en saldos y 1,76 % en operaciones nuevas (BCE y Banco de España; dosier de Fable [D1])
    traslacionPlazo: 0.40,    // de cada punto que sube el euríbor, los depósitos a plazo suben 0,40. Operaciones nuevas, dic. 2021-abr. 2023: 0,32 (Banco de España, DO 2312); saldos: 0,45 al subir y 0,32 al bajar (dosier de Fable, rango 0,32-0,55)
    partePlazoMin: 0.07, partePlazoMax: 0.17, tipoPlazoLleno: 0.02,   // la parte a plazo sube con el tipo (decisión de Jordi, 30/11; dosier [D2])
    partePlazo: 0.15,         // parte de los depósitos de los hogares que está a plazo: 15,4 % de media en 2025, nunca más del 16,5 % desde 2021 (Banco de España; dosier [D2])
    tipoVista: 0.0015,        // cuentas a la vista: 0,14-0,15 % en 2025 (dosier [D1])
    parteDeudaEmpresas: 0.3,  // las empresas del pueblo deben al banco el 30 % de su capital [EST]
    diferencialEmpresas: 0.02,// los préstamos a empresas pagan el euríbor más dos puntos [EST]
    moraEmpresas: 0.029,      // dudosos del crédito al sector privado, junio de 2025: 2,9 % (Banco de España, Informe de Estabilidad Financiera, otoño 2025)
    umbralMora: 0.05,         // con más del 5 % de morosidad, el banco endurece un nivel el crédito (diseño, § 4.7, regla 7)
    facilidad0: 0,            // facilidad de crédito de partida: normal (entrada del 20 %, cuota hasta un tercio de la renta)
  },
  // --- Fase 6: medio ambiente (dosier de Fable y decisiones de Jordi, 30/11). Los parámetros del módulo están en fase6.mjs
  amb: { activa: true, escenario: "medio" },
  parteAguaEnSuministros: 0.12,   // el agua en el grupo «energía y suministros» de los hogares [EST, por comprobar en el dosier de agua]
  // --- Fase 5: sector exterior (diseño de Fable, § 4.8). Valores [PROV] de Claude, 30/11 ---
  exterior: {
    activa: true,
    // cuánto cae lo que se vende a un país cuando su arancel encarece el producto: el arancel lo paga entero el comprador
    // de allí (Fajgelbaum y otros, 2020). Con 2, un arancel del 15 % baja esas ventas un 24 %. La literatura va de 1 a
    // corto plazo a 5 a largo [EST]
    elasticidadComercio: 1.5,   // dosier de Fable: 0,76 el primer año y cerca de 2 a los 7-10 años (Boehm y otros); rango 0,8-2,5
    // si el empleo de la comarca cae un 1 %, pierde el empleo un 1 % de los vecinos que trabajan fuera (el doble entre
    // los temporales, algo más de la mitad entre los indefinidos) [EST]
    sensEmpleoFuera: 1,
    // de lo que vende fuera cada empresa, la parte que se exporta fuera de España y su reparto por destinos [EST].
    // La Comunitat vende a Estados Unidos el 8,2 % de lo que exporta (2024; España, el 4,8 %), sobre todo maquinaria
    // eléctrica, cerámica, maquinaria y química (Ivie, «Aranceles y economía valenciana», 2025)
    // precio de la naranja (noticia «naranja»): la cooperativa vende cítricos en el 90 % de lo que factura [EST]; pasa
    // a sus socios el 90 % de la bajada en la liquidación [EST]; la renta del agricultor cae el doble que el precio, porque
    // sus costes no bajan [EST]. Precio en origen de la naranja Navel: 0,314 €/kg en 2024/25, un 4,1 % menos que en 2023/24
    // (Ministerio de Agricultura, informe de campaña de cítricos 2024/25)
    parteCitricos: 0.9, liquidacion: 0.9, palancaAgricultor: 2,
    destinos: {
      // dosier de dinero y exterior de Fable (30/11): parte alta del dato de España por sector (INE: cartón 16 %, panadería
      // industrial 11 %, aluminio 18 %, logística 12,5 %), pensando en empresas valencianas grandes. A Estados Unidos va muy
      // poco; los cítricos, casi nada (0,1 %); su «resto» es sobre todo el Reino Unido
      fabrica: { exporta: 0.25, eeuu: 0.03, ue: 0.70, resto: 0.27 },
      bolleria: { exporta: 0.15, eeuu: 0.03, ue: 0.66, resto: 0.31 },
      alu: { exporta: 0.18, eeuu: 0.05, ue: 0.56, resto: 0.39 },
      coop: { exporta: 0.65, eeuu: 0, ue: 0.84, resto: 0.16 },
      logis: { exporta: 0.12, eeuu: 0, ue: 0.75, resto: 0.25 },
    },
  },
  vcVivienda: 55000, ibiTipo: 0.006,

  // --- Contabilidad stock-flujo (auditoría de Fable, 30/11). No cambia ninguna conducta: dice de quién sale y a quién
  // llega cada euro que el motor no asignaba, y añade tres saldos: la caja de cada empresa, su deuda y la tesorería municipal ---
  riqueza: { alfa: 0.10, objetivo: 0.75 },   // norma stock-flujo del consumo: si los depósitos pasan de 0,75 veces la renta, se gasta un 10 % de lo que sobra (activada por Jordi, 30/11) [EST]
  cuentas: {
    activa: true,
    repartoBeneficios: 1,        // parte del beneficio que una empresa con dueño de fuera le reparte cada año [EST]
    superavitAmortiza: true,     // el superávit municipal amortiza deuda (LOEPSF, art. 32); lo que sobre va a tesorería
    usarRemanente: true,         // un déficit se paga primero con la tesorería; solo lo que falte, con préstamo
    prestamistaAyto: "banco",    // quién presta al ayuntamiento: "banco" (el del pueblo) o "fuera"
    hipotecasRelevo: "fuera",    // regla estacionaria: las familias que relevan a las que acaban de pagar compran a vendedores de fuera
    // quién paga cada ingreso municipal que el motor no cobraba a nadie [EST]. «hogares»: sale de lo que ya gastan fuera
    // del pueblo (no cambia su presupuesto); «empresas»: está dentro de sus costes fijos; «fuera»: caseros, promotores y
    // vendedores que no viven en el pueblo
    pagadores: {
      ibiResto: { empresas: 0.75, fuera: 0.25 },      // naves y locales; pisos alquilados o vacíos y solares de dueños de fuera
      vehiculos: { hogares: 0.85, empresas: 0.15 },
      iae: { empresas: 1 },
      plusvalia: { fuera: 1 },
      icio: { fuera: 1 },
      tasas: { hogares: 0.60, empresas: 0.30, fuera: 0.10 },
      patrimoniales: { fuera: 1 },
      agua: { hogares: 1 },                           // el recibo del agua si la gestiona el ayuntamiento (antes lo cobraba la concesionaria)
    },
  },

  // --- Pueblo (diseño § 2.2) ---
  hogaresPueblo: 1000, habitantes: 2400,
  empleoPublico: { "publico-ayto": { empleo: 32, salario: 33000 * 0.972 }, "publico-gv": { empleo: 34, salario: 33000 * 0.972 } },
};

// Qué grupos de gasto de los hogares compran en cada empresa del pueblo
import { CENSO } from "./datos-empresas.mjs";
export const GRUPO_EMPRESAS = CENSO.grupoEmpresas;

// Lo que cambia en el modo «competencia perfecta» (expediente de evidencia de Fable, § 6.1). Lo demás es igual en los dos
// modos: la contabilidad, los impuestos, los precios de fuera, las hipotecas y cómo reaccionan los hogares a los precios.
export const MODO_PERFECTA = {
  modo: "perfecta",
  smiEmpleo: 0.05,          // quien produce menos de lo que cuesta pierde el empleo: −5 % de los afectados por cada 10 %
  colchon: 0.2,             // los hogares suavizan más: gastan el 20 % de un cambio transitorio el primer año
  recuperacionMargen: 1 / 3,// la entrada y la salida llevan el beneficio a su nivel normal en unos tres años
  congelacion: false,       // no hace falta congelar: el salario de mercado ya baja
  erte: false,
};
