// Oikos 2 · textos d'ajuda en valencià (la mateixa estructura que ayuda.mjs). Només text: es pot editar sense tocar el joc.

export const GUIA_ALUMNO = [
  { t: "Què és Oikos", p: [
    "Oikos és un poble de l'Horta, Vilanova de l'Horta, amb 1.000 llars, 48 empreses i comerços, un ajuntament i un banc. Les xifres de l'any 1 són les de 2025 i ixen de fonts oficials (INE, Generalitat, Banc d'Espanya…). A partir d'ací, un model d'ordinador calcula què passa cada any.",
    "Cada alumne segueix una llar del poble durant tot el curs. No és la teua família: és una família inventada, però amb els ingressos, les despeses i l'habitatge que tenen famílies així en la realitat. El que passa al poble l'afecta, i el que passa al poble ix del que fan les 1.000 llars, les empreses, l'ajuntament i el que arriba de fora.",
    "La classe forma el ple de l'ajuntament: voteu el govern del poble i les propostes dels partits. El que aproveu canvia el poble de veritat (dins del joc).",
  ]},
  { t: "Com entrar en la partida", p: [
    { pasos: [
      "Amb el mòbil: escaneja el codi QR que ix al projector.",
      "Amb el portàtil: entra en l'adreça que ix al projector (…/oikos/) i escriu el codi de la partida, cinc lletres.",
      "Escriu el teu número de llista i prem «Entrar». El teu número decideix quina llar segueixes: usa sempre el mateix i mai el d'una altra persona.",
      "Pot tardar fins a 30 segons a connectar. Quan ho fa, veus el nom de la teua llar i la seua adreça.",
    ]},
    "Si recarregues la pàgina o se t'apaga la pantalla, tornes a entrar sol amb el mateix número.",
  ]},
  { t: "La teua pantalla", p: [
    { lista: [
      "«Mi partida» (baix): el que toca fer ara. Si estàs mirant una altra cosa i arriba alguna cosa nova, el botó avisa: «hay novedades».",
      "Algunes eines i dades s'obrin al llarg del curs, a mesura que les treballeu a classe.",
      "«Mi hogar»: la fitxa de la teua llar, amb els ingressos, els impostos, l'habitatge, les despeses i l'estalvi. Des de la fitxa, «← Volver a mi partida».",
      "«Datos»: les xifres del poble, de les llars, de les empreses, de l'ajuntament, del banc i de l'exterior, any a any.",
      "La maqueta: pots moure-la amb el dit o el ratolí, acostar-t'hi i prémer cases, comerços i edificis per a veure'n la fitxa. El botó ⌂ et porta a casa teua.",
      "«?»: aquesta ajuda. Et diu què passa en cada moment i t'explica cada botó.",
    ]},
  ]},
  { t: "Un any a Oikos", p: [
    "Cada any té quatre passos, i els marca el docent des del projector:",
    { pasos: [
      "La notícia. Passa alguna cosa al món o al poble: puja la llum, tanca un client de la fàbrica, puja l'euríbor… Llig què canvia.",
      "La teua llar. Mira la teua fitxa i pensa com la pot afectar la notícia.",
      "El ple vota. El primer any hi ha eleccions; després, cada any, els partits presenten propostes i la classe vota.",
      "Com ha anat l'any. El model calcula l'any i et conta, en tres frases, com li ha anat a la teua llar: quant ha ingressat, en què ha canviat la seua despesa i què ha passat a casa.",
    ]},
  ]},
  { t: "Com votar", p: [
    "Eleccions. Hi ha set candidatures i onze regidors. Davall de cada nom veus la seua família política i qui encapçala la llista; al projector, el que defensa cadascuna. Prem la teua. Veuràs «Voto enviado» i pots canviar-lo fins que el docent tanque la votació. Els regidors es reparteixen amb la llei D'Hondt, com als ajuntaments de veritat, i la candidatura que no arriba al 5 % dels vots es queda sense regidors.",
    "El ple. Cada proposta té tres botons: sí, no i abstenció. Davall de cadascuna, el model et diu quant li canviaria a la teua llar a l'any si només s'aprovara eixa: és una ajuda per a pensar, no et diu què has de votar. Pots votar una cosa que no li convé a la teua llar perquè creus que és bona per al poble, o al revés.",
    "El teu vot compta dins del teu grup: els regidors de cada grup voten el que decideix la majoria dels seus votants de la classe. S'aprova el que té més sís que nos. Si dues propostes canvien el mateix, s'avisa abans de votar i només s'aplica la que tinga més sís.",
    { nota: "Després de votar veuràs el resultat: què s'ha aprovat, amb quants vots, i què vas votar tu." },
  ]},
  { t: "Com llegir la fitxa de la teua llar", p: [
    { lista: [
      "Ingressos bruts: tot el que entra a casa abans d'impostos (sous, pensions, prestacions).",
      "Cotitzacions i IRPF: el que es paga a la Seguretat Social i a Hisenda. El que queda és la renda neta.",
      "Habitatge: el lloguer o la quota de la hipoteca. Si la hipoteca és variable, la quota canvia amb l'euríbor.",
      "El que paga a l'ajuntament: l'IBI (si la casa és seua), la taxa del fem i l'impost del cotxe.",
      "Despesa: menjar, energia, transport, bars i la resta. El bàsic és el que no es pot deixar de pagar.",
      "Estalvi: el que sobra al final de l'any. Si és negatiu, la llar ha hagut de tirar d'estalvis.",
      "Qui són: cada persona, amb el seu nom, la seua edat, el que fa i les hores al dia de treball de casa i de cures. Davall, què ha fet cadascuna any rere any (treballar al poble o fora, i en quina branca; l'atur; estudiar; la jubilació).",
    ]},
  ]},
  { t: "Les gasolineres (quan toque)", p: [
    "En algunes sessions jugareu per equips a portar una gasolinera. Cada ronda, cada equip posa un preu: el més barat s'emporta més clients, i si tots dos poseu un preu alt, guanyeu més tots dos.",
    { pasos: [
      "Trieu la vostra gasolinera (el docent us diu quina).",
      "Si voleu, proposeu un pacte a l'altra gasolinera: «1. ¿Proponéis un pacto?». Ningú no us obliga a complir-lo.",
      "Trieu el preu de la ronda: «2. Vuestro precio». Queda marcat i podeu canviar-lo fins que el docent resolga la ronda.",
      "Si hi ha pacte i la CNMC vigila, podeu confessar-lo: qui confessa primer no paga multa.",
    ]},
    "Pactar preus és il·legal en la realitat. La CNMC (Comissió Nacional dels Mercats i la Competència) investiga i multa els pactes.",
  ]},
  { t: "Buscar dades: l'Observatori", p: [
    "L'Observatori d'Economia és l'oficina de dades del poble (l'edifici del carrer Major). Des d'ací, o amb la tecla «/», pots:",
    { lista: [
      "Buscar una dada: escriu «paro», «alquiler», «IBI», «euríbor» o el nom d'una empresa o d'una família i veuràs el seu valor, quant ha canviat i com ha anat any a any.",
      "Veure el resum de l'any: les xifres clau i el que més ha canviat.",
      "Comparar dos anys.",
      "«¿Por qué ha pasado?»: la cadena de l'any, de la notícia a les empreses, el treball, les llars i el comerç, i d'on ve el canvi de la teua llar.",
      "«Laboratorio: ¿y si…?»: canvia una sola cosa (una proposta, una notícia, l'IBI) i mira què hauria passat, sense tocar la partida. Davall de cada proposta del ple tens «Probar en el laboratorio».",
      "«Taller de gráficos» (en l'Observatori i en «Datos»): tria una pregunta (com canvia amb els anys?, quin canvia més?, van junts?, com es reparteix entre les llars?) i unes dades del poble. El taller dibuixa el gràfic. Escriu primer el que veus i després compara-ho amb la lectura del programa. Cada gràfic porta una idea d'estadística explicada (índex, taxa de variació, mitjana i mediana, correlació…). Pots guardar els teus gràfics i descarregar-los com a imatge.",
      "«El flujo del año» (en l'Observatori i en «Datos»): el flux circular de la renda del llibre, amb els euros que mou el poble en un any. Primer les famílies, les empreses i els dos mercats (el de béns i serveis i el de factors); després, el sector públic al centre. Els diners van en un sentit i els béns i el treball, en l'altre (fletxes fines). El llaç de traços sobre les famílies és el treball de casa i de cures: no passa per cap mercat ni porta euros. Toca una fletxa per a veure de quins pagaments està feta. «El pueblo abierto» afig el que el llibre no dibuixa: el que entra i ix del poble, i el banc. «Leído como reproducción» ensenya quina part del que venen les empreses cal reposar i qui es queda el que sobra. Amb «¿Y si el año que viene llega…?» veus quines fletxes s'engreixen o s'aprimen amb una notícia.",
      "«La frontera del pueblo» (en l'Observatori i en «Datos»): tria dos sectors del poble (l'horta i la fàbrica, els bars i la residència, dues fàbriques…) i reparteix entre ells les persones que hui treballen en tots dos. La corba diu quant poden produir alhora. Mira quant costa cada unitat de l'un en l'altre (el cost d'oportunitat), què passa quan un sector arriba al topall de la seua terra, les seues màquines o els seus locals, i on queda el punt amb persones sense treball. La taula et deixa construir-la tu en paper. «La relación entre los dos sectores» diu també quantes hores de treball demana cada unitat.",
      "«¿Conviene a todas?» (en l'Observatori, en «Datos» i al final de «¿Por qué ha pasado?»): a cada empresa li convé baixar els sous, perquè li baixen els costos. Tria una empresa i mira què passa l'any que ve si els baixa ella sola, si els baixen totes les del poble i si els baixen també les de la comarca. El que convé a una no sempre convé a totes: els sous són també el que les famílies gasten.",
      "«De cada 100 € de comida» (en l'Observatori i en «Datos»): qui es queda cada euro del menjar que compres: el camp, la indústria, la central de la cadena i la botiga, i el que guanya cadascú sobre el que ven. Quan puja el menjar, mira quina baula passa la pujada a la següent i quina se la menja.",
      "«Política fiscal» (en l'Observatori i en «Datos», en la situació d'aprenentatge de política econòmica): el deute de l'Estat, de la Generalitat i de l'ajuntament, la prima de risc i com estan els serveis. Ací el docent apunta el que vota la classe com a Congrés, com a Corts i com a Consell de la Unió Europea (el suport del Banc Central Europeu i el deute comú). Val cada any fins que es canvie.",
      "«¿Y si recortan todos?» (en l'Observatori i en «Política fiscal»): la mateixa retallada de l'Estat, en tres casos: sense retallada, si retalla un sol govern i si retallen tots els governs alhora. Compara el deute, l'atur del poble i el consum de les famílies al cap de quatre anys. La paradoxa de l'austeritat.",
      "«Més enllà de la renda» («Más allá de la renta», a l'Observatori, des de la SA 5): el benestar del poble per parts (renda, ocupació, pobresa, sanitat, escola, habitatge i aire) davant de l'any 1, i a banda el que es produeix per persona.",
      "«Treball sense contracte» («Trabajo sin contrato», des de la SA 7): qui treballa sense contracte, el que l'Estat deixa d'ingressar i els repartidors de les plataformes. Notícies: la Inspecció de Treball, més treball sense contracte en la crisi, la plataforma de repartiment i la llei rider.",
      "«Qui arriba al poble» i «El poble bessó» («Quién llega al pueblo», «El pueblo gemelo», des de la SA 9): d'on arriben les famílies noves i en què treballen; i un poble de la zona de Tànger, on van les fàbriques de peces, per a comparar sous i veure si s'acosta. Notícies: la regularització i el proveïdor de la Ford que se'n porta una línia a Tànger.",
      "«Assegurances i estalvi» («Seguros y ahorro», des de la SA 10): assegurances de llar, salut i vida, fons i borsa, criptomonedes i estafes. Notícies: es desborda el barranc del Carraixet, la borsa s'enfonsa o puja, estafes per internet, criptomonedes de moda i el seu enfonsament. A la fitxa de la llar es veu si té assegurança, fons o treball sense contracte.",
      "Consultar el glossari: què significa cada paraula.",
    ]},
  ]},
  { t: "El teu quadern", p: [
    "En «Mi partida», «Mi cuaderno» recull la teua llar any a any, el que vas votar i dues preguntes per any: què li ha passat a la teua llar i per què, i què vas votar i per què.",
    "El que escrius es guarda en el teu dispositiu: usa sempre el mateix. Al final, «Imprimir o guardar en PDF» o «Descargar» per a entregar-lo.",
  ]},
  { t: "Consells", p: [
    { lista: [
      "Abans de votar, mira la teua fitxa i la xifra de davall de cada proposta. Després, mira també el poble: de vegades el que és bo per a una llar no ho és per a totes.",
      "Apunta cada any tres xifres de la teua llar, al mes: renda neta, habitatge i el que li queda després de l'habitatge i el bàsic. És la xifra del teu panell, de la predicció i del quadern. Al final del curs veuràs la seua història.",
      "Abans de calcular l'any, prediu què passarà amb l'atur, la pobresa i la teua llar. Pensa per què abans de contestar: si falles, mira «¿Por qué ha pasado?» i busca què no vas tindre en compte.",
      "Pregunta sempre per què: si puja l'atur, quina empresa ha acomiadat? Si pugen els preus, què ha pujat?",
      "El model és una simplificació: serveix per a pensar, no per a endevinar el futur.",
    ]},
  ]},
  { t: "Si alguna cosa falla", p: [
    { lista: [
      "No veus el que toca: prem «Mi partida».",
      "«No encuentro la partida»: revisa el codi del projector i que el docent haja connectat la classe.",
      "Es queda en «Conectando…»: espera 30 segons; si no entra, recarrega la pàgina.",
      "Has entrat amb un número que no és el teu: recarrega, esborra el número i escriu el teu.",
      "La pantalla es veu en blanc o molt lenta: tanca altres pestanyes i avisa el docent.",
    ]},
  ]},
];

