// Noticias de mercados y agua (dosier micro de Fable, 30/11/2026; piezas y cifras de hacer-noticias-micro.mjs).
// «mueve» sale del motor (pueblo.json, noticia el año 2, frente al mismo pueblo sin ella). Valores [PROV] hasta que Jordi decida.
export const NOTICIAS_MICRO = [
  {
    id: "gasolineras-pacto", titulo: "Las dos gasolineras de la carretera ponen el mismo precio",
    piezas: [{ tipo: "precioVenta", empresa: "gasolinera", cambio: 0.045 }, { tipo: "pedidos", empresa: "gasolinera", cambio: -0.25 },
      { tipo: "clientes", empresas: ["gasolinera"], cambio: -0.25, otros: -0.25, destino: "fuera" }, { tipo: "precioFuera", grupo: "transporte", subida: 0.00199 }],
    mueve: "El litro pasa de 1,60 a 1,67 € y cada gasolinera vende un 22 % menos, pero su beneficio pasa de 51.000 a 108.000 €. Los vecinos casi no lo notan en su cesta (el transporte sube un 0,2 %): la mayoría llena el depósito fuera.",
    ensena: "Con pocas empresas, a las dos les conviene vender menos y más caro: si pactan, ganan casi el doble. Pero a cada una le conviene romper el pacto y quitarle clientes a la otra. El pacto aguanta mientras el futuro pese más que la ganancia de romperlo, y la CNMC lo persigue con multas.",
    evidencia: "Modelo de Cournot calibrado para que dos gasolineras sin pacto den la gasolinera del motor (1,60 €/l, margen de 14,4 céntimos). El margen de las grandes redes supera al de las independientes en unos 11-13 c€/l (CNMC); en 2015 la CNMC multó a cinco operadoras por coordinar precios. La probabilidad de que la CNMC lo descubra y la multa del juego son [EST] (dosier micro de Fable, § 2.2).",
  },
  {
    id: "sequia-agua-casa", titulo: "Sequía: el agua de casa sube en el tercer tramo",
    piezas: [{ tipo: "precioFuera", grupo: "energia", subida: 0.00519, sinCarburante: true }],
    mueve: "El recibo medio del agua (381 € al año) sube 8 €. Un hogar de una o dos personas no paga nada más; uno de cuatro, 55 €; uno de cinco, nada, por el tramo de familia numerosa. La partida de luz, agua y gas sube un 0,5 % y dos hogares más pasan a gastar más del 10 % de su renta en energía y suministros.",
    ensena: "Racionar por precio no reparte igual que racionar por cantidad. Un límite de 100 litros por persona y día baja el consumo un 34 % y el recibo 105 € de media: lo pagan todos en agua. El recargo lo pagan en euros los hogares de tres y cuatro personas.",
    evidencia: "Recibo con la tarifa de Alfara del Patriarca y el coste del agua del INE (dosier micro de Fable, § 3.3). El límite de 100 litros sale de la norma catalana de sequía de 2024; no se ha encontrado ninguna norma valenciana con límites ni recargos. El recargo (el tercer tramo cuesta el doble) es una regla del juego [EST], igual que la respuesta del consumo al precio (−0,2).",
  },
];
