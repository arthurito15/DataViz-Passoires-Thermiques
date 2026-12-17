// Vue d'ensemble : KPI, nuage de points, carte miniature, heatmap.
import { state, bus, select, isActive } from "./filters.js";
import { createMap } from "./map.js";
import { drawScatter, drawHeatmap } from "./charts.js";
import { wFG, pct, fInt } from "./utils.js";
const d3 = window.d3, $ = id => document.getElementById(id);
let mini = null;

const inRegion = r => state.region === "all" || r.region === state.region;
export function renderOverview(data) {
  const rows = data.rows.filter(inRegion), rel = rows.filter(r => r.reliable);
  $("kpiCommunes").textContent = fInt(rel.length);
  $("kpiFG").textContent = pct(wFG(rows));
  $("kpiPoverty").textContent = pct(d3.median(rel, r => r.poverty_rate));
  $("kpiDJU").textContent = fInt(d3.mean(rows, r => r.dju)) + " °C·j";
  $("kpiPoverty").nextElementSibling.textContent = "Médiane des communes où le taux est diffusé";
  $("kpiDJU").nextElementSibling.textContent = "DJU 17 °C, moyenne régionale 2021-2025";
  $("kpiCommunes").nextElementSibling.textContent = "Communes avec au moins 30 DPE";

  const soc = rel.filter(r => r.poverty_rate != null);
  drawScatter($("overviewScatter"), soc, { xKey: "poverty_rate", xLabel: "Taux de pauvreté (%)", xFmt: v => v + " %", H: 330, selected: state.selected, onSelect: select });
  drawHeatmap($("overviewHeatmap"), soc);

  const el = $("overviewMap");
  if (!mini || mini.w !== el.clientWidth) { mini = createMap(el, data, { interactive: false, height: 300 }); mini.w = el.clientWidth; }
  mini.update({ indicator: "fg_share", region: state.region });
}
export function initOverview(data) {
  bus.on("overview.page", () => renderOverview(data));
  bus.on("select.overview", () => { if (isActive("overview")) renderOverview(data); });
}