export const GUIA_DOCENTE = [
  { t: "Oikos 2 en un minut", p: [
    "Vilanova de l'Horta és un poble de 1.000 llars, 48 empreses i comerços, un ajuntament i un banc. L'any 1 són les xifres de 2025 (INE, Generalitat, Cadastre, Banc d'Espanya, CONPREL…). Cada any entra una notícia del guió, el ple de la classe vota i el motor calcula l'any següent. Tot el que es veu (fitxes, dades, maqueta) ix del motor, i els comptes quadren: el que paga un ho cobra un altre.",
    "Cada alumne segueix una llar durant el curs. El repartiment depén del nombre d'alumnes i del curs i grup: amb les mateixes dades, a cada número li toca sempre la mateixa llar.",
  ]},
  { t: "Abans de la primera sessió", p: [
    { pasos: [
      "Obri …/oikos/#docente a l'ordinador del projector, entra amb el teu usuari i la teua clau (els de la web de l'Observatori) i guarda-ho en preferits. Sense «#docente», la pàgina mostra l'entrada de l'alumnat.",
      "A la portada, «Docente: configurar la clase»: nombre d'alumnes, curs i grup, i el teu número per a la vista de prova. Prem «Aplicar».",
      "Al tauler del docent (a l'esquerra), tria el guió: la notícia de cada any.",
      "Davall, tria la situació d'aprenentatge en què esteu. Decideix què veu l'alumnat en el seu dispositiu: cada eina s'obri quan la SA ha treballat els seus sabers (en la SA 1, la notícia, la llar, votar i predir; en la SA 2, quant li canvia a la seua llar cada proposta; en la SA 3, el laboratori i les empreses; en la SA 6, l'atur i la pobresa; en la SA 7, els impostos i l'ajuntament; en la SA 8, el banc i la inflació; en la SA 9, l'exterior; en la SA 10, les hipoteques). El teu projector ho veu tot. «Todo abierto» lleva el límit.",
      "Prem «Ensayo rápido ▸▸»: el poble juga sol els anys que queden, amb vots simulats, i veus la taula de cada any i com acabaria cada llar. No canvia la partida.",
      "El calendari del poble no ha d’anar al ritme de les sessions. Si la SA necessita un any concret (la crisi de 2008, la pujada de tipus de 2022), obri «Motor del pueblo» i prem «Empezar ahí»: el poble viu sol els anys reals d’abans i el guió comença en eixe any. Durant el curs, «Avanzar ▸▸» passa diversos anys de colp, amb les notícies del guió i sense ple. Amb «Capítulos» cada SA pot tindre la seua pròpia partida i es passa d’una a una altra sense perdre’n cap.",
      "Prova la connexió amb el teu mòbil: «Conectar la clase», escaneja el QR i entra amb un número qualsevol.",
    ]},
    { nota: "Funciona en Chrome, Edge o Firefox actualitzats. L'ordinador del projector necessita WebGL per a la maqueta (quasi tots en tenen). La classe connectada necessita internet perquè els dispositius es troben." },
  ]},
  { t: "Connectar la classe", p: [
    "«Conectar la clase» obri una finestra amb el codi QR, l'adreça i el codi de la partida (cinc lletres). Amb mòbil, l'alumnat escaneja el QR; amb portàtil, entra en l'adreça i escriu el codi i el seu número de llista.",
    "El cartell de dalt compta quants han entrat i té un botó «QR» per a tornar a obrir la finestra. «Copiar el enlace» copia l'adreça amb el codi, per a Aules o el correu.",
    "Si algú no connecta: que revise el codi i espere fins a 30 segons; si no, que recarregue. Si ningú no connecta, és probable que la xarxa del centre bloquege la connexió entre dispositius: el joc continua funcionant al projector. Aleshores es vota a mà alçada: sense dispositius connectats, les finestres de les eleccions i del ple mostren directament on escriure quants voten cada candidatura i què decideix cada grup en cada proposta. El joc no vota per la classe: sense vots no compta. «Simular los votos» és només perquè el docent provet el joc. Si només es connecten alguns, els vots a mà alçada dels altres se sumen als dels dispositius; i si ha votat menys de la meitat, el joc avisa abans de comptar.",
  ]},
  { t: "Un any de joc, pas a pas", p: [
    "«Siguiente ▸» (baix o al tauler) avança. Cada any té quatre passos:",
    { pasos: [
      "La notícia. El periòdic de l'any. Llig-la en veu alta. «Lo que mueve en el motor» diu què canvia en el model. El titular arriba als dispositius en aquest moment. Prem «Seguir: tu hogar ▸».",
      "La teua llar. Cada alumne mira la seua fitxa (al projector, la del teu número). Bones preguntes: d'on vénen els ingressos?, quant se'n va en habitatge?, què li farà la notícia?",
      "El ple vota. El primer any hi ha eleccions: set candidatures, onze regidors, llei D'Hondt amb barrera del 5 %. Després, cada any, tres propostes dels partits: les presenta un personatge, responen els altres grups i es vota. Els regidors de cada grup voten el que decideix la majoria dels seus votants; s'aprova amb més sís que nos. Si dues propostes canvien el mateix, s'avisa abans i només s'aplica la que tinga més sís.",
      "Com ha anat l'any. El motor calcula l'any. Veuràs el poble, la teua llar en tres frases, i dues comparacions: el mateix any sense l'acord del ple i el mateix any en competència perfecta. La maqueta canvia: cartells de lloguer i venda amb el preu, cua a l'oficina d'ocupació, locals que tanquen.",
    ]},
    "Si prems «Siguiente» amb el ple a mitges, el joc pregunta abans de calcular l'any sense ple. «Volver al pleno» ho deixa tot com estava.",
    "El curs de 1r (guió «curso», el de partida): 19 anys del poble escrits des de les situacions d'aprenentatge, un o dos per SA. El tauler diu de quina SA és cada any, la notícia que toca i el que va de fons.",
    "Abans de cada any, el tauler avisa si la notícia no encaixa amb el poble d'avui (per exemple, una empresa que ja ha tancat) i posa les seues xifres sobre el poble d'avui: «l'euríbor puja un punt» el puja un punt des d'on estiga.",
    "«Años de clase en calma»: els anys que juga la classe van sense les sacsejades de l'atzar, perquè el que es veu siga el que fa la notícia. Està marcat de partida.",
    "La maqueta segueix el motor any a any: cotxes a l'aparcament del polígon (les plantilles), camions als molls (les vendes), vapor a la xemeneia de la fàbrica (quant s'usa), gent a la plaça (el que es gasta al poble), majors als bancs i xiquets al pati (les edats), persianes abaixades al col·legi (alumnes de menys), clots i façanes brutes (el manteniment del que és públic), la cistella de la setmana al súper (el preu del menjar), plaques solars, taronges als arbres (la collita), repartidors en bici, portes metàl·liques a les vivendes del banc i finestres apagades de nit si hi ha pisos buits. Cada cosa té la seua fitxa amb la xifra del motor. La llum va amb el mes de l'any: a l'hivern, el sol més baix.",
    "«Ver en la maqueta los daños de una inundación»: si un any el guió porta una inundació, la maqueta mostra les cases afectades (fang a la façana, un contenidor amb mobles, els carrers banyats). Està apagat de partida: després de la DANA de 2024 pot tocar de prop algú de la classe. Les xifres de l'any ixen igual.",
    "«Avanzar ▸▸» té dos modes: «Años de paso» (sense notícies; el guió espera) i «Con las noticias del guion, sin pleno».",
    "«Comprobar el curso» juga el curs sencer en una còpia i diu any a any què mou cada notícia i si alguna cosa no encaixa. «Volver atrás» refà la partida fins a un any tancat; la partida d'ara es guarda abans com a capítol.",
    "Primera sessió sense eleccions: en el pas del ple prem «Siguiente» i tria «Sin pleno: predecir y calcular». La classe contesta la predicció («què creieu que passarà?») i després es calcula l'any. Les eleccions, en la sessió 2.",
    "Amb la classe connectada, «Cerrar la votación» demana prémer una altra vegada si falten vots. Mentre està oberta, cada alumne veu davall de cada proposta quant li canviaria a la seua llar, i l'hemicicle del projector es va omplint amb el que decideix cada grup.",
    "Abans de calcular l'any, la classe prediu: l'atur puja, es queda igual o baixa?, i la pobresa?, i el que li queda a la seua llar? Cada alumne contesta en el seu dispositiu (sense dispositius, a mà alçada). En tancar l'any es veu quina part de la classe ha encertat; cada alumne veu els seus encerts i el seu quadern els guarda. No hi ha punts ni classificacions: la pregunta que importa és per què ha fallat qui ha fallat.",
    "El periòdic de cada any porta una foto de la maqueta i els titulars de l'any anterior: el que va aprovar el ple, les eleccions, les gasolineres i els canvis més grans del poble (atur, tancaments, pobresa, lloguer, preus, ajuntament).",
    "En tancar l'any, la càmera recorre el poble pels canvis més grans (una empresa que tanca o acomiada, la cua de l'oficina d'ocupació, el polígon, l'ajuntament), amb una etiqueta en cada lloc. Després ix el resum. «Ver el resumen ▸» o Esc el salten; al tauler es pot apagar. En pantalles amples, la notícia, el ple i la llar s'obrin a la dreta i el poble es continua veient.",
    { nota: "El resultat de les eleccions es manté els anys següents. Per a repetir-les, usa «Repetir las elecciones» en el resultat del ple." },
  ]},
  { t: "Al projector", p: [
    { lista: [
      "Tecla P o botó «Proyector»: amaga el tauler i els controls del docent. P una altra vegada per a tornar.",
      "Al projector, «→» o la barra espaiadora avancen al pas següent.",
      "Botó «A» de la maqueta: lletra gran per al fons de la classe.",
      "Botons de la maqueta: + i − acosten i allunyen, ⟲ mostra tot el poble, ⌂ va a la casa del teu número, ☾ fa de nit.",
    ]},
  ]},
  { t: "Guardar i continuar un altre dia", p: [
    "La partida es guarda sola en aquest navegador cada vegada que es tanca un any i quan es tria el ple. En obrir el joc, la portada ofereix «Seguir la partida» o «Empezar de nuevo» (l'anterior es guarda a banda per si de cas).",
    "Per a continuar en un altre ordinador, al tauler, «Partida → Descargar» guarda un arxiu menut; a l'altre ordinador, «Partida → Cargar archivo». El motor refà els anys i ix exactament el mateix poble.",
    "La partida guarda també el seu codi: en continuar-la un altre dia, la classe entra amb el mateix codi i cada alumne troba el seu quadern al seu dispositiu.",
    { nota: "Consell: descarrega la partida en acabar cada sessió i guarda-la a la carpeta del curs." },
  ]},
  { t: "Les gasolineres", p: [
    "«Gasolineras» (al tauler) obri el joc de mercats: dues gasolineres per carretera, rondes de preus, pactes i la CNMC. Cada equip decideix des del seu dispositiu; qui no decideix, ho fa l'ordinador. El dau de la CNMC es tira en pantalla. En acabar, el que ha passat (preus, beneficis i multes) entra al poble l'any següent.",
  ]},
  { t: "Dades i Observatori", p: [
    { lista: [
      "«Datos»: set pestanyes (el poble, llars, empreses, ajuntament, banc, exterior, dades i model), amb sèries any a any i taules que es poden copiar.",
      "La maqueta: cada casa, finca, comerç i edifici té la seua fitxa.",
      "L'edifici de l'Observatori (o la tecla «/»): buscar una dada, el resum de l'any, «¿Por qué ha pasado?» (la cadena de causes de l'any), el laboratori «¿y si…?», comparar dos anys, la memòria del poble, el glossari i descarregar les sèries per a un full de càlcul.",
    ]},
  ]},
  { t: "El poble es mou a soles (motor dinàmic)", p: [
    "El poble no es queda quiet quan no hi ha notícies. La comarca, on treballa la majoria del veïnat, té anys bons i dolents. Les empreses canvien de tècnica quan els ix més barat produir d'una altra manera, i el preu del cartó gira al voltant del seu preu normal. El proveïdor de la Ford renova el seu contracte o el perd en un concurs. La gent compleix anys, es jubila, acaba d'estudiar, naix, mor i arriba de fora, si troba pis. Tot és determinista: amb les mateixes notícies i acords ix sempre el mateix poble.",
    { lista: [
      "«Motor del pueblo» (al tauler): el motor dinàmic es pot apagar. «El tiempo de fuera» pot ser inventat (sempre igual) o la història real de la Comunitat Valenciana entre 2006 i 2025: l'any 1 és 2005, el 2 és 2006, i l'atur de la comarca, l'euríbor, el crèdit, les hipoteques signades, els tipus dels depòsits, els sous públics (la retallada de 2010) i la població són els de cada any. «Fuerza del trabajo» és la part de la productivitat que arriba al salari (SA 6). «El mundo» és l'escenari de l'energia i els recursos (model MEDEAS): «Como hasta ahora», amb el petroli que s'esgota i s'encareix, o «Transición rápida», amb més renovables; en la història real, els preus de l'energia de cada any. Les seues xifres estan a l'estació de clima. En aplicar, la partida es refà des de l'any 1 amb les mateixes notícies i acords.",
      "En tancar l'any, «El tiempo de fuera» conta com va la comarca i la Ford; l'atur de la comarca al costat del del poble (des de la SA 6); qui naix, mor, es jubila i arriba; els canvis de tècnica i els concursos (des de la SA 3); i «¿Y sin la noticia?»: el mateix any sense ella.",
      "En «Datos», la pestanya «El tiempo de fuera». En «Empresas», quina tècnica és tècnicament eficient (més unitats per treballador) i quina econòmicament eficient (més barata als salaris de hui); des de la SA 4, el preu de mercat del cartó davant del seu preu normal.",
      "Les llars que segueix l'alumnat no perden ningú per mort. Sí que es pot jubilar algú, o emancipar-se un fill.",
      "Les branques de la comarca («El temps de fora»): el guany de cada branca, la seua inversió i els veïns que hi treballen; des del 03/12, també qui entra i qui ix de cada branca cada any. El magatzem logístic del poble segueix la demanda de la seua branca, i si la comarca compra menys a les botigues, el veïnat també.",
      "Dones i homes («Dades» › «Llars»): cada persona té sexe i nom. Les proporcions ixen de l'EPA, l'INE i la Seguretat Social; ningú no cobra diferent per ser dona o home: la diferència de salaris (13,6 %) ix de qui treballa en què i amb quina jornada. Quan naix un bebé, la llar el cuida amb una plaça de l'escola infantil (si el ple l'ha oberta), amb una àvia o un avi, o reduint la jornada; redueixen sobretot dones, com en les dades (el 84,4 % de les excedències per cura). Les hores de casa són una estimació amb l'Enquesta d'Ocupació del Temps de l'INE de 2009-2010.",
      "Els serveis públics («Dades» › «El poble»): l'escola, l'institut compartit amb els pobles veïns, el consultori i, si el ple l'obri, l'escola infantil, amb els usuaris, la plantilla, els veïns que hi treballen i el que costen. Des de la SA 4, el sòl: de què està fet el preu d'un habitatge nou (obra, benefici i sòl) en dues zones, la part del lloguer que és preu de situació, les hectàrees d'horta que es conreen i el que guanya qui té el sòl que el ple requalifica (meitat veïns, meitat de fora). En «Banc» (SA 8), el crèdit a les empreses: el que el banc presta per a invertir, que crea diners, i la morositat. Els descoberts i les pòlisses paguen interessos i tenen límit: la llar que deu més de sis mesos de la seua renda es trasllada a un pis més barat o se'n va, i l'empresa que deu més de la quarta part del que ven tanca. Després de tres anys sense pagar la hipoteca, el banc es queda la casa i la ven més barata.",
      "El comerç amb l'exterior (des de la SA 9, «Dades» › «Exterior»): cada empresa que ven fora competeix per preu en quatre mercats (Espanya, la resta de la UE, els Estats Units i la resta del món), amb l'euro i els aranzels. El que es mira és el desequilibri: el saldo de béns de l'any i sumat des de l'any 1, i el cost laboral del poble davant del de fora. La cooperativa nota la competència en el preu i en els quilos que no ven. L'euro apareix des de la SA 9.",
    ] },
    { nota: "Un poble xicotet s'assembla a la seua comarca, però no és igual: mireu sempre les dues línies de l'atur, i mesureu l'efecte d'una notícia davant del mateix any sense ella." },
  ]},
  { t: "Avaluar", p: [
    { lista: [
      "«Partida → Participación»: qui ha votat en cada ple (amb la classe connectada), i un CSV amb cada vot. Només està al teu ordinador i a la partida guardada; no arriba als dispositius.",
      "«Mi cuaderno» de l'alumnat: la seua llar any a any, els seus vots i les seues respostes a dues preguntes per any. L'imprimeixen, el guarden en PDF o el descarreguen per a entregar-lo.",
      "«Partida → Memoria»: tots els anys en una pàgina, amb notícies, plens i gràfics. Per a l'informe final o per a tancar l'última SA.",
    ]},
  ]},
  { t: "Què fer si…", p: [
    { lista: [
      "Un alumne es desconnecta: que torne a entrar amb el mateix número; si recarrega la pàgina, entra sol. Els seus vots es conserven.",
      "Un alumne ha entrat amb un altre número: que recarregue i entre amb el seu.",
      "El projector va lent: tanca altres pestanyes i posa la maqueta de dia; l'assaig ràpid i el càlcul dels efectes tarden uns segons.",
      "No es veu la maqueta: l'ordinador no té WebGL; el joc funciona igual amb les finestres i les dades.",
      "T'has equivocat de guió: canvia'l al tauler; afecta els anys que queden.",
      "S'ha tancat el navegador: torna a obrir …/oikos/#docente i prem «Seguir la partida».",
    ]},
  ]},
  { t: "Cal tindre en compte", p: [
    { lista: [
      "El motor és un model: simplifica perquè es vegen els mecanismes. Serveix per a raonar, no per a predir.",
      "Les llars són inventades, però les seues xifres són les de llars semblants en les estadístiques oficials.",
      "El vot és lliure: l'alumnat vota el que vol, no el que li toca per la seua llar. La xifra de cada proposta és una ajuda per a pensar.",
      "Deixa temps per a discutir abans de votar: és on més s'aprén.",
      "A la web, el tauler del docent demana usuari i clau: els mateixos de la web de l'Observatori. No és seguretat de veritat (tot el joc està al navegador), però evita que l'alumnat hi entre per error.",
    ]},
  ]},
];

