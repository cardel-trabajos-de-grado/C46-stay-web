import { $, crear, boton } from "./comun.js";
import { CENTRO, GUSTOS, LUGARES, aCoordenadas, aPlano } from "./lugares.js";
import { ALFA, RADIO, elegir, horario, ruta, vectorizar } from "./itinerario.js";
const base = vectorizar(LUGARES, GUSTOS), num = (x, d = 1) => x.toLocaleString("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d });
let origen = { ...CENTRO }, vistos = [], paradas = [], recorrido = true;
const NS = "http://www.w3.org/2000/svg", svg = (n, a = {}, ...h) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...h); return e; };
const punto = (c) => { const p = aPlano(c); return [p.este * 50 + 275, 275 - p.norte * 50]; };
for (const g of Object.keys(GUSTOS)) $("gustos").append(crear("label", { className: "ficha" }, crear("input", { type: "checkbox", value: g, checked: ["Cafetería", "Recreación y esparcimiento", "Restaurante"].includes(g), onchange: nuevo }), g));
const elegidos = () => [...document.querySelectorAll("#gustos input:checked")].map((i) => i.value);

function dibujar() {
  const m = $("mapa"), [ox, oy] = punto(origen), en = new Set(paradas.map((p) => p.id)), camino = recorrido ? ruta(origen, paradas) : paradas;
  m.replaceChildren(svg("rect", { width: 550, height: 550, class: "suelo" }), svg("path", { d: "M395 0C350 110 430 190 385 290S430 450 390 550", class: "rio" }), svg("circle", { cx: ox, cy: oy, r: RADIO * 50, class: "radio" }),
    ...base.lugares.filter((l) => !en.has(l.id)).map((l) => { const [x, y] = punto(l); return svg("circle", { cx: x, cy: y, r: 4, class: "otro" }, svg("title", {}, `${l.nombre}, ${l.categoria}`)); }));
  if (camino.length) m.append(svg("polyline", { points: [[ox, oy], ...camino.map(punto)].map((p) => p.join(",")).join(" "), class: "camino" }));
  camino.forEach((l, i) => { const [x, y] = punto(l); m.append(svg("g", { class: "parada" }, svg("circle", { cx: x, cy: y, r: 13 }), svg("text", { x, y: y + 5 }, String(i + 1)), svg("title", {}, l.nombre))); });
  m.append(svg("g", { class: "yo" }, svg("circle", { cx: ox, cy: oy, r: 9 }), svg("title", {}, "Punto de partida")), svg("path", { d: "M20 525h50M20 519v12M70 519v12", class: "escala" }), svg("text", { x: 78, y: 530, class: "rotulo" }, "1 km"));
}
function mostrar() {
  const gustos = elegidos(); $("peso").textContent = num(+$("alfa").value, 1);
  if (!gustos.length) { paradas = []; $("estado").textContent = "Escoja al menos un gusto."; $("paradas").replaceChildren(); $("otra").disabled = true; dibujar(); return; }
  const r = elegir(base, { gustos, extra: $("extra").value, origen, alfa: +$("alfa").value, vistos }); paradas = r.plan;
  const camino = recorrido ? ruta(origen, paradas) : ruta(origen, paradas).sort((a, b) => a.km - b.km), horas = recorrido ? horario(camino) : [];
  const total = ruta(origen, paradas).reduce((s, l) => s + l.tramo, 0);
  $("estado").textContent = paradas.length ? [`${paradas.length} paradas y ${num(total)} km de recorrido.`, r.sinLugares.length && `No hay lugares a menos de ${RADIO} km para: ${r.sinLugares.join(", ")}.`, r.agotados.length && `Ya vio todos los lugares de: ${r.agotados.join(", ")}.`].filter(Boolean).join(" ") : `No hay lugares a menos de ${RADIO} km de ese punto.`;
  $("paradas").replaceChildren(...camino.map((l, i) => crear("li", {}, crear("strong", {}, l.nombre), horas[i] ? crear("span", { className: "hora" }, horas[i]) : "", crear("span", { className: "bloque" }, l.descripcion), crear("span", { className: "bloque suave" }, `${l.categoria} · ${num(l.calificacion)} de 5 · ${recorrido ? `${num(l.tramo)} km desde la parada anterior` : `${num(l.km)} km desde el punto de partida`} · puntaje ${num(l.puntaje, 2)} (similitud ${num(l.similitud, 2)})`))));
  $("otra").disabled = !paradas.length; dibujar();
}
function nuevo() { vistos = []; mostrar(); }
function mover(c) { origen = c; nuevo(); }
$("mapa").onclick = (e) => { const r = $("mapa").getBoundingClientRect(); mover(aCoordenadas(((e.clientX - r.left) / r.width * 550 - 275) / 50, (275 - (e.clientY - r.top) / r.height * 550) / 50)); };
const PUNTOS = { "Centro": [0, 0], "Norte": [0.5, 3], "Río": [2.2, -0.6], "Occidente": [-3.5, 1.5], "Suroccidente": [-2.5, -3] };
$("puntos").append("Punto de partida:", ...Object.entries(PUNTOS).map(([n, p]) => boton(n, () => mover(aCoordenadas(...p)))));
$("alfa").value = ALFA; $("alfa").oninput = nuevo; $("extra").onchange = nuevo;
$("otra").onclick = () => { vistos = [...vistos.filter((v) => !paradas.some((p) => p.id === v)), ...paradas.map((p) => p.id)]; mostrar(); };
for (const b of document.querySelectorAll("[data-orden]")) b.onclick = () => { recorrido = b.dataset.orden === "ruta"; for (const x of document.querySelectorAll("[data-orden]")) x.setAttribute("aria-pressed", x === b); mostrar(); };
mostrar();
