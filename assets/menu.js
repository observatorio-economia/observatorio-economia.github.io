/* Menú común del Observatorio.
   - Lista de las 10 situaciones de aprendizaje, en castellano y valenciano: es la única que hay que tocar
     al añadir una herramienta (poner su "ruta" y su "estado").
   - Aplica el tema guardado (automático, claro u oscuro) antes de pintar la página.
   - Inserta la barra superior en todas las páginas y, en la portada, la lista de SA (#panel-sa).
   - Si la página trae las piezas comunes del Observatorio (window.OBS), sigue su idioma.
   Se carga en <head> con <script src=".../assets/menu.js"></script>, sin defer. */
(function () {
  // Fechas de cada SA (con su margen) según 02-curriculo/03-calendario-2026-27.md; pregunta guía, solo las decididas.
  const SA = [
    { n: 1, ini: "2026-09-14", fin: "2026-10-01", tri: 1, q: { es: "¿Cómo puede haber hambre cuando hay comida?", va: "Com pot haver-hi fam quan hi ha menjar?" },  ruta: "sa01/", estado: "proto",
      t: { es: "¿Qué es la economía?", va: "Què és l'economia?" },
      d: { es: "El juego del arroz y el flujo de la renta.", va: "El joc de l'arròs i el flux de la renda." } },
    { n: 2, ini: "2026-10-05", fin: "2026-10-27", tri: 1, q: { es: "¿Se puede decidir bien cuando nadie sabe lo que va a pasar?", va: "Es pot decidir bé quan ningú sap què passarà?" },  ruta: "sa02/", estado: "open",
      t: { es: "El comportamiento humano en la actividad económica", va: "El comportament humà en l'activitat econòmica" },
      d: { es: "Encuestas a las familias, resultados de la clase y matriz de la estantería.", va: "Enquestes a les famílies, resultats de la classe i matriu del prestatge." } },
    { n: 3, ini: "2026-10-28", fin: "2026-11-18", tri: 1,  ruta: "sa03/", estado: "proto",
      t: { es: "La producción", va: "La producció" },
      d: { es: "Cuánto cuesta producir y cuándo se gana dinero, por qué quebró General Motors y qué se puede producir con lo que hay.", va: "Quant costa produir i quan es guanyen diners, per què va fer fallida General Motors i què es pot produir amb el que hi ha." } },
    { n: 4, ini: "2026-11-19", fin: "2026-12-21", tri: 1,  ruta: "sa04/", estado: "proto",
      t: { es: "El mercado", va: "El mercat" },
      d: { es: "Oferta y demanda en dos modelos de competencia, la elasticidad, qué pasa cuando interviene el Estado, la contaminación y qué precio pone un monopolio.", va: "Oferta i demanda en dos models de competència, l'elasticitat, què passa quan intervé l'Estat, la contaminació i quin preu posa un monopoli." } },
    { n: 5, ini: "2027-01-07", fin: "2027-02-01", tri: 2,  ruta: "sa05/", estado: "proto",
      t: { es: "Crecimiento económico y desarrollo", va: "Creixement econòmic i desenvolupament" },
      d: { es: "Dibuja cómo se empujan la producción, las emisiones y el clima, y simula qué pasa de aquí a 2100.", va: "Dibuixa com s'empenyen la producció, les emissions i el clima, i simula què passa d'ací a 2100." } },
    { n: 6, ini: "2027-02-02", fin: "2027-02-22", tri: 2,  ruta: "sa06/", estado: "proto",
      t: { es: "El mercado laboral", va: "El mercat laboral" },
      d: { es: "Contar el trabajo con la EPA, los tipos de paro, la brecha salarial y por qué hay paro, visto desde dos maneras de entender el mercado de trabajo.", va: "Comptar el treball amb l'EPA, els tipus d'atur, la bretxa salarial i per què hi ha desocupació, vist des de dues maneres d'entendre el mercat de treball." } },
    { n: 7, ini: "2027-02-23", fin: "2027-03-24", tri: 2,  ruta: "sa07/", estado: "proto",
      t: { es: "El Estado y sus cuentas", va: "L'Estat i els seus comptes" },
      d: { es: "Déficit y deuda, el multiplicador, quién paga los impuestos y si salen las cuentas de las pensiones.", va: "Dèficit i deute, el multiplicador, qui paga els impostos i si ixen els comptes de les pensions." } },
    { n: 8, ini: "2027-04-06", fin: "2027-04-27", tri: 3,  ruta: "sa08/", estado: "proto",
      t: { es: "El dinero", va: "Els diners" },
      d: { es: "La inflación en tu bolsillo, de dónde sale el dinero de un préstamo, qué es dinero, tres explicaciones de la inflación y qué hace el banco central.", va: "La inflació a la butxaca, d'on ixen els diners d'un préstec, què són diners, tres explicacions de la inflació i què fa el banc central." } },
    { n: 9, ini: "2027-04-28", fin: "2027-05-26", tri: 3,  ruta: "sa09/", estado: "proto",
      t: { es: "Comercio internacional", va: "Comerç internacional" },
      d: { es: "¿Ganan los dos países cuando comercian? ¿Y qué pasa cuando uno compra más de lo que vende?", va: "Guanyen els dos països quan comercien? I què passa quan un compra més del que ven?" } },
    { n: 10, ini: "2027-05-27", fin: "2027-06-17", tri: 3,  ruta: "sa10/", estado: "proto",
      t: { es: "Las finanzas", va: "Les finances" },
      d: { es: "Lo que cuesta de verdad un préstamo, el interés compuesto, riesgo e incertidumbre, los seguros, las burbujas y las estafas.", va: "El que costa de veritat un préstec, l'interés compost, risc i incertesa, les assegurances, les bombolles i les estafes." } },
  ];
  // Interruptor del libro del alumnado en el menú y la portada (la página libro/ se genera siempre):
  // "auto" = solo cuando hay algún apunte con «estado: publicado» (lo cuenta actualizar.sh en assets/estado-web.js);
  // true = siempre; false = nunca. Encargo del 30/10/2026: mientras no haya apuntes publicados, no se enseña.
  const MOSTRAR_LIBRO = "auto";
  const hayApuntes = !!(window.OBS_ESTADO && window.OBS_ESTADO.apuntesPublicados > 0);
  const libroVisible = MOSTRAR_LIBRO === true || (MOSTRAR_LIBRO === "auto" && hayApuntes);

  // Páginas comunes a todo el curso (fuera de la lista de SA)
  const TODAS_EXTRA = [
    { ruta: "oikos/", num: "⌂", t: { es: "Oikos, el pueblo de la clase", va: "Oikos, el poble de la classe" }, corto: { es: "Oikos", va: "Oikos" },
      d: { es: "El juego que nos acompaña todo el curso: nuestro laboratorio de economía.", va: "El joc que ens acompanya tot el curs: el nostre laboratori d'economia." } },
    { ruta: "modelos/", num: "⇄", t: { es: "Dos modelos", va: "Dos models" }, corto: { es: "Modelos", va: "Models" },
      d: { es: "Los dos modelos de cada situación de aprendizaje y tres preguntas para compararlos con datos.", va: "Els dos models de cada situació d'aprenentatge i tres preguntes per a comparar-los amb dades." } },
    { ruta: "actualidad/", num: "◆", t: { es: "Actualidad", va: "Actualitat" }, corto: { es: "Actualidad", va: "Actualitat" },
      d: { es: "Las noticias de economía que comentamos en clase.", va: "Les notícies d'economia que comentem a classe." } },
    { ruta: "libro/", num: "¶", t: { es: "Libro del alumnado", va: "Llibre de l'alumnat" }, corto: { es: "Libro", va: "Llibre" },
      d: { es: "Los apuntes de todas las situaciones de aprendizaje, seguidos, para leer o imprimir.", va: "Els apunts de totes les situacions d'aprenentatge, seguits, per a llegir o imprimir." } },
    { ruta: "datos/", num: "∑", t: { es: "Base de datos", va: "Base de dades" }, corto: { es: "Datos", va: "Dades" },
      d: { es: "Series oficiales ya limpias para trabajar en Excel, con su fuente, lo que miden y sus unidades.", va: "Sèries oficials ja netes per a treballar en Excel, amb la seua font, el que mesuren i les seues unitats." } },
  ];
  const EXTRA = TODAS_EXTRA.filter(x => x.ruta !== "libro/" || libroVisible);

  // Autoría y licencia: aparecen al pie de todas las páginas, con la forma de citarlas
  const AUTOR = { nombre: "Jordi Vila Garrido", cita: "Vila Garrido, J." }, ANYO = 2026;
  const LICENCIA = { nombre: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/deed.es" };

  const TXT = {
    es: { home: "Observatorio", sub: "Economía · 1.º Bach.", nav: "Situaciones de aprendizaje", soon: "próximamente",
      open: "abrir", proto: "prototipo", tema: "Tema", auto: "automático", light: "claro", dark: "oscuro", cambiar: "Cambiar el tema; ahora {v}",
      act: "Actualidad", pq: "Para pensar", actmas: "Más noticias y titulares",
      sit: "Situaciones", ahora: "Esta semana en clase", proxima: "Después de las vacaciones", ultima: "La última del curso",
      abrirh: "Abrir la herramienta de la SA {n}", todas: "Ver todas las situaciones", sinherr: "La herramienta de esta SA está en preparación.",
      del: "del {a} al {b}", camino: "El curso, de septiembre a junio", hoy: "hoy", ahoraCorto: "ahora",
      tri1: "Primer trimestre", tri2: "Segundo trimestre", tri3: "Tercer trimestre", abrirc: "Abrir", menu: "Menú principal",
      carr: "carrusel", carrl: "Noticias de la prensa económica", diapo: "noticia", leeren: "Leer en {m}", img: "Imagen: {m}",
      ant: "Noticia anterior", sig: "Noticia siguiente", pausa: "Pausar", seguir: "Reanudar", ir: "Ir a la noticia {n}", comclase: "Comentada en clase",
      lic: "Licencia", licd: "Puedes copiar, adaptar y compartir este material citando la fuente y con la misma licencia.",
      cita: "Cómo citar esta página", sitio: "Observatorio · Economía 1.º de Bachillerato", consulta: "consultado el",
      inicio: "Inicio", migas: "Estás en", herr: "Herramienta", ses: "Sesión {n}",
      crono: "Las crisis del Observatorio", cronod: "Cada situación de aprendizaje se construye alrededor de una crisis. De 1929 a hoy, en orden.", cronoir: "Ir a la SA {n}", saltar: "Saltar al contenido", cronover: "Ver las crisis en orden, de 1929 a hoy", crisis: "Crisis" },
    va: { home: "Observatori", sub: "Economia · 1r Batx.", nav: "Situacions d'aprenentatge", soon: "pròximament",
      open: "obrir", proto: "prototip", tema: "Tema", auto: "automàtic", light: "clar", dark: "fosc", cambiar: "Canviar el tema; ara {v}",
      act: "Actualitat", pq: "Per a pensar", actmas: "Més notícies i titulars",
      sit: "Situacions", ahora: "Aquesta setmana a classe", proxima: "Després de les vacances", ultima: "L'última del curs",
      abrirh: "Obrir la ferramenta de la SA {n}", todas: "Veure totes les situacions", sinherr: "La ferramenta d'aquesta SA està en preparació.",
      del: "del {a} al {b}", camino: "El curs, de setembre a juny", hoy: "hui", ahoraCorto: "ara",
      tri1: "Primer trimestre", tri2: "Segon trimestre", tri3: "Tercer trimestre", abrirc: "Obrir", menu: "Menú principal",
      carr: "carrusel", carrl: "Notícies de la premsa econòmica", diapo: "notícia", leeren: "Llegir en {m}", img: "Imatge: {m}",
      ant: "Notícia anterior", sig: "Notícia següent", pausa: "Pausar", seguir: "Reprendre", ir: "Anar a la notícia {n}", comclase: "Comentada a classe",
      lic: "Llicència", licd: "Pots copiar, adaptar i compartir aquest material citant la font i amb la mateixa llicència.",
      cita: "Com citar aquesta pàgina", sitio: "Observatori · Economia 1r de Batxillerat", consulta: "consultat el",
      inicio: "Inici", migas: "Estàs en", herr: "Ferramenta", ses: "Sessió {n}",
      crono: "Les crisis de l'Observatori", cronod: "Cada situació d'aprenentatge es construeix al voltant d'una crisi. Del 1929 fins hui, en ordre.", cronoir: "Anar a la SA {n}", saltar: "Saltar al contingut", cronover: "Veure les crisis en ordre, del 1929 fins hui", crisis: "Crisi" },
  };
  const idioma = () => (window.OBS && OBS.lang && OBS.lang() === "va") ? "va" : "es";
  const tx = k => TXT[idioma()][k];
  const L = o => o ? (o[idioma()] || o.es) : "";

  // Raíz de la web: la carpeta que contiene assets/ (funciona en GitHub Pages y abriendo los archivos en local)
  const raiz = new URL("..", document.currentScript.src);
  const enlace = ruta => new URL(ruta + "index.html", raiz).href;

  // ---------- Tema ----------
  const CLAVE = "observatorio-tema";
  const TEMAS = ["auto", "light", "dark"];
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  const guardar = v => { try { v === "auto" ? localStorage.removeItem(CLAVE) : localStorage.setItem(CLAVE, v); } catch {} };
  let tema = TEMAS.includes(leer()) ? leer() : "auto";
  function aplicarTema() {
    if (tema === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = tema;
  }
  aplicarTema();

  // ---------- Barra superior y portada ----------
  function el(tag, attrs, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "text") n.textContent = v; else if (v != null) n.setAttribute(k, v);
    }
    n.append(...hijos);
    return n;
  }
  const normaliza = u => u.split("#")[0].split("?")[0].replace(/index\.html$/, "");
  const aqui = () => normaliza(location.href);

  // Fechas: la SA de hoy según el calendario y fechas legibles
  const dia = iso => new Date(iso + "T12:00:00");
  const fechaLarga = iso => dia(iso).toLocaleDateString(idioma() === "va" ? "ca-ES" : "es-ES", { day: "numeric", month: "long" });
  function saDeHoy() {
    const hoy = new Date();
    const dentro = SA.find(s => dia(s.ini) <= hoy && hoy <= new Date(dia(s.fin).getTime() + 864e5));
    if (dentro) return { sa: dentro, cuando: "ahora" };
    const siguiente = SA.find(s => dia(s.ini) > hoy);
    return siguiente ? { sa: siguiente, cuando: "proxima" } : { sa: SA[SA.length - 1], cuando: "ultima" };
  }

  const ICONO_TEMA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>';
  let barra = null;
  function menu() {
    const dentroDe = r => aqui().startsWith(normaliza(enlace(r)));
    // «Situaciones»: desplegable con los títulos (las que aún no tienen herramienta, sin enlace)
    const lista = el("ol", { class: "obs-menu__lista" }, ...SA.map(s => el("li", {},
      s.ruta
        ? el("a", { href: enlace(s.ruta), "aria-current": dentroDe(s.ruta) ? "page" : null }, el("span", { class: "n", text: s.n }), L(s.t))
        : el("span", { class: "obs-menu__no", "aria-disabled": "true" }, el("span", { class: "n", text: s.n }), L(s.t) + " (" + tx("soon") + ")"))));
    const enAlgunaSA = SA.some(s => s.ruta && dentroDe(s.ruta));
    const sit = el("details", { class: "obs-menu__sit" }, el("summary", { "aria-current": enAlgunaSA ? "page" : null, text: tx("sit") }), lista);
    const extra = EXTRA.map(x => el("a", { class: "obs-menu__link", href: enlace(x.ruta), "aria-current": dentroDe(x.ruta) ? "page" : null, text: L(x.corto) }));
    const boton = el("button", { type: "button", class: "obs-menu__tema", title: tx("tema") + ": " + tx(tema), "aria-label": tx("cambiar").replace("{v}", tx(tema)) });
    boton.innerHTML = ICONO_TEMA;
    boton.addEventListener("click", () => {
      tema = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
      guardar(tema); aplicarTema(); pintarMenu();
      document.querySelector(".obs-menu__tema")?.focus();
    });
    const enPortada = normaliza(enlace("")) === aqui();
    const home = el("a", { class: "obs-menu__home", href: enlace(""), "aria-current": enPortada ? "page" : null }, el("b", { text: tx("home") }));
    const inicio = el("a", { class: "obs-menu__link", href: enlace(""), "aria-current": enPortada ? "page" : null, text: tx("inicio") });
    const nav = el("nav", { class: "obs-menu", "aria-label": tx("menu") },
      el("div", { class: "obs-menu__in" }, home, el("div", { class: "obs-menu__nav" }, inicio, sit, ...extra), boton));
    const m = migas();
    if (m) nav.append(m);
    return nav;
  }
  // Migas de pan: dónde estoy y cómo vuelvo (sustituyen a los «← Panel» de cada página, que la web esconde)
  function migas() {
    const rel = normaliza(location.href).slice(normaliza(raiz.href).length);
    if (!rel) return null;
    const pasos = [[tx("inicio"), enlace("")]];
    const mSA = rel.match(/^sa(\d\d)\/(?:(herramientas)\/|s(\d\d)\.html)?/);
    if (mSA) {
      const s = SA.find(x => x.n === +mSA[1]);
      pasos.push(["SA " + (+mSA[1]) + (s ? " · " + L(s.t) : ""), mSA[2] || mSA[3] ? enlace("sa" + mSA[1] + "/") : null]);
      if (mSA[2]) pasos.push([tx("herr"), null]);
      if (mSA[3]) pasos.push([tx("ses").replace("{n}", +mSA[3]), null]);
    } else {
      const x = TODAS_EXTRA.find(e => rel.startsWith(e.ruta));
      if (!x) return null;
      pasos.push([L(x.t), null]);
    }
    return el("div", { class: "obs-migas" }, el("nav", { "aria-label": tx("migas") },
      el("ol", {}, ...pasos.map(([t, h], i) => el("li", {}, h && i < pasos.length - 1 ? el("a", { href: h, text: t }) : el("span", { "aria-current": "page", text: t }))))));
  }

  // el desplegable se cierra al pulsar fuera o con Escape
  document.addEventListener("click", e => { document.querySelectorAll(".obs-menu__sit[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".obs-menu__sit[open]").forEach(d => { d.open = false; d.querySelector("summary").focus(); }); });

  // Pie: autoría, licencia y cómo citar la página que se está viendo
  let pieEl = null;
  function pie() {
    const titulo = document.title, hoy = new Date().toLocaleDateString(idioma() === "va" ? "ca-ES" : "es-ES");
    const nuevo = el("footer", { class: "obs-pie" },
      el("span", {}, "© " + ANYO + " " + AUTOR.nombre + " · " + tx("lic") + " ",
        el("a", { href: LICENCIA.url, rel: "license", target: "_blank" }, LICENCIA.nombre), ". " + tx("licd")),
      el("span", {}, el("b", { text: tx("cita") + ": " }),
        AUTOR.cita + " (" + ANYO + "). " + titulo + (/[.?!]$/.test(titulo) ? " " : ". ") + tx("sitio") + ". " + normaliza(location.href) + " (" + tx("consulta") + " " + hoy + ")."));
    if (pieEl && pieEl.isConnected) pieEl.replaceWith(nuevo); else document.body.append(nuevo);
    pieEl = nuevo;
  }
  // «Saltar al contenido»: lo primero que encuentra el tabulador (auditoría de accesibilidad, 25/11/2026).
  // En las herramientas lo pone la pieza común (lleva a las pestañas); aquí solo se sube al principio o se crea.
  function saltar() {
    let a = document.querySelector("a.obs-skip");
    if (!a) {
      const destino = document.querySelector('[role="tablist"]') || document.querySelector("main, .wrap, #portada-hero, section");
      if (!destino) return;
      if (!destino.id) destino.id = "obs-main";
      if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
      a = el("a", { class: "obs-skip", href: "#" + destino.id });
    }
    a.textContent = tx("saltar");
    if (document.body.firstChild !== a) document.body.prepend(a);
  }
  function pintarMenu() {
    const nueva = menu();
    if (barra && barra.isConnected) barra.replaceWith(nueva); else document.body.prepend(nueva);
    barra = nueva;
    saltar();
  }

  const fechaCorta = f => { const d = new Date(f); return isNaN(d) ? (f || "") : d.toLocaleDateString(idioma() === "va" ? "ca-ES" : "es-ES", { day: "numeric", month: "short" }); };
  const EXT = { target: "_blank", rel: "noopener nofollow" };

  // Carrusel de noticias (prensa salmón con imagen). Accesible: botones, contador, puntos, pausa y deslizar con el dedo.
  // Avanza solo cada 7 segundos, salvo con «reducir movimiento», al pasar el ratón o con el foco dentro.
  // Las imágenes son las que cada medio pone en su canal: se enlazan (no se copian) y llevan su crédito.
  function carrusel(caja, items) {
    if (!caja) return;
    if (caja._parar) caja._parar();
    if (!items || !items.length) { caja.hidden = true; return; }
    const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, reloj = null, pausaUsuario = reducir, encima = false;
    const slides = items.map((n, k) => {
      const img = el("img", { src: n.imagen, alt: "", loading: k ? "lazy" : "eager", decoding: "async", referrerpolicy: "no-referrer" });
      const foto = el("a", Object.assign({ class: "carr-foto", href: n.enlace, tabindex: "-1", "aria-hidden": "true" }, EXT), img);
      img.addEventListener("error", () => foto.classList.add("sin-foto"));
      return el("article", { class: "carr-slide", role: "group", "aria-roledescription": tx("diapo"), "aria-label": (k + 1) + " / " + items.length, hidden: k ? "" : null },
        foto,
        el("div", { class: "carr-texto" },
          el("div", { class: "act-meta" }, el("span", { class: "act-sa", text: n.fuente }), el("time", { text: fechaCorta(n.fecha) })),
          el("h3", {}, el("a", Object.assign({ href: n.enlace, text: n.titulo }, EXT))),
          el("a", Object.assign({ class: "act-mas", href: n.enlace, text: tx("leeren").replace("{m}", n.fuente) + " ↗" }, EXT)),
          el("span", { class: "carr-credito", text: tx("img").replace("{m}", n.fuente) })));
    });
    const contador = el("span", { class: "carr-num", "aria-hidden": "true" });
    const puntos = items.map((_, k) => { const b = el("button", { type: "button", class: "carr-punto", "aria-label": tx("ir").replace("{n}", k + 1) }); b.addEventListener("click", () => { ir(k); }); return b; });
    const ant = el("button", { type: "button", class: "carr-btn", "aria-label": tx("ant"), text: "←" });
    const sig = el("button", { type: "button", class: "carr-btn", "aria-label": tx("sig"), text: "→" });
    const pausa = el("button", { type: "button", class: "carr-btn carr-pausa" });
    ant.addEventListener("click", () => ir(i - 1));
    sig.addEventListener("click", () => ir(i + 1));
    pausa.addEventListener("click", () => { pausaUsuario = !pausaUsuario; programar(); rotular(); });
    const rotular = () => { pausa.textContent = tx(pausaUsuario ? "seguir" : "pausa"); };
    function ir(k) {
      i = (k + items.length) % items.length;
      slides.forEach((s, n) => { s.hidden = n !== i; });
      puntos.forEach((b, n) => b.setAttribute("aria-current", n === i ? "true" : "false"));
      contador.textContent = String(i + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0");
      programar();
    }
    function programar() {
      clearTimeout(reloj); reloj = null;
      if (!pausaUsuario && !encima && items.length > 1) reloj = setTimeout(() => ir(i + 1), 7000);
    }
    caja.onmouseenter = () => { encima = true; programar(); };
    caja.onmouseleave = () => { encima = false; programar(); };
    caja.onfocusin = () => { encima = true; programar(); };
    caja.onfocusout = () => { encima = false; programar(); };
    let x0 = null;
    caja.ontouchstart = e => { x0 = e.touches[0].clientX; };
    caja.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1)); x0 = null; };
    caja.setAttribute("role", "region");
    caja.setAttribute("aria-roledescription", tx("carr"));
    caja.setAttribute("aria-label", tx("carrl"));
    caja.replaceChildren(el("div", { class: "carr-pista" }, ...slides),
      el("div", { class: "carr-mandos" }, contador, ant, el("div", { class: "carr-puntos" }, ...puntos), sig, pausa));
    caja.hidden = false;
    caja._parar = () => { clearTimeout(reloj); };
    rotular(); ir(0);
  }
  window.OBS_CARRUSEL = carrusel;

  // Portada: solo la noticia comentada en clase más reciente (la deja actualizar.sh en estado-web.js).
  // Desde el 25/11/2026 la portada no muestra titulares automáticos ni fotos de otros servidores: están en «Actualidad».
  // Si no hay ninguna comentada, la sección no aparece.
  function portadaActualidad() {
    const caja = document.getElementById("panel-actualidad");
    const a = window.OBS_ESTADO && window.OBS_ESTADO.actualidad;
    if (!caja) return;
    if (!a || !a.comentada) { caja.hidden = true; caja.replaceChildren(); return; }
    const hijos = [el("h2", { text: tx("act") })];
    const c = a.comentada;
    if (c) {
      const meta = el("div", { class: "act-meta" }, el("span", { text: tx("comclase") }), el("time", { text: c.fecha }), el("span", { text: c.fuente || "" }),
        (c.sa || c.concepto) ? el("span", { class: "act-sa", text: (c.sa ? "SA " + c.sa : "") + (c.sa && c.concepto ? " · " : "") + (c.concepto || "") }) : "");
      const tit = /^https?:\/\//.test(c.enlace || "") ? el("a", Object.assign({ href: c.enlace }, EXT), c.titulo) : document.createTextNode(c.titulo);
      const art = el("article", { class: "act-destacada" }, meta, el("h3", {}, tit));
      if (c.pregunta) art.append(el("p", { class: "act-pregunta" }, el("strong", { text: tx("pq") + ": " }), c.pregunta));
      hijos.push(art);
    }
    hijos.push(el("a", { class: "act-mas", href: enlace("actualidad/"), text: tx("actmas") }));
    caja.replaceChildren(...hijos);
    caja.hidden = false;
  }

  // Portada · «Esta semana en clase»: la SA que toca según el calendario
  function portadaHero() {
    const caja = document.getElementById("portada-hero");
    if (!caja) return;
    const { sa, cuando } = saDeHoy();
    const fechas = tx("del").replace("{a}", fechaLarga(sa.ini)).replace("{b}", fechaLarga(sa.fin));
    const hijos = [
      el("p", { class: "hero-cuando" }, el("strong", { text: tx(cuando) }), ", " + fechas),
      el("h1", { class: "hero-titulo" }, el("span", { class: "hero-n", text: "SA " + sa.n }), " ", L(sa.t))];
    if (sa.q) hijos.push(el("p", { class: "hero-pregunta", text: L(sa.q) }));
    if (sa.d) hijos.push(el("p", { class: "hero-desc", text: L(sa.d) }));
    const acciones = el("div", { class: "hero-acciones" });
    if (sa.ruta) acciones.append(el("a", { class: "boton boton-rojo", href: enlace(sa.ruta), text: tx("abrirh").replace("{n}", sa.n) }));
    else hijos.push(el("p", { class: "hero-desc", text: tx("sinherr") }));
    acciones.append(el("a", { class: "boton", href: "#situaciones", text: tx("todas") }));
    hijos.push(acciones);
    caja.replaceChildren(...hijos);
  }

  // Portada · la línea del curso: un tramo por SA, con el ancho de su duración; la de hoy en rojo
  const MOSTRAR_CAMINO = false; // auditoría del 25/11/2026: repetía la lista de situaciones
  function portadaCamino() {
    if (!MOSTRAR_CAMINO) { const c = document.getElementById("portada-camino"); if (c) { c.hidden = true; c.replaceChildren(); } return; }
    const caja = document.getElementById("portada-camino");
    if (!caja) return;
    const hoy = new Date(), { sa: actual, cuando } = saDeHoy();
    const t0 = dia(SA[0].ini).getTime(), t1 = dia(SA[SA.length - 1].fin).getTime();
    const tramos = SA.map(s => {
      const ancho = Math.max(1, (dia(s.fin) - dia(s.ini)) / 864e5 + 1);
      const estado = dia(s.fin) < hoy && s !== actual ? "pasada" : s === actual && cuando === "ahora" ? "actual" : "futura";
      const etiqueta = "SA " + s.n + ": " + L(s.t) + ", " + tx("del").replace("{a}", fechaLarga(s.ini)).replace("{b}", fechaLarga(s.fin)) + (estado === "actual" ? " (" + tx("ahoraCorto") + ")" : "");
      const contenido = [el("span", { class: "camino-n", text: s.n })];
      const nodo = s.ruta
        ? el("a", { class: "camino-tramo " + estado, href: enlace(s.ruta), title: etiqueta, "aria-label": etiqueta }, ...contenido)
        : el("span", { class: "camino-tramo " + estado + " sin", title: etiqueta, "aria-label": etiqueta, role: "img" }, ...contenido);
      if (estado === "actual") {
        const pos = Math.min(100, Math.max(0, (hoy - dia(s.ini)) / (dia(s.fin) - dia(s.ini) + 864e5) * 100));
        nodo.append(el("span", { class: "camino-hoy", style: "left:" + pos.toFixed(1) + "%", text: tx("hoy") }));
      }
      return el("li", { style: "flex-grow:" + ancho }, nodo);
    });
    // meses de septiembre a junio, debajo
    const meses = [];
    for (let m = new Date(2026, 8, 1); m <= new Date(2027, 5, 1); m.setMonth(m.getMonth() + 1)) {
      const izq = Math.max(0, (m.getTime() - t0) / (t1 - t0) * 100);
      meses.push(el("span", { style: "left:" + izq.toFixed(1) + "%", text: m.toLocaleDateString(idioma() === "va" ? "ca-ES" : "es-ES", { month: "short" }).replace(".", "") }));
    }
    caja.replaceChildren(el("h2", { class: "camino-titulo", text: tx("camino") }),
      el("ol", { class: "camino" }, ...tramos), el("div", { class: "camino-meses", "aria-hidden": "true" }, ...meses));
  }

  // Portada · las crisis hilo del curso, en orden cronológico, cada una con su SA (25/11/2026)
  const CRISIS = [
    { cuando: { es: "1929", va: "1929" }, sa: 5, t: { es: "La Gran Depresión", va: "La Gran Depressió" } },
    { cuando: { es: "1943", va: "1943" }, sa: 1, t: { es: "El hambre de Bengala", va: "La fam de Bengala" } },
    { cuando: { es: "1973", va: "1973" }, sa: 8, t: { es: "La crisis del petróleo y la estanflación", va: "La crisi del petroli i l'estagflació" } },
    { cuando: { es: "Años ochenta", va: "Anys huitanta" }, sa: 6, t: { es: "La crisis industrial y el paro en España", va: "La crisi industrial i l'atur a Espanya" } },
    { cuando: { es: "2008", va: "2008" }, sa: 10, t: { es: "La crisis de las hipotecas subprime", va: "La crisi de les hipoteques subprime" } },
    { cuando: { es: "2009", va: "2009" }, sa: 3, t: { es: "La quiebra de General Motors", va: "La fallida de General Motors" } },
    { cuando: { es: "2010-2012", va: "2010-2012" }, sa: 7, t: { es: "La crisis de la deuda soberana europea", va: "La crisi del deute sobirà europeu" } },
    { cuando: { es: "2020", va: "2020" }, sa: 2, t: { es: "La pandemia", va: "La pandèmia" } },
    { cuando: { es: "2022", va: "2022" }, sa: 4, t: { es: "La crisis energética europea", va: "La crisi energètica europea" } },
    { cuando: { es: "Hoy", va: "Hui" }, sa: 9, t: { es: "La guerra arancelaria (eco de 1930)", va: "La guerra aranzelària (ressò del 1930)" } },
  ];
  function portadaCrisis() {
    const caja = document.getElementById("portada-crisis");
    if (!caja) return;
    const items = CRISIS.map(c => {
      const s = SA.find(x => x.n === c.sa) || {};
      const sa = s.ruta
        ? el("a", { class: "crono-sa", href: enlace(s.ruta), "aria-label": tx("cronoir").replace("{n}", c.sa) + ": " + L(s.t) }, "SA " + c.sa)
        : el("span", { class: "crono-sa sin" }, "SA " + c.sa + " · " + tx("soon"));
      return el("li", { class: s.ruta ? null : "sin" }, el("span", { class: "crono-cuando", text: L(c.cuando) }), el("span", { class: "crono-t", text: L(c.t) }), sa);
    });
    const movil = window.matchMedia && window.matchMedia("(max-width: 640px)").matches;
    if (movil) {
      const det = el("details", { class: "crono-det" }, el("summary", { text: tx("cronover") }), el("p", { class: "crono-d", text: tx("cronod") }), el("ol", { class: "crono" }, ...items));
      caja.replaceChildren(el("h2", { class: "camino-titulo", text: tx("crono") }), det);
    } else caja.replaceChildren(el("h2", { class: "camino-titulo", text: tx("crono") }), el("p", { class: "crono-d", text: tx("cronod") }), el("ol", { class: "crono" }, ...items));
  }

  function panel() {
    portadaHero(); portadaCamino(); portadaCrisis(); portadaActualidad();
    const extra = document.getElementById("panel-datos");
    if (extra) extra.replaceChildren(...EXTRA.map(x => el("li", {}, el("a", { class: "row", href: enlace(x.ruta) },
      el("span", { class: "num", "aria-hidden": "true", text: x.num }),
      el("span", {}, el("span", { class: "t", text: L(x.t) }), el("br"), el("span", { class: "d", text: L(x.d) })),
      el("span", { class: "state", text: tx("open") })))));
    const caja = document.getElementById("panel-sa");
    if (!caja) return;
    const { sa: actual, cuando } = saDeHoy();
    const grupos = [1, 2, 3].map(tri => el("section", { class: "sit-tri" },
      el("h3", { text: tx("tri" + tri) }),
      el("ol", { class: "sit-lista" }, ...SA.filter(s => s.tri === tri).map(s => {
        const esAhora = s === actual && cuando === "ahora";
        const texto = el("div", { class: "sit-texto" },
          el("span", { class: "sit-t", text: L(s.t) }),
          el("span", { class: "sit-f" }, tx("del").replace("{a}", fechaLarga(s.ini)).replace("{b}", fechaLarga(s.fin)),
            esAhora ? el("span", { class: "sit-badge", text: tx("ahoraCorto") }) : ""));
        if (s.q) texto.append(el("span", { class: "sit-q", text: L(s.q) }));
        if (s.d) texto.append(el("span", { class: "sit-d", text: L(s.d) }));
        const cr = CRISIS.find(c => c.sa === s.n);
        if (cr) texto.append(el("span", { class: "sit-crisis", text: tx("crisis") + ": " + L(cr.cuando) + " · " + L(cr.t) }));
        const fila = s.ruta ? el("a", { class: "sit-fila", href: enlace(s.ruta) }) : el("div", { class: "sit-fila sin" });
        fila.append(el("span", { class: "sit-n", text: s.n }), texto,
          el("span", { class: "sit-accion", text: s.ruta ? tx("abrirc") : tx("soon") }));
        return el("li", { class: esAhora ? "ahora" : null }, fila);
      }))));
    caja.replaceChildren(...grupos);
  }

  function arrancar() {
    pintarMenu(); panel();
    // el pie espera a que la página ponga su título definitivo (las piezas comunes lo traducen al cargar)
    setTimeout(pie, 0);
    if (window.OBS && OBS.onLang) OBS.onLang(() => { pintarMenu(); panel(); pie(); });
  }
  // Web instalable: el service worker (sw.js, en la raíz) guarda la web para usarla sin conexión
  if ("serviceWorker" in navigator && /^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)) {
    window.addEventListener("load", () => navigator.serviceWorker.register(new URL("sw.js", raiz)).catch(() => {}));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();

  // Mantiene el tema igual en todas las pestañas abiertas
  window.addEventListener("storage", e => {
    if (e.key !== CLAVE) return;
    tema = TEMAS.includes(e.newValue) ? e.newValue : "auto";
    aplicarTema();
    if (barra) pintarMenu();
  });
})();