export const AHORA_DOCENTE = {
  inicio: { t: "Abans de començar", p: ["Configura la classe a la portada («Docente: configurar la clase»), tria el guió al tauler i, si connectaràs els dispositius, prem «Conectar la clase».", "Si ja havies jugat, «Seguir la partida» recupera el poble on el vas deixar.", "«Siguiente ▸» comença l'any 2 amb la seua notícia."] },
  noticia: { t: "Pas 1 de 4: la notícia", p: ["Llig la notícia en veu alta. «Lo que mueve en el motor» diu què canvia en el model.", "Pregunta a la classe a qui afectarà i per què abans de continuar.", "«Seguir: tu hogar ▸» passa al pas 2."] },
  hogar: { t: "Pas 2 de 4: la teua llar", p: ["Cada alumne mira la fitxa de la seua llar al seu dispositiu («Mi hogar»).", "Preguntes: d'on vénen els ingressos?, quant se'n va en habitatge?, l'afecta la notícia?", "«Siguiente ▸» obri el ple."] },
  pleno: { t: "Pas 3 de 4: el ple vota", p: ["El primer any, eleccions: l'alumnat vota candidatura i es reparteixen onze regidors (D'Hondt, barrera del 5 %).", "Després, tres propostes: la presenta un personatge, responen els grups i es vota sí, no o abstenció. Els dispositius mostren quant li canviaria a cada llar.", "«Cerrar la votación» compta els vots (si en falten, demana prémer una altra vegada). Després, «Calcular el año ▸»."] },
  anio: { t: "Pas 4 de 4: com ha anat l'any", p: ["El motor ha calculat l'any. Comenta el poble i demana a alguns alumnes que lligen les tres frases de la seua llar.", "Les comparacions ajuden a separar causes: el mateix any sense l'acord del ple i en competència perfecta. «¿Por qué ha pasado?» mostra la cadena de l'any.", "La partida s'ha guardat. «Siguiente ▸» passa a l'any següent."] },
};
export const AHORA_ALUMNO = {
  entrada: { t: "Entrar en la partida", p: ["Escriu el codi de cinc lletres del projector i el teu número de llista, i prem «Entrar».", "Usa sempre el teu número: decideix quina llar segueixes."] },
  espera: { t: "Esperant", p: ["Ara no hi ha res a votar: mira el projector.", "Mentrestant, obri «Mi hogar» o escriu en «Mi cuaderno»."] },
  eleccion: { t: "Eleccions", p: ["Tria una candidatura en «Mi partida». Al projector hi ha el que defensa cadascuna.", "Pots canviar el vot fins que es tanque la votació."] },
  pleno: { t: "El ple vota", p: ["Vota sí, no o abstenció en cada proposta.", "Davall de cadascuna veus quant li canviaria a la teua llar si només s'aprovara eixa. Pensa també en el poble.", "El teu vot compta dins del teu grup: els seus regidors voten el que decidisca la majoria."] },
  resultado: { t: "El resultat", p: ["En «Mi partida» veus què s'ha aprovat i què vas votar.", "Quan el docent calcule l'any, veuràs com li ha anat a la teua llar."] },
  gas: { t: "Les gasolineres", p: ["1. Si voleu, proposeu un pacte. 2. Trieu el preu de la ronda: queda marcat.", "Si hi ha pacte i vigila la CNMC, qui confessa primer no paga multa."] },
};

