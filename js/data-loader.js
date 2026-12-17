// Chargement des données préparées (data/processed) et des contours (TopoJSON).
import { wFG } from "./utils.js";
const d3 = window.d3, topojson = window.topojson;

const n = v => (v === "" || v == null ? null : +v);
const parse = d => ({
  code: d.code, nom: d.nom, dep: d.dep, depNom: d.dep_nom, region: d.region,
  pop: n(d.pop), nb_dpe: +d.nb_dpe,
  cnt: d.nb_a === "" ? null : ["a", "b", "c", "d", "e", "f", "g"].map(k => +d["nb_" + k]),
  fg_share: +d.fg_share, efg_share: +d.efg_share, ab_share: n(d.ab_share),
  med_income: n(d.med_income), poverty_rate: n(d.poverty_rate),
  dju: +d.dju, climate: d.climate, pov_q: n(d.pov_q), reliable: d.reliable === "1",
});

export async function loadData() {
  const [rows, topo, meta] = await Promise.all([
    d3.csv("data/processed/communes.csv", parse),
    d3.json("data/geo/communes.topojson"),
    d3.json("data/processed/meta.json"),
  ]);
  const features = topojson.feature(topo, topo.objects[Object.keys(topo.objects)[0]]).features;
  const byCode = new Map(rows.map(r => [r.code, r]));
  const regions = Array.from(new Set(rows.map(r => r.region))).sort(d3.ascending);
  const deps = Array.from(d3.group(rows, r => r.dep), ([dep, v]) => ({ dep, nom: v[0].depNom })).sort((a, b) => d3.ascending(a.dep, b.dep));
  const depFG = new Map(d3.rollup(rows, wFG, r => r.dep));
  return { rows, byCode, features, regions, deps, depFG, natFG: wFG(rows), meta };
}
