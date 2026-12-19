export const PARADAS = 10, POR_GUSTO = 4, RADIO = 5, CANDIDATOS = 40, ALFA = 0.8;
const rad = Math.PI / 180;
export function haversine(a, b) { const s = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(s)); }
const VACIAS = new Set("para con los las del una por que junto hasta tarde sobre".split(" "));
const palabras = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z]+/).filter((p) => p.length > 2 && !VACIAS.has(p)).map((p) => p.replace(/s$/, ""));

/** Vectores TF-IDF de los lugares y de los gustos, con norma uno. */
export function vectorizar(lugares, gustos) {
  const textos = lugares.map((l) => palabras(`${l.nombre} ${l.categoria} ${l.descripcion}`)), df = new Map();
  for (const t of textos) for (const p of new Set(t)) df.set(p, (df.get(p) ?? 0) + 1);
  const vector = (t) => { const v = new Map(); for (const p of t) if (df.has(p)) v.set(p, (v.get(p) ?? 0) + Math.log(1 + lugares.length / df.get(p))); const n = Math.hypot(...v.values()) || 1; for (const [p, x] of v) v.set(p, x / n); return v; };
  return { lugares: lugares.map((l, i) => ({ ...l, id: i, vector: vector(textos[i]) })), consulta: (gusto, extra = "") => vector(palabras(`${gusto} ${gustos[gusto] ?? ""} ${extra}`)) };
}
export const coseno = (a, b) => { let s = 0; for (const [p, x] of a) s += x * (b.get(p) ?? 0); return s; };
export const puntuar = (cos, km, alfa = ALFA) => alfa * cos + (1 - alfa) * (1 - Math.min(km / RADIO, 1));

/** Candidatos de un gusto dentro del radio, del mayor al menor puntaje. */
function candidatos(base, gusto, extra, origen, alfa) {
  const q = base.consulta(gusto, extra);
  return base.lugares.filter((l) => l.categoria === gusto).map((l) => ({ ...l, gusto, similitud: coseno(q, l.vector), km: haversine(origen, l) })).filter((l) => l.km <= RADIO)
    .sort((a, b) => b.similitud - a.similitud).slice(0, CANDIDATOS).map((l) => ({ ...l, puntaje: puntuar(l.similitud, l.km, alfa) })).sort((a, b) => b.puntaje - a.puntaje);
}
/** Diez paradas: una por gusto, el resto por puntaje con un máximo de cuatro por gusto. Los lugares vistos vuelven solo si faltan. */
export function elegir(base, { gustos, extra = "", origen, alfa = ALFA, vistos = [] }) {
  const orden = new Map(vistos.map((id, i) => [id, i])), grupos = gustos.map((g) => candidatos(base, g, extra, origen, alfa));
  const nuevos = grupos.map((g) => g.filter((l) => !orden.has(l.id))), plan = [], veces = Object.fromEntries(gustos.map((g) => [g, 0]));
  const poner = (l) => { plan.push(l); veces[l.gusto]++; };
  for (const g of nuevos) if (g.length && plan.length < PARADAS) poner(g[0]);
  const llenar = (lista, tope) => { for (const l of lista) { if (plan.length >= PARADAS) return; if (veces[l.gusto] < tope && !plan.some((p) => p.id === l.id)) poner(l); } };
  const resto = nuevos.flat().sort((a, b) => b.puntaje - a.puntaje); llenar(resto, POR_GUSTO); llenar(resto, Infinity);
  llenar(grupos.flat().filter((l) => orden.has(l.id)).sort((a, b) => orden.get(a.id) - orden.get(b.id)), Infinity);
  return { plan: plan.sort((a, b) => a.km - b.km), sinLugares: gustos.filter((_, i) => !grupos[i].length), agotados: gustos.filter((_, i) => grupos[i].length && !nuevos[i].length) };
}
/** Ruta por vecino más cercano. */
export function ruta(origen, plan) {
  const faltan = [...plan], sale = []; let p = origen;
  while (faltan.length) { let k = 0; for (let i = 1; i < faltan.length; i++) if (haversine(p, faltan[i]) < haversine(p, faltan[k])) k = i; const [l] = faltan.splice(k, 1); sale.push({ ...l, tramo: haversine(p, l) }); p = l; }
  return sale;
}
/** Desde las 10:00, 45 minutos por parada y 5 km/h a pie. */
export function horario(paradas) { let m = 600; return paradas.map((l, i) => { m += (i ? 45 : 0) + Math.round(l.tramo / 5 * 60); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, "0")}`; }); }
