// Vilanova de l'Horta en 3D, estilo «maqueta detallada» (decisión de Jordi, 30/11).
// crearMaqueta({ host, empresas, onFicha }) construye el pueblo entero y devuelve:
//   VIVIENDAS        lista de edificios de viviendas { k, tipo: "casa" | "finca", calles: [calle], pos }
//   marcarHogar(k, texto)   marca el edificio del hogar que sigue el alumno
//   actualizar(est)         pone el pueblo como está ese año (locales que cierran o abren, terrazas…)
// Para que vaya fluido en móviles, casi todo el pueblo se junta en unas pocas mallas (una por material)
// y la imagen solo se vuelve a dibujar cuando algo se mueve.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { HorizontalTiltShiftShader } from "three/addons/shaders/HorizontalTiltShiftShader.js";
import { VerticalTiltShiftShader } from "three/addons/shaders/VerticalTiltShiftShader.js";

export function crearMaqueta({ host, empresas, onFicha, pinsHost }) {
  const ligero = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
  // ---------------------------------------------------------------- azar con semilla (el mismo pueblo siempre)
  let semilla = 20251;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
  const entre = (a, b) => a + (b - a) * azar();
  const elige = xs => xs[Math.floor(azar() * xs.length)];
  let semD = 9091; const rD = () => { semD = (semD * 16807) % 2147483647; return (semD - 1) / 2147483646; };   // decoración: no cambia el pueblo
  const macetas = [], tramos = [];

  // ---------------------------------------------------------------- materiales
  const PAL = {
    fachadas: ["#f2ede3", "#ecdcb8", "#e3c27d", "#e8c9b4", "#d9e3e4", "#f5f0e7", "#dfe6d3", "#efe0c8", "#f3e6d0", "#e6d3bd"],
    fincas: ["#e9e2d3", "#e4d6bd", "#efe9df", "#d9cbb2", "#e8dccb", "#cfd6d4", "#e2c9a8"],
    persianas: ["#55704b", "#6b4a33", "#3f5a78", "#7a6a4f", "#8a8f86"],
    toldos: ["#2f7a5a", "#c9562f", "#2e5d8c", "#d9a13a", "#8a3b3b", "#4c6b3a"],
  };
  // ---------------------------------------------------------------- texturas de detalle (procedurales, sin archivos)
  // Cada material de estas familias lleva una textura casi blanca que se multiplica por su color: el enlucido de las
  // fachadas, el grano del asfalto, la baldosa de pastillas de las aceras, las tejas árabes, la piedra, las persianas…
  // Las coordenadas se calculan en metros del mundo al juntar la geometría, así que el dibujo no se estira.
  let semT = 7771; const rT = () => { semT = (semT * 16807) % 2147483647; return (semT - 1) / 2147483646; };
  const TEX = new Map();
  function lienzo(n = 256) { const c = document.createElement("canvas"); c.width = c.height = n; return [c, c.getContext("2d")]; }
  function manchas(k, n, celdas, fuerza, base = 128) {   // ruido de manchas suave (valores aleatorios en una rejilla pequeña, ampliados)
    const [c2, k2] = lienzo(celdas); const im = k2.createImageData(celdas, celdas);
    for (let i = 0; i < celdas * celdas; i++) { const v = base + (rT() - 0.5) * 2 * fuerza; im.data.set([v, v, v, 255], i * 4); }
    k2.putImageData(im, 0, 0); k.save(); k.globalCompositeOperation = "multiply"; k.imageSmoothingEnabled = true; k.globalAlpha = 1;
    for (const [dx, dy] of [[0, 0], [-n, 0], [0, -n], [-n, -n]]) k.drawImage(c2, 0, 0, celdas, celdas, dx + n / celdas / 2, dy + n / celdas / 2, n, n);   // con solape para que se repita sin costura
    k.restore();
  }
  function grano(k, n, fuerza) { const im = k.getImageData(0, 0, n, n), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = (rT() - 0.5) * 2 * fuerza; d[i] += g; d[i + 1] += g; d[i + 2] += g; } k.putImageData(im, 0, 0); }
  const DIBUJO = {
    fachada: (k, n) => { k.fillStyle = "#f8f8f8"; k.fillRect(0, 0, n, n); manchas(k, n, 8, 6, 248); manchas(k, n, 32, 5, 250); grano(k, n, 7); },
    hormigon: (k, n) => { k.fillStyle = "#f2f2f2"; k.fillRect(0, 0, n, n); manchas(k, n, 6, 10, 240); grano(k, n, 10); k.fillStyle = "rgba(0,0,0,0.12)"; for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) { k.beginPath(); k.arc(x * n, y * n, 2.5, 0, 7); k.fill(); } },
    asfalto: (k, n) => { k.fillStyle = "#ececec"; k.fillRect(0, 0, n, n); manchas(k, n, 10, 11, 240); grano(k, n, 26); k.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 260; i++) k.fillRect(rT() * n, rT() * n, 1, 1);
      k.strokeStyle = "rgba(0,0,0,0.18)"; k.lineWidth = 1; for (let i = 0; i < 3; i++) { k.beginPath(); let x = rT() * n, y = rT() * n; k.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (rT() - 0.5) * 30; y += (rT() - 0.5) * 30; k.lineTo(x, y); } k.stroke(); } },
    acera: (k, n) => {   // baldosa de pastillas (panot), 4 × 4 baldosas en 1,2 m
      const t = n / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 236 + (rT() - 0.5) * 16; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(i * t, j * t, t, t);
        for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const cx = i * t + (a + 0.5) * t / 4, cy = j * t + (b + 0.5) * t / 4; k.fillStyle = "rgba(255,255,255,0.55)"; k.beginPath(); k.arc(cx - 1, cy - 1, t / 12, 0, 7); k.fill(); k.fillStyle = "rgba(0,0,0,0.10)"; k.beginPath(); k.arc(cx + 1.2, cy + 1.2, t / 12, 0, 7); k.fill(); } }
      k.strokeStyle = "rgba(0,0,0,0.25)"; k.lineWidth = 1.5; for (let i = 0; i <= 4; i++) { k.beginPath(); k.moveTo(i * t, 0); k.lineTo(i * t, n); k.moveTo(0, i * t); k.lineTo(n, i * t); k.stroke(); } grano(k, n, 7); },
    plaza: (k, n) => { k.fillStyle = "#f0f0f0"; k.fillRect(0, 0, n, n); const t = n / 4; for (let j = 0; j < 4; j++) { const off = (j % 2) * t / 2; for (let i = -1; i < 5; i++) { const v = 228 + (rT() - 0.5) * 22; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(i * t + off + 1, j * t + 1, t - 2, t - 2); } } manchas(k, n, 8, 10, 245); grano(k, n, 8); },
    teja: (k, n) => {   // teja árabe: canales en columnas que se solapan en hileras
      const w = n / 8, h = n / 6; k.fillStyle = "#c8c8c8"; k.fillRect(0, 0, n, n);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const v = 225 + (rT() - 0.5) * 40, g = k.createLinearGradient(i * w, 0, (i + 1) * w, 0);
        g.addColorStop(0, `rgb(${v * 0.62},${v * 0.62},${v * 0.62})`); g.addColorStop(0.45, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v * 0.55},${v * 0.55},${v * 0.55})`);
        k.fillStyle = g; k.fillRect(i * w + 0.5, j * h, w - 1, h - 2); k.fillStyle = "rgba(0,0,0,0.25)"; k.fillRect(i * w, j * h + h - 3, w, 3); }
      grano(k, n, 10); },
    piedra: (k, n) => { k.fillStyle = "#9a9a9a"; k.fillRect(0, 0, n, n); const h = n / 6;
      for (let j = 0; j < 6; j++) { let x = -rT() * 30; while (x < n) { const w = 28 + rT() * 40, v = 215 + (rT() - 0.5) * 50; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(x + 1.5, j * h + 1.5, w - 3, h - 3); x += w; } }
      manchas(k, n, 16, 14, 240); grano(k, n, 14); },
    ladrillo: (k, n) => { k.fillStyle = "#d8d8d8"; k.fillRect(0, 0, n, n); const h = n / 16, w = n / 4; for (let j = 0; j < 16; j++) for (let i = -1; i < 5; i++) { const v = 205 + (rT() - 0.5) * 50; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(i * w + (j % 2) * w / 2 + 1, j * h + 1, w - 2, h - 2); } grano(k, n, 10); },
    hierba: (k, n) => { k.fillStyle = "#f2f2f2"; k.fillRect(0, 0, n, n); manchas(k, n, 6, 16, 238); manchas(k, n, 24, 10, 245); grano(k, n, 18); k.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 500; i++) k.fillRect(rT() * n, rT() * n, 1, 2); },
    tierra: (k, n) => { k.fillStyle = "#eeeeee"; k.fillRect(0, 0, n, n); manchas(k, n, 10, 14, 238); grano(k, n, 18); for (let i = 0; i < 260; i++) { const v = 150 + rT() * 100; k.fillStyle = `rgba(${v},${v},${v},0.5)`; k.beginPath(); k.arc(rT() * n, rT() * n, 1 + rT() * 2.5, 0, 7); k.fill(); } },
    balasto: (k, n) => { k.fillStyle = "#d0d0d0"; k.fillRect(0, 0, n, n); for (let i = 0; i < 1400; i++) { const v = 140 + rT() * 115; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(rT() * n, rT() * n, 2 + rT() * 3, 2 + rT() * 3); } },
    madera: (k, n) => { k.fillStyle = "#e6e6e6"; k.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 2) { const v = 200 + 40 * Math.sin(x * 0.35 + Math.sin(x * 0.05) * 3) * (0.4 + rT() * 0.6); k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(x, 0, 2, n); } k.fillStyle = "rgba(0,0,0,0.25)"; for (const x of [n / 3, 2 * n / 3]) k.fillRect(x, 0, 2, n); grano(k, n, 8); },
    persiana: (k, n) => { k.fillStyle = "#f2f2f2"; k.fillRect(0, 0, n, n); for (let y = 0; y < n; y += n / 16) { k.fillStyle = "rgba(0,0,0,0.22)"; k.fillRect(0, y, n, 2); k.fillStyle = "rgba(255,255,255,0.5)"; k.fillRect(0, y + 2, n, 2); } grano(k, n, 6); },
    nave: (k, n) => {   // (08/12) panel sándwich: paneles horizontales de 1 m con un microgrecado fino y la junta marcada; algo de suciedad abajo
      k.fillStyle = "#efefef"; k.fillRect(0, 0, n, n); const h = n / 4;
      for (let j = 0; j < 4; j++) { const v = 238 + (rT() - 0.5) * 8; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(0, j * h, n, h);
        for (let y = j * h + 6; y < (j + 1) * h - 4; y += 6) { k.fillStyle = "rgba(0,0,0,0.05)"; k.fillRect(0, y, n, 1); k.fillStyle = "rgba(255,255,255,0.35)"; k.fillRect(0, y + 1, n, 1); }
        k.fillStyle = "rgba(0,0,0,0.30)"; k.fillRect(0, j * h, n, 2); k.fillStyle = "rgba(255,255,255,0.5)"; k.fillRect(0, j * h + 2, n, 1); }
      manchas(k, n, 6, 8, 246); grano(k, n, 5); },
    cubierta: (k, n) => {   // (08/12) chapa grecada de las cubiertas: grecas cada 25 cm con luz y sombra
      k.fillStyle = "#e9e9e9"; k.fillRect(0, 0, n, n); const w = n / 8;
      for (let i = 0; i < 8; i++) { const x = i * w; const g = k.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#d2d2d2"); g.addColorStop(0.18, "#fafafa"); g.addColorStop(0.32, "#c8c8c8"); g.addColorStop(0.5, "#e6e6e6"); g.addColorStop(1, "#e2e2e2"); k.fillStyle = g; k.fillRect(x, 0, w, n); }
      manchas(k, n, 5, 10, 244); grano(k, n, 6); },
    pavimento: (k, n) => {   // (08/12) suelo de patios y espacios abiertos: losas de hormigón de 2 m, juntas finas, poco contraste
      k.fillStyle = "#f0f0f0"; k.fillRect(0, 0, n, n); const t = n / 2;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 236 + (rT() - 0.5) * 12; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(i * t + 1, j * t + 1, t - 2, t - 2); }
      manchas(k, n, 8, 9, 244); grano(k, n, 9); k.fillStyle = "rgba(0,0,0,0.22)"; for (let i = 0; i <= 2; i++) { k.fillRect(i * t - 1, 0, 2, n); k.fillRect(0, i * t - 1, n, 2); } },
    azulejo: (k, n) => { const t = n / 8; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 238 + (rT() - 0.5) * 18; k.fillStyle = `rgb(${v},${v},${v})`; k.fillRect(i * t, j * t, t, t); } k.strokeStyle = "rgba(0,0,0,0.3)"; for (let i = 0; i <= 8; i++) { k.beginPath(); k.moveTo(i * t, 0); k.lineTo(i * t, n); k.moveTo(0, i * t); k.lineTo(n, i * t); k.stroke(); } },
  };
  DIBUJO.zocalo = DIBUJO.piedra;
  // metros de mundo que cubre cada textura y relieve
  const TAM_TEX = { cubierta: 2, pavimento: 4, fachada: 3, hormigon: 3, asfalto: 5, acera: 1.2, plaza: 4, teja: 1.4, piedra: 2.4, zocalo: 2.4, ladrillo: 1.3, hierba: 7, tierra: 3.5, balasto: 2, madera: 1.2, persiana: 0.9, nave: 4, azulejo: 0.6 };
  const RELIEVE = { cubierta: 0.7, pavimento: 0.3, acera: 0.6, plaza: 0.5, teja: 1.2, piedra: 1.0, zocalo: 1.0, ladrillo: 0.8, persiana: 0.6, nave: 0.8, balasto: 0.8, tierra: 0.6, fachada: 0.25, hormigon: 0.3, madera: 0.5, azulejo: 0.4 };
  function texturaDe(tipo) {
    if (!DIBUJO[tipo]) return null;
    if (!TEX.has(tipo)) { const n = ligero ? 128 : 256, [c, k] = lienzo(n); DIBUJO[tipo](k, n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData.detalle = true; TEX.set(tipo, t); }
    return TEX.get(tipo);
  }
  // coordenadas de textura en metros del mundo, según hacia dónde mira cada cara (en las tejas, a lo largo de la pendiente)
  // cada pieza con un tono un poco distinto (no todas las fachadas se pintaron el mismo año) y las paredes algo más
  // oscuras junto al suelo, donde salpica la lluvia y roza la calle
  const VEJEZ = new Set(["fachada", "teja", "piedra", "hormigon", "ladrillo", "nave", "zocalo", "persiana", "madera"]);
  function tonoPieza(g, tipo) {
    const P = g.attributes.position, N = g.attributes.normal, c = new Float32Array(P.count * 3), t = 1 - rD() * (tipo === "teja" ? 0.16 : 0.07);
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), vertical = !N || Math.abs(N.getY(i)) < 0.5; const suelo = vertical && y < 1.4 ? 0.8 + 0.2 * Math.max(0, y) / 1.4 : 1; const v = t * suelo; c[3 * i] = v; c[3 * i + 1] = v; c[3 * i + 2] = v * (tipo === "teja" ? 0.98 : 1); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  }
  const matsVC = new Map();
  function matVC(clave) { if (!matsVC.has(clave)) { const m = M(clave).clone(); m.vertexColors = true; matsVC.set(clave, m); } return matsVC.get(clave); }
  function uvMundo(geo, tipo) {
    const P = geo.attributes.position, Nn = geo.attributes.normal, S = TAM_TEX[tipo] || 3, uv = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      let u, v;
      if (ay >= ax && ay >= az) {
        const h = Math.hypot(nx, nz);
        if (tipo === "teja" && h > 0.05) { const dx = nx / h, dz = nz / h; u = -x * dz + z * dx; v = x * dx + z * dz; } else { u = x; v = z; }
      } else if (ax >= az) { u = z * Math.sign(nx || 1); v = y; } else { u = -x * Math.sign(nz || 1); v = y; }
      uv[2 * i] = u / S; uv[2 * i + 1] = v / S;
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  }
  const mats = new Map();
  function M(clave) {
    if (mats.has(clave)) return mats.get(clave);
    const [tipo, color] = clave.split("|");
    const rough = { vidrio: 0.18, vidrioL: 0.18, vidrioL2: 0.18, vidrioL3: 0.18, vidrioL4: 0.18, farol: 0.4, agua: 0.12, forja: 0.5, metal: 0.35, coche: 0.3, azulejo: 0.22, via: 0.4 }[tipo] ?? 0.88;
    const metal = { forja: 0.35, metal: 0.55, coche: 0.2, via: 0.6 }[tipo] ?? 0;
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const tx = texturaDe(tipo); if (tx) { m.map = tx; if (RELIEVE[tipo] && !ligero) { m.bumpMap = tx; m.bumpScale = RELIEVE[tipo]; } }
    if (tipo === "reja") Object.assign(m, { map: texReja, alphaTest: 0.5, side: THREE.DoubleSide });
    mats.set(clave, m); return m;
  }
  const VID = () => { const a = azar(); return a < 0.24 ? "vidrioL|#2f3d47" : a < 0.38 ? "vidrioL2|#2f3d47" : a < 0.43 ? "vidrioL3|#2f3d47" : a < 0.48 ? "vidrioL4|#2f3d47" : "vidrio|#2f3d47"; };   // L3 y L4 (05/12): se apagan cuando hay pisos vacíos   // algunas ventanas se encienden de noche
  const rotulosMat = [];
  const texReja = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(13, 0, 5, 32); g.fillRect(0, 0, 32, 4); g.fillRect(0, 28, 32, 4);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();

  // ---------------------------------------------------------------- lotes: geometría que se junta por material
  const lotes = new Map();
  let marco = new THREE.Matrix4();
  const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1);
  function poner(clave, geo, lx, ly, lz, rx = 0, ry = 0, rz = 0, sombra = true) {
    q.setFromEuler(e3.set(rx, ry, rz)); tmp.compose(v3.set(lx, ly, lz), q, uno);
    const g = (geo.index ? geo.toNonIndexed() : geo); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(marco, tmp));
    const mt = new THREE.Matrix4().multiplyMatrices(marco, tmp).elements, zona = Math.floor((mt[12] + 400) / 200) + "_" + Math.floor((mt[14] + 200) / 200);
    const k = clave + "@" + zona + (sombra ? "" : "#s"); if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push(g);
  }
  const B = (clave, w, h, d, x, y, z, rx = 0, ry = 0, sombra = true) => poner(clave, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, 0, sombra);
  function conMarco(x, z, ry, fn, y = 0) { const ant = marco; marco = ant.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), uno)); const r = fn(); marco = ant; return r; }
  function reja(w, h, x, y, z, ry = 0) { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 0.14); poner("reja|#2a2a2a", g, x, y, z, 0, ry); }

  const escena = new THREE.Scene();
  const golpes = [];   // cajas invisibles para saber qué se pulsa
  function golpe(w, h, d, x, y, z, datos) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.applyMatrix4(new THREE.Matrix4().multiplyMatrices(marco, new THREE.Matrix4().makeTranslation(x, y, z))); m.updateMatrixWorld(true); m.userData = datos; golpes.push(m); return m; }
  const mundo = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(marco);

  // ---------------------------------------------------------------- piezas de edificio
  function tejado(ancho, fondo, yBase, pend = 0.42, alero = 0.45, colorPared = "#f2ede3", color = "#b8653e") {
    const tg = Math.tan(pend), alto = (fondo / 2) * tg, run = fondo / 2 + alero, largo = Math.hypot(run, run * tg);
    const yMed = yBase + (alto - alero * tg) / 2 + 0.12;
    B("teja|" + color, ancho + 0.5, 0.22, largo, 0, yMed, (-fondo / 2 + alero) / 2, pend);
    B("teja|" + color, ancho + 0.5, 0.22, largo, 0, yMed, (-fondo / 2 - fondo - alero) / 2, -pend);
    const s = new THREE.Shape(); s.moveTo(-fondo / 2, 0); s.lineTo(fondo / 2, 0); s.lineTo(0, alto); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: ancho - 0.02, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-(ancho - 0.02) / 2, 0, -fondo / 2);
    poner("fachada|" + colorPared, g, 0, yBase, 0);
    B("teja|#94512f", ancho + 0.6, 0.2, 0.3, 0, yBase + alto + 0.2, -fondo / 2);
    return alto;
  }
  const HP = 3.2;
  // casa de pueblo. Si lleva «local», la planta baja la pone el local (escaparate, persiana, rótulo)
  function casa(ancho, { plantas = 2, fondo = 11, color, persiana, local = false, cambra = true, calle, datos }) {
    color = color || elige(PAL.fachadas); persiana = persiana || elige(PAL.persianas);
    const alto = plantas * HP + (cambra ? 1.5 : 0) + 0.3, f = "fachada|" + color;
    B(f, ancho, alto, fondo, 0, alto / 2, -fondo / 2);
    B("fachada|#f6f3ec", ancho + 0.3, 0.22, 0.4, 0, alto - 0.05, 0.1, 0, 0, false);
    if (!local) {
      B("zocalo|#a99c86", ancho + 0.02, 0.9, 0.06, 0, 0.45, 0.02, 0, 0, false);
      const px = ancho > 6.5 ? -ancho / 4 : -ancho / 2 + 1.3, vx = px + (ancho > 6.5 ? ancho / 2 : 2.4);
      B("madera|#6e4b30", 1.3, 2.5, 0.1, px, 1.25, 0.03, 0, 0, false); B("piedra|#d3c6ab", 1.55, 0.18, 0.14, px, 2.6, 0.05, 0, 0, false);
      if (vx + 0.6 < ancho / 2) { B(VID(), 1.1, 1.5, 0.06, vx, 1.85, 0.02, 0, 0, false); B("persiana|" + persiana, 1.1, 0.9, 0.08, vx, 2.15, 0.06, 0, 0, false); reja(1.2, 1.6, vx, 1.85, 0.22); }
    }
    for (let p = 1; p < plantas; p++) {
      const y = p * HP + 0.2, vanos = ancho > 6.5 ? [-ancho / 4, ancho / 4] : [0];
      for (const vx of vanos) {
        B(VID(), 1.0, 2.3, 0.06, vx, y + 1.15, 0.02, 0, 0, false);
        const hp = 1.3 + azar() * 0.8; B("persiana|" + persiana, 1.0, hp, 0.08, vx, y + 2.3 - hp / 2, 0.07, 0, 0, false);
        B("piedra|#d3c6ab", 1.6, 0.14, 0.75, vx, y - 0.02, 0.37);
        reja(1.5, 1.0, vx, y + 0.55, 0.72); reja(0.7, 1.0, vx - 0.75, y + 0.55, 0.37, Math.PI / 2); reja(0.7, 1.0, vx + 0.75, y + 0.55, 0.37, Math.PI / 2);
        if (azar() < 0.3) { B("teja|#a5552f", 0.3, 0.3, 0.3, vx + 0.5, y + 0.22, 0.55, 0, 0, false); B("hoja|#4f8a3a", 0.45, 0.35, 0.45, vx + 0.5, y + 0.5, 0.55, 0, 0, false); }
      }
    }
    if (cambra) { const y = plantas * HP + 0.3, n = Math.max(2, Math.round(ancho / 2.2)); for (let i = 0; i < n; i++) B(VID(), 0.5, 0.5, 0.06, -ancho / 2 + (i + 0.5) * ancho / n, y + 0.75, 0.02, 0, 0, false); }
    const tH = tejado(ancho, fondo, alto, 0.42, 0.45, color);
    if (azar() < 0.45) { const cx = (azar() - 0.5) * (ancho - 2); B(f, 0.7, tH + 1.1, 0.7, cx, alto + (tH + 1.1) / 2, -fondo / 2 + 1.0); B("teja|#94512f", 0.95, 0.15, 0.95, cx, alto + tH + 1.2, -fondo / 2 + 1.0, 0, 0, false); }
    if (azar() < 0.25) { B("metal|#8f969b", 0.06, 2.2, 0.06, ancho / 4, alto + tH + 1.0, -fondo / 2, 0, 0, false); B("metal|#8f969b", 1.2, 0.05, 0.05, ancho / 4, alto + tH + 1.8, -fondo / 2, 0, 0, false); }
    if (datos) golpe(ancho, alto, fondo, 0, alto / 2, -fondo / 2, datos);
    const mm = marco.clone();
    return { alto, ancho, centro: mundo(0, alto + 4, -fondo / 2), frente: (y = 0) => new THREE.Vector3(0, y, 0.2).applyMatrix4(mm) };
  }
  // finca de pisos: planta baja aplacada (con portal y quizá un local), balcones corridos, toldos, azotea
  function finca(ancho, { plantas = 5, fondo = 15, color, local = false, datos, antigua = false }) {
    color = color || elige(PAL.fincas); const f = "fachada|" + color, alto = (plantas - 1) * 3 + 4.2 + 0.8;
    B(f, ancho, alto, fondo, 0, alto / 2, -fondo / 2);
    if (!local) B("piedra|#b9ab90", ancho + 0.04, 4.0, 0.08, 0, 2.0, 0.02, 0, 0, false);
    const portalX = local ? ancho / 2 - 1.6 : 0;
    B("madera|#4a3526", 2.0, 2.8, 0.1, portalX, 1.4, 0.06, 0, 0, false);
    const vanos = Math.max(2, Math.round(ancho / 4.5));
    for (let p = 1; p < plantas; p++) {
      const y = 4.2 + (p - 1) * 3;
      if (antigua) {
        for (let k = 0; k < vanos; k++) { const vx = -ancho / 2 + (k + 0.5) * ancho / vanos; B(VID(), 1.0, 2.2, 0.06, vx, y + 1.1, 0.02, 0, 0, false); const hp = 1 + azar(); B("persiana|" + elige(PAL.persianas), 1.0, hp, 0.08, vx, y + 2.2 - hp / 2, 0.07, 0, 0, false); B("piedra|#d3c6ab", 1.5, 0.14, 0.7, vx, y, 0.35); reja(1.4, 1.0, vx, y + 0.55, 0.68); }
      } else {
        B("hormigon|#e4ddcf", ancho + 0.3, 0.16, 1.2, 0, y, 0.6);
        reja(ancho + 0.3, 1.0, 0, y + 0.58, 1.18);
        for (let m = 0, nm = Math.floor(rD() * 3.2); m < nm; m++) { const pm = new THREE.Vector3((rD() - 0.5) * (ancho - 1), y + 0.08, 0.85).applyMatrix4(marco); macetas.push([pm.x, pm.y, pm.z, rD()]); }
        for (let k = 0; k < vanos; k++) {
          const vx = -ancho / 2 + (k + 0.5) * ancho / vanos;
          B(VID(), 1.8, 2.2, 0.06, vx, y + 1.2, 0.02, 0, 0, false);
          const hp = 0.4 + azar() * 1.6; B("persiana|" + elige(["#d9d4c6", "#cfc7b4", "#b9b19d"]), 1.8, hp, 0.06, vx, y + 2.3 - hp / 2, 0.06, 0, 0, false);
          if (azar() < 0.4) B("toldo|" + elige(PAL.toldos), 2.0, 0.08, 1.2, vx, y + 2.6, 0.55, 0.35);
          if (azar() < 0.25) B("metal|#d8d8d4", 0.8, 0.55, 0.35, vx + 0.9, y + 2.35, 0.25, 0, 0, false);
        }
      }
    }
    if (antigua) { B("fachada|#f6f3ec", ancho + 0.4, 0.3, 0.5, 0, alto - 0.6, 0.15, 0, 0, false); tejado(ancho, fondo, alto - 0.5, 0.35, 0.5, color); }
    else { if (azar() < 0.4) for (let k = 0; k < 3; k++) B("metal|#24303c", 2.2, 0.1, 1.4, -ancho / 4 + k * 2.4 - 1.2, alto + 0.8, -fondo * 0.7, -0.4);
      if (azar() < 0.5) { B("metal|#9aa0a3", 0.08, 3, 0.08, ancho / 2 - 1.5, alto + 1.5, -fondo + 2, 0, 0, false); B("metal|#9aa0a3", 1.4, 0.06, 0.06, ancho / 2 - 1.5, alto + 2.6, -fondo + 2, 0, 0, false); }
      if (azar() < 0.3) for (let k = 0; k < 3; k++) B("toldo|" + elige(["#f2eee4", "#9fb7c3", "#e8c9b4"]), 1.6, 0.6, 0.02, -ancho / 4 + k * 1.8, alto + 1.1, -fondo * 0.35, 0, 0, false);
      B(f, ancho + 0.2, 1.0, 0.2, 0, alto + 0.5, -0.1); B(f, 0.2, 1.0, fondo, -ancho / 2, alto + 0.5, -fondo / 2); B(f, 0.2, 1.0, fondo, ancho / 2, alto + 0.5, -fondo / 2); B(f, 2.4, 2.0, 2.4, ancho / 4, alto + 1.0, -fondo / 2); B("metal|#cfcfcb", 1.2, 1.3, 1.2, -ancho / 4, alto + 0.65, -fondo / 2); }
    if (datos) golpe(ancho, alto, fondo, 0, alto / 2, -fondo / 2, datos);
    const mm = marco.clone();
    return { alto, ancho, centro: mundo(0, alto + 4, -fondo / 2), frente: (y = 0) => new THREE.Vector3(0, y, 0.2).applyMatrix4(mm) };
  }
  function nave(ancho, fondo, alto, color, { datos, puertas = 3 } = {}) {
    B("nave|" + color, ancho, alto, fondo, 0, alto / 2, -fondo / 2);
    // (08/12, Jordi: «mejora las texturas de las fábricas») zócalo de hormigón prefabricado, pilares a la vista cada 8 m, una
    // banda de ventanas arriba, cubierta de chapa grecada con lucernarios claros, extractores y una máquina de clima
    B("hormigon|#b7b1a5", ancho + 0.12, 2.4, fondo + 0.12, 0, 1.2, -fondo / 2);
    const pil = Math.max(2, Math.round(ancho / 8));
    for (let k = 0; k <= pil; k++) B("metal|#6d777c", 0.35, alto - 2.4, 0.18, -ancho / 2 + k * ancho / pil, 2.4 + (alto - 2.4) / 2, 0.08, 0, 0, false);
    for (let k = 0; k <= Math.round(fondo / 8); k++) for (const sx of [-1, 1]) B("metal|#6d777c", 0.18, alto - 2.4, 0.35, sx * (ancho / 2 + 0.08), 2.4 + (alto - 2.4) / 2, -k * fondo / Math.round(fondo / 8), 0, 0, false);
    B("vidrio|#5f7480", ancho * 0.86, 0.9, 0.1, 0, alto - 2.9, 0.05, 0, 0, false);
    B("cubierta|#a4abaf", ancho + 0.3, 0.6, fondo + 0.3, 0, alto + 0.3, -fondo / 2);
    B("metal|#7b8489", ancho + 0.5, 0.25, 0.35, 0, alto + 0.62, 0.15, 0, 0, false);   // canalón
    for (let k = 0; k < 4; k++) B("pintura|#dfe7ea", ancho * 0.8, 0.14, 1.4, 0, alto + 0.66, -fondo * (k + 0.5) / 4, 0, 0, false);   // lucernarios
    for (let k = 0; k < 3; k++) { const ex = new THREE.CylinderGeometry(0.45, 0.55, 0.9, 10); poner("metal|#b9bfc2", ex, -ancho * 0.3 + k * ancho * 0.3, alto + 1.05, -fondo * 0.62); }
    B("metal|#cfd4d6", 3.2, 1.6, 2.2, ancho * 0.32, alto + 1.4, -fondo * 0.85);
    for (let k = 0; k < puertas; k++) { const px = -ancho / 2 + (k + 0.5) * ancho / puertas; B("metal|#7d878c", 4.0, 4.6, 0.12, px, 2.3, 0.06, 0, 0, false); B("metal|#5e676b", 4.6, 0.3, 1.4, px, 4.9, 0.6); }
    B("nave|#c4cacd", ancho, 1.0, 0.06, 0, alto - 1.2, 0.03, 0, 0, false);
    if (datos) golpe(ancho, alto, fondo, 0, alto / 2, -fondo / 2, datos);
    const mm = marco.clone();
    return { centro: mundo(0, alto + 5, -fondo / 2), frente: (y = 0) => new THREE.Vector3(0, y, 0.2).applyMatrix4(mm) };
  }

  // ---------------------------------------------------------------- vegetación y objetos con instancias
  const arboles = { platano: [], naranjo: [], pino: [], cipres: [] }, farolas = []; let frutos = null;
  function copaGeo(r, det) {
    const geo = new THREE.IcosahedronGeometry(r, det), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.15 * Math.sin(x * 2.7 + y * 1.3) * Math.cos(z * 2.1 - y * 1.9); p.setXYZ(i, x * k, y * k * 0.88, z * k); }
    geo.computeVertexNormals(); return geo;
  }
  function instancias(geo, mat, lista, sombra = true) {
    const m = new THREE.InstancedMesh(geo, mat, lista.length), o = new THREE.Object3D();
    lista.forEach((t, i) => { o.position.set(t.x, t.y, t.z); o.rotation.set(0, t.ry || 0, 0); o.scale.set(t.sx ?? t.s ?? 1, t.sy ?? t.s ?? 1, t.sz ?? t.s ?? 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (t.c) m.setColorAt(i, new THREE.Color(t.c)); });
    m.castShadow = sombra; m.receiveShadow = true; escena.add(m); return m;
  }
  function construirArboles() {
    const copas = [], troncos = [];
    for (const [x, z, s] of arboles.platano) { troncos.push({ x, y: 2.5 * s, z, sx: s, sy: 5 * s, sz: s }); for (let i = 0; i < 4; i++) copas.push({ x: x + entre(-1.6, 1.6) * s, y: (5.8 + entre(-0.3, 1.4)) * s, z: z + entre(-1.6, 1.6) * s, s: entre(1.0, 1.35) * s, ry: azar() * 6, c: new THREE.Color("#7ea24c").offsetHSL(0, 0, entre(-0.07, 0.04)) }); }
    if (troncos.length) { instancias(new THREE.CylinderGeometry(0.3, 0.42, 1, 8), M("tronco|#c8bea6"), troncos); instancias(copaGeo(2.1, 1), M("hoja|#ffffff"), copas); }
    const n = arboles.naranjo;
    if (n.length) {
      instancias(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 5), M("tronco|#6b5a44"), n.map(([x, z, s]) => ({ x, y: 0.45 * s, z, s })), false);
      instancias(copaGeo(1.25, 1), M("hoja|#3e6a30"), n.map(([x, z, s]) => ({ x, y: 1.55 * s, z, s, ry: azar() * 6 })));
      const fr = []; for (const [x, z, s] of n) for (let j = 0; j < 6; j++) { const a = azar() * 6.28, b = entre(-0.4, 0.9); fr.push({ x: x + Math.cos(a) * 1.15 * s * Math.cos(b), y: 1.55 * s + Math.sin(b) * 1.05 * s, z: z + Math.sin(a) * 1.15 * s * Math.cos(b) }); }
      { let sm = 7; const rf = () => { sm = (sm * 16807) % 2147483647; return (sm - 1) / 2147483646; };   // mezcla con su propia semilla: no toca el azar del pueblo
        for (let i = fr.length - 1; i > 0; i--) { const j = Math.floor(rf() * (i + 1)); [fr[i], fr[j]] = [fr[j], fr[i]]; } }
      frutos = instancias(new THREE.IcosahedronGeometry(0.13, 0), M("naranja|#f08a1c"), fr, false); frutos.userData.total = fr.length;
    }
    if (arboles.pino.length) { instancias(new THREE.CylinderGeometry(0.25, 0.35, 1, 6), M("tronco|#7a5c43"), arboles.pino.map(([x, z, s]) => ({ x, y: 3 * s, z, sx: s, sy: 6 * s, sz: s }))); instancias(copaGeo(2.6, 1), M("hoja|#4d6b3a"), arboles.pino.map(([x, z, s]) => ({ x, y: 7 * s, z, sx: s * 1.3, sy: s * 0.6, sz: s * 1.3, ry: azar() * 6 }))); }
    if (arboles.cipres.length) instancias(new THREE.ConeGeometry(1, 1, 8), M("hoja|#3b5a32"), arboles.cipres.map(([x, z, s]) => ({ x, y: 3.5 * s, z, sx: 0.9 * s, sy: 7 * s, sz: 0.9 * s })));
  }
  // ---------------------------------------------------------------- la gente (v31c, 02/12: propuesta B de la muestra de personajes)
  // Cuerpo con caderas, cuello, manos y brazos y piernas que se estrechan; varios peinados; y algunas cosas que dicen
  // quién es cada uno: faldas, chaleco de trabajo, bastón, bolsa, mochila y gafas. La gente mayor va algo encorvada.
  // Cada parte es una malla instanciada (una sola llamada de dibujo por parte para todo el pueblo). Las piernas y los
  // brazos giran desde la cadera y el hombro: al andar se balancean; sentada, la persona dobla las piernas.
  // En los móviles («ligero») no se dibujan los objetos pequeños.
  const GP = (() => {
    const en = (geo, x, y, z, rx = 0) => { if (rx) geo.rotateX(rx); geo.translate(x, y, z); return geo; };
    const pierna = new THREE.CylinderGeometry(0.088, 0.06, 0.86, 10); pierna.translate(0, -0.43, 0);
    const zapato = new THREE.CapsuleGeometry(0.045, 0.14, 3, 8); zapato.rotateX(Math.PI / 2); zapato.scale(1.1, 0.8, 1); zapato.translate(0, -0.865, 0.05);
    const cadera = new THREE.SphereGeometry(0.17, 14, 10); cadera.scale(1.05, 0.62, 0.72);
    // tronco, cabeza y lo que va con ellos: el origen está en la cintura (y = 0,95), desde donde se encorva
    const tronco = new THREE.CylinderGeometry(0.2, 0.15, 0.5, 14); tronco.scale(1, 1, 0.62); tronco.translate(0, 0.27, 0);
    const hombros = new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); hombros.scale(1.05, 0.42, 0.62); hombros.translate(0, 0.5, 0);
    const torso = mergeGeometries([tronco, hombros]);
    const brazo = new THREE.CylinderGeometry(0.052, 0.04, 0.6, 8); brazo.translate(0, -0.3, 0);
    const mano = new THREE.SphereGeometry(0.045, 8, 6); mano.scale(0.8, 1.2, 0.6); mano.translate(0, -0.63, 0);
    const cab = new THREE.SphereGeometry(0.105, 16, 12); cab.scale(0.9, 1.12, 1); cab.translate(0, 0.74, 0);
    const nariz = new THREE.SphereGeometry(0.018, 6, 4); nariz.scale(0.8, 1, 1.2); nariz.translate(0, 0.73, 0.1);
    const cuello = new THREE.CylinderGeometry(0.045, 0.05, 0.09, 8); cuello.translate(0, 0.6, 0);
    const cabeza = mergeGeometries([cab, nariz, cuello]);
    const casquete = () => { const g = new THREE.SphereGeometry(0.112, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.52); g.scale(0.94, 1.06, 1.05); return en(g, 0, 0.752, -0.008, -0.1); };
    const peloCorto = casquete();
    const melena = new THREE.CylinderGeometry(0.1, 0.125, 0.26, 14, 1, true, Math.PI * 0.3, Math.PI * 1.4); melena.translate(0, 0.64, -0.01);   // abierta por delante
    const peloLargo = mergeGeometries([casquete(), melena]);
    const peloMono = mergeGeometries([casquete(), new THREE.SphereGeometry(0.06, 10, 8).translate(0, 0.8, -0.1)]);
    const falda = new THREE.CylinderGeometry(0.17, 0.27, 0.5, 16, 1, true);
    const chaleco = new THREE.CylinderGeometry(0.215, 0.165, 0.42, 14, 1, true); chaleco.scale(1, 1, 0.64); chaleco.translate(0, 0.3, 0);
    const mochila = new THREE.BoxGeometry(0.26, 0.3, 0.12); mochila.translate(0, 0.3, -0.15);
    const gafas = mergeGeometries([new THREE.TorusGeometry(0.03, 0.006, 6, 14).translate(-0.04, 0.76, 0.095), new THREE.TorusGeometry(0.03, 0.006, 6, 14).translate(0.04, 0.76, 0.095)]);
    const baston = new THREE.CylinderGeometry(0.012, 0.012, 0.84, 6); baston.translate(0, -0.63 - 0.4, 0.04);
    const bolsa = new THREE.BoxGeometry(0.2, 0.24, 0.09); bolsa.translate(0, -0.63 - 0.13, 0);
    return { pierna, zapato, cadera, torso, brazo, mano, cabeza, peloCorto, peloLargo, peloMono, falda, chaleco, mochila, gafas, baston, bolsa };
  })();
  // las partes: [clave, geometría, material (ropa, piel, pelo), da sombra, es un objeto pequeño]
  const PARTES = [["pI", "pierna", "ropa", 1], ["pD", "pierna", "ropa", 1], ["zI", "zapato", "ropa", 0], ["zD", "zapato", "ropa", 0], ["cad", "cadera", "ropa", 1],
    ["torso", "torso", "ropa", 1], ["bI", "brazo", "ropa", 1], ["bD", "brazo", "ropa", 1], ["mI", "mano", "piel", 0], ["mD", "mano", "piel", 0], ["cab", "cabeza", "piel", 1],
    ["pC", "peloCorto", "pelo", 0], ["pL", "peloLargo", "pelo", 0], ["pM", "peloMono", "pelo", 0],
    ["fal", "falda", "ropa2", 1, 1], ["cha", "chaleco", "ropa2", 0, 1], ["moc", "mochila", "ropa", 1, 1], ["gaf", "gafas", "ropa", 0, 1], ["bas", "baston", "ropa", 1, 1], ["bol", "bolsa", "ropa", 1, 1]]
    .filter(p => !(ligero && p[4]));
  const PIEL = ["#f1d1b3", "#ecc19c", "#e0ac83", "#d29b72", "#c68b62", "#a8704b", "#7d4f33", "#5c3a26"], PESO_PIEL = [3, 5, 6, 5, 3, 2, 1, 1];
  const PELO = ["#1d1611", "#2e2016", "#4a3020", "#6b4a2c", "#a7834f", "#b8b2a6", "#dcd8cf"];
  const CAMISA = ["#f4f2ec", "#dfe6ee", "#9fb7d0", "#2e4a6e", "#7c8a96", "#3a3d42", "#c9b48f", "#6d7f4e", "#8a2f38", "#d9a13a", "#c9562f", "#4f6f8f", "#e9d8c4", "#5a4a6e", "#2f6b5a"];
  const PANTALON = ["#2f3e57", "#3b4f6b", "#556b8a", "#24262a", "#4a4b4f", "#7d7464", "#a89a7c", "#3e4a3a", "#5b3d30"];
  const FALDA = ["#2f3a4a", "#4a3a4e", "#24262a", "#7d6a52", "#8a2f38", "#3e5a4a", "#a89a7c"], OBJETO = ["#6b4a2c", "#3e8a6a", "#2e4a6e", "#8a2f38", "#3a3d42", "#c9562f"];
  let semG = 4242; const rG = () => { semG = (semG * 16807) % 2147483647; return (semG - 1) / 2147483646; };
  const pesoA = (xs, ps, r) => { let t = r * ps.reduce((a, b) => a + b, 0); for (let i = 0; i < xs.length; i++) { t -= ps[i]; if (t <= 0) return xs[i]; } return xs[xs.length - 1]; };
  const color = c => new THREE.Color(c);
  // aspecto de una persona: edad (niño, adulto, mayor), piel, pelo, ropa, complexión y lo que lleva
  function aspecto(r = rG, opc = {}) {
    const e = opc.edad || (r() < 0.12 ? "nino" : r() < 0.24 ? "mayor" : "adulto");
    const mayor = e === "mayor", nino = e === "nino";
    const a = { edad: e, s: nino ? 0.58 + r() * 0.16 : (0.92 + r() * 0.13) * (mayor ? 0.97 : 1),
      piel: color(pesoA(PIEL, PESO_PIEL, r())), pelo: color(mayor ? PELO[5 + Math.floor(r() * 2)] : PELO[Math.floor(r() * 5)]), calvo: !nino && r() < (mayor ? 0.3 : 0.1),
      camisa: color(opc.camisa || CAMISA[Math.floor(r() * CAMISA.length)]), pantalon: color(PANTALON[Math.floor(r() * PANTALON.length)]), manga: r() < 0.35,
      zapato: color(["#1e1e1e", "#3a2a1e", "#e8e6e0", "#5a4a3a"][Math.floor(r() * 4)]), v: mayor ? 0.7 + r() * 0.3 : 1 + r() * 0.45 };
    a.peinado = a.calvo ? "calvo" : r() < (nino ? 0.45 : mayor ? 0.3 : 0.42) ? (r() < (mayor ? 0.6 : 0.25) ? "mono" : "largo") : "corto";
    a.falda = !nino && a.peinado !== "corto" && a.peinado !== "calvo" && r() < 0.45 ? color(FALDA[Math.floor(r() * FALDA.length)]) : null;
    a.chaleco = !nino && !mayor && !a.falda && r() < 0.05;
    const o = r();
    a.objeto = mayor ? (o < 0.22 ? "baston" : o < 0.45 ? "bolsa" : null) : nino ? (o < 0.5 ? "mochila" : null) : (o < 0.1 ? "bolsa" : o < 0.17 ? "mochila" : null);
    a.colorObjeto = color(OBJETO[Math.floor(r() * OBJETO.length)]);
    a.gafas = mayor ? r() < 0.6 : !nino && r() < 0.15;
    a.ancho = nino ? 1 : (a.chaleco ? 1.06 : 0.92) + r() * 0.16;
    a.encorva = mayor ? 0.05 + r() * 0.09 : 0;
    return a;
  }
  const EJE_Y = new THREE.Vector3(0, 1, 0), mB = new THREE.Matrix4(), mU = new THREE.Matrix4(), mC = new THREE.Matrix4(), mT = new THREE.Matrix4(), mR = new THREE.Matrix4(), mS = new THREE.Matrix4(), qP = new THREE.Quaternion(), vP = new THREE.Vector3(), sP = new THREE.Vector3(), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const POSE = Object.fromEntries(PARTES.map(([k]) => [k, new THREE.Matrix4()]));
  // la postura de una persona: devuelve, para cada parte, su matriz o null si no la lleva
  // p: { x, z, ry, a: aspecto, paso (fase de andar), anda (0-1), sentado, bajo (cuánto baja al sentarse: 0,8 en el suelo, 0,45 en una silla), brazo }
  function pose(p) {
    const a = p.a, s = a.s, sen = !!p.sentado, sw = sen ? 0 : Math.sin(p.paso || 0) * 0.5 * (p.anda ?? 0), bob = sen ? -(p.bajo ?? 0.8) * s : Math.abs(Math.cos(p.paso || 0)) * 0.035 * (p.anda ?? 0) * s;
    qP.setFromAxisAngle(EJE_Y, p.ry || 0); mB.compose(vP.set(p.x, bob + (p.y || 0), p.z), qP, sP.set(s * (a.ancho || 1), s, s));
    const out = {};
    const pon = (k, base, px, py, pz, ax = 0) => { const m = POSE[k]; if (!m) return; m.copy(base).multiply(mT.makeTranslation(px, py, pz)); if (ax) m.multiply(mR.makeRotationX(ax)); out[k] = m; };
    const pier = sen ? -1.45 : 0;
    pon("pI", mB, -0.09, 0.9, 0, pier + sw); pon("pD", mB, 0.09, 0.9, 0, pier - sw); pon("zI", mB, -0.09, 0.9, 0, pier + sw); pon("zD", mB, 0.09, 0.9, 0, pier - sw);
    pon("cad", mB, 0, 0.93, 0);
    mU.copy(mB).multiply(mT.makeTranslation(0, 0.95, 0)).multiply(mR.makeRotationX((sen ? 0.08 : (p.anda ? 0.04 : 0)) + (a.encorva || 0)));
    pon("torso", mU, 0, 0, 0);
    const brI = sen ? -0.45 : -0.75 * sw + (p.brazo || 0), brD = sen ? -0.45 : 0.75 * sw;
    pon("bI", mU, -0.235, 0.5, 0, brI); pon("mI", mU, -0.235, 0.5, 0, brI); pon("bD", mU, 0.235, 0.5, 0, brD); pon("mD", mU, 0.235, 0.5, 0, brD);
    mC.copy(mU); if (a.edad === "nino") mC.multiply(mT.makeTranslation(0, 0.74, 0)).multiply(mS.makeScale(1.15, 1.15, 1.15)).multiply(mT.makeTranslation(0, -0.74, 0));   // los niños, con la cabeza algo más grande
    pon("cab", mC, 0, 0, 0);
    const peinado = a.peinado || (a.calvo ? "calvo" : "corto");
    if (peinado !== "calvo") pon({ corto: "pC", largo: "pL", mono: "pM" }[peinado], mC, 0, 0, 0);
    if (a.falda && !sen) pon("fal", mB, 0, 0.72, 0);
    if (a.chaleco) pon("cha", mU, 0, 0, 0);
    if (a.objeto === "mochila") pon("moc", mU, 0, 0, 0);
    if (a.gafas) pon("gaf", mC, 0, 0, 0);
    if (a.objeto === "baston" && !sen) pon("bas", mU, 0.235, 0.5, 0, brD);
    if (a.objeto === "bolsa" && !sen && !p.brazo) pon("bol", mU, -0.235, 0.5, 0, brI);
    return out;
  }
  // el color de cada parte
  function coloresDe(a) {
    const br = a.manga ? a.piel : a.camisa;
    return { pI: a.pantalon, pD: a.pantalon, zI: a.zapato, zD: a.zapato, cad: a.falda || a.pantalon, torso: a.camisa, bI: br, bD: br, mI: a.piel, mD: a.piel, cab: a.piel,
      pC: a.pelo, pL: a.pelo, pM: a.pelo, fal: a.falda || a.pantalon, cha: CHALECO, moc: a.colorObjeto || a.camisa, gaf: GAFAS, bas: BASTON, bol: a.colorObjeto || a.camisa };
  }
  const CHALECO = color("#d9e43a"), GAFAS = color("#222222"), BASTON = color("#5a3a22");
  const matPersona = (tipo, c) => { const m = M((tipo === "ropa2" ? "ropa" : tipo) + "|#" + c.getHexString()); if (tipo !== "piel" && tipo !== "ropa") m.side = THREE.DoubleSide; return m; };
  // una persona suelta sentada en una silla (terrazas): las mismas piezas que la multitud, como mallas normales
  function personaSentada(a, ry = 0) {
    const g = new THREE.Group(), cols = coloresDe(a), ps = pose({ x: 0, z: 0, ry, a, sentado: true, bajo: 0.45 });
    for (const [k, geo, tipo, sombra] of PARTES) { const m = ps[k]; if (!m) continue;
      const o = new THREE.Mesh(GP[geo], matPersona(tipo, cols[k])); o.matrixAutoUpdate = false; o.matrix.copy(m); o.castShadow = !!sombra; g.add(o); }
    const silla = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.45), M("metal|#9aa0a3")); silla.position.y = 0.46; g.add(silla);
    return g;
  }
  function crearMultitud(n, dinamica = true) {
    const mats = { ropa: M("ropa|#ffffff"), piel: M("piel|#ffffff"), pelo: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide }), ropa2: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide }) };
    const ims = {};
    for (const [k, geo, tipo, sombra] of PARTES) { const im = new THREE.InstancedMesh(GP[geo], mats[tipo], Math.max(1, n)); if (dinamica) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = !!sombra; im.receiveShadow = true; im.count = 0; escena.add(im); ims[k] = im; }
    return {
      ims,
      poner(i, p) { const ps = pose(p); for (const k in ims) ims[k].setMatrixAt(i, ps[k] || CERO); },
      ocultar(i) { for (const k in ims) ims[k].setMatrixAt(i, CERO); },
      vestir(i, a) { const c = coloresDe(a); for (const k in ims) ims[k].setColorAt(i, c[k]); },
      fin(cuantos, colores = false) { for (const im of Object.values(ims)) { im.count = cuantos; im.instanceMatrix.needsUpdate = true; if (colores && im.instanceColor) im.instanceColor.needsUpdate = true; } },
    };
  }
  const gente = [], coches = [];
  const paseantes = [];
  function persona(x, z, pasea = false) { (pasea ? paseantes : gente).push({ x, z, tx: x, tz: z, v: entre(0.9, 1.4), c: elige(["#3c5a8a", "#c9562f", "#e8e2d4", "#2a2a2a", "#7a9a5a", "#d9a13a", "#8a3b5b", "#5a6a7a"]) }); }
  function coche(x, z, ry, c) { coches.push({ x, z, ry, c: c || elige(["#c7ccd1", "#2b2f36", "#9b2d2d", "#f2f2ef", "#355a8a", "#6f7a5c", "#d8d4c8"]) }); }
  function construirGenteYCoches() {
    if (gente.length) { const mu = crearMultitud(gente.length, false); gente.forEach((p, i) => { const a = aspecto(); mu.vestir(i, a); mu.poner(i, { x: p.x, z: p.z, ry: rG() * 6.28, a, brazo: rG() < 0.3 ? -0.5 : 0 }); }); mu.fin(gente.length, true); }
    if (coches.length) {
      instancias(new THREE.BoxGeometry(1.8, 0.75, 4.2), M("coche|#ffffff"), coches.map(c => ({ x: c.x, y: 0.62, z: c.z, ry: c.ry, c: c.c })));
      instancias(new THREE.BoxGeometry(1.6, 0.6, 2.2), M("coche|#ffffff"), coches.map(c => ({ x: c.x - Math.sin(c.ry) * 0.2, y: 1.28, z: c.z - Math.cos(c.ry) * 0.2, ry: c.ry, c: c.c })));
      instancias(new THREE.BoxGeometry(1.64, 0.42, 2.0), M("vidrio|#22303a"), coches.map(c => ({ x: c.x - Math.sin(c.ry) * 0.2, y: 1.28, z: c.z - Math.cos(c.ry) * 0.2, ry: c.ry })), false);
    }
  }

  // ---------------------------------------------------------------- rótulos (texto en una textura)
  function texto(t, { fondo = "#1f2a24", tinta = "#f3ead2", ancho = 512, alto = 72, fuente = "bold 40px Georgia, serif" } = {}) {
    const c = document.createElement("canvas"); c.width = ancho; c.height = alto; const g = c.getContext("2d");
    g.fillStyle = fondo; g.fillRect(0, 0, ancho, alto); g.fillStyle = tinta; g.font = fuente; g.textAlign = "center"; g.textBaseline = "middle";
    const tr = x => (typeof window !== "undefined" && window.__T ? window.__T(x) : x);   // (08/12) en valenciano, si es el idioma elegido
    const lineas = String(t).split("\n").map(tr), larga = lineas.reduce((a, b) => b.length > a.length ? b : a, "");
    let size = parseInt(fuente.match(/(\d+)px/)[1]); while ((g.measureText(larga).width > ancho * 0.9 || size * 1.1 * lineas.length > alto * 0.92) && size > 12) { size -= 2; g.font = fuente.replace(/\d+px/, size + "px"); }
    lineas.forEach((l, i) => g.fillText(l, ancho / 2, alto / 2 + 2 + (i - (lineas.length - 1) / 2) * size * 1.08));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
  }
  function cartel(t, w, h, opciones) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texto(t, opciones), roughness: 0.6 })); return m; }

  // ---------------------------------------------------------------- locales (cambian con el motor)
  const ROTULO = { horno1: "Forn", horno2: "Forn - Cafeteria", ali_carniceria: "Carnisseria", ali_fruteria: "Fruiteria", ali_pescaderia: "Peixateria", ali_comestibles: "Queviures", ali_herbolario: "Herbolari",
    farmacia: "Farmàcia", com_ferreteria: "Ferreteria", com_estanco: "Estanc", com_papeleria: "Papereria", com_ropa: "Roba i merceria", com_floristeria: "Floristeria", com_optica: "Òptica", com_peluqueria: "Perruqueria",
    com_peluqueria2: "Perruqueria", com_barberia: "Barberia", com_estetica: "Estètica", bar1: "Restaurant", bar2: "Bar La Plaça", bar_estacion: "Cafeteria", bar_pizzeria: "Pizzeria", bar_horchateria: "Orxateria",
    bar_tapas: "Bar de tapes", bar_musical: "Bar Societat Musical", bar_almuerzos: "Bar - Esmorzars", bar_major: "Bar", bar_copas: "Pub", taller_mecanico: "Taller", banco: "Banc", ser_gestoria: "Gestoria",
    ser_seguros: "Assegurances", ser_dental: "Clínica dental", ser_autoescuela: "Autoescola", ser_veterinaria: "Veterinari", ser_inmobiliaria: "Immobiliària", ser_fisio: "Fisioteràpia", ser_academia: "Acadèmia", super: "Supermercat" };
  const COLOR_LOCAL = id => id.startsWith("bar") ? "#2f5a45" : id.startsWith("ali") || id.startsWith("horno") ? "#7a3b2a" : id === "farmacia" ? "#1f6b3a" : id.startsWith("ser") || id === "banco" ? "#24405e" : "#3b3f46";
  const LOCALES = new Map();   // id de empresa → { grupo, abierto, cerrado, terraza, pin }
  const huecos = [];           // escaparates vacíos, para los locales que abran
  // un local en la planta baja de un edificio: escaparate, toldo, rótulo; y su persiana con cartel si cierra
  function local(id, edificio, { ancho = 4.2, terraza = false, x = 0 } = {}) {
    const g = new THREE.Group(); g.applyMatrix4(marco); escena.add(g);
    const abierto = new THREE.Group(), cerrado = new THREE.Group(); g.add(abierto, cerrado);
    const pared = new THREE.Mesh(new THREE.BoxGeometry(edificio.ancho - 0.04, 3.3, 0.5), M("piedra|#b9ab90")); pared.position.set(0, 1.65, 0.24); pared.receiveShadow = true; pared.castShadow = true; g.add(pared);
    const vid = new THREE.Mesh(new THREE.BoxGeometry(ancho, 2.3, 0.08), M("vidrio|#3a4a55")); vid.position.set(x, 1.25, 0.5); abierto.add(vid);
    const marcoE = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.3, 0.16, 0.12), M("metal|#3a3d40")); marcoE.position.set(x, 2.45, 0.52); abierto.add(marcoE);
    if (azar() < 0.6 || id === "bar2") { const toldo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.4, 0.06, 1.3), M("toldo|" + elige(PAL.toldos))); toldo.position.set(x, 2.35, 1.1); toldo.rotation.x = 0.32; toldo.castShadow = true; abierto.add(toldo); }
    const rot = cartel(ROTULO[id] || "", Math.min(edificio.ancho - 0.6, ancho + 0.6), 0.55, { fondo: COLOR_LOCAL(id || "x") }); rot.position.set(x, 2.95, 0.52); abierto.add(rot);
    if (id === "farmacia") { const cruz = cartel("+", 0.9, 0.9, { fondo: "#1f9a4a", tinta: "#ffffff", ancho: 128, alto: 128, fuente: "bold 120px Arial" }); cruz.position.set(x + ancho / 2 + 0.3, 3.6, 0.9); cruz.rotation.y = Math.PI / 2; abierto.add(cruz); }
    const persiana = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.2, 2.5, 0.08), M("metal|#9aa0a3")); persiana.position.set(x, 1.3, 0.52); cerrado.add(persiana);
    for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.2, 0.03, 0.1), M("metal|#7f8589")); l.position.set(x, 0.2 + i * 0.3, 0.54); cerrado.add(l); }
    const se = cartel("ES TRASPASSA", 1.6, 0.45, { fondo: "#f2d24b", tinta: "#1c1c1c", fuente: "bold 46px Arial" }); se.position.set(x, 1.6, 0.58); cerrado.add(se);
    let mesas = null;
    if (terraza) {
      mesas = new THREE.Group(); abierto.add(mesas);
      for (let i = 0; i < 4; i++) { const t = new THREE.Group(); t.position.set(x - 3 + i * 2.1, 0, 3.2 + (i % 2) * 1.6); mesas.add(t);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 12), M("metal|#cfcfcb")); m.position.y = 0.75; t.add(m);
        const s = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.45, 8), M("toldo|" + (i % 2 ? "#f2eee4" : "#2f7a5a"))); s.position.y = 2.4; s.castShadow = true; t.add(s);
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), M("metal|#cfcfcb")); p.position.y = 1.2; t.add(p);
        for (const dx of [-0.6, 0.6]) { elige([0]); const pe = personaSentada(aspecto(), dx < 0 ? Math.PI / 2 : -Math.PI / 2); pe.position.set(dx * 1.25, 0, 0); pe.userData.cliente = true; t.add(pe); } }
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow || false; o.receiveShadow = true; } });
    const hit = golpe(edificio.ancho, 3.8, 1.2, 0, 1.9, 0.4, { tipo: "emp", id });
    const L = { id, grupo: g, abierto, cerrado, mesas, hit, rot, pos: edificio.frente(5.5), calle: edificio.calle };
    cerrado.visible = false;
    if (id) LOCALES.set(id, L); else { abierto.visible = false; cerrado.visible = true; se.material.map = texto("ES LLOGA", { fondo: "#f2d24b", tinta: "#1c1c1c", fuente: "bold 46px Arial" }); huecos.push(L); hit.userData = { tipo: "hueco" }; }
    return L;
  }

  // ---------------------------------------------------------------- el plano del pueblo
  // Calles: casco (estrechas), ensanche (anchas), avenida, polígono. x hacia el este, z hacia el sur.
  const VIVIENDAS = [];
  const CALLES = new Set();
  const suelo = (w, d, x, z, clave, y = 0.05, h = 0.1) => B(clave, w, h, d, x, y, z, 0, 0, false);
  conMarco(0, 0, 0, () => {
    // (el suelo de hierba de 1.400 m lo sustituye la huerta del paisaje, 03/12)
    suelo(560, 190, 60, -12, "pavimento|#c9c3b6", 0.0, 0.1);      // suelo urbano: patios y espacios abiertos (las aceras van encima, 08/12)
  });
  // tramos de calle: { x1, z1, x2, z2, ancho } (asfalto con aceras)
  function calle(x1, z1, x2, z2, ancho, { arboles: conArboles = false, acera = 1.6 } = {}) {
    tramos.push({ x1, z1, x2, z2, ancho, acera });
    conMarco(0, 0, 0, () => {
      const largo = Math.hypot(x2 - x1, z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ry = Math.atan2(x2 - x1, z2 - z1);
      poner("asfalto|#55585d", new THREE.BoxGeometry(ancho - 2 * acera, 0.12, largo + ancho), cx, 0.06, cz, 0, ry, 0, false);
      if (ancho >= 12) for (let d = -largo / 2 + 4; d < largo / 2; d += 7) poner("acera|#efece4", new THREE.BoxGeometry(0.15, 0.02, 3), cx + Math.sin(ry) * d, 0.13, cz + Math.cos(ry) * d, 0, ry, 0, false);
      if (ancho >= 12) for (let d = -largo / 2 + 12; d < largo / 2 - 4; d += 24) for (const s of [-1, 1]) farolas.push([cx + Math.sin(ry) * d + Math.cos(ry) * s * (ancho / 2 - 0.4), cz + Math.cos(ry) * d - Math.sin(ry) * s * (ancho / 2 - 0.4)]);
      if (conArboles) for (let d = -largo / 2 + 6; d < largo / 2 - 4; d += 12) for (const s of [-1, 1]) arboles.platano.push([cx + Math.sin(ry) * d + Math.cos(ry) * s * (ancho / 2 - 0.8), cz + Math.cos(ry) * d - Math.sin(ry) * s * (ancho / 2 - 0.8), 0.8]);
    });
  }
  // casco
  calle(-171.5, -116, -171.5, 56, 7); calle(-120.5, -116, -120.5, 56, 7); calle(-69.5, -116, -69.5, 56, 7); calle(-23.5, -116, -23.5, 56, 7);
  calle(-176, -111.5, 25, -111.5, 7); calle(-176, -62.5, 25, -62.5, 7); calle(-176, 16.5, 25, 16.5, 8); calle(-176, 51.5, 25, 51.5, 7);
  // avenida y ensanche
  calle(31, -120, 31, 68, 16, { arboles: true });
  calle(101, -120, 101, 68, 12); calle(161, -120, 161, 68, 12); calle(211, -120, 211, 68, 12);
  calle(23, -114, 217, -114, 12); calle(23, -50, 217, -50, 12); calle(23, 10, 380, 10, 14, { arboles: true }); calle(23, 62, 217, 62, 12);
  // polígono
  calle(217, -112, 384, -112, 12);
  // (08/12, Jordi: «la transición entre las carreteras y los espacios peatonales no se aprecia; son dos texturas muy feas») aceras de
  // verdad: una banda de baldosa 15 cm por encima del asfalto, con bordillo de hormigón y rigola junto a la calzada, que se corta
  // donde cruza otra calzada. El suelo de los patios es otro (losas grandes)
  const ACERA_Y = 0.27;
  { const calz = tramos.map(t => { const L = Math.hypot(t.x2 - t.x1, t.z2 - t.z1), ux = (t.x2 - t.x1) / L, uz = (t.z2 - t.z1) / L;
      return { t, ux, uz, cx: (t.x1 + t.x2) / 2, cz: (t.z1 + t.z2) / 2, medio: (L + t.ancho) / 2, semi: t.ancho / 2 - t.acera, ry: Math.atan2(t.x2 - t.x1, t.z2 - t.z1) }; });
    const punto = (c, s, o) => [c.cx + c.ux * s + c.uz * o, c.cz + c.uz * s - c.ux * o];
    const enOtra = (x, z, c0) => calz.some(c => c !== c0 && Math.abs((x - c.cx) * c.ux + (z - c.cz) * c.uz) <= c.medio + 0.05 && Math.abs((x - c.cx) * c.uz - (z - c.cz) * c.ux) <= c.semi + 0.05);
    const pieza = (c, s0, s1, o, ancho, y0, y1, clave) => { const sm = (s0 + s1) / 2, [x, z] = punto(c, sm, o); conMarco(0, 0, 0, () => B(clave, ancho, y1 - y0, s1 - s0, x, (y0 + y1) / 2, z, 0, c.ry, false)); };
    for (const c of calz) { const t = c.t; if (t.acera < 1) continue;
      for (const lado of [-1, 1]) {
        const oCurb = lado * (t.ancho / 2 - t.acera + 0.1), oBand = lado * (t.ancho / 2 - (t.acera - 0.2) / 2), oRig = lado * (t.ancho / 2 - t.acera - 0.15);
        let ini = null;
        const PASO = 0.1;   // la banda se corta justo en el borde de la otra calzada (con el bordillo de esa calle)
        for (let s = -c.medio; s <= c.medio + 1e-6; s += PASO) {
          const [x, z] = punto(c, s, oBand), [xc, zc] = punto(c, s, oCurb), dentro = enOtra(x, z, c) || enOtra(xc, zc, c);
          if (!dentro && ini == null) ini = s;
          if ((dentro || s + PASO > c.medio + 1e-6) && ini != null) { const fin = dentro ? s - PASO : c.medio;
            if (fin - ini > 0.6) { pieza(c, ini, fin, oBand, t.acera - 0.2, 0.1, ACERA_Y, "acera|#d9d1c1"); pieza(c, ini, fin, oCurb, 0.2, 0.1, ACERA_Y + 0.006, "hormigon|#b9b5ab"); pieza(c, ini, fin, oRig, 0.3, 0.115, 0.128, "hormigon|#9d9a93"); }
            ini = null; }
        }
      }
    }
  }
  // pasos de cebra en los cruces de calles anchas, y contenedores de reciclaje junto a la acera (amarillo, azul, verde)
  const contenedores = [];
  { const V = tramos.filter(t => t.x1 === t.x2 && t.ancho >= 12), Hz = tramos.filter(t => t.z1 === t.z2 && t.ancho >= 12);
    const cebra = (cx, cz, largoX, eje) => {   // franjas blancas de 0,5 m; eje «x»: se cruza en dirección x
      const n = Math.floor(largoX / 1.0); for (let i = 0; i < n; i++) { const d = -largoX / 2 + 0.5 + i * 1.0;
        conMarco(0, 0, 0, () => B("pintura|#f1f0ea", eje === "x" ? 0.5 : 3, 0.02, eje === "x" ? 3 : 0.5, eje === "x" ? cx + d : cx, 0.135, eje === "x" ? cz : cz + d, 0, 0, false)); } };
    for (const v of V) for (const h of Hz) {
      const xv = v.x1, zh = h.z1; if (xv < Math.min(h.x1, h.x2) - 1 || xv > Math.max(h.x1, h.x2) + 1 || zh < Math.min(v.z1, v.z2) - 1 || zh > Math.max(v.z1, v.z2) + 1) continue;
      const rv = v.ancho - 2 * v.acera, rh = h.ancho - 2 * h.acera;
      for (const sg of [-1, 1]) { cebra(xv, zh + sg * (h.ancho / 2 + 2), rv, "x"); cebra(xv + sg * (v.ancho / 2 + 2), zh, rh, "z"); }
      if (rD() < 0.6) { const sx = rD() < 0.5 ? -1 : 1; ["#e3b630", "#2f62a8", "#3f7a3a"].forEach((c, k) => contenedores.push({ x: xv + sx * (rv / 2 - 0.9), z: zh + (h.ancho / 2 + 7 + k * 1.7), c })); }
    }
  }

  // ---------------- manzanas
  // lado de una manzana: lista de edificios mirando a la calle. caras: s (sur, +z), n, e (+x), w
  function lado(blq, cara, calleNombre, fn, { desde = 0, hasta = 1 } = {}) {
    const [x0, x1, z0, z1] = blq, larga = cara === "s" || cara === "n";
    const lon = larga ? x1 - x0 : z1 - z0, fondoEsq = larga ? 0 : 11;
    let d = fondoEsq + desde * lon, fin = lon * hasta - (larga ? 0 : fondoEsq);
    const sitios = [];
    while (d < fin - 4) {
      const ancho = Math.min(fn.ancho(), fin - d); if (ancho < 4) break;
      const c = d + ancho / 2; d += ancho;
      let x, z, ry;
      if (cara === "s") { x = x0 + c; z = z1; ry = 0; } else if (cara === "n") { x = x1 - c; z = z0; ry = Math.PI; }
      else if (cara === "e") { x = x1; z = z1 - c; ry = Math.PI / 2; } else { x = x0; z = z0 + c; ry = -Math.PI / 2; }
      sitios.push({ x, z, ry, ancho });
    }
    CALLES.add(calleNombre);
    return sitios.map((s, i) => conMarco(s.x, s.z, s.ry, () => { const e = fn.hacer(s.ancho, i, calleNombre); if (e) { e.calle = calleNombre; e.marco = marco.clone(); } return e; }));
  }
  const casaVivienda = (opc = {}) => ({ ancho: () => elige([5.5, 6, 6.5, 7, 7.5]), hacer: (ancho, i, c) => {
    const k = VIVIENDAS.length, e = casa(ancho, { plantas: opc.plantas ? opc.plantas() : (azar() < 0.55 ? 2 : 3), datos: { tipo: "viv", k } }); VIVIENDAS.push({ k, tipo: "casa", calles: [c], pos: e.centro, ed: e }); return e; } });
  const fincaVivienda = (opc = {}) => ({ ancho: () => opc.ancho ? opc.ancho() : elige([16, 18, 20, 22]), hacer: (ancho, i, c) => {
    const k = VIVIENDAS.length, e = finca(ancho, { plantas: opc.plantas ? opc.plantas() : elige([4, 5, 5, 6, 7]), antigua: opc.antigua, datos: { tipo: "viv", k }, local: opc.local ? opc.local(i) : false }); VIVIENDAS.push({ k, tipo: "finca", calles: [c], pos: e.centro, ed: e }); return e; } });
  const casco = (blq, n, s, e, w) => { const r = {}; if (n) r.n = lado(blq, "n", n, casaVivienda()); if (s) r.s = lado(blq, "s", s, casaVivienda()); if (e) r.e = lado(blq, "e", e, casaVivienda()); if (w) r.w = lado(blq, "w", w, casaVivienda()); return r; };
  const EDIF = {};   // edificios por calle, para poner los locales
  const guardar = r => { for (const xs of Object.values(r)) for (const e of xs) if (e) (EDIF[e.calle] ||= []).push(e); };
  // casco: tres columnas × tres filas, más la manzana al norte de la iglesia y la del sur de la plaza
  guardar(casco([-168, -124, -108, -66], "C/ de la Séquia", "C/ Sant Joan", "C/ de la Creu", "C/ dels Llauradors"));
  guardar(casco([-117, -73, -108, -66], "C/ de la Séquia", "C/ Sant Joan", "C/ del Forn", "C/ de la Creu"));
  guardar(casco([-66, -27, -108, -66], "C/ de la Séquia", "C/ Sant Joan", null, "C/ del Forn"));
  guardar(casco([-168, -124, -59, 13], "C/ Sant Joan", "C/ Major", "C/ de la Creu", "C/ dels Llauradors"));
  guardar(casco([-117, -73, -59, 13], "C/ Sant Joan", "C/ Major", "C/ del Forn", "C/ de la Creu"));
  guardar(casco([-168, -124, 20, 48], "C/ Major", "C/ del Molí", "C/ de la Creu", "C/ dels Llauradors"));
  guardar(casco([-117, -73, 20, 48], "C/ Major", "C/ del Molí", "C/ del Forn", "C/ de la Creu"));
  guardar(casco([-66, -27, 20, 48], "C/ Major", "C/ del Molí", "Pl. de l'Església", "C/ del Forn"));
  guardar(casco([-20, 23, -108, -66], "C/ de la Séquia", null, null, null));
  // la columna junto a la plaza: el ayuntamiento y la sede en la fachada de la plaza; casas al oeste
  guardar(casco([-66, -27, -59, 13], "C/ Sant Joan", null, null, "C/ del Forn"));
  guardar({ s: lado([-66, -27, -59, 13], "s", "C/ Major", casaVivienda(), { desde: 0, hasta: 0.42 }) });
  // fincas antiguas alrededor de la plaza
  guardar({ e: lado([-66, -27, -59, 13], "e", "Pl. de l'Església", fincaVivienda({ antigua: true, plantas: () => elige([4, 4, 5]), ancho: () => elige([8, 9, 10]) }), { desde: 0.0, hasta: 0.53 }) });
  guardar({ e: lado([-66, -27, -59, 13], "e", "Pl. de l'Església", fincaVivienda({ antigua: true, plantas: () => elige([4, 5]), ancho: () => elige([8, 9, 10]) }), { desde: 0.479, hasta: 1 }) });
  guardar({ n: lado([-20, 23, 20, 48], "n", "Pl. de l'Església", fincaVivienda({ antigua: true, plantas: () => elige([4, 5]), ancho: () => elige([9, 10, 11]) })) });
  guardar({ e: lado([-20, 23, 20, 48], "e", "Av. de l'Horta", fincaVivienda({ plantas: () => 5, ancho: () => 14 })) });
  guardar({ s: lado([-20, 23, 20, 48], "s", "C/ del Molí", casaVivienda()) });
  guardar({ e: lado([-20, 23, -108, -66], "e", "Av. de l'Horta", fincaVivienda({ plantas: () => 5, ancho: () => 14 })) });
  guardar({ s: lado([-20, 23, -108, -66], "s", "C/ Sant Joan", casaVivienda(), { desde: 0, hasta: 0.45 }) });

  // ensanche: fincas de pisos
  const ens = (blq, caras) => { for (const [cara, nombre, opc] of caras) guardar({ [cara]: lado(blq, cara, nombre, fincaVivienda(opc || {}), opc && opc.tramo ? opc.tramo : {}) }); };
  ens([41, 95, -108, -56], [["s", "C/ Nova"], ["w", "Av. de l'Horta"]]);                                                     // con la residencia al norte
  ens([107, 155, -108, -56], [["n", "C/ dels Tarongers"], ["s", "C/ Nova"], ["w", "C/ de València"], ["e", "C/ de Blasco Ibáñez"]]);
  ens([167, 205, -108, -56], [["n", "C/ dels Tarongers"], ["w", "C/ de Blasco Ibáñez"]]);
  ens([41, 95, -44, 4], [["n", "C/ Nova"], ["w", "Av. de l'Horta"], ["s", "Av. del Polígon"], ["e", "C/ de la Font"]]);
  ens([107, 155, -44, 4], []);                                                        // con el parque
  ens([167, 205, -44, 4], [["n", "C/ Nova"], ["w", "C/ de Blasco Ibáñez"], ["s", "Av. del Polígon"]]);
  ens([41, 95, 16, 56], [["s", "C/ de l'Alqueria"]]);                                                                         // con el supermercado
          // con el colegio
  ens([167, 205, 16, 56], [["n", "Av. del Polígon"], ["w", "C/ del Mestre Serrano"], ["s", "C/ de l'Alqueria"]]);
  // adosados de la calle de les Escoles y del Mestre Serrano
  guardar({ e: lado([41, 95, 16, 56], "e", "C/ de les Escoles", casaVivienda({ plantas: () => 2 })) });

  // ---------------- patios de manzana: corrales con naranjos y limoneros en el casco; jardín comunitario en el ensanche
  function patio([x0, x1, z0, z1], ensanche = false) {
    const m = ensanche ? 17 : 12.5, a = x1 - x0 - 2 * m, d = z1 - z0 - 2 * m; if (a < 4 || d < 4) return;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    conMarco(0, 0, 0, () => {
      if (ensanche) {
        B("hierba|#9fb36f", a, 0.12, d, cx, 0.14, cz, 0, 0, false);
        if (a > 14 && d > 10 && azar() < 0.5) { B("hormigon|#e8e4da", 9, 0.3, 5, cx, 0.2, cz, 0, 0, false); B("agua|#5aaed0", 8, 0.1, 4, cx, 0.36, cz, 0, 0, false); }
        for (let i = 0; i < Math.round(a * d / 260); i++) arboles.pino.push([cx + entre(-a / 2 + 2, a / 2 - 2), cz + entre(-d / 2 + 2, d / 2 - 2), entre(0.5, 0.75)]);
      } else {
        B("tierra|#c99a7a", a, 0.12, d, cx, 0.14, cz, 0, 0, false);
        for (let i = 0; i < Math.round(a * d / 70); i++) arboles.naranjo.push([cx + entre(-a / 2 + 1.5, a / 2 - 1.5), cz + entre(-d / 2 + 1.5, d / 2 - 1.5), entre(0.8, 1.05)]);
        for (let i = 0; i < Math.round(a / 8); i++) B("fachada|#efe8da", 2.6, 2.2, 2.4, cx + entre(-a / 2, a / 2), 1.1, z0 + m + 1.2, 0, 0);   // trasteros y corrales
      }
    });
  }
  for (const b of [[-168, -124, -108, -66], [-117, -73, -108, -66], [-66, -27, -108, -66], [-168, -124, -59, 13], [-117, -73, -59, 13], [-168, -124, 20, 48], [-117, -73, 20, 48], [-66, -27, 20, 48], [-66, -27, -59, -20]]) patio(b);
  for (const b of [[107, 155, -108, -56], [167, 205, -44, 4], [41, 95, -44, 4], [167, 205, 16, 56], [167, 205, -108, -56]]) patio(b, true);

  // ---------------- la plaza, la iglesia y el ayuntamiento
  conMarco(0, 0, 0, () => {
    suelo(43, 71.5, 1.5, -23.25, "plaza|#ddd1b8", 0.1, 0.2);
    // fuente
    poner("piedra|#d3c6ab", new THREE.CylinderGeometry(3.0, 3.2, 0.7, 28), 0, 0.35, -4); poner("agua|#5f93a6", new THREE.CylinderGeometry(2.7, 2.7, 0.1, 28), 0, 0.62, -4, 0, 0, 0, false);
    poner("piedra|#d3c6ab", new THREE.CylinderGeometry(0.35, 0.5, 2.2, 10), 0, 1.3, -4); poner("piedra|#d3c6ab", new THREE.CylinderGeometry(1.0, 0.4, 0.3, 20), 0, 2.4, -4);
    for (const [x, z] of [[-14, -20], [-14, -9], [-14, 2], [14, -20], [14, 2], [-6, 8], [6, 8], [-5, -20], [5, -20]]) arboles.platano.push([x, z, entre(0.9, 1.05)]);
    for (const [x, z, r] of [[-9, -4, Math.PI / 2], [9, -4, -Math.PI / 2], [0, -11, 0], [0, 4, Math.PI]]) { B("madera|#7a5a3a", 1.8, 0.08, 0.5, x, 0.65, z, 0, r); }
    for (let i = 0; i < 26; i++) persona(entre(-17, 19), entre(-24, 11), i < 16);
    for (const [x, z] of [[-18, -26], [-18, -2], [-18, 10], [21, -26], [21, -2], [21, 10], [-6, 11], [8, 11]]) farolas.push([x, z]);
  });
  // iglesia con campanar de ladrillo y cúpula de teja azul
  conMarco(0, -26, 0, () => {
    const ancho = 15, fondo = 30, alto = 13, pared = "fachada|#e9dcc0";
    B(pared, ancho, alto, fondo, 0, alto / 2, -fondo / 2);
    conMarco(ancho / 2, -fondo / 2, Math.PI / 2, () => tejado(fondo, ancho, alto, 0.45, 0.5, "#e9dcc0"), 0);
    B(pared, ancho + 0.6, alto + 4.5, 1.2, 0, (alto + 4.5) / 2, 0.4);
    const semi = (r, prof, clave, x, y, z) => { const s = new THREE.Shape(); s.moveTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(r, 0); const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -prof / 2); poner(clave, g, x, y, z); };
    semi(4.6, 1.2, pared, 0, alto + 4.5, 0.4); B("piedra|#d3c6ab", 9.6, 0.35, 1.5, 0, alto + 4.5, 0.45);
    B("piedra|#d3c6ab", 5.2, 8.5, 0.4, 0, 4.25, 1.15); B("madera|#3f2c1f", 2.6, 4.2, 0.3, 0, 2.1, 1.3, 0, 0, false); semi(1.3, 0.3, "madera|#3f2c1f", 0, 4.2, 1.3);
    poner("vidrio|#3a3f5a", new THREE.CylinderGeometry(1.6, 1.6, 0.2, 24), 0, 12, 1.05, Math.PI / 2); poner("piedra|#d3c6ab", new THREE.TorusGeometry(1.7, 0.18, 6, 24), 0, 12, 1.1);
    for (let k = 1; k < 5; k++) { B(pared, 0.9, alto - 2, 1.4, ancho / 2 + 0.45, (alto - 2) / 2, -k * 6); B(pared, 0.9, alto - 2, 1.4, -ancho / 2 - 0.45, (alto - 2) / 2, -k * 6); }
    const cx = ancho / 2 + 3.6, cz = -2.5, lado2 = 5.2, hF = 24, lad = "ladrillo|#b2643f";
    B(lad, lado2, hF, lado2, cx, hF / 2, cz); for (const y of [8, 16]) B("piedra|#d3c6ab", lado2 + 0.35, 0.35, lado2 + 0.35, cx, y, cz, 0, 0, false);
    B("piedra|#d3c6ab", lado2 + 0.5, 0.5, lado2 + 0.5, cx, hF, cz); B(lad, lado2 - 0.4, 6, lado2 - 0.4, cx, hF + 3, cz);
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const o of [-1, 1]) B("vidrio|#1a1a1a", dz ? 1.3 : 0.2, 3.8, dz ? 0.2 : 1.3, cx + dx * (lado2 / 2 - 0.15) + (dz ? o * 1.1 : 0), hF + 2.8, cz + dz * (lado2 / 2 - 0.15) + (dx ? o * 1.1 : 0), 0, 0, false);
    B("piedra|#d3c6ab", lado2 + 0.3, 0.45, lado2 + 0.3, cx, hF + 6, cz);
    poner(lad, new THREE.CylinderGeometry(2.0, 2.2, 2.4, 8), cx, hF + 7.4, cz);
    const cup = new THREE.SphereGeometry(2.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); cup.scale(1, 1.25, 1); poner("azulejo|#2f63a8", cup, cx, hF + 8.6, cz);
    B("forja|#2a2a2a", 0.12, 2.2, 0.12, cx, hF + 12.2, cz); B("forja|#2a2a2a", 1.0, 0.12, 0.12, cx, hF + 12.7, cz);
    poner("fachada|#f7f4ec", new THREE.CylinderGeometry(1.0, 1.0, 0.1, 24), cx, 19.5, cz + lado2 / 2 + 0.06, Math.PI / 2);
    golpe(ancho + 12, hF + 13, fondo + 2, 3, (hF + 13) / 2, -fondo / 2, { tipo: "iglesia" });
  });
  // ayuntamiento: en la fachada oeste de la plaza, mirando al este
  const ayto = conMarco(-27, -24, Math.PI / 2, () => {
    const ancho = 15, fondo = 14, alto = 12.5, pared = "fachada|#efe6d2";
    B(pared, ancho, alto, fondo, 0, alto / 2, -fondo / 2); B("piedra|#d3c6ab", ancho + 0.05, 4.2, 0.1, 0, 2.1, 0.03, 0, 0, false);
    for (const vx of [-4.5, 0, 4.5]) { B("madera|#4a3526", 2.2, 3.2, 0.08, vx, 1.6, 0.06, 0, 0, false); B(VID(), 1.4, 2.8, 0.06, vx, 5.9, 0.03, 0, 0, false); B(VID(), 1.4, 1.8, 0.06, vx, 9.6, 0.03, 0, 0, false); B("persiana|#55704b", 1.4, 1.0, 0.07, vx, 10.0, 0.07, 0, 0, false); }
    B("piedra|#d3c6ab", ancho - 2, 0.22, 1.2, 0, 4.4, 0.6); reja(ancho - 2.2, 1.0, 0, 5.05, 1.18);
    B("piedra|#d3c6ab", ancho + 0.5, 0.4, 0.6, 0, alto, 0.15); B(pared, 5, 2.6, 0.6, 0, alto + 1.3, -0.1);
    poner("fachada|#f7f4ec", new THREE.CylinderGeometry(0.8, 0.8, 0.12, 24), 0, alto + 1.4, 0.25, Math.PI / 2);
    tejado(ancho, fondo, alto, 0.38, 0.45, "#efe6d2");
    golpe(ancho, alto + 3, fondo, 0, (alto + 3) / 2, -fondo / 2, { tipo: "ayto" });
    // banderas
    [["#c60b1e", "#ffc400"], ["#ffc400", "#c60b1e"], ["#0b4ea2", "#ffcc00"]].forEach(([a, b], i) => {
      const bx = -1.8 + i * 1.8; B("metal|#c8c8c4", 0.06, 3.2, 0.06, bx, 6.1, 1.1, -0.55, 0, false);
      const c = document.createElement("canvas"); c.width = 60; c.height = 40; const k = c.getContext("2d");
      if (i === 1) { for (let r = 0; r < 9; r++) { k.fillStyle = r % 2 ? "#c60b1e" : "#ffc400"; k.fillRect(0, r * 40 / 9, 60, 40 / 9 + 0.5); } k.fillStyle = "#0b4ea2"; k.fillRect(0, 0, 12, 40); }
      else if (i === 0) { k.fillStyle = "#c60b1e"; k.fillRect(0, 0, 60, 40); k.fillStyle = "#ffc400"; k.fillRect(0, 10, 60, 20); }
      else { k.fillStyle = "#003399"; k.fillRect(0, 0, 60, 40); k.fillStyle = "#ffcc00"; for (let s = 0; s < 12; s++) { const a = s / 12 * 6.283; k.fillRect(30 + 12 * Math.cos(a) - 1, 20 + 12 * Math.sin(a) - 1, 2.5, 2.5); } }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 }));
      m.applyMatrix4(marco); m.position.add(new THREE.Vector3(bx, 6.9, 1.9).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); m.rotateX(-0.55); m.castShadow = true; escena.add(m);
    });
    return { centro: mundo(0, alto + 5, -fondo / 2) };
  });
  // la sede del Observatorio: oficina de cristal en la calle Major, junto a la plaza
  const obs = conMarco(-40, 13, 0, () => {
    const ancho = 18, fondo = 11, alto = 11;
    B("fachada|#f4f4f0", ancho, alto, fondo, 0, alto / 2, -fondo / 2);
    for (let f = 0; f < 3; f++) { B("vidrio|#5d7d8f", ancho - 1.2, 2.2, 0.1, 0, 1.6 + f * 3.4, 0.03, 0, 0, false); B("metal|#c9ced1", ancho + 0.2, 0.25, 0.6, 0, 3.0 + f * 3.4, 0.3); }
    for (let k = 0; k < 4; k++) B("metal|#2d3b4a", 3, 0.15, 2, -6 + k * 4, alto + 0.6, -fondo / 2, -0.35);
    const r = cartel("OBSERVATORI D'ECONOMIA", 9, 0.8, { fondo: "#1f4e79", tinta: "#ffffff", fuente: "600 40px Arial" }); r.applyMatrix4(marco); r.position.add(new THREE.Vector3(0, alto - 0.7, 0.08)); escena.add(r);
    golpe(ancho, alto, fondo, 0, alto / 2, -fondo / 2, { tipo: "obs" });
    return { centro: mundo(0, alto + 4, -fondo / 2) };
  });
  // consultorio (frente a la calle Sant Joan, al norte de la iglesia)
  const salud = conMarco(6, -66, 0, () => { const a = 12, f = 10, h = 7; B("fachada|#f5f5f2", a, h, f, 0, h / 2, -f / 2); B("vidrio|#5d7d8f", a - 2, 1.6, 0.08, 0, 4.8, 0.03, 0, 0, false); B("vidrio|#5d7d8f", 3, 2.6, 0.08, 0, 1.3, 0.03, 0, 0, false);
    const r = cartel("CONSULTORI MÈDIC", 6, 0.6, { fondo: "#2b7a6f", tinta: "#fff", fuente: "600 40px Arial" }); r.applyMatrix4(marco); r.position.add(new THREE.Vector3(0, 6.3, 0.1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(r);
    golpe(a, h, f, 0, h / 2, -f / 2, { tipo: "salud" }); return { centro: mundo(0, h + 4, -f / 2) }; });
  // residencia, con jardín
  const resid = conMarco(76, -108, Math.PI, () => { const a = 34, f = 20, h = 10; B("fachada|#efe4cf", a, h, f, 0, h / 2, -f / 2); for (let p = 0; p < 3; p++) for (let k = 0; k < 7; k++) B(VID(), 1.8, 1.6, 0.06, -a / 2 + 2.5 + k * 5, 1.6 + p * 3.1, 0.03, 0, 0, false);
    B("teja|#b8653e", a + 0.6, 0.3, f + 0.6, 0, h + 0.15, -f / 2); B("vidrio|#5d7d8f", 6, 2.8, 0.08, 0, 1.4, 0.05, 0, 0, false);
    const r = cartel("RESIDÈNCIA DE MAJORS", 8, 0.7, { fondo: "#6a4a2a", tinta: "#fff", fuente: "600 40px Arial" }); r.applyMatrix4(marco); r.position.add(new THREE.Vector3(0, 3.5, 0.1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(r);
    golpe(a, h, f, 0, h / 2, -f / 2, { tipo: "emp", id: "resid" }); return { centro: mundo(0, h + 5, -f / 2) }; });
  for (let i = 0; i < 5; i++) arboles.pino.push([62 + i * 6, -80 + entre(-2, 2), entre(0.7, 0.9)]);
  // parque (con pinos y caminos) en la manzana central del ensanche
  conMarco(0, 0, 0, () => { suelo(46, 46, 131, -20, "hierba|#8fae62", 0.12, 0.12); suelo(46, 3, 131, -20, "tierra|#d9c9a6", 0.2, 0.04); suelo(3, 46, 131, -20, "tierra|#d9c9a6", 0.2, 0.04);
    for (let i = 0; i < 14; i++) arboles.pino.push([110 + azar() * 42, -42 + azar() * 44, entre(0.7, 1.0)]); for (let i = 0; i < 8; i++) persona(115 + azar() * 32, -38 + azar() * 34); });
  // colegio, con pista deportiva
  const colegio = conMarco(131, 16, Math.PI, () => { const a = 44, f = 12, h = 7.5; B("fachada|#f0e9d8", a, h, f, 0, h / 2, -f / 2); for (let p = 0; p < 2; p++) for (let k = 0; k < 9; k++) B(VID(), 2.6, 1.8, 0.06, -a / 2 + 3 + k * 4.75, 1.8 + p * 3.3, 0.03, 0, 0, false);
    B("teja|#b8653e", a + 0.4, 0.3, f + 0.4, 0, h + 0.15, -f / 2);
    const r = cartel("CEIP VILANOVA DE L'HORTA", 10, 0.8, { fondo: "#a23b2a", tinta: "#fff", fuente: "600 40px Arial" }); r.applyMatrix4(marco); r.position.add(new THREE.Vector3(0, h - 0.8, 0.1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(r);
    golpe(a, h, f, 0, h / 2, -f / 2, { tipo: "escuela" }); return { centro: mundo(0, h + 5, -f / 2) }; });
  conMarco(0, 0, 0, () => { suelo(40, 22, 131, 42, "pista|#7d9a84", 0.14, 0.1); suelo(36, 0.2, 131, 42, "acera|#f2f2f2", 0.2, 0.02); suelo(0.2, 18, 131, 42, "acera|#f2f2f2", 0.2, 0.02); });
  // supermercado con aparcamiento
  const superm = conMarco(41, 34, -Math.PI / 2, () => { const r = nave(18, 30, 7, "#e9e9e4", { datos: { tipo: "emp", id: "super" }, puertas: 1 });
    const c = cartel("SUPERMERCAT", 9, 1.1, { fondo: "#c8202a", tinta: "#fff", fuente: "bold 48px Arial" }); c.applyMatrix4(marco); c.position.add(new THREE.Vector3(0, 6.2, 0.1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(c); LOCALES.set("super", { id: "super", grupo: c, abierto: c, cerrado: null, pos: r.centro }); return r; });
  for (let i = 0; i < 6; i++) coche(74 + (i % 2) * 5, 22 + Math.floor(i / 2) * 7 + 4, 0);
  conMarco(0, 0, 0, () => suelo(13, 24, 77.5, 34, "asfalto|#6a6d71", 0.12, 0.06));

  // ---------------- estación de Cercanías y vía del tren
  conMarco(0, 0, 0, () => {
    suelo(900, 6, 60, 76, "balasto|#8d877d", 0.15, 0.3);
    for (const dz of [-0.75, 0.75]) suelo(900, 0.12, 60, 76 + dz, "via|#6d6f72", 0.4, 0.15);
    for (let x = -390; x < 510; x += 2.4) B("madera|#5d4a3a", 0.25, 0.12, 2.6, x, 0.32, 76, 0, 0, false);
    suelo(80, 5, 40, 70.5, "acera|#d8d1c2", 0.5, 0.9); B("metal|#e2ded4", 70, 0.08, 0.2, 40, 0.98, 72.9, 0, 0, false);
    for (let k = 0; k < 6; k++) B("metal|#5a6066", 0.2, 3.6, 0.2, 14 + k * 10, 2.7, 69.5);
    B("metal|#c9ced1", 56, 0.2, 4.6, 40, 4.6, 70.4, -0.08);
    B("fachada|#efe8d8", 16, 5, 8, 31, 2.5, 64); B("teja|#b8653e", 16.6, 0.3, 8.6, 31, 5.15, 64);
  });
  const estacion = { centro: new THREE.Vector3(31, 10, 64) };
  conMarco(0, 0, 0, () => golpe(16, 5, 8, 31, 2.5, 64, { tipo: "emp", id: "bar_estacion" }));
  // tren de Cercanías: va aparte para que pueda entrar y salir de la estación
  const tren = new THREE.Group(); escena.add(tren); tren.position.set(46, 0, 76);
  for (let k = 0; k < 3; k++) { const x = -21 + k * 21, add = (w, h, d, y, c, s = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, 0); m.castShadow = s; m.receiveShadow = true; tren.add(m); };
    add(20, 3.4, 2.9, 2.4, "tren|#f2f2ef"); add(20.05, 0.5, 2.95, 1.4, "tren|#c8202a", false); add(18, 0.9, 2.96, 2.9, "vidrioL|#2a3640", false); add(19.6, 0.3, 2.6, 4.2, "metal|#8f969b", false); }
  // acequia
  conMarco(0, 0, 0, () => { for (const dz of [-1, 1]) B("hormigon|#bdb6a7", 900, 0.9, 0.35, 60, 0.15, 86 + dz); B("agua|#5f93a7", 900, 0.1, 1.6, 60, -0.05, 86, 0, 0, false); });

  // ---------------- polígono
  const polig = {};
  const naveEmp = (id, x, z, ry, ancho, fondo, alto, color, rotulo, colorRot = "#1f4e79") => conMarco(x, z, ry, () => {
    const r = nave(ancho, fondo, alto, color, { datos: { tipo: "emp", id }, puertas: Math.max(2, Math.round(ancho / 14)) });
    const c = cartel(rotulo, Math.min(ancho * 0.6, 22), 1.6, { fondo: colorRot, tinta: "#fff", fuente: "bold 46px Arial" }); c.applyMatrix4(marco); c.position.add(new THREE.Vector3(0, alto - 1.6, 0.12).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(c);
    const vende = cartel("ES VEN", 6, 1.6, { fondo: "#f2d24b", tinta: "#1c1c1c", fuente: "bold 60px Arial" }); vende.applyMatrix4(marco); vende.position.add(new THREE.Vector3(0, alto - 1.6, 0.14).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); vende.visible = false; escena.add(vende);
    LOCALES.set(id, { id, grupo: c, abierto: c, cerrado: vende, pos: r.centro }); polig[id] = r; return r; });
  naveEmp("fabrica", 276, -16, 0, 66, 78, 13, "#c4cbcf", "ENVASOS VILANOVA");
  naveEmp("logis", 343, -16, 0, 62, 84, 12, "#d6d9d4", "LOGÍSTICA HORTA NORD", "#2b5d3a");
  naveEmp("bolleria", 260, 24, Math.PI, 40, 32, 10, "#e5e2da", "FORN INDUSTRIAL", "#8a4b2a");
  naveEmp("alu", 305, 24, Math.PI, 34, 28, 8, "#b9c1c5", "ALUMINIS", "#3b3f46");
  naveEmp("constr", 350, 24, Math.PI, 30, 28, 7, "#d9c9a6", "CONSTRUCCIONS", "#a2552a");
  conMarco(0, 0, 0, () => { suelo(170, 64, 298, 34, "asfalto|#7a7c7d", 0.1, 0.06); suelo(170, 120, 298, -60, "asfalto|#7a7c7d", 0.1, 0.06); });
  // los camiones de los muelles y los coches del aparcamiento van con el año (más abajo, «el pueblo, más real»)
  for (let i = 0; i < 14; i++) azar();   // los 14 coches de antes gastaban azar: así el resto del pueblo sale igual
  // gasolinera, taller de chapa y restaurante del polígono (locales de la avenida)
  // las dos gasolineras de la carretera (decisión de Jordi, 30/11): la del pueblo y la de enfrente, cada una con su monolito de precio
  const totemsGas = [];
  function estacionServicio(x, z, ry, rotulo, colorRot, datos) {
    conMarco(x, z, ry, () => { suelo(24, 18, 0, -6, "asfalto|#6a6d71", 0.13, 0.04); B("metal|#e9e6dd", 20, 0.6, 12, 0, 5.2, -6); for (const [px, pz] of [[-7, -2], [7, -2], [-7, -10], [7, -10]]) B("metal|#b9bec1", 0.4, 5, 0.4, px, 2.5, pz); for (const px of [-3, 3]) B("metal|" + colorRot, 0.8, 1.6, 1.4, px, 0.8, -6); B("fachada|#f2f2ee", 8, 4, 6, 0, 2, -16);
      B("metal|#3b3f46", 0.5, 6, 0.5, 11, 3, 1.5); });
    return conMarco(x, z, ry, () => { const g = new THREE.Group(); g.applyMatrix4(marco); const c = cartel(rotulo, 10, 0.9, { fondo: colorRot, tinta: "#fff", fuente: "bold 46px Arial" }); c.position.set(0, 5.6, 0.05); g.add(c);
      const t = cartel("95  1,600", 3.6, 1.6, { fondo: "#14181b", tinta: "#ffd24a", fuente: "bold 120px monospace", ancho: 360, alto: 160 }); t.position.set(11, 4.6, 1.8); g.add(t); totemsGas.push(t);
      const t2 = t.clone(); t2.rotation.y = Math.PI; t2.position.z = 1.2; g.add(t2); totemsGas.push(t2);
      escena.add(g); golpe(24, 6, 18, 0, 3, -6, datos); return { g }; });
  }
  const gasol = estacionServicio(229, -12, 0, "CARBURANTS", "#c8202a", { tipo: "emp", id: "gasolinera" }).g;
  LOCALES.set("gasolinera", { id: "gasolinera", grupo: gasol, abierto: gasol, cerrado: null, pos: mundo(229, 10, -18) });
  conMarco(0, 0, 0, () => calle(380, 10, 412, 10, 14));
  estacionServicio(398, 26, Math.PI, "BENZINERA", "#1f6f8b", { tipo: "gasolinera2" });
  conMarco(228, 24, Math.PI, () => { const r = nave(20, 16, 7, "#bfc6ca", { datos: { tipo: "emp", id: "taller_chapa" }, puertas: 2 }); const c = cartel("TALLER DE XAPA I PINTURA", 12, 0.9, { fondo: "#3b3f46", tinta: "#fff", fuente: "600 40px Arial" }); c.applyMatrix4(marco); c.position.add(new THREE.Vector3(0, 6, 0.12).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(c); LOCALES.set("taller_chapa", { id: "taller_chapa", grupo: c, abierto: c, cerrado: null, pos: r.centro }); });
  conMarco(272, -16, 0, () => {}); // (sitio libre)
  // cooperativa y almacén de cítricos, en el camino de la huerta
  conMarco(0, 0, 0, () => calle(-95, 68, -95, 200, 6, { acera: 0.4 }));
  const coop = conMarco(-110, 96, 0, () => { const r = nave(40, 26, 9, "#e6d6b3", { datos: { tipo: "emp", id: "coop" }, puertas: 3 }); tejado(40, 26, 9, 0.18, 0.4, "#e6d6b3", "#b8653e");
    const c = cartel("COOPERATIVA AGRÍCOLA", 14, 1.2, { fondo: "#e08a2c", tinta: "#fff", fuente: "bold 44px Arial" }); c.applyMatrix4(marco); c.position.add(new THREE.Vector3(0, 7.6, 0.12).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(c);
    for (let i = 0; i < 10; i++) B("naranja|#f08a1c", 1.2, 1.0, 1.2, -12 + (i % 5) * 2, 0.5, 4 + Math.floor(i / 5) * 1.6); LOCALES.set("coop", { id: "coop", grupo: c, abierto: c, cerrado: null, pos: r.centro }); return r; });
  // huerta: parcelas de naranjos y de hortalizas, con alguna alquería
  conMarco(0, 0, 0, () => {
    for (let i = -12; i < 18; i++) for (let j = 0; j < 7; j++) {
      const x0 = -300 + i * 30, z0 = 92 + j * 30; if (x0 > -150 && x0 < -60 && j < 2) continue; if (Math.abs(x0 + 95) < 14) continue;
      const verdura = (i * 7 + j * 3) % 5 === 0;
      suelo(27, 27, x0 + 13.5, z0 + 13.5, verdura ? "tierra|#8d6a46" : "tierra|#a88460", 0.06, 0.08);
      if (verdura) for (let r = 0; r < 10; r++) B("hoja|" + (r % 2 ? "#6f9a3c" : "#88ad4a"), 25, 0.35, 0.6, x0 + 13.5, 0.22, z0 + 2 + r * 2.5, 0, 0, false);
      else if (Math.abs(x0) < 700) for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) arboles.naranjo.push([x0 + 2.5 + a * 4.4 + entre(-0.2, 0.2), z0 + 2.5 + b * 4.4 + entre(-0.2, 0.2), entre(0.85, 1.1)]);
    }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const x0 = -330 + i * 30, z0 = -120 + j * 24; suelo(27, 21, x0 + 13.5, z0 + 10.5, "tierra|#a88460", 0.06, 0.08); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) arboles.naranjo.push([x0 + 2.5 + a * 4.4, z0 + 2.5 + b * 4.6, entre(0.85, 1.1)]); }
  });
  [[ -230, 150 ], [ 120, 185 ], [ 330, 130 ]].forEach(([x, z], i) => conMarco(x, z, i * 1.3, () => { casa(12, { plantas: 2, cambra: false, color: "#f4f0e6", persiana: "#3f5a78", fondo: 9 }); arboles.cipres.push([x + 8, z + 2, 1], [x - 8, z + 3, 0.9]); }));
  // ---------------------------------------------------------------- el paisaje de alrededor (03/12)
  // Jordi: «fuera de la maqueta no hay nada y se ve muy claramente». L'Horta Nord: la huerta de naranjos y hortalizas sigue
  // hasta el horizonte, con alquerías sueltas y las carreteras; al noroeste, la Calderona; al este, el mar. Es decorado:
  // no tiene ficha ni datos, no da sombra y la niebla lo funde con el cielo (la cúpula del cielo, más abajo).
  const PAISAJE = { cx: 60, cz: 40, lado: 12000, mar: 2100 };
  // pueblos vecinos [x, z, radio, en la costa] y carreteras de fuera [x1, z1, x2, z2], con tráfico (03/12, Jordi)
  // (más cerca del pueblo desde el 03/12: Jordi quiere verlos desde la vista de partida)
  const VECINOS = [[-150, -1010, 220, false], [-1060, -330, 200, false], [460, 1160, 200, false], [1620, -330, 230, true]];
  const CARRETERAS = [[-760, -1700, -760, 2700], [795, -300, 2060, -300], [-1060, -330, -760, -330], [-150, -700, -150, -1010], [-760, -1010, -150, -1010], [460, 775, 460, 1160], [-760, 1160, 460, 1160], [1300, -2700, 1300, 2700, 22]];
  // las zonas del mapa: el secano y el pinar hacia la sierra (noroeste), el barranco, el polígono de la autovía
  const ZONA = { a0: 185 * Math.PI / 180, a1: 300 * Math.PI / 180, secano: 1150, pinar: 1680, poligono: [1080, 360, 200, 220],
    barranco: x => -1400 - 70 * Math.sin((x + 2300) / 520) };
  ZONA.esSecano = (x, z) => { const r = Math.hypot(x - PAISAJE.cx, z - PAISAJE.cz); let a = Math.atan2(z - PAISAJE.cz, x - PAISAJE.cx); if (a < 0) a += 2 * Math.PI; return r > ZONA.secano && a > ZONA.a0 && a < ZONA.a1; };
  const cerca = ([x1, z1, x2, z2, an = 10], x, z, m) => x1 === x2 ? Math.abs(x - x1) < an / 2 + m && z > Math.min(z1, z2) - m && z < Math.max(z1, z2) + m : Math.abs(z - z1) < an / 2 + m && x > Math.min(x1, x2) - m && x < Math.max(x1, x2) + m;
  let moverFuera = () => {};
  {
    // 1. el suelo: parcelas de huerta pintadas en una textura que se repite cada 480 m
    const cv = document.createElement("canvas"); cv.width = cv.height = ligero ? 512 : 1024; const g = cv.getContext("2d"), N = cv.width, e = N / 1024;
    const COL = ["#9aa765", "#8f9f5a", "#a3a66c", "#84a053", "#ad9b6c", "#a58c60", "#95a462", "#7a9750", "#b3a676"];
    g.fillStyle = "#c2b58e"; g.fillRect(0, 0, N, N);
    for (let y = 0; y < N;) {
      const h = Math.min(N - y, Math.round((26 + azar() * 42) * e));
      for (let x = 0; x < N;) {
        const w = Math.min(N - x, Math.round((34 + azar() * 80) * e));
        g.fillStyle = COL[Math.floor(azar() * COL.length)]; g.fillRect(x + 1, y + 1, w - 2, h - 2);
        if (azar() < 0.55) { g.fillStyle = "rgba(38,66,30,0.38)"; const p = Math.max(3, 5 * e); for (let a = x + 4 * e; a < x + w - 3; a += p) for (let b = y + 4 * e; b < y + h - 3; b += p) g.fillRect(a, b, Math.max(1.5, 3 * e), Math.max(1.5, 3 * e)); }   // naranjos en filas
        else { g.fillStyle = "rgba(70,55,30,0.16)"; for (let b = y + 3; b < y + h - 2; b += Math.max(2, 3 * e)) g.fillRect(x + 2, b, w - 4, 1); }   // surcos
        x += w;
      }
      y += h;
    }
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(PAISAJE.lado / 480, PAISAJE.lado / 480);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ligero ? 4 : 8; tex.userData.detalle = true;
    const huerta = new THREE.Mesh(new THREE.PlaneGeometry(PAISAJE.lado, PAISAJE.lado), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    huerta.rotation.x = -Math.PI / 2; huerta.position.set(PAISAJE.cx, -0.02, PAISAJE.cz); huerta.receiveShadow = true; escena.add(huerta);
    const plano = (w, d, x, z, y, color, rough = 0.95) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: rough })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; escena.add(m); return m; };
    // 2. el mar, al este, con la playa (algo por encima del suelo, para que no parpadee de lejos)
    plano(6000, PAISAJE.lado, PAISAJE.mar + 3000, PAISAJE.cz, 1.2, "#3f7593", 0.25);
    plano(70, PAISAJE.lado, PAISAJE.mar - 25, PAISAJE.cz, 0.8, "#e2d5b0");
    // 3. carreteras y vía que siguen fuera del pueblo: la carretera del norte, el camino de la playa y el tren
    for (const [x1, z1, x2, z2, an = 10] of CARRETERAS) { const L = Math.hypot(x2 - x1, z2 - z1), vert = x1 === x2;
      plano(vert ? an : L, vert ? L : an, (x1 + x2) / 2, (z1 + z2) / 2, 0.15, "#8a8780");
      if (an > 12) plano(vert ? 2.5 : L, vert ? L : 2.5, (x1 + x2) / 2, (z1 + z2) / 2, 0.18, "#7d9a5e");   // la mediana de la autovía
      else plano(vert ? 0.25 : L, vert ? L : 0.25, (x1 + x2) / 2, (z1 + z2) / 2, 0.18, "#f1eee4"); }   // la raya del medio
    plano(PAISAJE.mar - 510, 6, (510 + PAISAJE.mar) / 2, 76, 0.2, "#8d877d"); plano(3000, 6, -390 - 1500, 76, 0.2, "#8d877d");
    // 4. naranjos y alquerías más allá del pueblo (una malla para todos los árboles; sin sombra)
    const dentro = (x, z) => Math.abs(x - PAISAJE.cx) < 730 && Math.abs(z - PAISAJE.cz) < 730;
    const arb = [], alq = [], R = ligero ? 1100 : 1600, paso = ligero ? 10 : 8;
    for (let bx = -R; bx < R; bx += 60) for (let bz = -R; bz < R; bz += 60) {
      const x0 = PAISAJE.cx + bx, z0 = PAISAJE.cz + bz;
      if (dentro(x0, z0) || dentro(x0 + 60, z0 + 60) || dentro(x0 + 60, z0) || dentro(x0, z0 + 60) || x0 > PAISAJE.mar - 120 || Math.hypot(bx, bz) > R) continue;
      if (Math.abs(z0 - 76) < 40) continue;   // la vía
      if (ZONA.esSecano(x0 + 30, z0 + 30) || Math.abs(z0 + 30 - ZONA.barranco(x0 + 30)) < 50) continue;   // secano y barranco: tienen lo suyo
      if (x0 + 60 > ZONA.poligono[0] - 20 && x0 < ZONA.poligono[0] + ZONA.poligono[2] + 20 && z0 + 60 > ZONA.poligono[1] - 20 && z0 < ZONA.poligono[1] + ZONA.poligono[3] + 20) continue;
      if (VECINOS.some(([x, z, r]) => Math.hypot(x0 + 30 - x, z0 + 30 - z) < r + 75)) continue;   // pueblos vecinos
      if (CARRETERAS.some(cr => cerca(cr, x0 + 30, z0 + 30, 34))) continue;   // carreteras
      const r = azar();
      if (r < 0.34) for (let a = 4; a < 57; a += paso) for (let b = 4; b < 57; b += paso) arb.push([x0 + a + entre(-0.5, 0.5), z0 + b + entre(-0.5, 0.5), entre(0.8, 1.15)]);
      else if (r < 0.37) alq.push([x0 + 30, z0 + 30, azar() * 3]);
    }
    const o = new THREE.Object3D();
    const masa = (geo, color, lista, f) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true }), Math.max(1, lista.length)); lista.forEach((t, i) => { f(o, t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = lista.length; m.receiveShadow = true; escena.add(m); return m; };
    const copa = new THREE.IcosahedronGeometry(1.8, 0); copa.scale(1, 0.85, 1); copa.translate(0, 1.7, 0);
    masa(copa, "#4c7537", arb, (o, [x, z, s]) => { o.position.set(x, 0, z); o.rotation.set(0, s * 7, 0); o.scale.setScalar(s); });
    masa(new THREE.BoxGeometry(12, 6, 9).translate(0, 3, 0), "#f2ede2", alq, (o, [x, z, r]) => { o.position.set(x, 0, z); o.rotation.set(0, r, 0); o.scale.setScalar(1); });
    masa(new THREE.CylinderGeometry(0.01, 6.9, 2.6, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 0.95).translate(0, 7.3, 0), "#b5603c", alq, (o, [x, z, r]) => { o.position.set(x, 0, z); o.rotation.set(0, r, 0); });
    masa(new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), "#3b5a32", alq.flatMap(([x, z, r]) => [[x + Math.cos(r) * 9, z - Math.sin(r) * 9], [x + Math.cos(r) * 9 + 2.5, z - Math.sin(r) * 9 + 1.5]]), (o, [x, z]) => { o.position.set(x, 0, z); o.rotation.set(0, 0, 0); o.scale.set(1.8, 13, 1.8); });
    // 6. pueblos vecinos (decorado, sin nombre ni datos): casas de dos o tres plantas, terrados y tejados, la iglesia con su
    // campanario y, en el de la costa, bloques de apartamentos. Las calles son el suelo claro entre las manzanas.
    {
      const PARED = ["#f2ede2", "#efe6d2", "#e8dcc4", "#f4efe4", "#e9d9b8", "#dfd4c2", "#f0e2c8", "#e6e0d4"], TEJA = ["#b5603c", "#a8573a", "#c06c45", "#9c5136"];
      const paredes = [], tejados = [], terrados = [], torres = [], suelos = [];
      for (const [cx, cz, radio, costa] of VECINOS) {
        const L = 13;
        for (let gx = -Math.ceil(radio / L); gx <= Math.ceil(radio / L); gx++) for (let gz = -Math.ceil(radio / L); gz <= Math.ceil(radio / L); gz++) {
          // la forma del pueblo: irregular, más larga en una dirección y con entrantes (no un círculo)
          const x = cx + gx * L, z = cz + gz * L, d = Math.hypot(gx * L * (0.8 + 0.4 * ((cx + cz) % 7) / 7), gz * L), th = Math.atan2(gz, gx);
          if (d > radio * (0.72 + 0.2 * Math.sin(3 * th + cx) + 0.12 * Math.sin(5 * th + cz) + 0.06 * Math.sin(gx * 1.7 + gz * 2.3))) continue;
          suelos.push({ x, z });                                             // el suelo de la calle o de la manzana
          if (gx % 4 === 0 || gz % 4 === 0 || (Math.abs(gx) < 2 && Math.abs(gz) < 2)) continue;   // calles; la plaza
          const plantas = costa && (x - cx) > radio * 0.2 && azar() < 0.4 ? 5 + Math.floor(azar() * 4) : 2 + Math.floor(azar() * 2) + (d < radio * 0.4 && azar() < 0.5 ? 1 : 0), alto = plantas * 3;
          const w = L - 1.2 - azar() * 1.5, dd = L - 1.2 - azar() * 1.5;
          paredes.push({ x, z, w, h: alto, d: dd, plantas, c: PARED[Math.floor(azar() * PARED.length)] });
          if (alto < 14 && azar() < 0.45) tejados.push({ x, z, w, h: alto, d: dd, c: TEJA[Math.floor(azar() * TEJA.length)] }); else terrados.push({ x, z, w, h: alto, d: dd });
        }
        // la iglesia y el campanario, en la plaza
        paredes.push({ x: cx + 6, z: cz, w: 12, h: 13, d: 22, plantas: 0, c: "#e8dcc4" }); tejados.push({ x: cx + 6, z: cz, w: 12, h: 13, d: 22, c: "#a8573a" });
        torres.push({ x: cx - 4, z: cz - 8 });
      }
      const o = new THREE.Object3D(), caja = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
      const malla = (geo, mat, lista, f) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)); lista.forEach((t, i) => { f(o, t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (t.c) m.setColorAt(i, new THREE.Color(t.c)); }); m.count = lista.length; m.receiveShadow = true; escena.add(m); return m; };
      const blanco = () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 });
      malla(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#cfc6b4", roughness: 1 }), suelos, (o, t) => { o.position.set(t.x, 0.1, t.z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); });
      // fachadas con ventanas: una textura por número de plantas (3 m cada una), con balcones y persianas; arriba, el terrado
      const fachada = plantas => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = Math.max(32, plantas * 32); const g = cv.getContext("2d");
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, cv.width, cv.height);
        for (let p = 0; p < plantas; p++) for (let v = 0; v < 4; v++) { const x = 8 + v * 30, y = cv.height - (p + 1) * 32 + 8; g.fillStyle = "#6f6a60"; g.fillRect(x, y, 16, 18); g.fillStyle = "#8a9aa3"; g.fillRect(x + 2, y + 2, 12, 8); if (p > 0 && v % 2 === 0) { g.fillStyle = "#9b958a"; g.fillRect(x - 3, y + 18, 22, 2); } }
        if (plantas === 0) { g.fillStyle = "#6f6a60"; g.fillRect(52, cv.height - 30, 24, 30); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.userData.detalle = true; return t; };
      const techo = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
      for (const n of [...new Set(paredes.map(t => t.plantas))]) {
        const fm = new THREE.MeshStandardMaterial({ color: "#ffffff", map: fachada(n), roughness: 0.9 });
        malla(caja, [fm, fm, techo, techo, fm, fm], paredes.filter(t => t.plantas === n), (o, t) => { o.position.set(t.x, 0, t.z); o.rotation.set(0, 0, 0); o.scale.set(t.w, t.h, t.d); });
      }
      malla(new THREE.CylinderGeometry(0.01, 0.72, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, 0.25, 0), blanco(), tejados, (o, t) => { o.position.set(t.x, t.h, t.z); o.rotation.set(0, 0, 0); o.scale.set(t.w, Math.min(t.w, t.d) * 0.55, t.d); });
      malla(caja, new THREE.MeshStandardMaterial({ color: "#d9d2c4", roughness: 0.95 }), terrados, (o, t) => { o.position.set(t.x, t.h, t.z); o.rotation.set(0, 0, 0); o.scale.set(t.w + 0.3, 0.6, t.d + 0.3); });
      malla(caja, new THREE.MeshStandardMaterial({ color: "#e2d3b4", roughness: 0.9 }), torres, (o, t) => { o.position.set(t.x, 0, t.z); o.scale.set(5, 30, 5); });
      malla(new THREE.ConeGeometry(3.6, 6, 4).rotateY(Math.PI / 4).translate(0, 3, 0), new THREE.MeshStandardMaterial({ color: "#4f7aa8", roughness: 0.5 }), torres, (o, t) => { o.position.set(t.x, 30, t.z); o.scale.set(1, 1, 1); });   // cúpula de teja azul
    }
    // 7. tráfico en las carreteras de fuera: coches y alguna furgoneta que van y vienen (se mueven con «▶», como los del pueblo)
    {
      const RUTAS = CARRETERAS.map(([x1, z1, x2, z2, an = 10]) => { const L = Math.hypot(x2 - x1, z2 - z1); return { x1, z1, dx: (x2 - x1) / L, dz: (z2 - z1) / L, L, carril: an > 12 ? 5.5 : 2.3 }; });
      const total = ligero ? 30 : 110, largo = RUTAS.reduce((s, r) => s + r.L, 0), COCHE = ["#d8d8d4", "#2c3e50", "#a93226", "#f4f1ea", "#5d6d7e", "#1f2a33", "#b7950b", "#7f8c8d", "#2e6b4f"];
      const coches = [];
      RUTAS.forEach(r => { const n = Math.max(2, Math.round(total * r.L / largo)); for (let i = 0; i < n; i++) coches.push({ r, s: azar() * r.L, v: entre(11, 17), sentido: i % 2 ? 1 : -1, furgo: azar() < 0.15, c: COCHE[Math.floor(azar() * COCHE.length)] }); });
      const cuerpo = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.8, 4.3), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, metalness: 0.2 }), coches.length);
      const cabina = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.65, 2.3), new THREE.MeshStandardMaterial({ color: "#26333c", roughness: 0.2, metalness: 0.3 }), coches.length);
      coches.forEach((c, i) => cuerpo.setColorAt(i, new THREE.Color(c.c)));
      for (const m of [cuerpo, cabina]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; escena.add(m); }
      const o = new THREE.Object3D();
      moverFuera = dt => {
        coches.forEach((c, i) => {
          c.s += c.v * dt; if (c.s > c.r.L) c.s -= c.r.L;
          const r = c.r, s = c.sentido > 0 ? c.s : r.L - c.s, ry = Math.atan2(r.dx * c.sentido, r.dz * c.sentido);
          const x = r.x1 + r.dx * s - r.dz * r.carril * c.sentido, z = r.z1 + r.dz * s + r.dx * r.carril * c.sentido;
          o.position.set(x, c.furgo ? 0.9 : 0.6, z); o.rotation.set(0, ry, 0); o.scale.set(1, c.furgo ? 2.2 : 1, c.furgo ? 1.2 : 1); o.updateMatrix(); cuerpo.setMatrixAt(i, o.matrix);
          o.position.set(x - Math.sin(ry) * 0.3, c.furgo ? 2.4 : 1.32, z - Math.cos(ry) * 0.3); o.scale.set(1, c.furgo ? 0.01 : 1, 1); o.updateMatrix(); cabina.setMatrixAt(i, o.matrix);
        });
        cuerpo.instanceMatrix.needsUpdate = true; cabina.instanceMatrix.needsUpdate = true;
      };
      moverFuera(0);
    }
    // 8. coherencia del mapa (03/12, Jordi: «sale todo huerta»). L'Horta Nord, de la costa a la sierra:
    //    huerta junto al pueblo y hacia el mar; la autovía y un polígono junto a ella; un barranco seco que baja de la sierra;
    //    hacia el noroeste, el secano (olivos y algarrobos) y el pinar al pie de la Calderona; al sur, València en el horizonte.
    {
      // un sector de anillo con el borde de dentro difuminado (transparencia por vértice) y la textura repetida en coordenadas del mundo
      const sector = (r0, r1, tex, y) => {
        const pos = [], uv = [], col = [], idx = [], na = 80, radios = [r0, r0 + 140, (r0 + r1) / 2, r1];
        for (let i = 0; i <= na; i++) { const a = ZONA.a0 - 0.08 + (ZONA.a1 - ZONA.a0 + 0.16) * i / na;
          radios.forEach((r, k) => { const x = PAISAJE.cx + Math.cos(a) * r, z = PAISAJE.cz + Math.sin(a) * r; pos.push(x, y, z); uv.push(x / 480, -z / 480);
            const borde = Math.min(1, Math.min(i, na - i) / 6); col.push(1, 1, 1, (k === 0 ? 0 : 1) * borde); });
          if (i < na) for (let k = 0; k < 3; k++) { const a0 = i * 4 + k, b0 = a0 + 4; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); } }   // cara hacia arriba
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, roughness: 1 })); m.receiveShadow = true; m.renderOrder = 1; escena.add(m); return m;
      };
      const lienzoZona = (fondo, cols, puntos) => { const N = ligero ? 256 : 512, cv = document.createElement("canvas"); cv.width = cv.height = N; const g = cv.getContext("2d"); g.fillStyle = fondo; g.fillRect(0, 0, N, N);
        for (let i = 0; i < 260; i++) { g.fillStyle = cols[Math.floor(azar() * cols.length)]; const w = 20 + azar() * 70, h = 14 + azar() * 40; g.globalAlpha = 0.55; g.fillRect(azar() * N, azar() * N, w * N / 512, h * N / 512); }
        g.globalAlpha = 1; g.fillStyle = puntos; for (let i = 0; i < (ligero ? 1200 : 4000); i++) { g.beginPath(); g.arc(azar() * N, azar() * N, (1 + azar() * 1.8) * N / 512, 0, 7); g.fill(); }
        const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.detalle = true; return t; };
      sector(ZONA.secano, ZONA.pinar + 120, lienzoZona("#c4b386", ["#b9a676", "#cdbd92", "#a99a6c", "#bfae7c", "#d3c49c"], "rgba(88,104,70,0.55)"), 0.02);   // secano
      sector(ZONA.pinar, 2900, lienzoZona("#5d7446", ["#506a3c", "#667d4b", "#4a6138", "#72845a", "#8b8a64"], "rgba(40,58,32,0.7)"), 0.04);                    // pinar
      // olivos y algarrobos en el secano; pinos en el pinar (cada uno, una malla)
      const olivos = [], pinos = [], o = new THREE.Object3D();
      for (let i = 0; i < (ligero ? 1500 : 5000); i++) { const a = ZONA.a0 + (ZONA.a1 - ZONA.a0) * azar(), r = ZONA.secano + 120 + (ZONA.pinar - ZONA.secano - 120) * azar(), x = PAISAJE.cx + Math.cos(a) * r, z = PAISAJE.cz + Math.sin(a) * r;
        if (!VECINOS.some(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) < vr + 40) && !CARRETERAS.some(c => cerca(c, x, z, 14))) olivos.push([x, z, entre(0.7, 1.2)]); }
      for (let i = 0; i < (ligero ? 1500 : 6000); i++) { const a = ZONA.a0 + (ZONA.a1 - ZONA.a0) * azar(), r = ZONA.pinar + 60 + 700 * azar(); pinos.push([PAISAJE.cx + Math.cos(a) * r, PAISAJE.cz + Math.sin(a) * r, entre(0.8, 1.4)]); }
      const ponTodos = (geo, color, lista) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true }), Math.max(1, lista.length)); lista.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.set(0, s * 9, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = lista.length; escena.add(m); };
      ponTodos(new THREE.IcosahedronGeometry(2.1, 0).scale(1.1, 0.7, 1.1).translate(0, 2.0, 0), "#7d8a63", olivos);
      ponTodos(mergeGeometries([new THREE.CylinderGeometry(0.25, 0.35, 5, 5).toNonIndexed().translate(0, 2.5, 0), new THREE.IcosahedronGeometry(3.4, 0).scale(1.2, 0.55, 1.2).translate(0, 6, 0)]), "#3f5a33", pinos);
      // el barranco: cauce seco de grava, con cañas en las orillas
      const cauce = [], cañas = [];
      for (let x = -2600; x <= PAISAJE.mar; x += 25) cauce.push([x, ZONA.barranco(x)]);
      for (let i = 0; i < cauce.length - 1; i++) { const [x1, z1] = cauce[i], [x2, z2] = cauce[i + 1], L = Math.hypot(x2 - x1, z2 - z1), m = new THREE.Mesh(new THREE.PlaneGeometry(L + 2, 26), new THREE.MeshStandardMaterial({ color: "#cbbf9f", roughness: 1 }));
        m.rotation.set(-Math.PI / 2, 0, -Math.atan2(z2 - z1, x2 - x1)); m.position.set((x1 + x2) / 2, 0.09, (z1 + z2) / 2); m.receiveShadow = true; escena.add(m);
        for (let k = 0; k < L; k += 7) for (const lado of [-1, 1]) { const t = k / L, nx = -(z2 - z1) / L, nz = (x2 - x1) / L; cañas.push([x1 + (x2 - x1) * t + nx * 14 * lado + entre(-1.5, 1.5), z1 + (z2 - z1) * t + nz * 14 * lado + entre(-1.5, 1.5), entre(0.7, 1.3)]); } }
      ponTodos(new THREE.ConeGeometry(1.6, 4.5, 5).translate(0, 2.25, 0), "#8a9a55", cañas);
      // el polígono junto a la autovía: naves grises y blancas
      const naves = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) naves.push({ x: ZONA.poligono[0] + 22 + i * 46, z: ZONA.poligono[1] + 28 + j * 64, w: 36 + azar() * 6, h: 9 + azar() * 4, d: 42 + azar() * 10, c: ["#e7e5df", "#c9ccce", "#d8d4c8", "#b9bec2"][Math.floor(azar() * 4)] });
      plano(ZONA.poligono[2], ZONA.poligono[3], ZONA.poligono[0] + ZONA.poligono[2] / 2, ZONA.poligono[1] + ZONA.poligono[3] / 2, 0.1, "#8e8f8d");
      const caja = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mN = new THREE.InstancedMesh(caja, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 }), naves.length);
      naves.forEach((n, i) => { o.position.set(n.x, 0, n.z); o.rotation.set(0, 0, 0); o.scale.set(n.w, n.h, n.d); o.updateMatrix(); mN.setMatrixAt(i, o.matrix); mN.setColorAt(i, new THREE.Color(n.c)); }); mN.receiveShadow = true; escena.add(mN);
      // València, al sur, en el horizonte: torres que la niebla deja en silueta
      const torres = [];
      for (let i = 0; i < (ligero ? 60 : 160); i++) { const x = entre(-1100, 1300), z = entre(2650, 3150), h = 18 + Math.pow(azar(), 2) * 85; torres.push({ x, z, w: entre(18, 34), h, d: entre(18, 34), c: ["#e9e4da", "#d7d3cb", "#cfc8bb", "#e2dccf"][Math.floor(azar() * 4)] }); }
      const mT = new THREE.InstancedMesh(caja, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }), torres.length);
      torres.forEach((n, i) => { o.position.set(n.x, 0, n.z); o.rotation.set(0, 0, 0); o.scale.set(n.w, n.h, n.d); o.updateMatrix(); mT.setMatrixAt(i, o.matrix); mT.setColorAt(i, new THREE.Color(n.c)); }); escena.add(mT);
    }
    // 9. el borde del pueblo (03/12, Jordi: «la transición entre huerta y ciudad sale gris»): una franja de hierba con una fila
    //    de árboles al norte del casco y alrededor del polígono, para que el suelo urbano no acabe en un corte contra la huerta
    {
      const borde = [[-226, -113, 346, -113], [207, -126, 389, -126], [389, -126, 389, 72], [-226, -113, -226, -127]];
      const arboles = [], o = new THREE.Object3D();
      for (const [x1, z1, x2, z2] of borde) { const L = Math.hypot(x2 - x1, z2 - z1), vert = x1 === x2;
        plano(vert ? 10 : L + 10, vert ? L + 10 : 10, (x1 + x2) / 2, (z1 + z2) / 2, 0.05, "#97ab66");
        for (let k = 4; k < L; k += 9) arboles.push([x1 + (x2 - x1) * k / L, z1 + (z2 - z1) * k / L, entre(0.85, 1.15)]); }
      const tronco = new THREE.CylinderGeometry(0.22, 0.3, 3.2, 6).translate(0, 1.6, 0), copa = new THREE.IcosahedronGeometry(2.6, 1).scale(1, 0.95, 1).translate(0, 4.6, 0);
      for (const [geo, color] of [[tronco, "#6b5440"], [copa, "#5f8a44"]]) { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), arboles.length);
        arboles.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.set(0, s * 5, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.receiveShadow = true; escena.add(m); }
    }
    // 5. la sierra: tres capas de montañas, cada una más lejana, más alta y más azul (la Calderona, al noroeste)
    const capa = (R0, alto, color, desde, hasta, sem) => {
      const n = 180, pos = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, ang = desde + (hasta - desde) * t, c = Math.cos(ang), s = Math.sin(ang);
        const h = alto * Math.pow(Math.sin(Math.PI * t), 0.5) * Math.max(0.15, 0.6 + 0.22 * Math.sin(t * 23 + sem) + 0.14 * Math.sin(t * 57 + 2 * sem) + 0.08 * Math.sin(t * 131 + sem) + 0.06 * azar());
        for (const [r, y] of [[R0 - 260, -2], [R0, h], [R0 + 320, -2]]) pos.push(PAISAJE.cx + c * r, y, PAISAJE.cz + s * r);
        if (i < n) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, side: THREE.DoubleSide })); escena.add(m);
    };
    const gr = Math.PI / 180;
    capa(2050, 150, "#6f8063", 195 * gr, 285 * gr, 1.3);
    capa(2380, 330, "#71838f", 185 * gr, 300 * gr, 4.1);
    capa(2720, 470, "#8193a6", 200 * gr, 280 * gr, 7.7);
  }

  // ---------------- edificios para la realidad social
  const fijo = (w, h, d, x, y, z, datos) => conMarco(0, 0, 0, () => golpe(w, h, d, x, y, z, datos));
  conMarco(-12, -27, 0, () => {   // Càritas parroquial, junto a la iglesia: reparto de alimentos
    B("fachada|#e9dcc0", 6, 4.5, 6, 0, 2.25, -3); B("teja|#b8653e", 6.6, 0.3, 6.6, 0, 4.65, -3); B("madera|#4a3526", 1.6, 2.4, 0.1, 0, 1.2, 0.05, 0, 0, false);
    const c = cartel("CÀRITAS · REPARTIMENT D'ALIMENTS", 5.2, 0.5, { fondo: "#8a1f2b", tinta: "#fff", fuente: "600 34px Arial" }); c.applyMatrix4(marco); c.position.y = 3.3; c.position.z += 0.08; escena.add(c);
  });
  fijo(6, 4.5, 6, -12, 2.25, -30, { tipo: "social", id: "caritas", nombre: "Càritas · reparto de alimentos" });
  conMarco(116, -34, 0, () => {   // Espai LABORA: la oficina de empleo
    B("fachada|#f2f2ee", 16, 6, 10, 0, 3, -5); B("vidrio|#5d7d8f", 12, 2.2, 0.08, 0, 1.4, 0.04, 0, 0, false); B("metal|#3a6ea5", 16.2, 0.6, 0.3, 0, 5.4, 0.1, 0, 0, false);
    const c = cartel("ESPAI LABORA · OCUPACIÓ", 8, 0.7, { fondo: "#3a6ea5", tinta: "#fff", fuente: "600 38px Arial" }); c.applyMatrix4(marco); c.position.add(new THREE.Vector3(0, 4.3, 0.12).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(marco))); escena.add(c);
  });
  fijo(16, 6, 10, 116, 3, -39, { tipo: "social", id: "labora", nombre: "Espai LABORA · oficina de empleo" });
  conMarco(0, 0, 0, () => { B("tierra|#b49272", 15, 0.1, 15, 197.5, 0.12, -63.5, 0, 0, false); for (const [w, d, x, z] of [[15, 0.1, 197.5, -56], [0.1, 15, 190, -63.5], [0.1, 15, 205, -63.5]]) B("metal|#9aa0a3", w, 1.8, d, x, 0.9, z, 0, 0, false); });
  const obra = new THREE.Group(); escena.add(obra); obra.visible = false;
  { const add = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; obra.add(m); return m; };
    add(0.8, 34, 0.8, 201, 17, -66, "metal|#e0a63a"); add(26, 0.7, 0.7, 194, 33.5, -66, "metal|#e0a63a"); add(2, 1.4, 1.2, 205, 32.5, -66, "metal|#7d878c");
    for (let p = 0; p < 3; p++) { add(11, 0.3, 10, 196, 3 * p + 3, -62, "hormigon|#c9c3b6"); for (const [dx, dz] of [[-5, -4.5], [5, -4.5], [-5, 4.5], [5, 4.5]]) add(0.4, 3, 0.4, 196 + dx, 3 * p + 1.5, -62 + dz, "hormigon|#bdb6a7"); } }
  const solarVenta = cartel("ES VEN SOLAR", 4, 1, { fondo: "#f2d24b", tinta: "#1c1c1c", fuente: "bold 52px Arial" }); solarVenta.position.set(197.5, 2.6, -55.9); escena.add(solarVenta);
  fijo(15, 6, 15, 197.5, 3, -63.5, { tipo: "social", id: "obra", nombre: "Solar de la calle Blasco Ibáñez" });

  // ---------------- estación de clima (decisión de Jordi, 30/11): caseta, mástil con anemómetro, garita meteorológica y placa
  const estacionClima = new THREE.Vector3(110, 0, -133);
  conMarco(110, -127, 0, () => {
    B("hierba|#9fb06c", 16, 0.06, 14, 0, 0.08, -6, 0, 0, false);
    for (const [w, d, x, z] of [[16, 0.08, 0, 1], [16, 0.08, 0, -13], [0.08, 14, -8, -6], [0.08, 14, 8, -6]]) B("metal|#9aa0a3", w, 1.4, d, x, 0.7, z, 0, 0, false);
    B("fachada|#f2f2ee", 5, 3.2, 4, -4, 1.6, -8); B("hormigon|#d8d4cc", 5.4, 0.25, 4.4, -4, 3.3, -8); B("madera|#4a3526", 1, 2.1, 0.08, -4, 1.05, -5.96, 0, 0, false); B("vidrio|#2f3d47", 1.4, 0.9, 0.06, -2.6, 2.0, -5.97, 0, 0, false);
    B("metal|#24303c", 2.4, 0.06, 1.4, -4, 3.7, -8, -0.5);   // placa solar en el tejado
    B("metal|#c9ced2", 0.18, 12, 0.18, 4, 6, -9);             // mástil
    B("metal|#c9ced2", 1.6, 0.06, 0.06, 4, 12, -9, 0, 0, false); for (const dx of [-0.8, 0.8]) B("metal|#e8e8e8", 0.25, 0.25, 0.25, 4 + dx, 12.1, -9, 0, 0, false);   // anemómetro
    B("metal|#e0a63a", 0.05, 0.5, 0.5, 4.4, 11.4, -9, 0, 0, false);   // veleta
    for (const [x, z] of [[1.4, -4.6], [2.6, -4.6], [1.4, -3.4], [2.6, -3.4]]) B("madera|#efefe8", 0.08, 1.2, 0.08, x, 0.6, z, 0, 0, false);
    B("persiana|#f6f6f2", 1.4, 0.8, 1.4, 2, 1.6, -4); B("madera|#f6f6f2", 1.6, 0.08, 1.6, 2, 2.05, -4, 0, 0, false);   // garita meteorológica
    B("metal|#9aa0a3", 0.3, 0.8, 0.3, -1, 0.4, -2, 0, 0, false);   // pluviómetro
    golpe(16, 6, 14, 0, 3, -6, { tipo: "clima", nombre: "Estació de clima" });
  });
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.6), new THREE.MeshStandardMaterial({ map: texto("ESTACIÓ DE CLIMA", { fondo: "#2b6e8f", tinta: "#ffffff", fuente: "600 38px Arial" }), roughness: 0.6 })); c.position.set(106, 2.6, -132.9); escena.add(c); }

  // ---------------- los locales pequeños, cada uno en su calle
  const usados = new Set();
  function sitioEn(calleNombre, i, n) {
    const es = (EDIF[calleNombre] || []).filter(e => !usados.has(e));
    if (!es.length) return null;
    const e = es[Math.min(es.length - 1, Math.floor((i + 0.5) * es.length / n))]; usados.add(e); return e;
  }
  const porCalle = {};
  for (const e of empresas) { if (!ROTULO[e.id] || LOCALES.has(e.id) || ["bar_estacion", "super"].includes(e.id)) continue; const c = e.calle === "Av. del Polígon" && !["bar1", "bar_almuerzos", "com_ferreteria"].includes(e.id) ? null : e.calle; if (c) (porCalle[c] ||= []).push(e); }
  for (const [c, es] of Object.entries(porCalle)) {
    const extra = ["C/ Major", "C/ Nova", "Av. de l'Horta", "C/ de València"].includes(c) ? 1 : 0;
    const n = es.length + extra;
    es.forEach((e, i) => { const ed = sitioEn(c, i, n); if (!ed) return; conMarco(0, 0, 0, () => { marco = ed.marco; local(e.id, ed, { ancho: Math.min(ed.ancho - 1.2, e.id.startsWith("bar") ? 6 : 4.2), terraza: e.id === "bar2" || e.id === "bar_horchateria" || e.id === "bar_tapas" }); }); });
    if (extra) { const ed = sitioEn(c, n - 1, n); if (ed) conMarco(0, 0, 0, () => { marco = ed.marco; local(null, ed, { ancho: Math.min(ed.ancho - 1.2, 4.2) }); }); }
  }
  // la cafetería de la estación
  conMarco(31, 68, 0, () => { const r = cartel("Cafeteria", 4, 0.5, { fondo: "#2f5a45" }); r.applyMatrix4(marco); r.position.y = 4.2; escena.add(r); LOCALES.set("bar_estacion", { id: "bar_estacion", grupo: r, abierto: r, cerrado: null, pos: new THREE.Vector3(31, 9, 64) }); });

  // coches aparcados por las calles del casco y del ensanche
  for (let i = 0; i < 26; i++) { const x = elige([-120.5, -69.5, 101, 161]) + 2.0, z = entre(-100, 45); coche(x, z, 0); }
  for (let i = 0; i < 20; i++) { const z = elige([-50, 10, 62]) + 3.4, x = entre(45, 205); coche(x, z, Math.PI / 2); }
  // (08/12) la gente quieta de las aceras la sustituyen los vecinos que van y vienen («vecinos por la calle», más abajo)

  // ---------------------------------------------------------------- juntar la geometría
  construirArboles(); construirGenteYCoches();
  // detalle de cerca: macetas en los balcones (solo se ven al acercar la cámara) y contenedores en la calle
  const detalleCerca = new THREE.Group(); escena.add(detalleCerca);
  if (macetas.length) {
    const tiesto = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 8), M("barro|#b5653d"), macetas.length), planta = new THREE.InstancedMesh(copaGeo(0.26, 0), M("hoja|#ffffff"), macetas.length), o = new THREE.Object3D();
    macetas.forEach(([x, y, z, r], i) => { o.position.set(x, y + 0.14, z); o.rotation.set(0, r * 6, 0); o.scale.setScalar(0.8 + r * 0.5); o.updateMatrix(); tiesto.setMatrixAt(i, o.matrix);
      o.position.y = y + 0.42 + r * 0.1; o.updateMatrix(); planta.setMatrixAt(i, o.matrix); planta.setColorAt(i, new THREE.Color(["#4f7f3a", "#6a9a40", "#3e6a30", "#c0466a", "#d9a13a"][Math.floor(r * 5)])); });
    for (const m of [tiesto, planta]) { m.castShadow = false; m.receiveShadow = true; detalleCerca.add(m); }
  }
  if (contenedores.length) {
    const cont = instancias(new THREE.BoxGeometry(1.5, 1.35, 1.2), M("contenedor|#ffffff"), contenedores.map(c => ({ x: c.x, y: 0.8, z: c.z, c: c.c })));
    instancias(new THREE.BoxGeometry(1.55, 0.12, 1.25), M("contenedor|#3a3d42"), contenedores.map(c => ({ x: c.x, y: 1.53, z: c.z })), false);
  }
  for (const [k, geos] of lotes) {
    const sombra = !k.endsWith("#s"), clave = k.split("@")[0];
    for (const g of geos) { if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
    const tipoJ = clave.split("|")[0], envejece = VEJEZ.has(tipoJ);
    if (envejece) for (const g of geos) tonoPieza(g, tipoJ);
    const geoJ = mergeGeometries(geos, false); if (DIBUJO[tipoJ]) uvMundo(geoJ, tipoJ);
    const m = new THREE.Mesh(geoJ, envejece ? matVC(clave) : M(clave)); m.castShadow = sombra && !/^(asfalto|acera|plaza|hierba|tierra|balasto|via|pista|agua)/.test(clave); m.receiveShadow = true; escena.add(m);
  }
  // farolas (la cabeza se enciende de noche)
  const matFarol = new THREE.MeshStandardMaterial({ color: "#f3e6c4", roughness: 0.4, emissive: "#000000" });
  instancias(new THREE.CylinderGeometry(0.09, 0.13, 1, 6), M("metal|#2c3134"), farolas.map(([x, z]) => ({ x, y: 2.3, z, sy: 4.6 })), false);
  instancias(new THREE.SphereGeometry(0.32, 10, 8), matFarol, farolas.map(([x, z]) => ({ x, y: 4.7, z })), false);

  // ---------------------------------------------------------------- vida: coches que circulan, el tren y gente que pasea
  const RUTAS = [[31, -120, 31, 68, 2.6], [23, 10, 380, 10, 2.2], [-176, 16.5, 25, 16.5, 1.8], [23, -50, 217, -50, 2.0], [101, -120, 101, 68, 2.0], [161, -120, 161, 68, 2.0], [23, 62, 217, 62, 2.0], [-120.5, -116, -120.5, 56, 1.4]]
    .map(([x1, z1, x2, z2, carril]) => { const L = Math.hypot(x2 - x1, z2 - z1); return { x1, z1, dx: (x2 - x1) / L, dz: (z2 - z1) / L, L, carril }; });
  const moviles = []; for (let i = 0; i < (ligero ? 16 : 30); i++) { const r = RUTAS[i % RUTAS.length]; moviles.push({ r, s: azar() * r.L, sentido: azar() < 0.5 ? 1 : -1, v: entre(7, 11), c: elige(["#c7ccd1", "#2b2f36", "#9b2d2d", "#f2f2ef", "#355a8a", "#6f7a5c", "#d8d4c8", "#c9a227"]) }); }
  const mkInst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; escena.add(m); return m; };
  const cBody = mkInst(new THREE.BoxGeometry(1.8, 0.75, 4.2), M("coche|#ffffff"), moviles.length), cCab = mkInst(new THREE.BoxGeometry(1.6, 0.6, 2.2), M("coche|#ffffff"), moviles.length), cVid = mkInst(new THREE.BoxGeometry(1.64, 0.42, 2.0), M("vidrio|#22303a"), moviles.length);
  const cLuz = mkInst(new THREE.BoxGeometry(1.5, 0.14, 0.05), new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#000000" }), moviles.length);
  moviles.forEach((c, i) => { cBody.setColorAt(i, new THREE.Color(c.c)); cCab.setColorAt(i, new THREE.Color(c.c)); });
  const mPaseo = crearMultitud(paseantes.length, true); let nPaseo = paseantes.length;
  paseantes.forEach((p, i) => { p.a = aspecto(); p.v *= p.a.v * (p.a.edad === "nino" ? 0.9 : 1); p.paso = rG() * 6; mPaseo.vestir(i, p.a); });
  const ob = new THREE.Object3D();
  function moverVida(dt, t) {
    moverFuera(dt);
    moviles.forEach((c, i) => {
      c.s += c.v * dt; if (c.s > c.r.L) c.s -= c.r.L;
      const s = c.sentido > 0 ? c.s : c.r.L - c.s, px = c.r.x1 + c.r.dx * s, pz = c.r.z1 + c.r.dz * s, ox = -c.r.dz * c.r.carril * c.sentido, oz = c.r.dx * c.r.carril * c.sentido;
      const ry = Math.atan2(c.r.dx * c.sentido, c.r.dz * c.sentido);
      const put = (m, y, fwd) => { ob.position.set(px + ox + Math.sin(ry) * fwd, y, pz + oz + Math.cos(ry) * fwd); ob.rotation.set(0, ry, 0); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); };
      put(cBody, 0.62, 0); put(cCab, 1.28, -0.2); put(cVid, 1.28, -0.2); put(cLuz, 0.75, 2.12);
    });
    for (const m of [cBody, cCab, cVid, cLuz]) m.instanceMatrix.needsUpdate = true;
    paseantes.forEach((p, i) => {
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
      if (d < 0.3) { p.tx = entre(-17, 20); p.tz = entre(-23, 10); if (Math.hypot(p.tx, p.tz + 4) < 4) p.tx += 6; } else { p.x += dx / d * p.v * dt; p.z += dz / d * p.v * dt; }
      const anda = d < 0.3 ? 0 : 1; p.paso += dt * p.v * 5.2 / p.a.s * anda;
      mPaseo.poner(i, { x: p.x, z: p.z, ry: Math.atan2(dx, dz), a: p.a, paso: p.paso, anda });
    });
    mPaseo.fin(Math.min(paseantes.length, nPaseo), !moverVida.vestidos); moverVida.vestidos = true;
    // el tren: entra, para 10 s en la estación, sale; un ciclo cada 70 s
    const c = (t / 1000 + 15) % 70, suave = x => x * x * (3 - 2 * x);
    tren.position.x = c < 12 ? -460 + (46 + 460) * suave(c / 12) : c < 22 ? 46 : c < 34 ? 46 + 560 * suave((c - 22) / 12) ** 1.6 : -460;
    tren.visible = c < 34;
  }
  moverVida(0, 0);

  // ---------------------------------------------------------------- la realidad social en la calle
  // Cada año, según el motor: cola en Càritas y personas pidiendo (pobreza), cola en LABORA (paro), concentraciones
  // con pancarta (despidos, salarios congelados, caída del salario real), ventanas apagadas (pobreza energética), grúa (obra).
  const MAXF = 260, mSocial = crearMultitud(MAXF, false);
  const extrasSociales = new THREE.Group(); escena.add(extrasSociales);
  let golpesSociales = [], social = null;
  const PUNTOS = {   // dónde se concentra la plantilla de cada empresa, y hacia dónde mira la pancarta
    fabrica: [303, -8, 0], logis: [355, -8, 0], bolleria: [262, 16, Math.PI], alu: [305, 16, Math.PI], constr: [350, 16, Math.PI], coop: [-110, 102, 0], resid: [76, -112, Math.PI], super: [37, 30, -Math.PI / 2], taller_chapa: [228, 16, Math.PI], plaza: [0, -13, 0] };
  const SITIOS_PIDE = [[38.2, 27, -Math.PI / 2], [2.6, -24.2, 0], [-19.6, 11.5, Math.PI / 2], [21.5, 66, -Math.PI / 2], [8, 19.7, Math.PI]];
  const ROPA = ["#3c5a8a", "#c9562f", "#e8e2d4", "#2a2a2a", "#7a9a5a", "#d9a13a", "#8a3b5b", "#5a6a7a", "#6b4a33"];
  function pancarta(texto, x, z, ry, ancho = 5) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; extrasSociales.add(g);
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(ancho, 0.9), new THREE.MeshStandardMaterial({ map: texto ? (() => { const c = document.createElement("canvas"); c.width = 640; c.height = 116; const k = c.getContext("2d"); k.fillStyle = "#f4f1e8"; k.fillRect(0, 0, 640, 116); k.strokeStyle = "#b1261f"; k.lineWidth = 8; k.strokeRect(4, 4, 632, 108); k.fillStyle = "#b1261f"; k.font = "900 54px Arial"; k.textAlign = "center"; k.textBaseline = "middle"; let s = 54; while (k.measureText(texto).width > 600 && s > 20) { s -= 2; k.font = `900 ${s}px Arial`; } k.fillText(typeof window !== "undefined" && window.__T ? window.__T(texto) : texto, 320, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() : null, side: THREE.DoubleSide, roughness: 0.9 }));
    tela.position.set(0, 2.25, 1.2); tela.castShadow = true; g.add(tela); rotulosMat.push(tela.material);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 5), M("madera|#6e4b30")); p.position.set(s * ancho / 2, 1.4, 1.2); g.add(p); }
  }
  function golpeSocial(x, z, w, d, datos) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d)); m.position.set(x, 1.2, z); m.updateMatrixWorld(true); m.userData = datos; golpes.push(m); golpesSociales.push(m); }
  function dibujarSocial(est) {
    const H = est.historia, r = H[H.length - 1], r0 = H[0], prev = H[H.length - 2] || r, hab = r.pueblo.habitantes;
    const lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
    const extraPobres = (r.renta.pobreza - r0.renta.pobreza) * hab;
    const nuevos = r.flujos ? r.flujos.despidosVecinos + (r.flujos.perdidosSMI || 0) : 0;
    social = { anio: r.anio, pobreza: r.renta.pobreza, pobreza0: r0.renta.pobreza, personasPobres: Math.round(r.renta.pobreza * hab), extraPobres: Math.round(extraPobres),
      colaCaritas: lim(7 + extraPobres / 6, 3, 36), piden: lim((r.renta.pobreza - 0.13) * 80, 0, SITIOS_PIDE.length),
      parados: r.pueblo.parados, nuevosParados: nuevos, colaLabora: lim(r.pueblo.parados / 15 + 1.5 * nuevos, 3, 40),
      energia: r.hogaresEnergiaMas10, energia0: r0.hogaresEnergiaMas10, apagadas: r.hogaresEnergiaMas10 > r0.hogaresEnergiaMas10 * 1.3,
      conflictos: [], obra: false };
    for (const id of ["fabrica", "logis", "bolleria", "alu", "constr", "coop", "resid", "super", "taller_chapa"]) {
      const x = r.empresas.find(e => e.id === id), xp = prev.empresas.find(e => e.id === id); if (!x || x.cerrada || !xp || r === prev) continue;
      const desp = xp.empleo - x.empleo;
      if (desp >= 3 && desp / xp.empleo >= 0.04) social.conflictos.push({ id, motivo: "despidos", despidos: Math.round(desp), n: lim(6 + desp * 1.2, 6, 34), texto: "NO ALS ACOMIADAMENTS" });
      else if (x.congelado) social.conflictos.push({ id, motivo: "congelacion", n: 9, texto: "CONVENI JA!" });
    }
    const real = r.salarioIdx / r.nivel, realAnt = prev.salarioIdx / prev.nivel, caida = 1 - real / realAnt;
    social.salarioReal = { caida };
    if (r !== prev && caida > 0.015) social.conflictos.push({ id: "plaza", motivo: "salario", caida, n: lim(12 + caida * 500, 12, 40), texto: "SALARIS DIGNES" });
    const xc = r.empresas.find(e => e.id === "constr"), xc0 = r0.empresas.find(e => e.id === "constr");
    social.obra = !!(xc && xc0 && xc.ventas / r.nivel >= xc0.ventas * 1.04); obra.visible = social.obra; solarVenta.visible = !social.obra;
    // colocar a la gente
    const figuras = []; let s = r.anio * 97;
    const az = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const fila = (x, z, dx, dz, n) => { for (let i = 0; i < n; i++) figuras.push({ x: x + dx * i * 0.95 + (az() - 0.5) * 0.3, z: z + dz * i * 0.95 + (az() - 0.5) * 0.3, ry: Math.atan2(-dx, -dz) + (az() - 0.5) * 0.6 }); };
    fila(-12, -26, 0, 1, social.colaCaritas);
    fila(116, -33.2, 1, 0, social.colaLabora);
    for (let i = 0; i < social.piden; i++) { const [x, z, ry] = SITIOS_PIDE[i]; figuras.push({ x, z, ry, sentado: true, c: "#5a5048" }); }
    for (const golpe of golpesSociales) golpes.splice(golpes.indexOf(golpe), 1); golpesSociales = [];
    extrasSociales.clear();
    for (const c of social.conflictos) {
      const [x, z, ry] = PUNTOS[c.id]; const fx = Math.sin(ry), fz = Math.cos(ry), lx = Math.cos(ry), lz = -Math.sin(ry);
      for (let i = 0; i < c.n; i++) { const a = (i % 6) - 2.5, b = Math.floor(i / 6); figuras.push({ x: x + lx * a * 0.9 - fx * b * 0.9 + (az() - 0.5) * 0.3, z: z + lz * a * 0.9 - fz * b * 0.9 + (az() - 0.5) * 0.3, ry: ry + (az() - 0.5) * 0.5, c: az() < 0.3 ? "#c8202a" : null }); }
      pancarta(c.texto, x, z, ry); golpeSocial(x, z, 7, 7, { tipo: "social", id: "conflicto-" + c.id, nombre: c.id === "plaza" ? "Concentración en la plaza" : "Concentración de la plantilla" });
    }
    for (let i = 0; i < social.piden; i++) { const [x, z] = SITIOS_PIDE[i]; golpeSocial(x, z, 1.6, 1.6, { tipo: "social", id: "pide", nombre: "Una persona pide en la calle" }); }
    golpeSocial(-12, -26 + social.colaCaritas * 0.47, 2, social.colaCaritas * 0.95 + 1, { tipo: "social", id: "caritas", nombre: `Cola en Càritas: ${social.colaCaritas} personas` });
    golpeSocial(116 + social.colaLabora * 0.47, -33.2, social.colaLabora * 0.95 + 1, 2, { tipo: "social", id: "labora", nombre: `Cola en LABORA: ${social.colaLabora} personas` });
    const n = Math.min(MAXF, figuras.length);
    figuras.slice(0, n).forEach((p, i) => {   // cada figura con su aspecto: la ropa de quien pide, más gastada; en la concentración, algún peto rojo
      const a = aspecto(az, { camisa: p.c || null }); if (p.sentado) { a.camisa = new THREE.Color(["#5a5048", "#6b5d4f", "#4a4640"][Math.floor(az() * 3)]); a.pantalon = new THREE.Color("#3d3a35"); a.manga = false; }
      mSocial.vestir(i, a); mSocial.poner(i, { x: p.x, z: p.z, ry: p.ry, a, sentado: p.sentado, brazo: p.c === "#c8202a" ? -2.6 : 0 });
    });
    mSocial.fin(n, true);
  }

  // ---------------------------------------------------------------- la vivienda en la calle (fase 3 del motor)
  // Carteles de «Es lloga» y «Es ven» (pisos en oferta), placas «VT» de pisos turísticos cerca de la estación con turistas
  // y maletas, la furgoneta de mudanzas delante de la casa de cada hogar que se muda o se va, la obra de la promoción y
  // sus pisos nuevos acabados, y el bloque de vivienda protegida si el pleno lo aprueba. Todo es ilustración de las cifras.
  const extrasViv = new THREE.Group(); escena.add(extrasViv);
  let golpesViv = [], vivienda = null, kDe = null;
  const hs = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; return (x >>> 0) / 4294967296; };
  const texCache = new Map();
  const matTexto = (t, o) => { const k = t + JSON.stringify(o); if (!texCache.has(k)) { const m = new THREE.MeshStandardMaterial({ map: texto(t, o), roughness: 0.6 }); texCache.set(k, m); rotulosMat.push(m); } return texCache.get(k); };
  const placa = (t, w, h, o) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), matTexto(t, o));
  const caja3 = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.castShadow = true; m.receiveShadow = true; return m; };
  function enFachada(ed, obj, x, y, z) { obj.quaternion.setFromRotationMatrix(ed.marco); obj.position.copy(new THREE.Vector3(x, y, z).applyMatrix4(ed.marco)); extrasViv.add(obj); return obj; }
  function golpeViv(ed, x, y, z, w, h, d, datos) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); enFachada(ed, m, x, y, z); extrasViv.remove(m); m.updateMatrixWorld(true); m.userData = datos; golpes.push(m); golpesViv.push(m); }
  const ESTACION = new THREE.Vector3(31, 0, 64);
  const cercaEstacion = VIVIENDAS.filter(v => v.ed && v.ed.marco).map(v => [v, Math.hypot(v.pos.x - ESTACION.x, v.pos.z - ESTACION.z)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  // un bloque de pisos que se puede encender y apagar (la obra nueva y la vivienda protegida)
  function texVentanas(color, pisos, cols) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const k = c.getContext("2d");
    k.fillStyle = color; k.fillRect(0, 0, 256, 256);
    const hP = 256 / pisos, wC = 256 / cols;
    for (let p = 0; p < pisos - 1; p++) for (let q = 0; q < cols; q++) { k.fillStyle = "#33414c"; k.fillRect(q * wC + wC * 0.2, p * hP + hP * 0.18, wC * 0.6, hP * 0.55); k.fillStyle = "#e6e1d6"; k.fillRect(q * wC + wC * 0.1, p * hP + hP * 0.78, wC * 0.8, hP * 0.08); }
    k.fillStyle = "#5a4a3a"; k.fillRect(110, 256 - hP * 0.8, 36, hP * 0.8);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function bloque(ancho, pisos, fondo, color) {
    const g = new THREE.Group(), alto = pisos * 3 + 1, cols = Math.round(ancho / 3.2);
    const fr = new THREE.MeshStandardMaterial({ map: texVentanas(color, pisos, cols), roughness: 0.85 }), lat = M("fachada|" + color);
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), [lat, lat, M("hormigon|#d9d3c6"), lat, fr, lat]);
    cuerpo.position.set(0, alto / 2, -fondo / 2); cuerpo.castShadow = cuerpo.receiveShadow = true; g.add(cuerpo);
    for (let p = 1; p < pisos; p++) { const b = caja3(ancho + 0.3, 0.16, 1.1, "hormigon|#e4ddcf"); b.position.set(0, p * 3 + 1, 0.55); g.add(b); }
    g.userData.alto = alto; return g;
  }
  // los pisos nuevos de la promoción, en el solar de la obra
  const pisosNous = bloque(14, 5, 13, "#efe6d6"); pisosNous.position.set(197.5, 0.1, -57); pisosNous.visible = false; escena.add(pisosNous);
  { const c = placa("PISOS NOUS · VENDA", 7, 1.1, { fondo: "#1f4e79", tinta: "#ffffff", fuente: "bold 44px Arial" }); c.position.set(0, pisosNous.userData.alto - 1.4, 0.05); pisosNous.add(c); }
  // la vivienda protegida, al norte del ensanche (suelo que cede el ayuntamiento)
  const protegida = new THREE.Group(); protegida.position.set(165, 0, -121.5); protegida.visible = false; escena.add(protegida);
  const protAcabada = bloque(30, 5, 14, "#e9dfc9"); protegida.add(protAcabada);
  { const c = placa("HABITATGE PROTEGIT · LLOGUER ASSEQUIBLE", 14, 1.0, { fondo: "#2b7a6f", tinta: "#ffffff", fuente: "600 36px Arial", ancho: 1024, alto: 72 }); c.position.set(0, protAcabada.userData.alto - 1.2, 0.08); protAcabada.add(c); }
  const protObra = new THREE.Group(); protegida.add(protObra);
  { for (let p = 0; p < 2; p++) { const l = caja3(30, 0.3, 14, "hormigon|#c9c3b6"); l.position.set(0, 3 * p + 3, -7); protObra.add(l); for (const dx of [-14, -7, 0, 7, 14]) for (const dz of [-1, -13]) { const pl = caja3(0.4, 3, 0.4, "hormigon|#bdb6a7"); pl.position.set(dx, 3 * p + 1.5, dz); protObra.add(pl); } }
    const v = caja3(31, 1.8, 0.1, "metal|#9aa0a3"); v.position.set(0, 0.9, 0.5); protObra.add(v);
    const c = placa("HABITATGE PROTEGIT · EN OBRES", 8, 0.8, { fondo: "#2b7a6f", tinta: "#ffffff", fuente: "600 36px Arial" }); c.position.set(0, 1.0, 0.6); protObra.add(c); }
  const mTur = crearMultitud(16, false); let nTur = 0, semTur = 1;
  const rTur = () => { semTur = (semTur * 16807) % 2147483647; return (semTur - 1) / 2147483646; };
  function turista(x, z, ry) {   // una persona con maleta de ruedas
    if (nTur >= 16) return;
    const a = aspecto(rTur, { edad: "adulto" }); mTur.vestir(nTur, a); mTur.poner(nTur, { x, z, ry, a, brazo: -0.35 }); nTur++;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const ma = caja3(0.4, 0.6, 0.25, "metal|" + ["#2f6db0", "#c8202a", "#2a2a2a", "#d9a13a"][Math.floor(rTur() * 4)]); ma.position.set(-0.42 * a.s, 0.35, -0.35);
    const asa = caja3(0.03, 0.6, 0.03, "metal|#9aa0a3"); asa.position.set(-0.42 * a.s, 0.85, -0.3); asa.rotation.x = 0.35;
    g.add(ma, asa); extrasViv.add(g);
  }
  function furgoneta(ed) {   // furgoneta de mudanzas delante de la casa, con cajas en la acera
    const g = new THREE.Group();
    const caja = caja3(4.2, 2.5, 2.1, "tren|#f2f2ef"); caja.position.set(-0.6, 1.65, 0); const cab = caja3(1.4, 1.8, 2.0, "tren|#f2f2ef"); cab.position.set(2.2, 1.3, 0);
    const luna = caja3(0.05, 0.8, 1.8, "vidrioL|#2a3640"); luna.position.set(2.92, 1.7, 0);
    const banda = caja3(4.22, 0.35, 2.12, "tren|#e08a2c"); banda.position.set(-0.6, 1.0, 0);
    for (const [x, z] of [[-2, -1.05], [-2, 1.05], [2, -1.05], [2, 1.05]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 10), M("caucho|#222")); r.rotation.x = Math.PI / 2; r.position.set(x, 0.38, z); g.add(r); }
    const rot = placa("MUDANCES", 3.6, 0.6, { fondo: "#f2f2ef", tinta: "#c8562a", fuente: "900 48px Arial" }); rot.position.set(-0.6, 2.1, 1.06);
    g.add(caja, cab, luna, banda, rot);
    enFachada(ed, g, 0, 0.06, 4.2);
    for (let i = 0; i < 3; i++) { const b = caja3(0.6, 0.45, 0.5, "carton|#b48a5a"); enFachada(ed, b, -1.6 + i * 0.7, 0.3 + (i === 1 ? 0.45 : 0), 1.3); }
  }
  function dibujarVivienda(est) {
    for (const g of golpesViv) golpes.splice(golpes.indexOf(g), 1); golpesViv = []; extrasViv.clear(); nTur = 0; semTur = 1 + est.historia.length;
    const H = est.historia, r = H[H.length - 1], v = r.viv; if (!v) { vivienda = null; return; }
    const anio = r.anio, fincas = VIVIENDAS.filter(x => x.tipo === "finca" && x.ed && x.ed.marco), casas = VIVIENDAS.filter(x => x.tipo === "casa" && x.ed && x.ed.marco);
    const elegir = (lista, n, sal) => lista.map(x => [x, hs(anio * 31 + sal, x.k)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
    const ocupados = new Set();
    // pisos turísticos: los más cercanos a la estación, con su placa VT; uno de cada dos, con turistas llegando
    const vt = cercaEstacion.slice(0, Math.min(12, v.turisticas || 0));
    vt.forEach((x, i) => { ocupados.add(x.k); const ed = x.ed, dx = Math.min(ed.ancho / 2 - 0.8, 1.6);
      enFachada(ed, placa("VT", 0.5, 0.5, { fondo: "#1f4e79", tinta: "#ffffff", ancho: 128, alto: 128, fuente: "bold 70px Arial" }), dx, 2.3, 0.14);
      enFachada(ed, caja3(0.25, 0.3, 0.12, "metal|#3a3f46"), dx, 1.5, 0.12);   // la caja de las llaves
      if (i % 2 === 0) { const p = new THREE.Vector3(dx + 0.8, 0, 1.4).applyMatrix4(ed.marco); turista(p.x, p.z, Math.atan2(ed.marco.elements[8], ed.marco.elements[10]) + Math.PI); }
      golpeViv(ed, dx, 1.8, 0.8, 2.4, 2.6, 1.6, { tipo: "social", id: "turistica", nombre: "Piso turístico" }); });
    // pisos en alquiler: un cartel por piso vacante, en los balcones de fincas
    // (más reacción, decisión de Jordi 01/12: hasta 16 carteles, y cada cartel lleva el precio del año, para que se vea subir)
    const nL = Math.min(16, Math.max(0, Math.round(v.vacantes || 0))), alq = Math.round((v.alquilerMercado || v.alquilerMedio || 0) / 12 / 10) * 10;   // el motor lo da al año
    const txtL = alq ? `ES LLOGA\n${alq.toLocaleString("es-ES")} €/mes` : "ES LLOGA", txtV = v.precio ? `ES VEN\n${Math.round(v.precio / 1000).toLocaleString("es-ES")}.000 €` : "ES VEN";
    elegir(fincas.filter(x => !ocupados.has(x.k)), nL, 1).forEach(x => { ocupados.add(x.k); const ed = x.ed, piso = 2 + Math.floor(hs(anio, x.k + 7) * 3), lx = (hs(anio, x.k + 3) - 0.5) * (ed.ancho - 3);
      enFachada(ed, placa(txtL, 2.4, 1.2, { fondo: "#f08a24", tinta: "#1c1c1c", fuente: "bold 50px Arial", ancho: 256, alto: 128 }), lx, 4.2 + (piso - 1) * 3 + 0.65, 1.22);
      golpeViv(ed, lx, 4.2 + (piso - 1) * 3 + 0.65, 1.2, 3, 2, 0.8, { tipo: "social", id: "lloga", nombre: "Piso en alquiler" }); });
    // pisos y casas en venta
    const nV = Math.min(14, Math.max(0, Math.round(v.enVenta || 0)));
    elegir([...casas, ...fincas].filter(x => !ocupados.has(x.k)), nV, 2).forEach(x => { ocupados.add(x.k); const ed = x.ed, y = x.tipo === "casa" ? 3.9 : 4.85, lx = (hs(anio, x.k + 5) - 0.5) * Math.max(0, ed.ancho - 3);
      enFachada(ed, placa(txtV, 2.0, 1.1, { fondo: "#c8202a", tinta: "#ffffff", fuente: "bold 50px Arial", ancho: 256, alto: 140 }), lx, y, x.tipo === "casa" ? 0.2 : 1.22);
      golpeViv(ed, lx, y, 0.8, 2, 1.4, 1, { tipo: "social", id: "venda", nombre: "Vivienda en venta" }); });
    // viviendas que el banco vende porque sus dueños no pagan la hipoteca (morosos del motor): cartel gris del banco
    const nB = Math.min(6, Math.max(0, Math.round((r.banco && r.banco.morosos) || 0)));
    const casasBanco = [];
    elegir([...casas, ...fincas].filter(x => !ocupados.has(x.k)), nB, 4).forEach(x => { ocupados.add(x.k); casasBanco.push(x.k); const ed = x.ed, y = x.tipo === "casa" ? 3.9 : 4.85, lx = (hs(anio, x.k + 9) - 0.5) * Math.max(0, ed.ancho - 3);
      enFachada(ed, placa("VENDA\nBANC", 2.0, 1.1, { fondo: "#4b5563", tinta: "#ffffff", fuente: "bold 50px Arial", ancho: 256, alto: 140 }), lx, y, x.tipo === "casa" ? 0.2 : 1.22);
      golpeViv(ed, lx, y, 0.8, 2, 1.4, 1, { tipo: "social", id: "venda-banc", nombre: "El banco vende una vivienda" }); });
    // mudanzas: cada hogar que se muda a un piso más barato o se va del pueblo este año
    const mov = (v.salidas || []).filter(x => x.que === "mudanza" || x.que === "seVa");
    const vistos = new Set();
    for (const x of mov) { const k = kDe ? kDe(x.id) : null; if (k == null || vistos.has(k) || vistos.size >= 6) continue; vistos.add(k); const vv = VIVIENDAS[k]; if (!vv || !vv.ed || !vv.ed.marco) continue;
      furgoneta(vv.ed); golpeViv(vv.ed, 0, 1.5, 4.2, 6, 3, 2.6, { tipo: "social", id: "mudanza", nombre: x.que === "seVa" ? "Una familia se va del pueblo" : "Una familia se muda", hogar: x.id }); }
    // obra nueva: la grúa mientras hay promoción en marcha; después, los pisos nuevos
    const entregadas = H.reduce((s, y) => s + (y.viv?.flujos?.entregadas || 0), 0), enObra = (est.viv?.obras || []).some(o => !o.protegida);
    if (enObra) { obra.visible = true; solarVenta.visible = false; social && (social.obra = true); }
    pisosNous.visible = !obra.visible && entregadas > 0; if (pisosNous.visible) solarVenta.visible = false;
    // vivienda protegida: en obra mientras no se ha entregado; acabada después
    const protEnObra = (est.viv?.obras || []).some(o => o.protegida), protHechas = (v.protegidas || 0) > 0;
    protegida.visible = protEnObra || protHechas; protAcabada.visible = protHechas; protObra.visible = protEnObra && !protHechas;
    if (protegida.visible) { const m = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 14)); m.position.set(165, 8, -128.5); m.updateMatrixWorld(true); m.userData = { tipo: "social", id: "protegida", nombre: "Vivienda protegida" }; golpes.push(m); golpesViv.push(m); }
    if (pisosNous.visible) { const m = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 13)); m.position.set(197.5, 8, -63.5); m.updateMatrixWorld(true); m.userData = { tipo: "social", id: "obra", nombre: "Pisos nuevos" }; golpes.push(m); golpesViv.push(m); }
    mTur.fin(nTur, true);
    vivienda = { anio, turisticas: vt.length, lloga: nL, venta: nV, banco: nB, casasBanco, precio: v.precio, alquiler: alq, mudanzas: vistos.size, salidas: mov.length, enObra, entregadas, protegida: protegida.visible, protHechas };
  }

  // ---------------------------------------------------------------- luz, cielo, cámara
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let pr = Math.min(devicePixelRatio, ligero ? 1.5 : 2);
  for (const t of TEX.values()) t.anisotropy = Math.min(ligero ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  renderer.setPixelRatio(pr); renderer.setSize(host.clientWidth || innerWidth, host.clientHeight || innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  host.append(renderer.domElement);
  const hemi = new THREE.HemisphereLight("#dfe9f3", "#b8a888", 1.2); escena.add(hemi);
  const sol = new THREE.DirectionalLight("#fff1dc", 3.0); sol.position.set(160, 260, 150); sol.target.position.set(80, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(ligero ? 2048 : 4096, ligero ? 2048 : 4096); Object.assign(sol.shadow.camera, { left: -330, right: 330, top: 260, bottom: -260, near: 20, far: 800 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.05; escena.add(sol, sol.target);
  const cielo = (a, b, c) => { const k0 = document.createElement("canvas"); k0.width = 2; k0.height = 256; const k = k0.getContext("2d"); const gr = k.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); k.fillStyle = gr; k.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(k0); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const CIELO = { dia: cielo("#8fb8d6", "#e3ecef", "#f1ece1"), noche: cielo("#0b1426", "#1f2d4a", "#3a3f55") };
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ENV = Object.fromEntries(Object.entries(CIELO).map(([k, t]) => { const c = t.clone(); c.mapping = THREE.EquirectangularReflectionMapping; return [k, pmrem.fromEquirectangular(c).texture]; }));
  escena.environment = ENV.dia; hemi.intensity = 0.85;
  // el cielo: una cúpula que va con la cámara, con el horizonte del mismo color que la niebla. Así el suelo lejano se
  // funde con el cielo y no se ve dónde acaba (03/12)
  const TONO = { dia: { arriba: "#78a9d2", horizonte: "#e3e8e4" }, noche: { arriba: "#0b1426", horizonte: "#1d2436" } };
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { arriba: { value: new THREE.Color(TONO.dia.arriba) }, horizonte: { value: new THREE.Color(TONO.dia.horizonte) } },
    vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 arriba; uniform vec3 horizonte; varying vec3 vP; void main() { float t = pow(clamp(normalize(vP).y * 2.4, 0.0, 1.0), 0.75); gl_FragColor = vec4(mix(horizonte, arriba, t), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
  cupula.renderOrder = -1000; cupula.frustumCulled = false;
  cupula.onBeforeRender = (r, s, c) => { cupula.position.copy(c.position); cupula.updateMatrixWorld(); };
  escena.add(cupula);
  escena.background = new THREE.Color(TONO.dia.horizonte); escena.fog = new THREE.Fog(TONO.dia.horizonte, 850, 3400);
  const W = () => host.clientWidth || innerWidth, H = () => host.clientHeight || innerHeight;
  const cam = new THREE.PerspectiveCamera(32, W() / H(), 2, 3600);
  const ctl = new OrbitControls(cam, renderer.domElement);
  // la vista de partida, algo más baja desde el 03/12 (antes, 120, 190, 250): al fondo se ven la huerta, los pueblos vecinos y la sierra
  const VISTA = { t: new THREE.Vector3(10, 0, -12), p: W() / H() < 1 ? new THREE.Vector3(231, 212, 514) : new THREE.Vector3(140, 125, 297) };
  ctl.target.copy(VISTA.t); cam.position.copy(VISTA.p); ctl.maxPolarAngle = 1.32; ctl.minDistance = 25; ctl.maxDistance = 900; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.screenSpacePanning = false;
  // como un mapa (03/12, Jordi: «no puedo moverme libremente»): arrastrar mueve por el pueblo; con el botón derecho, o con
  // Ctrl, Mayúsculas o Cmd, gira; la rueda acerca y aleja. En pantalla táctil, un dedo mueve y dos acercan y giran.
  ctl.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  ctl.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  ctl.update();
  // cámara (opción del panel del docente, 02/12): «normal», la de siempre; «libre», casi a ras de suelo, más cerca y más
  // lejos; «dron», como la libre y, además, se vuela con el teclado (W A S D para moverse, Q y E para bajar y subir).
  // Solo cambia cómo se mira la maqueta; no toca el motor.
  const CAMARAS = { normal: { pol: 1.32, min: 25, max: 900, cerca: 2 }, libre: { pol: 1.55, min: 3, max: 1100, cerca: 0.3 } };
  let modoCam = "normal";
  const teclasDron = new Set(), TECLA_DRON = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, KeyQ: 1, KeyE: 1, KeyZ: 1, KeyX: 1, KeyR: 1, KeyF: 1 };
  // arrastrar para girar (botón ⟳ de la maqueta, 03/12): con él puesto, arrastrar con un dedo o con el ratón gira en lugar de mover
  let arrastraGira = false;
  const ponerArrastre = g => { arrastraGira = g; ctl.mouseButtons.LEFT = g ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; ctl.mouseButtons.RIGHT = g ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = g ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN; };
  function camara(m) {
    if (m === "dron") m = "libre";   // el modo «dron» de la v31 es ahora el libre: el teclado funciona siempre
    if (!CAMARAS[m]) return modoCam;
    modoCam = m; const c = CAMARAS[m];
    ctl.maxPolarAngle = c.pol; ctl.minDistance = c.min; ctl.maxDistance = c.max; ctl.screenSpacePanning = false;
    cam.near = c.cerca; cam.updateProjectionMatrix();
    if (m === "normal" && ctl.target.y !== 0) { const dy = ctl.target.y; ctl.target.y = 0; cam.position.y -= dy; }
    teclasDron.clear(); ctl.update(); pedir(); return m;
  }
  const hayVentana = () => { const v = document.getElementById("velo"); return v && !v.hidden; };
  addEventListener("keydown", e => {
    if (!TECLA_DRON[e.code] || (modoCam === "normal" && (e.code === "KeyQ" || e.code === "KeyE")) || e.ctrlKey || e.metaKey || e.altKey || hayVentana()) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    teclasDron.add(e.code); e.preventDefault(); pedir();
  });
  addEventListener("keyup", e => teclasDron.delete(e.code));
  addEventListener("blur", () => teclasDron.clear());
  function moverDron(dt) {
    if (!teclasDron.size) return false;
    const k = c => teclasDron.has(c) ? 1 : 0, ad = k("KeyW") - k("KeyS"), la = k("KeyD") - k("KeyA"), ar = k("KeyE") - k("KeyQ"), gi = k("KeyX") - k("KeyZ"), inc = k("KeyF") - k("KeyR");
    if (gi || inc) {   // girar alrededor del punto que se mira, e inclinar
      const off = cam.position.clone().sub(ctl.target), sph = new THREE.Spherical().setFromVector3(off);
      sph.theta += gi * 0.9 * dt; sph.phi = Math.min(ctl.maxPolarAngle, Math.max(0.15, sph.phi + inc * 0.6 * dt));
      cam.position.copy(ctl.target).add(new THREE.Vector3().setFromSpherical(sph));
    }
    const v = Math.max(10, cam.position.distanceTo(ctl.target) * 0.8) * dt;
    const fr = ctl.target.clone().sub(cam.position); fr.y = 0; if (fr.lengthSq() < 1e-6) fr.set(0, 0, -1); fr.normalize();
    const mov = new THREE.Vector3(-fr.z, 0, fr.x).multiplyScalar(la * v).add(fr.multiplyScalar(ad * v)); mov.y = ar * v * 0.6;
    if (ctl.target.y + mov.y < 0) mov.y = -ctl.target.y;
    if (cam.position.y + mov.y < 1.6) mov.y = 1.6 - cam.position.y;
    ctl.target.add(mov); cam.position.add(mov); return true;
  }

  // calidad: «ligero» (móvil) no lleva sombra de contacto ni desenfoque; si el ordenador va lento, se quitan solos
  const calidad = { ao: !ligero, tilt: !ligero, bloom: false };
  let comp = null, pasoBloom = null;
  function montarComp() {
    comp = new EffectComposer(renderer); comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(W(), H());
    comp.addPass(new RenderPass(escena, cam));
    if (calidad.ao) { try { const ao = new GTAOPass(escena, cam, W(), H()); ao.updateGtaoMaterial({ radius: 1.4, distanceExponent: 1, thickness: 1, scale: 1 }); ao.blendIntensity = 0.85; comp.addPass(ao); } catch (e) { console.warn(e); } }
    if (calidad.bloom) { pasoBloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.7, 0.5, 0.82); comp.addPass(pasoBloom); }
    comp.addPass(new OutputPass());
    if (calidad.tilt) { const h = new ShaderPass(HorizontalTiltShiftShader), v = new ShaderPass(VerticalTiltShiftShader); h.uniforms.h.value = 1.4 / W(); v.uniforms.v.value = 1.4 / H(); h.uniforms.r.value = v.uniforms.r.value = 0.5; comp.addPass(h); comp.addPass(v); }
  }
  montarComp();

  // ---------------------------------------------------------------- de día y de noche
  let noche = false;
  for (const m of [...mats.values()]) if (m.map && m.map.image && m.map !== texReja && !m.map.userData.detalle) rotulosMat.push(m);
  escena.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.map.isCanvasTexture && o.material.map !== texReja && !o.material.map.userData.detalle && !rotulosMat.includes(o.material)) rotulosMat.push(o.material); });
  function ponerNoche(on) {
    noche = on;
    hemi.intensity = on ? 0.3 : 0.85; escena.environment = on ? ENV.noche : ENV.dia; hemi.color.set(on ? "#6f84b8" : "#dfe9f3"); hemi.groundColor.set(on ? "#2a2a33" : "#b8a888");
    sol.intensity = on ? 0.55 : DIA.int; sol.color.set(on ? "#9fb4ff" : DIA.col);
    const tono = on ? TONO.noche : TONO.dia; cupula.material.uniforms.arriba.value.set(tono.arriba); cupula.material.uniforms.horizonte.value.set(tono.horizonte);
    escena.background.set(tono.horizonte); escena.fog.color.set(tono.horizonte);
    const luz = (m, c, i) => { m.emissive.set(on ? c : "#000000"); m.emissiveIntensity = on ? i : 1; };
    luz(M("vidrioL|#2f3d47"), "#ffc46e", 1.5); for (const [k, enc] of [["vidrioL3|#2f3d47", ventanas.l3], ["vidrioL4|#2f3d47", ventanas.l4]]) { const m = M(k); m.emissive.set(on && enc ? "#ffc46e" : "#000000"); m.emissiveIntensity = on && enc ? 1.5 : 1; } { const m = M("vidrioL2|#2f3d47"), on2 = on && !(social && social.apagadas); m.emissive.set(on2 ? "#ffc46e" : "#000000"); m.emissiveIntensity = on2 ? 1.5 : 1; } luz(M("vidrioL|#2a3640"), "#fff1c8", 1.2); luz(M("vidrio|#3a4a55"), "#ffd79a", 0.9); luz(matFarol, "#ffd27a", 2.2); luz(cLuz.material, "#fff2c0", 2.5);
    for (const m of rotulosMat) { m.emissiveMap = on ? m.map : null; m.emissive.set(on ? "#ffffff" : "#000000"); m.emissiveIntensity = on ? 0.75 : 1; m.needsUpdate = true; }
    renderer.toneMappingExposure = on ? 1.15 : 1.0;
    calidad.bloom = on && !ligero; montarComp();
    renderer.shadowMap.needsUpdate = true; pedir();
  }

  // ---------------------------------------------------------------- rótulos HTML que no se pisan
  const pins = [];
  function pin(texto, pos, accion, clase = "pin", prioridad = 1) { const b = document.createElement("button"); b.type = "button"; b.className = clase; b.textContent = texto; if (accion) b.addEventListener("click", accion); else b.tabIndex = -1; pinsHost.append(b); const p = { b, pos, prioridad, ancho: texto.length * 6.4 + 16 }; pins.push(p); return p; }
  const P = (t, pos, datos, pr = 1) => pin(t, pos, () => onFicha(datos), "pin", pr);
  P("Ayuntamiento", ayto.centro, { tipo: "ayto" }, 3); P("Observatorio", obs.centro, { tipo: "obs" }, 3); P("Estació de clima", new THREE.Vector3(110, 16, -136), { tipo: "clima" }, 2); P("Iglesia", new THREE.Vector3(12, 44, -30), { tipo: "iglesia" }, 2);
  P("Fábrica de envases", polig.fabrica.centro, { tipo: "emp", id: "fabrica" }, 3); P("Almacén logístico", polig.logis.centro, { tipo: "emp", id: "logis" }); P("Bollería industrial", polig.bolleria.centro, { tipo: "emp", id: "bolleria" });
  P("Supermercado", superm.centro, { tipo: "emp", id: "super" }, 2); P("Cooperativa", coop.centro, { tipo: "emp", id: "coop" }, 2); P("Residencia", resid.centro, { tipo: "emp", id: "resid" }, 2);
  P("Colegio", colegio.centro, { tipo: "escuela" }, 2); P("Estación", new THREE.Vector3(31, 12, 64), { tipo: "emp", id: "bar_estacion" }, 2);
  P("Consultorio", salud.centro, { tipo: "salud" }); P("Bar La Plaça", LOCALES.get("bar2")?.pos || new THREE.Vector3(), { tipo: "emp", id: "bar2" });
  // (08/12, noche) cuatro rótulos más: los lugares donde se estudia algo (dosier de Fable de las herramientas, § 3.4). Ningún edificio nuevo
  if (LOCALES.get("banco")) P("Banco", LOCALES.get("banco").pos, { tipo: "emp", id: "banco" }, 2);
  if (LOCALES.get("bar_musical")) P("Societat Musical", LOCALES.get("bar_musical").pos, { tipo: "emp", id: "bar_musical" }, 2);
  P("Espai LABORA", new THREE.Vector3(116, 8, -39), { tipo: "social", id: "labora" }, 2);
  P("Proveedor de la Ford", new THREE.Vector3(1102, 16, 388), { tipo: "emp", id: "piezas" }, 1);
  const pinHover = pin("", new THREE.Vector3(), null, "pin pin-hover", 9); pinHover.oculto = true;
  const v = new THREE.Vector3();
  function moverPins() {
    const w = W(), h = H(), d = cam.position.distanceTo(ctl.target), puestos = [];
    const orden = pins.slice().sort((a, b) => b.prioridad - a.prioridad);
    for (const p of orden) {
      v.copy(p.pos).project(cam); let vis = !p.oculto && v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02 && (p.siempre || d < 700);
      const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
      if (vis && !p.siempre) { const r = [x - p.ancho / 2, y - 26, x + p.ancho / 2, y]; if (puestos.some(q => !(r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3]))) vis = false; else puestos.push(r); }
      else if (vis) puestos.push([x - p.ancho / 2, y - 26, x + p.ancho / 2, y]);
      p.b.style.display = vis ? "" : "none"; if (vis) p.b.style.transform = `translate(${x}px, ${y}px) translate(-50%, -120%)`;
    }
  }

  // ---------------------------------------------------------------- selección: contorno al pasar el ratón y al «ver en la maqueta»
  const contorno = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: "#e0a63a", transparent: true, opacity: 0.95, depthTest: false }));
  contorno.matrixAutoUpdate = false; contorno.visible = false; contorno.renderOrder = 10; escena.add(contorno);
  function rodear(hit) {
    if (!hit) { contorno.visible = false; pedir(); return; }
    const p = hit.geometry.parameters; contorno.matrix.copy(hit.matrixWorld).multiply(new THREE.Matrix4().makeScale(p.width * 1.03 + 0.3, p.height * 1.02 + 0.3, p.depth * 1.03 + 0.3)); contorno.visible = true; pedir();
  }
  const NOMBRE = Object.fromEntries(empresas.map(e => [e.id, e.nombre]));
  const nombreDe = d => d.nombre ? d.nombre : d.tipo === "viv" ? (VIVIENDAS[d.k].tipo === "finca" ? "Finca de pisos · " : "Casa · ") + VIVIENDAS[d.k].calles[0] : d.tipo === "emp" ? (NOMBRE[d.id] || d.id) : { ayto: "Ayuntamiento", obs: "Observatorio de Economía", iglesia: "Iglesia", escuela: "Colegio público", salud: "Consultorio médico" }[d.tipo] || "";
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let p0 = null, bajo = null;
  const dom = renderer.domElement;
  const tocar = e => { const r = dom.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(golpes)[0]; return h && h.object.userData.tipo !== "hueco" ? h.object : null; };
  dom.addEventListener("pointerdown", e => { p0 = [e.clientX, e.clientY]; });
  dom.addEventListener("pointerup", e => { if (!p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 6) return; const h = tocar(e); if (h) { rodear(h); onFicha(h.userData); } });
  if (!ligero) dom.addEventListener("pointermove", e => {
    if (e.buttons) return; const h = tocar(e); dom.style.cursor = h ? "pointer" : "grab";
    if (h === bajo) return; bajo = h; rodear(h);
    if (h) { pinHover.b.textContent = nombreDe(h.userData); pinHover.ancho = pinHover.b.textContent.length * 6.4 + 16; const bb = new THREE.Box3().setFromObject(h); pinHover.pos.set((bb.min.x + bb.max.x) / 2, bb.max.y + 2, (bb.min.z + bb.max.z) / 2); pinHover.oculto = false; } else pinHover.oculto = true;
    pedir();
  });
  dom.addEventListener("pointerleave", () => { bajo = null; pinHover.oculto = true; rodear(null); });

  // ---------------------------------------------------------------- el hogar del alumno
  const marca = new THREE.Group(); escena.add(marca);
  { const anillo = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 8, 40), new THREE.MeshBasicMaterial({ color: "#e0a63a" })); anillo.rotation.x = Math.PI / 2; marca.add(anillo);
    const flecha = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.6, 16), new THREE.MeshStandardMaterial({ color: "#e0a63a", emissive: "#7a4a00", emissiveIntensity: 0.6 })); flecha.rotation.x = Math.PI; flecha.position.y = 3; flecha.name = "flecha"; marca.add(flecha); }
  marca.visible = false;
  let pinHogar = null, kHogar = null;
  function marcarHogar(k, texto, accion) {
    if (pinHogar) { pinHogar.b.remove(); pins.splice(pins.indexOf(pinHogar), 1); pinHogar = null; }
    kHogar = k;
    if (k == null) { marca.visible = false; pedir(); return; }
    const vv = VIVIENDAS[k]; marca.visible = true; marca.position.set(vv.pos.x, 0.3, vv.pos.z); marca.getObjectByName("flecha").position.y = vv.pos.y - 0.3;
    pinHogar = pin(texto, vv.pos.clone().add(new THREE.Vector3(0, 3, 0)), accion, "pin pin-hogar", 10); pinHogar.siempre = true;
    pedir();
  }

  // ---------------------------------------------------------------- vuelos de cámara
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vuelo = null;
  function volar(tFin, pFin, ms = 1100) { if (quieto) { ctl.target.copy(tFin); cam.position.copy(pFin); ctl.update(); pedir(); return; } vuelo = { t0: performance.now(), ms, tA: ctl.target.clone(), pA: cam.position.clone(), tB: tFin.clone(), pB: pFin.clone() }; }
  function irA(pos, dist = 120) { const dir = cam.position.clone().sub(ctl.target).normalize(); const t = new THREE.Vector3(pos.x, 0, pos.z); volar(t, t.clone().add(dir.multiplyScalar(dist))); }
  function acercar(f) { const t = ctl.target.clone(), d = cam.position.clone().sub(t).multiplyScalar(f); if (d.length() < ctl.minDistance || d.length() > ctl.maxDistance) return; volar(t, t.clone().add(d), 450); }
  const golpeDe = d => golpes.find(g => g.userData.tipo === d.tipo && (d.id ? g.userData.id === d.id : g.userData.k === d.k));
  function ver(d, dist = 70) { const g = golpeDe(d); if (!g) return; const bb = new THREE.Box3().setFromObject(g); irA(bb.getCenter(new THREE.Vector3()), dist); rodear(g); }

  // ---------------------------------------------------------------- el pueblo según el año
  // sequía a la vista: hojas de los naranjos más amarillas y acequia con agua turbia cuando falta riego
  const VERDE_NARANJO = new THREE.Color("#3e6a30"), SECO = new THREE.Color("#8f8a3c"), AGUA = new THREE.Color("#5f93a7"), TURBIA = new THREE.Color("#8a8a72");
  function verClima(a) {
    if (!a) return;
    const falta = Math.max(0, Math.min(1, (1 - a.dotacion) * 1.6 + (1 - a.arbolado) * 2));
    M("hoja|#3e6a30").color.copy(VERDE_NARANJO).lerp(SECO, falta);
    M("agua|#5f93a7").color.copy(AGUA).lerp(TURBIA, Math.max(0, Math.min(1, (0.45 - a.reserva) / 0.4)));
  }
  // ---------------- las ampliaciones de las empresas (Jordi, 07/12: «que se vea cómo el pueblo evoluciona en lo económico»). Cuando una
  // empresa gana dinero y trabaja por encima del 90 % de su capacidad, amplía (fase2.mjs): su capital sube. Por cada 5 % más de capital
  // que el año 1, un módulo más detrás de su nave; el año en que amplía, el módulo nuevo sale en obras, con su cartel
  const extrasAmpl = new THREE.Group(); escena.add(extrasAmpl);
  // nave de cada empresa: centro (x, z), giro, ancho, fondo, alto, color y cuántos módulos caben detrás
  const NAVES_AMPL = { fabrica: [276, -16, 0, 66, 78, 13, "#c4cbcf", 3], logis: [343, -16, 0, 62, 84, 12, "#d6d9d4", 2], bolleria: [260, 24, Math.PI, 40, 32, 10, "#e5e2da", 2],
    alu: [305, 24, Math.PI, 34, 28, 8, "#b9c1c5", 2], constr: [350, 24, Math.PI, 30, 28, 7, "#d9c9a6", 2] };
  function dibujarAmpliaciones(est) {
    extrasAmpl.traverse(o => { if (o.geometry) o.geometry.dispose(); }); extrasAmpl.clear();
    const H = est.historia, r = H[H.length - 1], r0 = H[0], ra = H.length > 1 ? H[H.length - 2] : null;
    const de = (h, id) => h && h.empresas.find(e => e.id === id);
    for (const [id, [cx, cz, ry, ancho, fondo, alto, color, cabe]] of Object.entries(NAVES_AMPL)) {
      const x = de(r, id), x0 = de(r0, id), xa = de(ra, id); if (!x || !x0 || x.cerrada || !x0.capital) continue;
      const k = Math.min(cabe, Math.floor(Math.log(Math.max(1, x.capital / x0.capital)) / Math.log(1.05)));

      const enObra = xa && xa.capital > 0 && x.capital / xa.capital >= 1.03;
      if (k <= 0 && !enObra) continue;
      const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; extrasAmpl.add(g);
      const md = 7, mw = ancho * 0.72, mh = alto * 0.82, total = Math.min(cabe, enObra ? Math.max(k, 1) : k);
      for (let i = 0; i < total; i++) {
        const z = -(fondo + 1 + md / 2 + i * (md + 0.6)), nuevo = enObra && i === total - 1;   // la nave va de z = 0 (fachada) a z = −fondo
        if (!nuevo) { const m = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), M("nave|" + color)); m.position.set(0, mh / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
          const t = new THREE.Mesh(new THREE.BoxGeometry(mw + 0.3, 0.5, md + 0.3), M("nave|#8f999e")); t.position.set(0, mh + 0.25, z); g.add(t); continue; }
        // en obras: la estructura, una grúa y el cartel
        for (const [px, pz] of [[-mw / 2, -md / 2], [mw / 2, -md / 2], [-mw / 2, md / 2], [mw / 2, md / 2]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, mh, 0.5), M("metal|#f2b134")); c.position.set(px, mh / 2, z + pz); g.add(c); }
        for (const pz of [-md / 2, md / 2]) { const v = new THREE.Mesh(new THREE.BoxGeometry(mw, 0.4, 0.4), M("metal|#f2b134")); v.position.set(0, mh, z + pz); g.add(v); }
        const suelo = new THREE.Mesh(new THREE.BoxGeometry(mw, 0.15, md), M("tierra|#9a7a55")); suelo.position.set(0, 0.08, z); g.add(suelo);
        const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.8, mh + 12, 0.8), M("metal|#f2b134")); mastil.position.set(mw / 2 + 3, (mh + 12) / 2, z); mastil.castShadow = true; g.add(mastil);
        const pluma = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 22), M("metal|#f2b134")); pluma.position.set(mw / 2 + 3, mh + 12, z + 5); g.add(pluma);
        const c = cartel("AMPLIACIÓ", 8, 1.6, { fondo: "#f2b134", tinta: "#1c1c1c", fuente: "bold 48px Arial", ancho: 512, alto: 100 }); c.position.set(0, mh + 2.2, z - md / 2 - 0.2); c.rotation.y = Math.PI; g.add(c);
      }
    }
  }
  // ---------------- la ampliación del polígono (poligono.mjs): huerta → obras → parcelas → nave (Jordi, 01/12)
  // Al este del polígono, al final de la Av. del Polígon. Mientras el pleno no la aprueba, ahí hay huerta.
  const extrasPol = new THREE.Group(); escena.add(extrasPol); let golpesPol = [];
  const PX = 432, PZ = -118, PW = 70, PD = 52;   // centro y tamaño de las hectáreas recalificadas (a escala del pueblo)
  function cajaPol(k, w, h, d, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(k)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; extrasPol.add(m); return m; }
  function cartelPol(t, w, h, x, y, z, op) { const c = cartel(t, w, h, op); c.position.set(x, y, z); extrasPol.add(c); return c; }
  function dibujarPoligono(est) {
    for (const g of golpesPol) golpes.splice(golpes.indexOf(g), 1); golpesPol = [];
    extrasPol.traverse(o => { if (o.geometry) o.geometry.dispose(); }); extrasPol.clear();
    const r = est.historia[est.historia.length - 1], p = r.poligono, fase = p ? p.fase : null;
    const sueloPol = col => cajaPol("tierra|" + col, PW, 0.12, PD, PX, 0.06, PZ);
    if (!fase) {   // huerta: naranjos en filas
      sueloPol("#a88460");
      for (let a = 0; a < 10; a++) for (let b = 0; b < 7; b++) { const x = PX - PW / 2 + 4 + a * 6.8, z = PZ - PD / 2 + 4 + b * 7;
        cajaPol("madera|#6b4a2b", 0.3, 1.2, 0.3, x, 0.6, z); const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), M("hoja|#3e6a30")); copa.position.set(x, 2.0, z); copa.castShadow = true; extrasPol.add(copa); }
    } else if (fase === "aprobado" || fase === "obras") {   // obras: tierra removida, valla, máquinas y el cartel de la obra
      sueloPol("#9a7a55");
      for (const [w, d, x, z] of [[PW, 0.2, PX, PZ - PD / 2], [PW, 0.2, PX, PZ + PD / 2], [0.2, PD, PX - PW / 2, PZ], [0.2, PD, PX + PW / 2, PZ]]) cajaPol("metal|#d7d2c4", w, 1.8, d, x, 0.9, z);
      for (let i = 0; i < 6; i++) cajaPol("tierra|#7e5f3d", 7, 2 + (i % 3), 6, PX - 25 + i * 9, 1, PZ + (i % 2 ? 10 : -12));
      cajaPol("metal|#f2b134", 6, 2.4, 3, PX - 8, 1.6, PZ, 0.4); cajaPol("metal|#f2b134", 2.4, 2.2, 2.4, PX - 8, 3.6, PZ, 0.4); cajaPol("metal|#3b3f46", 6.5, 0.5, 0.4, PX - 3.5, 3.6, PZ + 1.5, 0.4);
      cajaPol("metal|#f2b134", 5, 2, 2.6, PX + 14, 1.2, PZ - 6, -0.3);
      cartelPol("OBRES · AMPLIACIÓ DEL POLÍGON", 14, 2, PX, 3.4, PZ + PD / 2 + 0.3, { fondo: "#f2b134", tinta: "#1c1c1c", fuente: "bold 40px Arial", ancho: 512, alto: 80 });
      cajaPol("metal|#3b3f46", 0.3, 4.4, 0.3, PX - 6, 2.2, PZ + PD / 2 + 0.2); cajaPol("metal|#3b3f46", 0.3, 4.4, 0.3, PX + 6, 2.2, PZ + PD / 2 + 0.2);
    } else {   // urbanizado: asfalto, aceras, farolas y parcelas; con empresa, su nave
      cajaPol("asfalto|#7a7c7d", PW, 0.12, PD, PX, 0.06, PZ);
      cajaPol("asfalto|#55585b", PW, 0.14, 8, PX, 0.08, PZ);   // la calle nueva
      for (let i = 0; i < 6; i++) { cajaPol("metal|#5e676b", 0.25, 6, 0.25, PX - PW / 2 + 6 + i * 12, 3, PZ + 4.6); cajaPol("metal|#f1f0ea", 1.4, 0.3, 0.5, PX - PW / 2 + 6 + i * 12, 6, PZ + 4.6); }
      if (fase === "listo") {
        for (let i = 0; i < 4; i++) cajaPol("pintura|#f1f0ea", 0.3, 0.05, 20, PX - PW / 2 + 17.5 * (i + 0.5), 0.15, PZ - 14);
        cartelPol("PARCEL·LES EN VENDA", 10, 1.8, PX, 2.6, PZ + 6, { fondo: "#c8202a", tinta: "#fff", fuente: "bold 48px Arial", ancho: 512, alto: 90 });
        cajaPol("metal|#3b3f46", 0.3, 3.4, 0.3, PX - 4.5, 1.7, PZ + 5.8); cajaPol("metal|#3b3f46", 0.3, 3.4, 0.3, PX + 4.5, 1.7, PZ + 5.8);
      } else {   // ocupado: la nave de la empresa que ha llegado
        const g = new THREE.Group(); g.position.set(PX, 0, PZ - 4); extrasPol.add(g);
        const add = (k, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(k)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); };
        add("nave|#cfd5d8", 44, 10, 30, 0, 5, -15); add("nave|#8f999e", 44.3, 0.6, 30.3, 0, 10.3, -15);
        for (let k = 0; k < 3; k++) add("metal|#7d878c", 4, 4.6, 0.12, -14 + k * 14, 2.3, 0.07);
        const c = cartel("NAU NOVA DEL POLÍGON", 18, 1.6, { fondo: "#2b5d3a", tinta: "#fff", fuente: "bold 44px Arial", ancho: 512, alto: 64 }); c.position.set(0, 8.4, 0.1); g.add(c);
        for (let i = 0; i < 5; i++) add("camion|#e8e8e4", 2.5, 3, 8, -18 + i * 5, 1.6, 8);
      }
    }
    const h = new THREE.Mesh(new THREE.BoxGeometry(PW, 8, PD)); h.position.set(PX, 4, PZ); h.updateMatrixWorld(true);
    h.userData = { tipo: "social", id: "poligono", nombre: "Ampliación del polígono" }; golpes.push(h); golpesPol.push(h);
  }
  // ---------------------------------------------------------------- el pueblo, más real (05/12, Jordi: «Todos»)
  // Trece detalles que siguen al motor año a año. Todo es ilustración de una cifra del motor; la ficha de cada uno dice cuál.
  //  1. coches en el aparcamiento del polígono (plantillas), camiones en los muelles (ventas) y vapor de la chimenea (uso de la fábrica)
  //  2. gente paseando por la plaza (lo que se gasta en el pueblo)       3. obra parada si la constructora se hunde, con operarios si no
  //  4. placas solares (plantas del motor: cubiertas, secano o huerta)    5. naranjas en los árboles (cosecha)
  //  6. baches y fachadas sucias (estado de la carretera, del polígono, del colegio y del consultorio)
  //  7. el precio de la cesta en el súper                                 8. repartidores en bici (riders)
  //  9. puerta metálica en las viviendas que vende el banco             10. mayores en los bancos, niños en el patio, aulas cerradas
  // 11. ventanas apagadas de noche si hay pisos vacíos                  12. inundación (con interruptor del docente, apagado de partida)
  // 13. la luz según el mes del año y la calima de lejos
  const extrasReal = new THREE.Group(); escena.add(extrasReal);        // lo que se rehace cada año
  const fijosReal = new THREE.Group(); escena.add(fijosReal);          // lo que se monta una vez (y cambia de cantidad)
  let golpesReal = [], real = null, verInundacion = false, luzMes = new Date().getMonth();
  const ventanas = { l3: true, l4: true };
  const rr = (a, b) => { let x = Math.imul(a ^ 0x2545f491, 0x9e3779b1) ^ Math.imul(b + 0x6c8e9cf5, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  const acota = (v, a, b) => Math.max(a, Math.min(b, v));
  const instR = (geo, mat, n, sombra = true, grupo = fijosReal) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = sombra; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; grupo.add(m); return m; };
  const oR = new THREE.Object3D();
  const ponerI = (m, i, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0) => { oR.position.set(x, y, z); oR.rotation.set(rx, ry, 0); oR.scale.set(sx, sy, sz); oR.updateMatrix(); m.setMatrixAt(i, oR.matrix); };
  const cajaR = (k, w, h, d, x, y, z, ry = 0, grupo = extrasReal, sombra = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(k)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = sombra; m.receiveShadow = true; grupo.add(m); return m; };
  const golpeR = (x, y, z, w, h, d, datos) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y, z); m.updateMatrixWorld(true); m.userData = { tipo: "social", ...datos }; golpes.push(m); golpesReal.push(m); };
  const empDe = (r, id) => r.empresas.find(e => e.id === id);
  const ventasRel = (H, id, k = H.length - 1) => { const x = empDe(H[k], id), x0 = empDe(H[0], id); return x && x0 && x0.ventas && !x.cerrada ? x.ventas / H[k].nivel / x0.ventas : 0; };

  // 1a. el aparcamiento de detrás de la fábrica y de la logística: dos filas de 50 plazas, con sus rayas
  const PLAZAS = []; for (const z of [-104, -111]) for (let x = 247; x <= 380; x += 2.7) PLAZAS.push([x, z]);
  { let s = 11; const rf = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = PLAZAS.length - 1; i > 0; i--) { const j = Math.floor(rf() * (i + 1)); [PLAZAS[i], PLAZAS[j]] = [PLAZAS[j], PLAZAS[i]]; }
    PLAZAS.forEach(p => p.push(["#c7ccd1", "#2b2f36", "#9b2d2d", "#f2f2ef", "#355a8a", "#6f7a5c", "#d8d4c8", "#a7aaad"][Math.floor(rf() * 8)], (rf() - 0.5) * 0.12)); }
  const rayas = instR(new THREE.BoxGeometry(0.12, 0.02, 4.6), M("acera|#efece4"), PLAZAS.length + 2, false);
  { let i = 0; for (const z of [-104, -111]) for (let x = 245.65; x <= 381.5; x += 2.7) if (i < rayas.instanceMatrix.count) ponerI(rayas, i++, x, 0.15, z); rayas.count = i; rayas.instanceMatrix.needsUpdate = true; }
  const aparcados = { cuerpo: instR(new THREE.BoxGeometry(1.8, 0.75, 4.2), M("coche|#ffffff"), PLAZAS.length), cabina: instR(new THREE.BoxGeometry(1.6, 0.6, 2.2), M("coche|#ffffff"), PLAZAS.length), vidrio: instR(new THREE.BoxGeometry(1.64, 0.42, 2.0), M("vidrio|#22303a"), PLAZAS.length, false) };
  PLAZAS.forEach(([x, z, c, g], i) => { const col = new THREE.Color(c), d = z < -107 ? -1 : 1;   // de morro hacia la nave
    ponerI(aparcados.cuerpo, i, x, 0.62, z, g); ponerI(aparcados.cabina, i, x, 1.28, z - 0.2 * d, g); ponerI(aparcados.vidrio, i, x, 1.28, z - 0.2 * d, g);
    aparcados.cuerpo.setColorAt(i, col); aparcados.cabina.setColorAt(i, col); });
  // 1b. los muelles de carga: siete delante de la fábrica, seis delante de la logística
  const MUELLES = { fabrica: [0, 1, 2, 3, 4, 5, 6].map(i => 250 + i * 9), logis: [0, 1, 2, 3, 4, 5].map(i => 318 + i * 9) };
  const nMuelles = MUELLES.fabrica.length + MUELLES.logis.length;
  const remolques = instR(new THREE.BoxGeometry(2.5, 3.2, 9), M("camion|#e8e8e4"), nMuelles), cabezas = instR(new THREE.BoxGeometry(2.5, 2.6, 2.2), M("camion|#ffffff"), nMuelles);
  // 1c. la chimenea de la caldera de la fábrica (vapor de agua, como en las papeleras y cartoneras) y su penacho
  cajaR("hormigon|#bdb6a7", 2.6, 1.2, 2.6, 300, 13.6, -80, 0, fijosReal);
  { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 26, 14), M("metal|#9aa0a3")); ch.position.set(300, 13, -80); ch.castShadow = true; fijosReal.add(ch);
    for (const y of [20, 25.4]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.7, 14), M("metal|#b8463a")); a.position.set(300, y, -80); fijosReal.add(a); } }
  const matVapor = new THREE.MeshStandardMaterial({ color: "#f4f4f2", roughness: 1, transparent: true, opacity: 0.42, depthWrite: false });
  const NV = 16, vapor = instR(new THREE.IcosahedronGeometry(1, 1), matVapor, NV, false); let nVapor = 0;
  function moverVapor(t) {
    for (let i = 0; i < nVapor; i++) { const f = ((t / 1000) * 0.11 + i / NV) % 1, r = 1.1 + f * 4.2;
      ponerI(vapor, i, 300 + f * 16 + Math.sin(i * 2.1) * 1.2, 26.6 + f * 15, -80 + f * 3 + Math.cos(i * 1.7), 0, r, r * 0.8, r); }
    vapor.count = nVapor; vapor.instanceMatrix.needsUpdate = true;
  }

  // 4. placas solares. En cubierta: las naves del polígono, por orden, hasta los m² de la planta (6 m² por kWp [EST, solar.mjs]).
  // En suelo: un campo de filas al sur del secano (noroeste) o en la huerta del oeste, del tamaño de sus hectáreas
  const CUBIERTAS = [[276, -55, 66, 78, 13], [343, -58, 62, 84, 12], [305, 38, 34, 28, 8], [260, 40, 40, 32, 10], [350, 38, 30, 28, 7]];   // x, z, ancho, fondo, alto
  const matPanel = new THREE.MeshStandardMaterial({ color: "#26344a", roughness: 0.3, metalness: 0.4 });
  const panelesTejado = instR(new THREE.BoxGeometry(1, 0.06, 1), matPanel, 400, false), panelesSuelo = instR(new THREE.BoxGeometry(1, 0.08, 1), matPanel, 900, false);
  const patasSuelo = instR(new THREE.BoxGeometry(0.15, 1, 0.15), M("metal|#9aa0a3"), 900, false);
  function dibujarSolar(plantas) {
    let nt = 0, ns = 0; const sitios = { secano: [-1087, -763], huerta: [-450, 540] };
    for (const pl of plantas) {
      if (pl.suelo === "cubiertas") { let m2 = pl.mw * 1000 * 6;
        for (const [cx, cz, w, d, h] of CUBIERTAS) { if (m2 <= 0) break; const filas = Math.floor((d - 4) / 3.2), largo = w - 5; let usadas = 0;
          for (let f = 0; f < filas && m2 > 0 && nt < 400; f++) { const z = cz - d / 2 + 2.5 + f * 3.2; ponerI(panelesTejado, nt++, cx, h + 1.15, z, 0, largo, 1, 2.2, -0.26); m2 -= largo * 2.2; usadas++; } }
      } else { const [cx, cz] = sitios[pl.suelo] || sitios.secano, lado = Math.min(560, Math.sqrt(Math.max(1, pl.ha) * 10000)), filas = Math.floor(lado / 7);
        for (let f = 0; f < filas && ns < 900; f++) { const z = cz - lado / 2 + f * 7; ponerI(panelesSuelo, ns, cx, 1.6, z, 0, lado, 1, 3.6, -0.5); ponerI(patasSuelo, ns, cx, 0.6, z, 0, lado * 0.9, 1.2, 1); ns++; } }
    }
    for (const [m, n] of [[panelesTejado, nt], [panelesSuelo, ns], [patasSuelo, ns]]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
    return { cubierta: nt, suelo: ns };
  }

  // 8. riders: bici, persona y caja a la espalda, por las calles del pueblo
  const NR = 10, mRider = crearMultitud(NR, true);
  const bicis = instR(new THREE.BoxGeometry(0.06, 0.09, 1.15), M("metal|#2c3134"), NR, false), ruedas = instR(new THREE.TorusGeometry(0.33, 0.045, 6, 16), M("goma|#1e1e1e"), NR * 2, false);
  const cajasR = instR(new THREE.BoxGeometry(0.4, 0.4, 0.34), M("plastico|#ffffff"), NR, false);
  const riders = Array.from({ length: NR }, (_, i) => { let s = 101 + i * 7; const rf = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const a = aspecto(rf, { edad: "adulto", camisa: ["#2b2f36", "#3c5a8a", "#5a6a7a"][i % 3] }); a.objeto = null; a.falda = null;
    return { r: RUTAS[(i * 3) % RUTAS.length], s: rf() * 300, sentido: i % 2 ? 1 : -1, v: 4 + rf() * 1.6, a, caja: i % 2 ? "#2bb3a0" : "#f08a24" }; });
  riders.forEach((p, i) => { mRider.vestir(i, p.a); cajasR.setColorAt(i, new THREE.Color(p.caja)); });
  let nRiders = 0;
  function moverRiders(dt) {
    for (let i = 0; i < nRiders; i++) { const c = riders[i]; c.s = (c.s + c.v * dt) % c.r.L;
      const s = c.sentido > 0 ? c.s : c.r.L - c.s, ry = Math.atan2(c.r.dx * c.sentido, c.r.dz * c.sentido), off = c.r.carril + 1.6;
      const x = c.r.x1 + c.r.dx * s - c.r.dz * off * c.sentido, z = c.r.z1 + c.r.dz * s + c.r.dx * off * c.sentido, fx = Math.sin(ry), fz = Math.cos(ry); c.x = x; c.z = z;
      mRider.poner(i, { x: x - fx * 0.15, z: z - fz * 0.15, ry, a: c.a, y: 0.42, brazo: -0.9 });
      ponerI(bicis, i, x, 0.62, z, ry); ponerI(ruedas, 2 * i, x + fx * 0.6, 0.33, z + fz * 0.6, ry + Math.PI / 2); ponerI(ruedas, 2 * i + 1, x - fx * 0.6, 0.33, z - fz * 0.6, ry + Math.PI / 2);
      ponerI(cajasR, i, x - fx * 0.38, 1.72, z - fz * 0.38, ry); }
    mRider.fin(nRiders, !moverRiders.vestidos); moverRiders.vestidos = true;
    for (const m of [bicis, cajasR]) { m.count = nRiders; m.instanceMatrix.needsUpdate = true; } ruedas.count = 2 * nRiders; ruedas.instanceMatrix.needsUpdate = true;
    if (cajasR.instanceColor) cajasR.instanceColor.needsUpdate = true;
  }
  // ---------------------------------------------------------------- vecinos por la calle (08/12; Jordi: «un modelo más realista de los
  // habitantes y sus comportamientos»). Antes, la gente de las aceras estaba quieta y la de la plaza iba y venía al azar. Ahora cada
  // vecino sale de la puerta de su casa con un motivo y va por las aceras, por la red de calles, hasta su destino: al trabajo (las
  // empresas abiertas del pueblo, según su plantilla), a la estación (quien trabaja fuera), a LABORA o a pasear (quien está en paro), a
  // comprar (las tiendas y el súper; vuelve con la bolsa), al bar, a la plaza (los mayores, más despacio) o al colegio (un adulto con
  // un niño de la mano). Entra, se queda un rato dentro y vuelve a casa. Si se cruzan dos conocidos, a veces se paran a hablar.
  // Cuántos salen por cada motivo sale del motor de ese año (ocupados, quien trabaja fuera, paro, mayores, menores y lo que se gasta en
  // el pueblo); de noche, mucha menos gente, y casi solo al bar o de vuelta. Es una ilustración: la ficha de la plaza dice qué cifra
  // sigue cada motivo.
  const N_CALLE = ligero ? 40 : 90;
  const RED = (() => {
    const T = tramos.filter(t => Math.max(Math.abs(t.x1), Math.abs(t.x2)) < 400).map(t => { const L = Math.hypot(t.x2 - t.x1, t.z2 - t.z1); return { ...t, L, ux: (t.x2 - t.x1) / L, uz: (t.z2 - t.z1) / L }; });
    const nodos = [], nid = (x, z) => { for (const n of nodos) if (Math.abs(n.x - x) < 1 && Math.abs(n.z - z) < 1) return n.id; nodos.push({ id: nodos.length, x, z, ad: [] }); return nodos.length - 1; };
    const sobre = T.map(t => [{ s: 0, id: nid(t.x1, t.z1) }, { s: t.L, id: nid(t.x2, t.z2) }]);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i], b = T[j], den = a.ux * b.uz - a.uz * b.ux; if (Math.abs(den) < 0.2) continue;   // paralelas
      const wx = b.x1 - a.x1, wz = b.z1 - a.z1, sa = (wx * b.uz - wz * b.ux) / den, sb = (wx * a.uz - wz * a.ux) / den;
      const ea = b.ancho / 2 + 3, eb = a.ancho / 2 + 3;   // una calle que acaba en la acera de otra también se une a ella
      if (sa < -ea || sa > a.L + ea || sb < -eb || sb > b.L + eb) continue;
      const x = a.x1 + a.ux * sa, z = a.z1 + a.uz * sa, id = nid(x, z);
      sobre[i].push({ s: Math.max(0, Math.min(a.L, sa)), id }); sobre[j].push({ s: Math.max(0, Math.min(b.L, sb)), id });
    }
    sobre.forEach((lista, i) => { lista.sort((p, q) => p.s - q.s); for (let k = 0; k + 1 < lista.length; k++) { const p = lista[k], q = lista[k + 1]; if (p.id === q.id) continue;
      const d = Math.hypot(nodos[p.id].x - nodos[q.id].x, nodos[p.id].z - nodos[q.id].z); nodos[p.id].ad.push([q.id, d, i]); nodos[q.id].ad.push([p.id, d, i]); } });
    // el punto de acera más cercano a un sitio: tramo, posición sobre él y lado
    function puerta(x, z) { let mejor = null;
      T.forEach((t, i) => { const s = Math.max(0, Math.min(t.L, (x - t.x1) * t.ux + (z - t.z1) * t.uz)), px = t.x1 + t.ux * s, pz = t.z1 + t.uz * s, d = Math.hypot(x - px, z - pz);
        if (!mejor || d < mejor.d) { const lado = Math.sign((x - px) * -t.uz + (z - pz) * t.ux) || 1; mejor = { d, i, s, lado }; } });
      const t = T[mejor.i], off = mejor.lado * (t.ancho / 2 - t.acera / 2);
      return { ...mejor, x: t.x1 + t.ux * mejor.s - t.uz * off, z: t.z1 + t.uz * mejor.s + t.ux * off }; }
    // de una puerta a otra por las aceras (Dijkstra sobre los cruces; la red es pequeña)
    function ruta(A, B, lado) {
      const tA = T[A.i], tB = T[B.i];
      const ini = sobre[A.i].map(p => ({ id: p.id, d: Math.abs(p.s - A.s) })), fin = new Map(sobre[B.i].map(p => [p.id, Math.abs(p.s - B.s)]));
      const dist = new Map(), prev = new Map(), abiertos = [];
      for (const { id, d } of ini) { dist.set(id, d); abiertos.push(id); prev.set(id, null); }
      let meta = null, mejor = Infinity;
      while (abiertos.length) { abiertos.sort((p, q) => dist.get(p) - dist.get(q)); const u = abiertos.shift(), du = dist.get(u);
        if (du >= mejor) break;
        if (fin.has(u) && du + fin.get(u) < mejor) { mejor = du + fin.get(u); meta = u; }
        for (const [v, w, ti] of nodos[u].ad) { const nd = du + w; if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, [u, ti]); if (!abiertos.includes(v)) abiertos.push(v); } } }
      const pts = [{ x: A.x, z: A.z }];
      if (A.i === B.i && (meta == null || Math.abs(A.s - B.s) <= mejor)) { pts.push({ x: B.x, z: B.z }); return pts; }
      if (meta == null) { pts.push({ x: B.x, z: B.z }); return pts; }
      const cad = []; for (let v = meta; v != null; v = prev.get(v) ? prev.get(v)[0] : null) cad.unshift([v, prev.get(v) ? prev.get(v)[1] : A.i]);
      // cada tramo, por su acera (a la derecha según se camina); en los cruces se cruza la calle
      const acera = (ti, x0, z0, x1, z1) => { const t = T[ti], dx = x1 - x0, dz = z1 - z0, sg = Math.sign(dx * t.ux + dz * t.uz) || 1, off = lado * sg * (t.ancho / 2 - t.acera / 2); return [-t.uz * off, t.ux * off]; };
      let x0 = tA.x1 + tA.ux * A.s, z0 = tA.z1 + tA.uz * A.s;
      for (const [v, ti] of cad) { const n = nodos[v], [ox, oz] = acera(ti, x0, z0, n.x, n.z); pts.push({ x: x0 + ox, z: z0 + oz }, { x: n.x + ox, z: n.z + oz }); x0 = n.x; z0 = n.z; }
      const xb = tB.x1 + tB.ux * B.s, zb = tB.z1 + tB.uz * B.s, [ox, oz] = acera(B.i, x0, z0, xb, zb); pts.push({ x: x0 + ox, z: z0 + oz }, { x: xb + ox, z: zb + oz }, { x: B.x, z: B.z });
      return pts.filter((p, k, a) => !k || Math.hypot(p.x - a[k - 1].x, p.z - a[k - 1].z) > 0.05);
    }
    return { T, nodos, puerta, ruta };
  })();
  // casas (puertas) y destinos
  const PUERTAS_CASA = VIVIENDAS.filter(v => v.ed && v.ed.frente).map(v => { const f = v.ed.frente(0); return RED.puerta(f.x, f.z); }).filter(p => p.d < 25);
  const sitio = (x, z) => RED.puerta(x, z);
  const DEST = { estacion: sitio(31, 64), labora: sitio(116, -28), colegio: sitio(131, 12), plaza: sitio(0, -13) };
  const PLAZA_PUNTOS = [[-6, -16], [6, -16], [-8, 0], [8, 0], [0, -20], [-12, -8], [12, -8], [0, 6]];
  const posLocal = id => { const L = LOCALES.get(id); return L && L.pos && (!L.abierto || L.abierto.visible !== false) ? L.pos : null; };
  const ES_TIENDA = id => /^(com_|super|panaderia|farmacia|carniceria|fruteria|ferreteria|kiosco|estanco)/.test(id), ES_BAR = id => /^bar/.test(id);
  // los motivos del año: pesos que salen del motor (calleDelAnio)
  let MOTIVOS = { trabajo: 1, fuera: 1, labora: 0.2, pasea: 0.3, compras: 1, bar: 0.4, mayores: 0.6, colegio: 0.4 }, TRABAJOS = [], TIENDAS = [], BARES = [], nCalle = Math.round(N_CALLE * 0.7);
  function calleDelAnio(r, r0) {
    const hab = r.pueblo.habitantes, fuera = r.pueblo.trabajanFuera || 0, ocup = Math.max(0, (r.pueblo.ocupados || 0) - fuera), par = r.pueblo.parados || 0;
    const may = (r.pueblo.mayores || 0) * hab, men = (r.pueblo.menores || 0) * hab;
    const g = x => x.gasto.consumo * x.gasto.enElPueblo / x.nivel / x.pueblo.habitantes, gRel = g(r) / g(r0);
    // cuántos viajes de cada tipo por cada vecino [EST: proporciones de ilustración]
    MOTIVOS = { trabajo: ocup * 0.8, fuera: fuera * 0.7, labora: par * 0.25, pasea: par * 0.3, compras: hab * 0.12 * gRel, bar: hab * 0.05 * gRel, mayores: may * 0.25, colegio: men * 0.3 };
    TRABAJOS = []; TIENDAS = []; BARES = [];
    for (const e of r.empresas) { if (e.cerrada || !(e.empleo > 0)) continue; const p = posLocal(e.id); if (!p) continue; const s = sitio(p.x, p.z); if (s.d > 40) continue;
      TRABAJOS.push([s, e.empleo]); if (ES_TIENDA(e.id)) TIENDAS.push([s, Math.max(1, e.ventas || 1)]); if (ES_BAR(e.id)) BARES.push([s, Math.max(1, e.ventas || 1)]); }
    const total = Object.values(MOTIVOS).reduce((a, b) => a + b, 0), total0 = calleDelAnio.total0 ?? (calleDelAnio.total0 = total);
    nCalle = Math.round(acotaV(N_CALLE * 0.75 * total / total0, 8, N_CALLE));
    return { motivos: Object.fromEntries(Object.entries(MOTIVOS).map(([k, v]) => [k, v / total])), enLaCalle: nCalle, gastoRel: gRel, trabajos: TRABAJOS.length, tiendas: TIENDAS.length };
  }
  const acotaV = (v, a, b) => Math.max(a, Math.min(b, v));
  const sortea = (pares) => { let t = azar() * pares.reduce((a, p) => a + p[1], 0); for (const p of pares) { t -= p[1]; if (t <= 0) return p[0]; } return pares.length ? pares[pares.length - 1][0] : null; };
  const mCalle = crearMultitud(N_CALLE, true);
  for (let i = 0; i < N_CALLE; i++) mCalle.ocultar(i); mCalle.fin(N_CALLE, false);   // al empezar, nadie en la calle
  const vecinos = Array.from({ length: N_CALLE }, (_, i) => ({ i, estado: "fuera", t: azar() * 6, x: 0, z: 0, ry: 0, paso: azar() * 6, pts: null, k: 0, charlo: 0 }));
  let vestirCalle = true;
  window.__vista = (tx, tz, px, py, pz) => volar(new THREE.Vector3(tx, 0, tz), new THREE.Vector3(px, py, pz), 10);   // para las pruebas
  window.__calle = () => { const c = {}, m = {}; for (const v of vecinos) { c[v.estado] = (c[v.estado] || 0) + 1; if (v.estado !== "fuera") m[v.motivo] = (m[v.motivo] || 0) + 1; } return { nCalle, puertas: PUERTAS_CASA.length, nodos: RED.nodos.length, tramos: RED.T.length, trabajos: TRABAJOS.length, tiendas: TIENDAS.length, bares: BARES.length, estados: c, motivos: m, lejos: vecinos.filter(v => v.estado === "va" && v.k > 1 && v.k < v.pts.length - 1 && !RED.T.some(t => { const s = Math.max(0, Math.min(t.L, (v.x - t.x1) * t.ux + (v.z - t.z1) * t.uz)); return Math.hypot(v.x - t.x1 - t.ux * s, v.z - t.z1 - t.uz * s) < t.ancho / 2 + 1; })).map(v => [v.motivo, +v.x.toFixed(1), +v.z.toFixed(1), v.k, v.pts.length]), muestra: vecinos.filter(v => v.estado === "va").slice(0, 6).map(v => [v.motivo, +v.x.toFixed(1), +v.z.toFixed(1), v.pts.length]) }; };   // para las pruebas
  function nuevoViaje(v) {
    if (!PUERTAS_CASA.length) return;
    const noche_ = noche, pesos = noche_ ? { bar: MOTIVOS.bar * 2 + 1, fuera: MOTIVOS.fuera * 0.3, pasea: MOTIVOS.pasea * 0.2 } : MOTIVOS;
    let motivo = sortea(Object.entries(pesos));
    let dest = null, edad = "adulto";
    if (motivo === "trabajo") dest = sortea(TRABAJOS);
    else if (motivo === "compras") dest = sortea(TIENDAS);
    else if (motivo === "bar") dest = sortea(BARES);
    else if (motivo === "fuera") dest = DEST.estacion;
    else if (motivo === "labora") dest = DEST.labora;
    else if (motivo === "colegio") dest = DEST.colegio;
    else { dest = DEST.plaza; if (motivo === "mayores") edad = "mayor"; }
    if (!dest) { motivo = "pasea"; dest = DEST.plaza; }
    const casa = PUERTAS_CASA[Math.floor(azar() * PUERTAS_CASA.length)];
    v.motivo = motivo; v.casa = casa; v.dest = dest; v.lado = azar() < 0.5 ? 1 : -1;
    v.a = aspecto(azar, { edad }); v.a.objeto = motivo === "colegio" ? null : v.a.objeto === "bolsa" ? null : v.a.objeto;
    if (motivo === "trabajo" && azar() < 0.25) { v.a.chaleco = !v.a.falda; }
    if (motivo === "fuera" && azar() < 0.5) v.a.objeto = "mochila";
    v.v = (0.95 + azar() * 0.4) * v.a.v * (edad === "mayor" ? 0.75 : 1);
    v.pts = RED.ruta(casa, dest, v.lado);
    if (motivo === "pasea" || motivo === "mayores") { const [px, pz] = PLAZA_PUNTOS[Math.floor(azar() * PLAZA_PUNTOS.length)]; v.pts.push({ x: px + (azar() - 0.5) * 3, z: pz + (azar() - 0.5) * 3 }); }
    v.k = 1; v.x = v.pts[0].x; v.z = v.pts[0].z; v.estado = "va"; v.vuelta = false; v.charlo = 0;
    v.nino = null;
    if (motivo === "colegio") v.nino = aspecto(azar, { edad: "nino" });
    vestirCalle = true;
  }
  function volver(v) {
    v.pts = RED.ruta(v.dest, v.casa, v.lado);
    if (v.motivo === "pasea" || v.motivo === "mayores") v.pts.unshift({ x: v.x, z: v.z });
    v.k = 1; v.x = v.pts[0].x; v.z = v.pts[0].z; v.estado = "va"; v.vuelta = true;
    if (v.motivo === "compras") { v.a.objeto = "bolsa"; vestirCalle = true; }   // sale de la tienda con la bolsa
    if (v.motivo === "colegio") v.nino = null;                                      // el niño se queda en clase
  }
  // la mitad de los niños van de la mano: un niño por adulto que va al colegio (en la misma multitud, en el hueco i + N/2 si cabe)
  function moverCalle(dt) {
    const activos = Math.min(N_CALLE, noche ? Math.round(nCalle * 0.3) : nCalle);
    for (let n = 0; n < N_CALLE; n++) { const v = vecinos[n];
      if (n >= activos) { if (v.estado !== "fuera") v.estado = "fuera"; continue; }
      if (v.estado === "fuera") { v.t -= dt; if (v.t <= 0) nuevoViaje(v); continue; }
      if (v.estado === "dentro") { v.t -= dt; if (v.t <= 0) { if (v.vuelta) { v.estado = "fuera"; v.t = 1 + azar() * 6; } else volver(v); } continue; }
      if (v.estado === "charla") { v.t -= dt; if (v.t <= 0) v.estado = "va"; continue; }
      // andar hacia el siguiente punto
      let paso = v.v * dt;
      while (paso > 0 && v.k < v.pts.length) { const p = v.pts[v.k], dx = p.x - v.x, dz = p.z - v.z, d = Math.hypot(dx, dz);
        if (d > 1e-3) v.ry = Math.atan2(dx, dz);
        if (d <= paso) { v.x = p.x; v.z = p.z; paso -= d; v.k++; } else { v.x += dx / d * paso; v.z += dz / d * paso; paso = 0; } }
      v.paso += dt * v.v * 5.2 / v.a.s;
      if (v.k >= v.pts.length) { v.estado = "dentro"; v.t = v.motivo === "trabajo" ? 20 + azar() * 25 : v.motivo === "compras" ? 5 + azar() * 8 : v.motivo === "bar" ? 15 + azar() * 20 : v.motivo === "fuera" ? 3 : 10 + azar() * 15;
        if (v.vuelta) v.t = 0.5; }
    }
    // dos vecinos que se cruzan: a veces se paran a hablar (no con un niño de la mano, ni de noche)
    if (!noche) for (let a = 0; a < activos; a++) { const p = vecinos[a]; if (p.estado !== "va" || p.nino || p.charlo > 0) continue;
      for (let b = a + 1; b < activos; b++) { const q = vecinos[b]; if (q.estado !== "va" || q.nino || q.charlo > 0) continue;
        if (Math.abs(p.x - q.x) < 1.6 && Math.abs(p.z - q.z) < 1.6 && azar() < 0.35) { const t = 3 + azar() * 5; p.estado = q.estado = "charla"; p.t = q.t = t; p.charlo = q.charlo = 1;
          p.ry = Math.atan2(q.x - p.x, q.z - p.z); q.ry = p.ry + Math.PI; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; q.x = p.x + dx / d * 1.1; q.z = p.z + dz / d * 1.1; break; } } }
    // dibujar: los adultos en 0..N-1; los niños de la mano, en los huecos libres del final
    let libre = N_CALLE - 1;
    const ocupado = new Set(vecinos.filter((v, n) => n < activos && v.estado !== "fuera" && v.estado !== "dentro").map(v => v.i));
    for (let n = 0; n < N_CALLE; n++) { const v = vecinos[n];
      if (v.hijoEn != null && (!v.nino || v.estado === "fuera" || v.estado === "dentro")) v.hijoEn = null;
      if (!ocupado.has(n)) { if (![...vecinos].some(w => w.hijoEn === n)) mCalle.ocultar(n); continue; }
      const anda = v.estado === "va" ? 1 : 0;
      if (vestirCalle) mCalle.vestir(n, v.a);
      mCalle.poner(n, { x: v.x, z: v.z, y: ACERA_Y - 0.1, ry: v.ry, a: v.a, paso: v.paso, anda, brazo: v.nino ? -0.35 : 0 });
      if (v.nino) { while (libre > 0 && (ocupado.has(libre) || vecinos.some(w => w !== v && w.hijoEn === libre))) libre--;
        if (libre > n) { v.hijoEn = libre; const ox = Math.cos(v.ry) * 0.7, oz = -Math.sin(v.ry) * 0.7;
          if (vestirCalle) mCalle.vestir(libre, v.nino); mCalle.poner(libre, { x: v.x - ox, z: v.z - oz, y: ACERA_Y - 0.1, ry: v.ry, a: v.nino, paso: v.paso * 1.3, anda, brazo: -0.35 }); libre--; } } }
    mCalle.fin(N_CALLE, vestirCalle); vestirCalle = false;
  }
  // ---------------------------------------------------------------- el trabajo que se ve: polígono y campo (08/12)
  // Jordi: «mejora el movimiento en el polígono y el campo». Polígono: camiones que pasan por la avenida y paran en los muelles,
  // carretillas que cargan palés entre la puerta de la nave y el remolque, y operarios que van y vienen del aparcamiento. Campo:
  // tractores por los caminos de la huerta y labradores entre los naranjos; en la campaña (de noviembre a marzo) muchos más, con
  // cajas de naranjas. Cuántos sale del motor (ventas de la fábrica y la logística, empleo del polígono, ventas de la cooperativa)
  // y de la hora: de noche, casi nada. Es ilustración: el número es del motor; los recorridos, no.
  const TRAB = { camiones: [], carretillas: [], operarios: [], tractores: [], labradores: [], nCam: 4, nCarr: 4, nOper: 8, nTrac: 2, nLab: 4, campana: false };
  const matCab = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.2 });
  const camCab = instR(new THREE.BoxGeometry(2.5, 2.7, 2.3), matCab, 8), camRem = instR(new THREE.BoxGeometry(2.5, 3.2, 9.5), M("camion|#e8e8e4"), 8);
  const carCuerpo = instR(new THREE.BoxGeometry(1.15, 1.2, 2.1), M("metal|#e3b21d"), 10), carMastil = instR(new THREE.BoxGeometry(0.9, 2.4, 0.12), M("metal|#3a3d40"), 10), carPale = instR(new THREE.BoxGeometry(1.1, 0.9, 1.1), M("madera|#b58a55"), 10);
  const tracCuerpo = instR(new THREE.BoxGeometry(1.5, 1.1, 2.8), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }), 4), tracCab = instR(new THREE.BoxGeometry(1.4, 1.3, 1.3), M("vidrio|#7d97a3"), 4),
    tracRueda = instR(new THREE.CylinderGeometry(0.8, 0.8, 2.15, 14).rotateZ(Math.PI / 2), M("metal|#232526"), 8), tracRemolque = instR(new THREE.BoxGeometry(1.8, 0.8, 3.2), M("madera|#8a6a45"), 4);
  const cajasNar = instR(new THREE.BoxGeometry(0.55, 0.32, 0.38), M("naranja|#f08a1c"), 120, false);
  const mTrabajo = crearMultitud(ligero ? 18 : 34);
  const EJES_POL = { este: 8.2, oeste: 12.6, x0: 24, x1: 378 };
  const PARCELAS = []; for (let i = -12; i < 18; i++) for (let j = 0; j < 7; j++) { const x0 = -300 + i * 30, z0 = 92 + j * 30;
    if ((x0 > -150 && x0 < -60 && j < 2) || Math.abs(x0 + 95) < 14 || (i * 7 + j * 3) % 5 === 0 || Math.abs(x0) >= 700) continue; PARCELAS.push([x0, z0]); }
  const CAMINOS = [0, 1, 2, 3, 4, 5].map(j => 92 + j * 30 + 28.5);
  { let s = 4242; const rf = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 8; i++) TRAB.camiones.push({ x: EJES_POL.x0 + rf() * (EJES_POL.x1 - EJES_POL.x0), dir: i % 2 ? -1 : 1, v: 9 + rf() * 4, para: 0, col: ["#2e5c8a", "#b8463a", "#f2f2ef", "#3f6b3a", "#5a5f66"][i % 5] });
    for (let i = 0; i < 10; i++) { const xs = [...MUELLES.fabrica, ...MUELLES.logis]; TRAB.carretillas.push({ x: xs[i % xs.length] + (rf() - 0.5) * 1.5, f: rf(), v: 0.18 + rf() * 0.1, carga: rf() < 0.5 }); }
    for (let i = 0; i < 18; i++) { const px = PLAZAS[(i * 7) % PLAZAS.length]; const nave = px[0] < 312 ? [276 + (rf() - 0.5) * 50, -95] : [343 + (rf() - 0.5) * 50, -101];
      TRAB.operarios.push({ a: [px[0], px[1] + (px[1] < -107 ? -2.6 : 2.6)], b: nave, f: rf(), ida: rf() < 0.5, espera: rf() * 8, paso: 0, ap: aspecto(rf, { edad: "adulto", camisa: ["#2b4a6f", "#3a3f46", "#5b6b2f"][i % 3] }) }); }
    for (let i = 0; i < 4; i++) TRAB.tractores.push({ z: CAMINOS[(i * 2 + 1) % CAMINOS.length], x: -600 + rf() * 780, dir: i % 2 ? -1 : 1, v: 2.4 + rf(), col: ["#b8312b", "#2f6b34", "#1f4f8a", "#c8962b"][i] });
    for (let i = 0; i < 16; i++) { const [x0, z0] = PARCELAS[Math.floor(rf() * PARCELAS.length)], a = Math.floor(rf() * 5), b = Math.floor(rf() * 6);
      TRAB.labradores.push({ x0, z0, a, b, x: x0 + 4.7 + a * 4.4, z: z0 + 2.5 + b * 4.4, t: rf() * 20, paso: 0, ap: aspecto(rf, { edad: "adulto", camisa: ["#6b7d4a", "#8a5a3a", "#3e5a6e", "#c9c2a8"][i % 4] }) }); }
    TRAB.operarios.forEach(o => { o.ap.chaleco = true; o.ap.objeto = null; o.ap.falda = null; }); TRAB.labradores.forEach(o => { o.ap.objeto = null; o.ap.falda = null; });
    TRAB.camiones.forEach((c, i) => camCab.setColorAt(i, new THREE.Color(c.col))); TRAB.tractores.forEach((c, i) => tracCuerpo.setColorAt(i, new THREE.Color(c.col)));
    let k = 0; for (const o of [...TRAB.operarios.slice(0, ligero ? 10 : 18), ...TRAB.labradores.slice(0, ligero ? 8 : 16)]) { o.slot = k; mTrabajo.vestir(k, o.ap); k++; } TRAB.slots = k;
  }
  function trabajoDelAnio(H, r, r0) {   // cuántos de cada, con el motor
    const vF = ventasRel(H, "fabrica"), vL = ventasRel(H, "logis"), coop = ventasRel(H, "coop") || 0;
    const PLANT = ["fabrica", "logis", "bolleria", "alu", "constr"], emp = x => PLANT.reduce((a, id) => { const e = empDe(x, id); return a + (e && !e.cerrada ? e.empleo : 0); }, 0);
    const eRel = emp(r) / Math.max(1, emp(r0));
    TRAB.nCam = Math.round(acota(5 * (vF + vL) / 2, 0, 8)); TRAB.nCarr = Math.round(acota(6 * (vF + vL) / 2, 0, 10)); TRAB.nOper = Math.round(acota((ligero ? 10 : 18) * 0.6 * eRel, 0, ligero ? 10 : 18));
    TRAB.campana = [10, 11, 0, 1, 2].includes(luzMes);
    TRAB.nLab = Math.round(acota(TRAB.campana ? (ligero ? 8 : 16) * coop : 4 * Math.min(1, coop), 0, ligero ? 8 : 16)); TRAB.nTrac = TRAB.campana ? 4 : 2;
    return { camiones: TRAB.nCam, carretillas: TRAB.nCarr, operarios: TRAB.nOper, labradores: TRAB.nLab, tractores: TRAB.nTrac, campana: TRAB.campana, ventasPoligono: (vF + vL) / 2, empleoPoligono: eRel, cooperativa: coop };
  }
  window.__trabajo = () => ({ n: { cam: TRAB.nCam, carr: TRAB.nCarr, oper: TRAB.nOper, lab: TRAB.nLab, trac: TRAB.nTrac, campana: TRAB.campana, slots: TRAB.slots }, lab: TRAB.labradores.slice(0, 4).map(o => [Math.round(o.x), Math.round(o.z)]), trac: TRAB.tractores.map(t => [Math.round(t.x), t.z]) });   // para las pruebas
  function moverTrabajo(dt) {
    const noct = noche ? 0.25 : 1;
    // camiones por la avenida del polígono: van, a veces paran un rato delante de un muelle, y vuelven por el otro carril
    const nC = Math.round(TRAB.nCam * noct); let i = 0;
    for (const c of TRAB.camiones.slice(0, nC)) {
      if (c.para > 0) c.para -= dt; else { c.x += c.dir * c.v * dt; if (c.x > EJES_POL.x1) { c.x = EJES_POL.x1; c.dir = -1; } if (c.x < EJES_POL.x0) { c.x = EJES_POL.x0; c.dir = 1; }
        if (c.x > 245 && c.x < 370 && azar() < dt * 0.04) c.para = 4 + azar() * 6; }
      const z = c.dir > 0 ? EJES_POL.este : EJES_POL.oeste, ry = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      ponerI(camCab, i, c.x + c.dir * 5.4, 1.75, z, ry); ponerI(camRem, i, c.x - c.dir * 0.8, 2.05, z, ry); i++; }
    camCab.count = camRem.count = i; camCab.instanceMatrix.needsUpdate = camRem.instanceMatrix.needsUpdate = true; if (camCab.instanceColor) camCab.instanceColor.needsUpdate = true;
    // carretillas: de la puerta de la nave (z = −15) al remolque (z = −9.5) y vuelta, con el palé en las horquillas a la ida
    const nK = Math.round(TRAB.nCarr * noct); i = 0;
    for (const k of TRAB.carretillas.slice(0, nK)) { k.f += dt * k.v; if (k.f >= 1) { k.f -= 1; k.carga = !k.carga; }
      const u = k.f < 0.5 ? k.f * 2 : 2 - k.f * 2, z = -15 + 5.2 * (k.carga ? u : 1 - u), ry = Math.PI;
      ponerI(carCuerpo, i, k.x, 0.75, z, ry); ponerI(carMastil, i, k.x, 1.4, z + 1.1, ry); if (k.carga !== (k.f >= 0.5)) ponerI(carPale, i, k.x, 0.6, z + 1.7, ry); else ponerI(carPale, i, k.x, -5, z, 0); i++; }
    for (const m of [carCuerpo, carMastil, carPale]) { m.count = i; m.instanceMatrix.needsUpdate = true; }
    // tractores por los caminos de la huerta, con el remolque cargado de cajas en la campaña
    const nT = noche ? 0 : TRAB.nTrac; i = 0;
    for (const t of TRAB.tractores.slice(0, nT)) { t.x += t.dir * t.v * dt; if (t.x > 190) { t.x = 190; t.dir = -1; } if (t.x < -620) { t.x = -620; t.dir = 1; }
      const ry = t.dir > 0 ? Math.PI / 2 : -Math.PI / 2, s = t.dir;
      ponerI(tracCuerpo, i, t.x, 1.05, t.z, ry); ponerI(tracCab, i, t.x - s * 0.5, 2.25, t.z, ry);
      ponerI(tracRueda, 2 * i, t.x - s * 0.8, 0.8, t.z, ry, 1, 1.05, 1.05); ponerI(tracRueda, 2 * i + 1, t.x + s * 1.05, 0.5, t.z, ry, 0.9, 0.62, 0.62);
      ponerI(tracRemolque, i, t.x - s * 3.6, 0.95, t.z, ry); i++; }
    tracCuerpo.count = tracCab.count = tracRemolque.count = i; tracRueda.count = 2 * i;
    for (const m of [tracCuerpo, tracCab, tracRemolque, tracRueda]) m.instanceMatrix.needsUpdate = true; if (tracCuerpo.instanceColor) tracCuerpo.instanceColor.needsUpdate = true;
    // gente: operarios (con chaleco) entre el coche y la puerta de atrás; labradores entre los naranjos
    const nO = Math.round(TRAB.nOper * noct), nL = noche ? 0 : TRAB.nLab; let cajas = 0;
    TRAB.operarios.forEach((o, n) => { if (o.slot == null) return; if (n >= nO) return mTrabajo.ocultar(o.slot);
      if (o.espera > 0) { o.espera -= dt; return mTrabajo.ocultar(o.slot); }
      const [ax, az] = o.ida ? o.a : o.b, [bx, bz] = o.ida ? o.b : o.a, d = Math.hypot(bx - ax, bz - az); o.f += dt * 1.3 / Math.max(1, d); o.paso += dt * 6;
      if (o.f >= 1) { o.f = 0; o.ida = !o.ida; o.espera = 6 + azar() * 20; return mTrabajo.ocultar(o.slot); }
      mTrabajo.poner(o.slot, { x: ax + (bx - ax) * o.f, z: az + (bz - az) * o.f, y: 0.05, ry: Math.atan2(bx - ax, bz - az), a: o.ap, paso: o.paso, anda: 1 }); });
    TRAB.labradores.forEach((o, n) => { if (o.slot == null) return; if (n >= nL) return mTrabajo.ocultar(o.slot);
      o.t -= dt; o.paso += dt * 3;
      if (o.t <= 0) { o.b = (o.b + 1) % 6; o.t = 8 + azar() * 14; }   // al naranjo de al lado
      const zt = o.z0 + 2.5 + o.b * 4.4, anda = Math.abs(zt - o.z) > 0.05; if (anda) o.z += Math.sign(zt - o.z) * Math.min(Math.abs(zt - o.z), dt * 1.1);
      mTrabajo.poner(o.slot, { x: o.x, z: o.z, y: 0.12, ry: anda ? (zt > o.z ? 0 : Math.PI) : -Math.PI / 2, a: o.ap, paso: o.paso, anda: anda ? 1 : 0, brazo: anda ? 0 : 0.9 + 0.3 * Math.sin(o.paso) });
      if (TRAB.campana && cajas < 117) for (let c = 0; c < 3; c++) ponerI(cajasNar, cajas++, o.x + 1.2, 0.28 + c * 0.33, o.z0 + 2.5 + ((o.b + 3) % 6) * 4.4); });
    cajasNar.count = cajas; cajasNar.instanceMatrix.needsUpdate = true;
    mTrabajo.fin(TRAB.slots, !TRAB.vestido); TRAB.vestido = true;
  }
  function moverReal(dt, t) { moverVapor(t); if (nRiders) moverRiders(dt); moverCalle(dt); moverTrabajo(dt); }

  // 2, 3 y 10: personas quietas (mayores en los bancos, niños en el patio, operarios en la obra)
  const mQuietos = crearMultitud(60, false);
  const BANCOS = [[-9, -4, Math.PI / 2], [9, -4, -Math.PI / 2], [0, -11, 0], [0, 4, Math.PI]].flatMap(([x, z, r]) => [-0.45, 0.45].map(d => { const ax = Math.cos(r), az = -Math.sin(r), px = x + ax * d, pz = z + az * d; return [px, pz, Math.atan2(0 - px, -4 - pz)]; }));
  // 6. el deterioro: baches y manchas
  const matBache = new THREE.MeshStandardMaterial({ color: "#2f3133", roughness: 0.95 });
  const baches = instR(new THREE.CylinderGeometry(1, 1, 0.02, 9), matBache, 40, false);
  // la mancha de humedad: borde irregular y difuminado, más cargada abajo, con chorretones (textura hecha en un lienzo)
  const texMancha = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d"); let sm = 5; const rf = () => { sm = (sm * 16807) % 2147483647; return (sm - 1) / 2147483646; };
    for (let i = 0; i < 26; i++) { const x = 20 + rf() * 88, y = 30 + rf() * 80, r = 10 + rf() * 22, g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.32)"); g.addColorStop(1, "rgba(255,255,255,0)"); k.fillStyle = g; k.fillRect(0, 0, 128, 128); }
    for (let i = 0; i < 7; i++) { const x = 24 + rf() * 80, w = 2 + rf() * 4, g = k.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.4, "rgba(255,255,255,0.22)"); g.addColorStop(1, "rgba(255,255,255,0.05)"); k.fillStyle = g; k.fillRect(x, 10, w, 110); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const matMancha = new THREE.MeshStandardMaterial({ color: "#4f473a", alphaMap: texMancha, roughness: 1, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const SITIOS_BACHE = { carretera: Array.from({ length: 18 }, (_, i) => [218 + i * 9 + rr(i, 1) * 4, 10 + (rr(i, 2) - 0.5) * 7]),
    poligono: Array.from({ length: 18 }, (_, i) => [222 + rr(i, 3) * 150, -28 + rr(i, 4) * 24]) };
  // 9. la puerta metálica de las viviendas del banco; 12. el barro en la fachada
  const enFach = (ed, w, h, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); enFachada(ed, m, x, y, z); extrasReal.add(m); return m; };
  const matBarro = new THREE.MeshStandardMaterial({ color: "#7a6648", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const matCharco = new THREE.MeshStandardMaterial({ color: "#56646c", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.8, depthWrite: false });
  const ASFALTOS = ["asfalto|#55585d", "asfalto|#7a7c7d", "asfalto|#6a6d71"].map(k => ({ m: M(k), c: M(k).color.clone(), r: M(k).roughness }));
  // 13. la luz según el mes: sol más alto en verano y más bajo y algo más cálido en invierno; calima de lejos en verano
  const SOL0 = new THREE.Vector3(80, 260, 150), DIA = { int: 3.0, col: "#fff1dc" };
  function luzDelMes(mes = new Date().getMonth()) {
    const v = Math.cos(2 * Math.PI * (mes - 5.5) / 12);   // 1 a mitad de junio, −1 a mitad de diciembre
    const elev = (56.8 + 11 * v) * Math.PI / 180, h = Math.hypot(SOL0.x, SOL0.z), R = SOL0.length();
    sol.position.set(80 + SOL0.x / h * Math.cos(elev) * R, Math.sin(elev) * R, SOL0.z / h * Math.cos(elev) * R);
    DIA.int = 2.9 + 0.15 * v; DIA.col = "#" + new THREE.Color("#ffe7c9").lerp(new THREE.Color("#fff4e3"), (v + 1) / 2).getHexString();
    escena.fog.near = 850 - 90 * Math.max(0, v); escena.fog.far = 3400 - 300 * Math.max(0, v) + 150 * Math.max(0, -v);
    if (!noche) { sol.intensity = DIA.int; sol.color.set(DIA.col); }
    renderer.shadowMap.needsUpdate = true; pedir(); return { mes, elevacion: Math.round(elev * 180 / Math.PI) };
  }

  function dibujarRealismo(est) {
    for (const g of golpesReal) golpes.splice(golpes.indexOf(g), 1); golpesReal = [];
    extrasReal.traverse(o => { if (o.geometry) o.geometry.dispose(); }); extrasReal.clear();
    if (!real) luzDelMes(luzMes);   // la primera vez: la luz del mes de hoy
    const H = est.historia, r = H[H.length - 1], r0 = H[0], hab = r.pueblo.habitantes, hab0 = r0.pueblo.habitantes;
    real = { anio: r.anio };
    // 1. plantillas → coches; ventas → camiones; uso de la capacidad → vapor
    const PLANT = ["fabrica", "logis", "bolleria", "alu", "constr", "taller_chapa"];
    const emp = ids => ids.reduce((a, id) => { const x = empDe(r, id); return a + (x && !x.cerrada ? x.empleo : 0); }, 0), emp0 = PLANT.reduce((a, id) => a + ((empDe(r0, id) || {}).empleo || 0), 0);
    const nCoches = Math.round(acota(PLAZAS.length * 0.55 * emp(PLANT) / Math.max(1, emp0), 0, PLAZAS.length));
    for (const m of Object.values(aparcados)) { m.count = nCoches; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    let nc = 0; const camiones = {};
    for (const [id, xs] of Object.entries(MUELLES)) { const n = Math.round(acota(xs.length * 0.7 * ventasRel(H, id), 0, xs.length)); camiones[id] = n;
      for (let i = 0; i < n; i++) { const x = xs[(i * 5) % xs.length]; ponerI(remolques, nc, x, 2.0, -4); ponerI(cabezas, nc, x, 1.7, 2); cabezas.setColorAt(nc, new THREE.Color(id === "fabrica" ? "#2e5d8c" : "#2b5d3a")); nc++; } }
    for (const m of [remolques, cabezas]) { m.count = nc; m.instanceMatrix.needsUpdate = true; } if (cabezas.instanceColor) cabezas.instanceColor.needsUpdate = true;
    const fab = empDe(r, "fabrica"), uso0 = (empDe(r0, "fabrica") || {}).capacidadUsada || 0.64, uso = fab && !fab.cerrada ? (Number.isFinite(fab.capacidadUsada) ? fab.capacidadUsada : uso0) : 0;   // el año 1 no trae el uso: el de partida
    nVapor = Math.round(acota(NV * 0.75 * uso / uso0, 0, NV)); moverVapor(performance.now());
    real.poligono = { coches: nCoches, plazas: PLAZAS.length, empleo: Math.round(emp(PLANT)), empleo0: Math.round(emp0), camiones, muelles: { fabrica: MUELLES.fabrica.length, logis: MUELLES.logis.length }, uso, uso0, vapor: nVapor };
    golpeR(313, 2, -107.5, 140, 4, 14, { id: "real-aparcamiento", nombre: "Aparcamiento del polígono" });
    golpeR(300, 20, -80, 4, 40, 4, { id: "real-chimenea", nombre: "Chimenea de la fábrica" });
    // 2. gente en la plaza: lo que gastan los hogares en el pueblo, en euros de hoy, por persona
    const gastoPueblo = x => x.gasto.consumo * x.gasto.enElPueblo / x.nivel / x.pueblo.habitantes;
    const gRel = gastoPueblo(r) / gastoPueblo(r0);
    nPaseo = Math.round(acota(paseantes.length * (0.35 + 0.65 * gRel), 4, paseantes.length));
    real.plaza = { paseantes: nPaseo, de: paseantes.length, gastoRel: gRel };
    real.calle = calleDelAnio(r, r0);
    real.trabajo = trabajoDelAnio(H, r, r0);   // (08/12) el trabajo que se ve en el polígono y el campo   // (08/12) vecinos por la calle: por qué motivo sale cada uno, según el motor
    // 10 y 3: quietos
    const quietos = []; let sq = r.anio * 53 + 7; const az = () => { sq = (sq * 16807) % 2147483647; return (sq - 1) / 2147483646; };
    const may = r.pueblo.mayores * hab, may0 = r0.pueblo.mayores * hab0, men = r.pueblo.menores * hab, men0 = r0.pueblo.menores * hab0;
    const nMay = Math.round(acota(4.5 * may / may0, 1, BANCOS.length));
    for (let i = 0; i < nMay; i++) { const [x, z, ry] = BANCOS[(i * 5) % BANCOS.length]; quietos.push({ x, z, ry, sentado: true, bajo: 0.3, a: aspecto(az, { edad: "mayor" }) }); }
    const nNin = Math.round(acota(18 * men / men0, 2, 26));
    for (let i = 0; i < nNin; i++) quietos.push({ x: 115 + az() * 32, z: 33 + az() * 18, ry: az() * 6.28, a: aspecto(az, { edad: "nino" }), brazo: az() < 0.3 ? -1.2 : 0 });
    // aulas cerradas: persianas bajadas en las ventanas del colegio, una por cada 1/18 de alumnos menos que el primer año
    const col = x => ((x.servicios && x.servicios.servicios) || []).find(s => s.id === "colegio"), u = col(r), u0 = col(r0);
    const cerradas = u && u0 ? Math.round(acota((1 - u.usuarios / u0.usuarios) * 18, 0, 12)) : 0;
    for (let i = 0; i < cerradas; i++) { const k = [8, 0, 7, 1, 6, 2, 5, 3, 4][i % 9], p = i < 9 ? 1 : 0, lx = -22 + 3 + k * 4.75;
      cajaR("persiana|#c9b48a", 2.6, 1.8, 0.05, 131 - lx, 1.8 + p * 3.3, 16 - 0.09, 0, extrasReal, false); }
    real.edades = { mayores: may, mayores0: may0, enBancos: nMay, menores: men, menores0: men0, enPatio: nNin, alumnos: u ? u.usuarios : null, alumnos0: u0 ? u0.usuarios : null, aulasCerradas: cerradas };
    golpeR(0, 1, -4, 22, 2, 18, { id: "real-plaza", nombre: "La plaza" });
    golpeR(131, 1.2, 42, 40, 2.4, 22, { id: "real-colegio", nombre: "El patio del colegio" });
    // 3. la obra: con operarios si va; parada si la constructora vende un 15 % menos que hace dos años o ha cerrado
    const kAnt = Math.max(0, H.length - 3), constr = empDe(r, "constr"), cAhora = ventasRel(H, "constr"), cAntes = ventasRel(H, "constr", kAnt) || 1;
    const parada = obra.visible && (!constr || constr.cerrada || cAhora < 0.85 * cAntes);
    if (obra.visible && !parada) for (const [x, z, y] of [[192, -58.5, 0], [199.5, -59, 0], [194, -64, 3.3], [200, -66, 6.3]]) { const a = aspecto(az, { edad: "adulto", camisa: "#f2b134" }); a.chaleco = true; a.objeto = null; a.falda = null; quietos.push({ x, z, ry: az() * 6.28, a, y }); }
    if (parada) { const c = placa("OBRA ATURADA", 3.4, 0.8, { fondo: "#3b3f46", tinta: "#f2d24b", fuente: "bold 52px Arial", ancho: 320, alto: 76 }); c.position.set(193, 1.4, -55.9); extrasReal.add(c);
      for (let i = 0; i < 14; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + rr(i, 9) * 0.3, 0), M("hoja|#7f9a4a")); h.position.set(191 + rr(i, 5) * 13, 0.2, -69 + rr(i, 6) * 12); h.scale.y = 0.6; extrasReal.add(h); } }
    real.obra = { enMarcha: obra.visible, parada, ventasConstr: cAhora, ventasConstrAntes: cAntes };
    quietos.slice(0, 60).forEach((p, i) => { mQuietos.vestir(i, p.a); mQuietos.poner(i, p); }); mQuietos.fin(Math.min(60, quietos.length), true);
    // 4. el sol
    const plantas = (r.solar && r.solar.plantas) || (est.sol && est.sol.plantas) || [];
    real.solar = { plantas: plantas.map(p => ({ suelo: p.suelo, mw: p.mw, ha: p.ha, anio: p.anio })), ...dibujarSolar(plantas) };
    if (plantas.some(p => p.suelo === "cubiertas")) golpeR(276, 14, -55, 66, 2, 78, { id: "real-solar", nombre: "Placas solares en las naves" });
    // 5. naranjas: la cosecha del año (el motor la baja con la sequía)
    const cos = r.ambiente ? acota(r.ambiente.cosecha ?? 1, 0, 1.3) : 1;
    if (frutos) { frutos.count = Math.round(frutos.userData.total * acota(cos, 0.15, 1)); frutos.instanceMatrix.needsUpdate = true; }
    real.huerta = { cosecha: cos, dotacion: r.ambiente ? r.ambiente.dotacion : null };
    // 6. deterioro
    const ED = (r.fiscal && r.fiscal.estadoDe) || {}, dCar = 1 - (ED.carretera ?? 1), dPol = 1 - (ED.poligono ?? 1), dEsc = 1 - (ED.escuela ?? 1), dSal = 1 - (ED.salud ?? 1);
    let nb = 0; const bach = (lista, d, y) => { const n = Math.round(acota(d / 0.15, 0, 1) * lista.length); for (let i = 0; i < n; i++) { const [x, z] = lista[i], s = 0.5 + rr(i, 7) * 0.7; ponerI(baches, nb++, x, y, z, rr(i, 8) * 3, s, 1, s * (0.7 + rr(i, 9) * 0.5)); } return n; };
    const bCar = bach(SITIOS_BACHE.carretera, dCar, 0.135), bPol = bach(SITIOS_BACHE.poligono, dPol, 0.145); baches.count = nb; baches.instanceMatrix.needsUpdate = true;
    const manchas = (d, x0, z0, ry, ancho, alto, sal) => { const n = Math.round(acota(d / 0.12, 0, 1) * 7); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 + rr(i, sal) * 2.6, 1.6 + rr(i, sal + 1) * 2.2), matMancha);
      const lx = (rr(i, sal + 2) - 0.5) * (ancho - 3), y = 0.6 + rr(i, sal + 3) * (alto - 1.6); m.position.set(x0 + Math.cos(ry) * lx, y, z0 - Math.sin(ry) * lx); m.rotation.y = ry; extrasReal.add(m); } return n; };
    const mEsc = manchas(dEsc, 131, 15.93, Math.PI, 44, 7.5, 20), mSal = manchas(dSal, 6, -65.93, 0, 12, 7, 30);
    if (dEsc > 0.1) for (let i = 0; i < 4; i++) cajaR("metal|" + (i % 2 ? "#c8202a" : "#f1f0ea"), 1.6, 0.9, 0.1, 140 + i * 1.7, 0.45, 15.6, 0);   // vallas: «zona en reparación»
    real.deterioro = { carretera: ED.carretera ?? 1, poligono: ED.poligono ?? 1, escuela: ED.escuela ?? 1, salud: ED.salud ?? 1, baches: { carretera: bCar, poligono: bPol }, manchas: { colegio: mEsc, consultorio: mSal } };
    if (bCar + bPol) golpeR(300, 1, -8, 170, 2, 40, { id: "real-baches", nombre: "Baches en el polígono" });
    // 7. la cesta de la semana: lo que gastaba en comida un hogar medio el primer año, a los precios de este año
    const cesta0 = (r0.gasto.porGrupo.alim || 0) / r0.pueblo.hogares / 52, cesta = cesta0 * r.precios.alim / r0.precios.alim;
    { const c = placa(`CISTELLA DE LA SETMANA\n${cesta.toFixed(2).replace(".", ",")} €`, 4.2, 1.6, { fondo: "#fff7e0", tinta: "#c8202a", fuente: "bold 46px Arial", ancho: 420, alto: 160 }); c.position.set(40.8, 3.3, 40.5); c.rotation.y = -Math.PI / 2; extrasReal.add(c); }
    real.cesta = { euros: cesta, euros0: cesta0 }; golpeR(40.5, 3.3, 40.5, 1, 2, 4.4, { id: "real-cesta", nombre: "La cesta de la semana" });
    // 8. riders
    const nRid = r.ampl && r.ampl.plataformas ? r.ampl.plataformas.riders || 0 : 0;
    nRiders = Math.min(NR, Math.round(nRid)); moverRiders(0); real.riders = { personas: nRid, enLaCalle: nRiders, donde: nRiders ? [Math.round(riders[0].x), Math.round(riders[0].z)] : null };
    // 9. viviendas que vende el banco: puerta metálica (las mismas de los carteles «VENDA BANC»)
    const vB = vivienda && vivienda.banco ? vivienda.banco : 0; let puertas = 0;
    if (vB) for (const x of (vivienda.casasBanco || [])) {   // las mismas casas de los carteles (dibujarVivienda)
        const ed = VIVIENDAS[x].ed; if (!ed) continue; const px = VIVIENDAS[x].tipo === "casa" ? (ed.ancho > 6.5 ? -ed.ancho / 4 : -ed.ancho / 2 + 1.3) : 0;
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.5, 0.06), M("metal|#8a8f94")); enFachada(ed, m, px, 1.25, 0.09); extrasReal.add(m); puertas++; }
    real.banco = { viviendas: vB, puertas };
    // 11. ventanas: dos grupos de ventanas (un 5 % cada uno) se apagan si hay más pisos vacíos, en venta o del banco que el primer año
    const vac = x => (x.viv ? (x.viv.vacias || 0) + (x.viv.enVenta || 0) + (x.viv.vacantes || 0) : 0) + ((x.banco && x.banco.morosos) || 0);
    const ex = vac(r) - vac(r0);
    ventanas.l3 = ex < 8; ventanas.l4 = ex < 3; real.ventanas = { vacios: vac(r), vacios0: vac(r0), apagadas: (ventanas.l3 ? 0 : 1) + (ventanas.l4 ? 0 : 1) };
    // 12. inundación: solo si el docente lo enciende. Calles mojadas, barro hasta la rodilla en las fachadas de las casas
    // afectadas (las del motor), un contenedor con muebles delante y algún charco
    const sn = est.seguros && est.seguros.siniestro, hayInund = !!(sn && sn.anio === r.anio && r.seguros && r.seguros.afectados > 0);
    const afectados = hayInund ? (r.hogares || []).filter(h => h.siniestro && h.siniestro.afectado) : [];
    let casasInund = 0; const sitiosInund = [];
    const mojar = on => ASFALTOS.forEach(a => { a.m.color.copy(a.c); if (on) a.m.color.multiplyScalar(0.86); a.m.roughness = on ? 0.45 : a.r; });
    mojar(verInundacion && hayInund);
    if (verInundacion && hayInund) { const vistos = new Set();
      for (const h of afectados) { const k = kDe ? kDe(h.id) : null; if (k == null || vistos.has(k) || vistos.size >= 10) continue; vistos.add(k); const v = VIVIENDAS[k]; if (!v || !v.ed || !v.ed.marco) continue;
        enFach(v.ed, v.ed.ancho - 0.2, 0.75, 0, 0.42, 0.07, matBarro);
        const p = (dx, dz) => new THREE.Vector3(dx, 0, dz).applyMatrix4(v.ed.marco), ry = Math.atan2(v.ed.marco.elements[8], v.ed.marco.elements[10]);
        const c = p(1.2, 2.6); cajaR("contenedor|#e0a63a", 4.2, 1.3, 1.8, c.x, 0.75, c.z, ry);                             // el contenedor de obra
        const s = p(0.4, 2.6); cajaR("tela|#7a6a58", 1.8, 0.7, 0.8, s.x, 1.7, s.z, ry + 0.25);                           // un sofá
        const ch = p(-2.2, 2.4); const ag = new THREE.Mesh(new THREE.CircleGeometry(1.4 + rr(k, 3), 14), matCharco); ag.rotation.x = -Math.PI / 2; ag.position.set(ch.x, 0.16, ch.z); extrasReal.add(ag);
        golpeR(c.x, 1, c.z, 5, 2.5, 3, { id: "real-inundacion", nombre: "Una casa inundada", hogar: h.id }); casasInund++; sitiosInund.push([Math.round(c.x), Math.round(c.z)]); } }
    real.inundacion = { hay: hayInund, visible: verInundacion, afectados: r.seguros ? r.seguros.afectados : 0, sinSeguro: r.seguros ? r.seguros.afectadosSinSeguro : 0, dibujadas: casasInund, sitios: sitiosInund };
    real.luz = { mes: luzMes };
  }
  function actualizar(est) {
    verClima(est.historia[est.historia.length - 1].ambiente);
    try { dibujarPoligono(est); } catch (e) { console.warn(e); }
    try { dibujarAmpliaciones(est); } catch (e) { console.warn(e); }
    { const r = est.historia[est.historia.length - 1], g = est.empresas.find(e => e.id === "gasolinera"), precio = 1.60 * (r.precios.transporte / est.historia[0].precios.transporte) * (g && g.precioPropio ? g.precioPropio : 1);
      const tx = texto("95  " + precio.toFixed(3).replace(".", ","), { fondo: "#14181b", tinta: "#ffd24a", fuente: "bold 120px monospace", ancho: 360, alto: 160 }); for (const t of totemsGas) { t.material.map = tx; t.material.needsUpdate = true; } }
    const ult = est.historia[est.historia.length - 1], primero = est.historia[0];
    for (const e of est.empresas) {
      let L = LOCALES.get(e.id);
      if (!L && !e.cerrada && e.id.includes("_nuevo_") && huecos.length) {   // un local nuevo: ocupa un escaparate vacío
        const hu = huecos.shift(); L = hu; L.id = e.id; L.nuevo = true; LOCALES.set(e.id, L); L.hit.userData = { tipo: "emp", id: e.id };
        const nombre = e.mercado === "bares" ? "Bar nou" : e.mercado === "alimentacion" ? "Botiga nova" : e.mercado === "servicios" ? "Despatx" : "Comerç nou";
        L.rot.material.map = texto(nombre, { fondo: "#2f5a45" }); L.rot.material.needsUpdate = true; if (!rotulosMat.includes(L.rot.material)) rotulosMat.push(L.rot.material);
      }
      if (!L) continue;
      const cerrada = !!e.cerrada;
      if (L.abierto) L.abierto.visible = !cerrada; if (L.cerrado) L.cerrado.visible = cerrada;
      if (L.mesas && !cerrada) {   // la terraza se llena según lo que vende el bar
        const x = ult.empresas.find(y => y.id === e.id), x0 = primero.empresas.find(y => y.id === e.id);
        const r = x && x0 && x0.ventas ? x.ventas / est.nivel / x0.ventas : 1;
        let i = 0; L.mesas.traverse(o => { if (o.userData.cliente) { o.visible = (i % 8) / 8 < Math.min(1, 0.75 * r); i++; } });
      }
    }
    dibujarSocial(est); dibujarVivienda(est);
    try { dibujarRealismo(est); } catch (e) { console.warn(e); }
    if (noche) ponerNoche(true);
    renderer.shadowMap.needsUpdate = true; pedir();
  }

  // ---------------------------------------------------------------- botones del mapa
  let vida = !ligero && !quieto;
  const caja = document.createElement("div"); caja.className = "mapa-ctl"; caja.setAttribute("role", "toolbar"); caja.setAttribute("aria-label", "Controles de la maqueta"); document.body.append(caja);
  const boton = (txt, titulo, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.title = titulo; b.setAttribute("aria-label", titulo); b.addEventListener("click", fn); caja.append(b); return b; };
  boton("+", "Acercar", () => acercar(0.65)); boton("−", "Alejar", () => acercar(1.5));
  const bGiro = boton("⟳", "Arrastrar para girar la vista (otra vez: arrastrar para moverse)", () => { ponerArrastre(!arrastraGira); bGiro.setAttribute("aria-pressed", arrastraGira ? "true" : "false"); bGiro.style.background = arrastraGira ? "#1f2a24" : ""; bGiro.style.color = arrastraGira ? "#fff" : ""; });
  bGiro.setAttribute("aria-pressed", "false");
  boton("⟲", "Ver todo el pueblo", () => volar(VISTA.t, VISTA.p));
  boton("⌂", "Ir a tu casa", () => { if (kHogar != null) irA(VIVIENDAS[kHogar].pos, 80); });
  const bNoche = boton("☾", "Noche", () => { ponerNoche(!noche); bNoche.textContent = noche ? "☀" : "☾"; bNoche.title = noche ? "Día" : "Noche"; bNoche.setAttribute("aria-label", bNoche.title); });
  const bVida = boton(vida ? "❚❚" : "▶", vida ? "Parar el movimiento" : "Poner en movimiento", () => { vida = !vida; bVida.textContent = vida ? "❚❚" : "▶"; bVida.title = vida ? "Parar el movimiento" : "Poner en movimiento"; bVida.setAttribute("aria-label", bVida.title); pedir(); });

  // ---------------------------------------------------------------- dibujar solo cuando hace falta (o siempre, si hay movimiento)
  let pendiente = true;
  const pedir = () => { pendiente = true; };
  ctl.addEventListener("change", pedir);
  // de cerca, la sombra del sol se concentra alrededor de lo que se mira: sale mucho más nítida. Lejos, cubre todo el pueblo.
  // Y el detalle pequeño (macetas) solo se dibuja de cerca.
  const SOMBRA_LEJOS = { left: -330, right: 330, top: 260, bottom: -260 }, DESDE_SOL = new THREE.Vector3(80, 260, 150);
  let claveSombra = "";
  function ajustarCerca() {
    // que no se salga del paisaje, y el plano cercano según la altura (a ras de suelo, muy cerca; arriba, más lejos y sin parpadeos)
    const lim = 1900; ctl.target.x = Math.min(PAISAJE.cx + lim, Math.max(PAISAJE.cx - lim, ctl.target.x)); ctl.target.z = Math.min(PAISAJE.cz + lim, Math.max(PAISAJE.cz - lim, ctl.target.z));
    if (cam.position.y < 1.6) cam.position.y = 1.6;
    const nc = modoCam === "normal" ? 2 : Math.min(2, Math.max(0.3, cam.position.y * 0.04));
    if (Math.abs(cam.near - nc) > 0.02) { cam.near = nc; cam.updateProjectionMatrix(); }
    const d = cam.position.distanceTo(ctl.target);
    detalleCerca.visible = d < 170;
    if (ligero) return;
    const cerca = d < 220, r = cerca ? Math.max(35, Math.round(d * 0.85 / 10) * 10) : 0;
    const clave = cerca ? [Math.round(ctl.target.x / (r / 3)), Math.round(ctl.target.z / (r / 3)), r].join() : "lejos";
    if (clave === claveSombra) return; claveSombra = clave;
    const c = sol.shadow.camera;
    if (cerca) { sol.target.position.set(ctl.target.x, 0, ctl.target.z); sol.position.copy(sol.target.position).add(DESDE_SOL); Object.assign(c, { left: -r, right: r, top: r, bottom: -r }); }
    else { sol.target.position.set(80, 0, 0); sol.position.set(160, 260, 150); Object.assign(c, SOMBRA_LEJOS); }
    sol.target.updateMatrixWorld(); c.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
  }
  ctl.addEventListener("change", ajustarCerca);
  ajustarCerca();
  addEventListener("resize", () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); renderer.setSize(W(), H()); montarComp(); pedir(); });
  let tAnt = performance.now(), tiempos = [];
  (function bucle(t) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.1, (t - tAnt) / 1000); tAnt = t;
    if (vuelo) { const k = Math.min(1, (t - vuelo.t0) / vuelo.ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; ctl.target.lerpVectors(vuelo.tA, vuelo.tB, e); cam.position.lerpVectors(vuelo.pA, vuelo.pB, e); if (k >= 1) vuelo = null; pendiente = true; ajustarCerca(); }
    if (moverDron(dt)) pendiente = true;
    ctl.update();
    if (vida && document.visibilityState === "visible") { moverVida(dt, t); moverReal(dt, t); if (marca.visible) marca.getObjectByName("flecha").position.y = VIVIENDAS[kHogar].pos.y - 0.3 + Math.sin(t / 300) * 0.6; pendiente = true; }
    if (!pendiente) return;
    pendiente = false; if (comp) comp.render(); else renderer.render(escena, cam); moverPins();
    // calidad automática: si van más de 45 ms por imagen, se quitan primero la sombra de contacto y luego el desenfoque
    tiempos.push(dt); if (tiempos.length >= 90) { const media = tiempos.slice(10).reduce((a, b) => a + b, 0) / (tiempos.length - 10); tiempos = [];
      if (media > 0.045) { if (calidad.ao) { calidad.ao = false; montarComp(); } else if (calidad.tilt) { calidad.tilt = false; montarComp(); } else if (pr > 1) { pr = 1; renderer.setPixelRatio(1); montarComp(); } } }
  })(performance.now());
  window.__maquetaLista = true;
  // quieto(true): sin gente ni coches moviéndose; solo se dibuja cuando cambia algo (dispositivos de los alumnos)
  const pararVida = (s = true) => { vida = !s; pendiente = true; };
  // capa(colorDe, etiquetas): una capa de datos sobre el pueblo (revisión de atractivo, 2). Tiñe cada edificio de viviendas
  // con el color que le da colorDe(k) (null = sin teñir) y pone etiquetas [{ k, texto, accion }] encima. capa(null) la quita.
  // Las viviendas están fundidas en pocas mallas, así que se tiñen con una caja translúcida un poco mayor que cada edificio.
  let capaMalla = null, capaPins = [];
  function capa(colorDe, etiquetas = []) {
    if (capaMalla) { escena.remove(capaMalla); capaMalla.geometry.dispose(); capaMalla.material.dispose(); capaMalla = null; }
    for (const x of capaPins) { x.b.remove(); const i = pins.indexOf(x); if (i >= 0) pins.splice(i, 1); } capaPins = [];
    if (!colorDe) { pedir(); return; }
    const hits = golpes.filter(g => g.userData && g.userData.tipo === "viv" && colorDe(g.userData.k));
    if (hits.length) {
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.62, depthWrite: false });
      capaMalla = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, hits.length);
      const m4 = new THREE.Matrix4(), c = new THREE.Color();
      hits.forEach((h, i) => { const q = h.geometry.parameters; m4.copy(h.matrixWorld).multiply(new THREE.Matrix4().makeScale(q.width * 1.04 + 0.4, q.height * 1.03 + 0.4, q.depth * 1.04 + 0.4)); capaMalla.setMatrixAt(i, m4); capaMalla.setColorAt(i, c.set(colorDe(h.userData.k))); });
      capaMalla.instanceMatrix.needsUpdate = true; if (capaMalla.instanceColor) capaMalla.instanceColor.needsUpdate = true;
      capaMalla.renderOrder = 4; escena.add(capaMalla);
    }
    for (const e of etiquetas) { const vv = VIVIENDAS[e.k]; if (!vv || !vv.pos) continue; const x = pin(e.texto, vv.pos.clone().add(new THREE.Vector3(0, 6, 0)), e.accion, "pin pin-capa", 4); capaPins.push(x); }
    pedir();
  }
  // foto(): la maqueta tal como se ve ahora, en JPEG, para la portada del periódico (revisión de atractivo, 8). Se dibuja
  // y se copia en el mismo momento, así que no hace falta conservar el búfer de WebGL.
  const foto = (ancho = 900) => { if (comp) comp.render(); else renderer.render(escena, cam); const o = renderer.domElement, k = Math.min(1, ancho / o.width), c = document.createElement("canvas");
    c.width = Math.round(o.width * k); c.height = Math.round(o.height * k); c.getContext("2d").drawImage(o, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.82); };
  return { VIVIENDAS, CALLES: [...CALLES], LOCALES, social: () => social, vivienda: () => vivienda, ligarHogares: f => { kDe = f; }, marcarHogar, actualizar, irA, ver, ponerNoche, ligero, pedir, calidad, quieto: pararVida, foto, capa, camara,
    realismo: () => real, mirar: (desde, hacia) => volar(new THREE.Vector3(hacia.x, hacia.y || 0, hacia.z), new THREE.Vector3(desde.x, desde.y, desde.z), 10), inundacion(on) { if (on === undefined) return verInundacion; verInundacion = !!on; return verInundacion; }, luzDelMes(m) { if (m != null) luzMes = m; return luzDelMes(luzMes); } };
}