export const PANEL_DOCENTE = [
  ["Guió", "La llista de notícies, una per any. Es pot canviar en qualsevol moment: afecta els anys que queden."],
  ["Situació d'aprenentatge", "La SA en què està la classe: decideix què s'obri en el dispositiu de l'alumnat. El projector ho veu tot."],
  ["Llista d'anys", "Ressaltat, l'any que toca; en gris, els ja jugats."],
  ["Siguiente ▸", "Avança un pas: notícia, la teua llar, ple, com ha anat l'any."],
  ["Proyector", "Amaga els controls del docent (tecla P). Al projector, → o espai avancen."],
  ["♪ Sonido", "Sons breus al projector: la notícia, els vots, les propostes aprovades o rebutjades i el tancament de l'any. Comença apagat."],
  ["Alumno", "La vista de prova de l'alumne en aquest ordinador."],
  ["Ensayo rápido ▸▸", "Juga sol els anys que queden, amb vots simulats, sense tocar la partida."],
  ["Avanzar ▸▸", "Passa diversos anys de colp (de 2 a 10), amb les notícies del guió i sense ple. Canvia la partida i mostra el resum d’eixos anys."],
  ["Capítulos", "Partides amb nom (per exemple, una per SA): «Guardar la partida como capítulo», «Abrir» per a tornar a una, i «Capítulo nuevo desde» el poble de 2025 o un any de la història real. Obrir un altre capítol guarda abans l’obert. El motor no corre entre sessions: cada capítol està com es va deixar."],
  ["Motor del pueblo › Empezar ahí", "Comença una partida nova en un any de la història real (de 2007 a 2025): el poble viu sol els anys d’abans i el guió comença ací."],
  ["Conectar la clase", "Obri la partida per als dispositius: QR, adreça i codi."],
  ["Gasolineras", "El joc de mercats per equips (SA dels mercats)."],
  ["Partida", "Es guarda sola. «Descargar» la porta a un arxiu; «Cargar archivo» la recupera en un altre ordinador. «Participación»: qui va votar què. «Memoria»: tots els anys en una pàgina."],
  ["Votació a mà alçada", "En les finestres d'eleccions i del ple: sense dispositius, és la manera de votar; amb ells, per a qui no en tinga."],
  ["Motor del poble", "Si el poble es mou a soles (encés d'eixida): la comarca té anys bons i dolents, les empreses canvien de tècnica, la gent compleix anys, es jubila, naix i arriba de fora. «El temps de fora»: inventat (sempre igual) o la història real de la Comunitat Valenciana, 2006-2025. «Força del treball»: la part de la productivitat que arriba al salari (SA 6). En aplicar, la partida es refà des de l'any 1 amb les mateixes notícies i acords."],
  ["Barra de dalt", "Les xifres clau del poble al tancament de l'últim any."],
  ["Peu", "L'any i el pas en què esteu; «Datos», «Mi hogar», «?» i «Siguiente ▸»."],
  ["Maqueta", "+ i − acosten; ⟲ tot el poble; ⌂ la teua casa; ☾ nit; A lletra gran; ▦ capes de dades (llars que no arriben, esforç d'habitatge, atur des de la SA 6, i la classe: com li va a cada llar). Prem qualsevol edifici per a veure'n la fitxa."],
];
export const PANEL_ALUMNO = [
  ["Mi partida", "El que toca ara: votar, el resultat del ple, les gasolineres i el resum de la teua llar. Avisa si hi ha novetats."],
  ["Mi hogar", "La fitxa de la teua llar: ingressos, impostos, habitatge, despeses i estalvi."],
  ["Mi cuaderno", "En «Mi partida»: la teua llar any a any, els teus vots i les teues respostes, per a entregar."],
  ["Datos", "Les xifres del poble any a any."],
  ["Maqueta", "Mou-la, acosta-t'hi i prem els edificis. ⌂ et porta a casa teua. ▦ pinta el poble amb dades: on estan les llars que no arriben a final de mes, per exemple, o com li va a la teua casa."],
  ["?", "Aquesta ajuda."],
];
export const ATAJOS = [
  ["?", "Ajuda"], ["/", "Buscar una dada"], ["Esc", "Tancar la finestra"], ["P", "Projector (docent)"], ["→ o espai", "Avançar, al projector"],
];

