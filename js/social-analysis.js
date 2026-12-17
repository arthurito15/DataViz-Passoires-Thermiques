// Analyse sociale : nuage de points filtrable, heatmap pauvreté × climat, profil de commune.
import { state, bus, select, isActive } from "./filters.js";
import { drawScatter, drawHeatmap } from "./charts.js";
import { profileHTML } from "./profile.js";
import { fInt, fr } from "./utils.js";
const $ = id => document.getElementById(id);

const X = {
  poverty_rate: { label: "Taux de pauvreté (%)", fmt: v => v + " %" },
  med_income: { label: "Niveau de vie médian (€/an)", fmt: v => fr.format(",.0f")(v) },
};
export function renderSocial(data) {
  const xv = X[state.xvar];
  const base = data.rows.filter(r => r.reliable && (state.dep === "all" || r.dep === state.dep));
  const rows = base.filter(r => r[state.xvar] != null && (state.climate === "all" || r.climate === state.climate) &&
    (state.quintile === "all" || r.pov_q === +state.quintile));
  const s = drawScatter($("socialScatter"), rows, { xKey: state.xvar, xLabel: xv.label, xFmt: xv.fmt, H: 480, selected: state.selected, onSelect: select });
  let foot = $("socialStats");
  if (!foot) { foot = document.createElement("div"); foot.id = "socialStats"; foot.className = "chart-footer stats-footer"; $("socialScatter").after(foot); }
  const legend = ["high", "medium", "low"].map(c => `<span><i class="legend-dot climate-${c}"></i>${{ high: "Rigueur élevée", medium: "Modérée", low: "Faible" }[c]}</span>`).join("");
  foot.innerHTML = (s ? `<span><strong>${fInt(s.n)}</strong> communes (≥ 30 DPE) · corrélation de Spearman ρ = <strong>${fr.format(".2f")(s.rho).replace(".", ",")}</strong> · droite : tendance descriptive (MCO)</span>` : "<span>Aucune commune.</span>") + legend +
    `<span class="stats-note">Association entre indicateurs communaux : ce n'est pas une causalité et cela ne décrit pas les ménages (limite de l'analyse écologique). Taille des points = nombre de DPE.</span>`;
  drawHeatmap($("socialHeatmap"), base.filter(r => r.pov_q != null));
  renderProfile(data);
}
function renderProfile(data) {
  const r = state.selected && data.byCode.get(state.selected);
  $("selectedCommuneName").textContent = r ? `${r.nom} (${r.dep})` : "Aucune commune sélectionnée";
  $("communeProfile").innerHTML = r ? profileHTML(r, data) : `<div class="empty-chart">Sélectionnez un point du graphique ou une commune sur la carte pour afficher son profil.</div>`;
}
export function initSocial(data) {
  bus.on("social.page", () => renderSocial(data));
  bus.on("select.social", () => { if (isActive("social")) renderSocial(data); });
}
