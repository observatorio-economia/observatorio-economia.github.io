/* Web neta: ensenya només la ferramenta demanada en l'adreça (#nom) i seguix l'idioma i el mode projector de la pàgina principal. */
(function () {
  var nom = location.hash.slice(1).split("?")[0];
  var tots = document.querySelectorAll("section.view, .wrap > section, .wrap > main > section");
  var meu = document.getElementById("view-" + nom) || document.getElementById(nom);
  function mostra() {
    if (!meu) return;
    tots.forEach(function (s) { if (s !== meu && !s.contains(meu) && !meu.contains(s)) s.classList.add("neta-fora"); });
    /* també els germans que no són la ferramenta (portades, llistes…), però no el peu amb les fonts */
    for (var e = meu; e.parentElement && e.parentElement !== document.body; e = e.parentElement)
      Array.prototype.forEach.call(e.parentElement.children, function (g) {
        if (g !== e && !/^(FOOTER|SCRIPT|STYLE)$/.test(g.tagName)) g.classList.add("neta-fora");
      });
    meu.hidden = false; meu.classList.add("neta-meu");
  }
  /* «Veure sense predir»: les ferramentes s'obrin amb el resultat a la vista */
  function sensePredir() {
    if (!meu) return;
    meu.querySelectorAll("button").forEach(function (b) {
      if (/^(Veure|Ver) sense? predir$|^Ver sin predecir$/.test(b.textContent.trim())) b.click();
    });
  }
  function aplica(d) {
    if (!d || !window.OBS) return;
    if (d.lang && d.lang !== OBS.lang()) OBS.setLang(d.lang);
    if (typeof d.proj === "boolean") document.body.classList.toggle("obs-proj", d.proj);
    setTimeout(sensePredir, 60);
  }
  mostra();
  try { aplica(JSON.parse(window.name)); } catch (e) { aplica({ lang: "va" }); }
  window.addEventListener("message", function (e) { if (e.source === window.parent && e.data && e.data.neta) aplica(e.data); });
  /* i després de cada canvi: el resultat no queda tapat esperant una predicció */
  if (meu) new MutationObserver(sensePredir).observe(meu, { childList: true, subtree: true });
  setTimeout(sensePredir, 300);
})();