export const RECORRIDO = {
  docente: [
    ["#escena", "La maqueta", "El poble en 3D. Mou-lo, acosta-t'hi i prem qualsevol edifici per a veure'n la fitxa. Canvia amb el que passa: cartells de lloguer i venda, cua a l'oficina d'ocupació, locals que tanquen."],
    ["#cifras", "Les xifres clau", "Al tancament de l'últim any: habitants, atur, inflació, renda…"],
    ["#docente-panel", "El teu tauler", "El guió, «Siguiente», el projector, l'assaig ràpid, la connexió de la classe i la partida guardada."],
    ["#b-sig", "Siguiente", "Avança l'any pas a pas: notícia, la teua llar, ple i com ha anat l'any."],
    ["#b-datos", "Datos", "Totes les sèries del poble. L'Observatori (tecla «/») busca qualsevol dada."],
    ["#b-ayuda", "Ajuda", "Què toca ara, el tauler explicat, les guies completes i el glossari."],
  ],
  alumno: [
    ["#b-partida", "Mi partida", "El que toca ara: votar, resultats i el resum de la teua llar."],
    ["#b-hogar", "Mi hogar", "La fitxa de la teua llar: el que entra, el que paga i el que estalvia."],
    ["#b-datos", "Datos", "Les xifres del poble. Amb «Buscar un dato» trobes qualsevol xifra."],
    ["#escena", "La maqueta", "Mou-la i prem els edificis. ⌂ et porta a casa teua."],
    ["#b-ayuda", "Ajuda", "Si no saps què fer, prem ací."],
  ],
};

