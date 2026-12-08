/* Generado por actualizar.sh: no editar a mano. Web instalable del Observatorio. */
const VERSION = "obs-2e1dd30a964e";
const ARCHIVOS = [
"./",
"actualidad/datos.json",
"actualidad/index.html",
"assets/comun/observatorio-common.css",
"assets/comun/observatorio-common.js",
"assets/estado-web.js",
"assets/estilo.css",
"assets/icono/apple-touch-icon.png",
"assets/icono/favicon-32.png",
"assets/icono/icono-192.png",
"assets/icono/icono-512-maskable.png",
"assets/icono/icono-512.png",
"assets/menu.js",
"assets/observatorio.css",
"datos/index.html",
"index.html",
"libro/index.html",
"manifest.webmanifest",
"modelos/index.html",
"oikos/ayuda-va.mjs",
"oikos/ayuda.mjs",
"oikos/hoja-etapas.mjs",
"oikos/index.html",
"oikos/lib/peerjs.min.js",
"oikos/lib/qrcode.js",
"oikos/lib/three/addons/controls/OrbitControls.js",
"oikos/lib/three/addons/math/SimplexNoise.js",
"oikos/lib/three/addons/postprocessing/EffectComposer.js",
"oikos/lib/three/addons/postprocessing/GTAOPass.js",
"oikos/lib/three/addons/postprocessing/MaskPass.js",
"oikos/lib/three/addons/postprocessing/OutputPass.js",
"oikos/lib/three/addons/postprocessing/Pass.js",
"oikos/lib/three/addons/postprocessing/RenderPass.js",
"oikos/lib/three/addons/postprocessing/ShaderPass.js",
"oikos/lib/three/addons/postprocessing/UnrealBloomPass.js",
"oikos/lib/three/addons/shaders/CopyShader.js",
"oikos/lib/three/addons/shaders/GTAOShader.js",
"oikos/lib/three/addons/shaders/HorizontalTiltShiftShader.js",
"oikos/lib/three/addons/shaders/LuminosityHighPassShader.js",
"oikos/lib/three/addons/shaders/OutputShader.js",
"oikos/lib/three/addons/shaders/PoissonDenoiseShader.js",
"oikos/lib/three/addons/shaders/VerticalTiltShiftShader.js",
"oikos/lib/three/addons/utils/BufferGeometryUtils.js",
"oikos/lib/three/three.module.js",
"oikos/motor/agua-municipal.mjs",
"oikos/motor/agua.mjs",
"oikos/motor/ampliaciones.mjs",
"oikos/motor/azar.mjs",
"oikos/motor/bolsa.mjs",
"oikos/motor/cadena.mjs",
"oikos/motor/calendario.mjs",
"oikos/motor/coherencia-noticias.mjs",
"oikos/motor/comercio.mjs",
"oikos/motor/contabilidad.mjs",
"oikos/motor/costes.mjs",
"oikos/motor/datos-empresas.mjs",
"oikos/motor/datos-partida.mjs",
"oikos/motor/desigualdad.mjs",
"oikos/motor/deuda-publica.mjs",
"oikos/motor/dinamica.mjs",
"oikos/motor/epa.mjs",
"oikos/motor/escuela.mjs",
"oikos/motor/fase2.mjs",
"oikos/motor/fase3.mjs",
"oikos/motor/fase4.mjs",
"oikos/motor/fase5.mjs",
"oikos/motor/fase6.mjs",
"oikos/motor/gasolineras-juego.mjs",
"oikos/motor/gasolineras-pueblo.mjs",
"oikos/motor/huella.mjs",
"oikos/motor/medir-noticias.mjs",
"oikos/motor/motor.mjs",
"oikos/motor/mueve-medido.mjs",
"oikos/motor/noticias-ambiente.mjs",
"oikos/motor/noticias-ampliaciones.mjs",
"oikos/motor/noticias-catalogo.mjs",
"oikos/motor/noticias-censo48.mjs",
"oikos/motor/noticias-comercio.mjs",
"oikos/motor/noticias-curso.mjs",
"oikos/motor/noticias-dinero-exterior.mjs",
"oikos/motor/noticias-micro.mjs",
"oikos/motor/noticias-recursos.mjs",
"oikos/motor/noticias-sectores.mjs",
"oikos/motor/noticias-vivienda.mjs",
"oikos/motor/oligopolio.mjs",
"oikos/motor/parametros.mjs",
"oikos/motor/partidos.mjs",
"oikos/motor/poligono.mjs",
"oikos/motor/prensa-curso.mjs",
"oikos/motor/pruebas-coherencia.mjs",
"oikos/motor/ramas-normal.mjs",
"oikos/motor/recursos.mjs",
"oikos/motor/reguladores.mjs",
"oikos/motor/reparto.mjs",
"oikos/motor/seguros.mjs",
"oikos/motor/series-mundo-recursos.mjs",
"oikos/motor/servicios-publicos.mjs",
"oikos/motor/sexo.mjs",
"oikos/motor/solar.mjs",
"oikos/motor/suelo.mjs",
"oikos/motor/sumergida.mjs",
"oikos/motor/turismo-local.mjs",
"oikos/pueblo.json",
"oikos/pueblo3d.js",
"sa01/herramientas/index.html",
"sa01/index.html",
"sa01/s01.html",
"sa01/s02.html",
"sa01/s03.html",
"sa01/s04.html",
"sa01/s05.html",
"sa01/s06.html",
"sa01/s07.html",
"sa01/s08.html",
"sa01/s09.html",
"sa01/s10.html",
"sa01/s11.html",
"sa01/s12.html",
"sa02/index.html",
"sa03/index.html",
"sa04/index.html",
"sa05/index.html",
"sa06/index.html",
"sa07/index.html",
"sa08/index.html",
"sa09/index.html",
"sa10/index.html"
];
const FUENTES = "obs-fuentes";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== FUENTES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Con red: lo último (y se guarda); si la red tarda más de 4 s o no hay, la copia guardada
function redPrimero(req) {
  const red = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(k => k.put(req, c)); } return r; });
  const espera = new Promise(res => setTimeout(res, 4000));
  return Promise.race([red, espera.then(() => caches.match(req, { ignoreSearch: true }))])
    .then(r => r || red)
    .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())));
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { e.respondWith(redPrimero(req)); return; }
  // Letras de Google: se guardan la primera vez y después se sirven desde el dispositivo
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FUENTES).then(c => c.match(req).then(r => r || fetch(req).then(n => { c.put(req, n.clone()); return n; }))));
  }
});
