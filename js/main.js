// Point d'entrée : chargement des données, initialisation des vues, navigation.
import { loadData } from "./data-loader.js";
import { initFilters, bus } from "./filters.js";
import { renderOverview, initOverview } from "./overview.js";
import { renderSocial, initSocial } from "./social-analysis.js";
import { renderMap, initMapPage } from "./map.js";
import { renderRegulation, initRegulation } from "./regulation.js";
import { renderSimulator, initSimulator } from "./simulator.js";
import { fInt } from "./utils.js";

let data, current = "overview";

function renderSources() {
  const p = document.querySelector("#page-sources .text-panel"), m = data.meta;
  if (p.querySelector("#coverage")) return;
  p.insertAdjacentHTML("beforeend", `<div id="coverage"><h2 style="margin-top:28px">Couverture et limites</h2>
    <ul class="source-list">
      <li><strong>Communes métropolitaines : ${fInt(m.communes)}</strong>Dont ${fInt(m.fiables_30dpe)} avec au moins ${m.seuil_dpe} DPE (seuil de fiabilité). Les autres restent visibles mais signalées « peu fiable ».</li>
      <li><strong>Revenus : niveau de vie médian pour ${fInt(m.avec_revenu)} communes, taux de pauvreté pour ${fInt(m.avec_pauvrete)} seulement</strong>Le reste est protégé par le secret statistique (INSEE Filosofi 2023).</li>
      <li><strong>Répartition A à G : ${fInt(m.avec_repartition_AG)} communes de 2 000 habitants et plus</strong>Paris, Lyon et Marseille sont agrégées à l'échelle de la commune.</li>
      <li><strong>Rigueur climatique</strong>DJU 17 °C moyens 2021-2025 par région (SDES), commune rattachée à sa région. Classes faible / modérée / élevée = terciles (seuils ${fInt(m.dju_seuils[0])} et ${fInt(m.dju_seuils[1])} °C·j).</li>
      <li><strong>Quintiles de pauvreté</strong>Q1 = taux le plus faible, Q5 = le plus élevé (bornes ${m.pov_bornes.join(" %, ")} %), calculés sur les communes de 30 DPE ou plus.</li>
      <li><strong>Millésimes différents</strong>DPE 2021-2026, Filosofi 2023, DJU 2021-2025 : comparaisons temporelles à éviter.</li>
    </ul></div>`);
}
const renderers = {
  overview: () => renderOverview(data), social: () => renderSocial(data), map: () => renderMap(data),
  regulation: () => renderRegulation(data), simulator: () => renderSimulator(data), sources: renderSources,
};
const show = page => { current = page; renderers[page]?.(); };

async function start() {
  try { data = await loadData(); }
  catch (err) {
    console.error(err);
    document.querySelector(".page-container").insertAdjacentHTML("afterbegin",
      `<div class="info-note error-banner"><i class="fa-solid fa-triangle-exclamation"></i> Impossible de charger les données (${err.message}). Lancez un serveur local (python -m http.server) ou utilisez GitHub Pages.</div>`);
    return;
  }
  initFilters(data); initOverview(data); initSocial(data); initMapPage(data); initRegulation(data); initSimulator(data);
  const ds = document.querySelector(".data-status");
  if (ds) ds.lastChild.textContent = ` Données 2026 · ${fInt(data.rows.length)} communes`;
  show("overview");
  document.addEventListener("thermo:pagechange", e => show(e.detail.page));
  let t; window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => show(current), 250); });
}
start();