// mateix ordre que el glossari en castellà (el joc els relaciona per posició)
export const GLOSARIO = [
  ["El temps de fora", "Com va l'economia de la comarca, on treballa la majoria del veïnat. Té anys bons i dolents encara que no hi haja notícies. En «Dades» es veu al costat de l'atur del poble: un poble xicotet s'assembla a la seua comarca, però no és igual.", "comarca cicle activitat"],
  ["Preu normal", "El que costa produir una cosa de la millor manera de produir-la que hi ha, pagant salaris, materials i un benefici normal. El preu de mercat gira al seu voltant: si el passa, s'inverteix més i baixa; si queda per davall, s'inverteix menys i puja.", "preu de mercat cost"],
  ["Eficiència tècnica i eficiència econòmica", "Una tècnica és tècnicament eficient si produeix més amb cada treballador; és econòmicament eficient si produeix més barat amb els salaris i els preus de hui. No sempre coincideixen: depén del que costa el treball i de quant es produeix.", "tècnica tecnologia cost"],
  ["Estalvi", "El que li queda a una llar al final de l'any després de pagar impostos, habitatge i despeses. Si és negatiu, la llar tira d'estalvis o s'endeuta.", "ahorro estalviar"],
  ["Aranzel", "Impost que paga un producte en entrar en un altre país. Encareix el que venem fora i pot fer perdre clients.", "arancel exportar"],
  ["Ajuda municipal", "Diners que l'ajuntament dona a les llars que complixen unes condicions (per exemple, poca renda). Ix del pressupost municipal.", "ayuda ajudes"],
  ["Benefici", "El que guanya una empresa: vendes menys costos (personal, compres, lloguer, interessos…).", "beneficio guany"],
  ["Cost fix i cost variable", "El cost fix no canvia amb el que es produeix (el lloguer del local); el variable sí (la matèria primera de cada unitat).", "coste costos"],
  ["Competència perfecta", "Un mercat ideal amb moltes empreses, totes preu-acceptants. A Oikos es calcula el mateix any amb eixes regles per a comparar-lo amb el que passa al poble.", "competencia perfecta"],
  ["CNMC", "Comissió Nacional dels Mercats i la Competència. Vigila que les empreses no pacten preus i multa les que ho fan. Amb el programa de clemència, qui confessa primer no paga multa.", "clemencia cartel pacte"],
  ["Regidor", "Membre del ple de l'ajuntament. A Vilanova n'hi ha onze, elegits per llistes amb la llei D'Hondt.", "concejal regidors ple"],
  ["Consum", "El que gasten les llars en béns i serveis: menjar, energia, transport, bars i la resta.", "consumo despesa"],
  ["Cotitzacions socials", "El que es paga a la Seguretat Social per cada sou, una part el treballador i una altra l'empresa. Paguen les pensions, l'atur i la sanitat.", "cotizaciones seguretat social"],
  ["D'Hondt", "La regla que reparteix els regidors segons els vots de cada llista. La llista que no arriba al 5 % dels vots es queda sense regidors.", "dhondt repartiment escons"],
  ["Depòsits", "Els diners que llars i empreses tenen al banc. El banc paga un interés per ells i els usa per a prestar.", "depositos compte banc"],
  ["Deute de l'ajuntament", "El que l'ajuntament deu als bancs. Creix si gasta més del que ingressa.", "deuda deute municipal"],
  ["Esforç d'habitatge", "La part de la renda d'una llar que se'n va en lloguer o hipoteca. Més del 30 % es considera sobreesforç; més del 40 %, un esforç molt alt.", "esfuerzo sobreesforç"],
  ["Euríbor", "El tipus d'interés al qual es presten els bancs europeus. Les hipoteques variables es revisen amb l'euríbor: si puja, puja la quota.", "euribor tipus interes bce"],
  ["Exterior (entrades i eixides)", "Els diners que entren al poble (sous de fora, pensions, vendes a fora) i els que ixen (compres fora, impostos a l'Estat). Si n'entren més dels que n'ixen, el saldo és positiu.", "exportacions importacions saldo"],
  ["Hipoteca variable", "Préstec per a comprar un habitatge amb un interés que es revisa cada any segons l'euríbor de l'any anterior.", "quota"],
  ["IAE", "Impost d'activitats econòmiques. El cobra l'ajuntament, i només el paguen les empreses que facturen més d'un milió d'euros a l'any.", "impost activitats"],
  ["IBI", "Impost sobre béns immobles. El cobra l'ajuntament cada any al propietari d'un habitatge o un local: valor cadastral pel tipus que fixa el ple.", "contribucio cadastre"],
  ["ICIO", "Impost sobre construccions, instal·lacions i obres. El cobra l'ajuntament sobre el cost de cada obra.", "obres"],
  ["Impost del cotxe", "Impost sobre vehicles de tracció mecànica. El cobra l'ajuntament al propietari de cada vehicle.", "ivtm vehicles coche"],
  ["Inflació (IPC)", "Quant pugen els preus en un any. Es mesura amb l'índex de preus de consum (IPC), el preu d'una cistella del que compren les llars.", "inflacion ipc preus"],
  ["IRPF", "Impost sobre la renda de les persones físiques. El paguen els ingressos de cada persona; com més es guanya, més alt és el percentatge (és progressiu).", "hisenda renda"],
  ["IVA", "Impost sobre el valor afegit. Va dins del preu del que comprem: el general és del 21 %, el reduït del 10 % i el superreduït del 4 % (pa, llet, fruita).", "impost consum"],
  ["Marge", "La part del preu que queda com a benefici després de pagar els costos de cada unitat.", "margen marge"],
  ["Mediana", "El valor del mig: la meitat té menys i l'altra meitat més. Per a la renda és més justa que la mitjana, perquè no la torcen els que guanyen molt.", "mitjana"],
  ["Morositat", "Préstecs que no es tornen a temps. A Oikos, una llar és morosa si porta dos anys sense poder pagar la hipoteca.", "morosidad impagament"],
  ["Oligopoli", "Mercat amb poques empreses. Cadascuna té en compte el que farà l'altra, i els pot convindre pactar preus (encara que siga il·legal).", "oligopolio poques empreses cartel"],
  ["Atur (taxa d'atur)", "Persones que volen treballar i no troben treball. La taxa d'atur és aturats entre població activa (ocupats més aturats).", "paro desocupació aturats"],
  ["PIB del poble", "El valor del que es produeix al poble en un any: vendes menys compres a altres empreses (valor afegit), sumat per a totes les empreses.", "pib valor afegit produccio"],
  ["Ple", "La reunió dels regidors de l'ajuntament. Aprova els impostos municipals, les ajudes i les despeses.", "pleno ajuntament votacio"],
  ["Pobresa (llindar)", "Una persona està davall del llindar de pobresa si la renda de la seua llar per unitat de consum és menor que el 60 % de la mediana. És la definició de l'INE.", "pobreza pobres risc"],
  ["Pobresa energètica", "A Oikos, llars que gasten més del 10 % de la seua renda neta en energia (llum, gas, aigua).", "pobreza energia llum"],
  ["Pressupost municipal", "El que l'ajuntament ingressa (impostos, taxes, transferències de l'Estat i la Generalitat) i gasta (personal, serveis, ajudes, inversions) en un any.", "presupuesto ingressos despeses ajuntament"],
  ["Renda bruta", "Tot el que entra en una llar abans d'impostos i cotitzacions: sous, guanys d'autònoms, pensions, prestacions i altres.", "renta ingressos"],
  ["Renda neta", "La renda bruta menys cotitzacions i IRPF: el que la llar té per a gastar i estalviar.", "renta disponible"],
  ["Renda real", "La renda descomptant la pujada de preus (dividida pel nivell de preus). Diu si es pot comprar més o menys que abans.", "renta real poder adquisitiu"],
  ["Salari mínim (SMI)", "El sou més baix que es pot pagar per una jornada completa. El fixa el Govern cada any.", "smi salario"],
  ["Taxa", "El que es paga per un servei públic concret: el fem, una terrassa al carrer.", "tasa fem terrasses"],
  ["Taxa d'estalvi", "La part de la renda neta que s'estalvia.", "tasa ahorro estalvi"],
  ["Unitat de consum", "Manera de comparar llars de grandària diferent: el primer adult compta 1; els altres de 14 anys o més, 0,5; els menors de 14, 0,3 (escala de l'INE).", "unidad consumo uc"],
  ["Valor cadastral", "El valor que el Cadastre dona a un habitatge o un local. Sobre ell es calcula l'IBI.", "catastral cadastre"],
  ["Habitatge protegit", "Habitatge amb preu o lloguer limitat per llei, per a llars amb ingressos per davall d'un màxim.", "vivienda protegida vpo"],
  ["Zona tensionada", "Zona on el lloguer és molt car per als ingressos de la gent. La Llei d'habitatge de 2023 permet limitar-hi els lloguers.", "alquiler lloguer limit"],
];
