// État global, filtres et événements entre vues.
const d3 = window.d3;

export const state = {
  region: "all",                       // vue d'ensemble
  dep: "all", climate: "all", quintile: "all", xvar: "poverty_rate", // analyse sociale
  mapIndicator: "fg_share", mapDep: "all",                           // carte
  regLevel: "region",                                                // réglementation
  selected: null,                                                    // commune sélectionnée
};
export const bus = d3.dispatch("overview", "social", "map", "regulation", "select");
export const isActive = p => document.getElementById("page-" + p)?.classList.contains("active");
export function select(code) { state.selected = code; bus.call("select", null, code); }

const $ = id => document.getElementById(id);
const fill = (el, opts) => opts.forEach(([v, t]) => el.insertAdjacentHTML("beforeend", `<option value="${v}">${t}</option>`));

export function initFilters(data) {
  fill($("globalRegionFilter"), data.regions.map(r => [r, r]));
  const depOpts = data.deps.map(d => [d.dep, `${d.dep} · ${d.nom}`]);
  fill($("socialDepartmentFilter"), depOpts);
  fill($("mapDepartmentFilter"), depOpts);

  $("globalRegionFilter").onchange = e => { state.region = e.target.value; bus.call("overview"); };
  $("mapIndicator").onchange = e => { state.mapIndicator = e.target.value; bus.call("map"); };
  $("mapDepartmentFilter").onchange = e => { state.mapDep = e.target.value; bus.call("map"); };

  // axe X du nuage de points (ajout : le taux de pauvreté n'est diffusé que pour ~5 200 communes)
  $("socialQuintileFilter").closest("label").insertAdjacentHTML("afterend",
    `<label>Axe horizontal
       <select id="socialXVar">
         <option value="poverty_rate">Taux de pauvreté</option>
         <option value="med_income">Niveau de vie médian</option>
       </select></label>`);
  $("socialXVar").onchange = e => { state.xvar = e.target.value; bus.call("social"); };

  const bind = (id, key) => ($(id).onchange = e => { state[key] = e.target.value; bus.call("social"); });
  bind("socialDepartmentFilter", "dep"); bind("socialClimateFilter", "climate"); bind("socialQuintileFilter", "quintile");
  $("resetSocialFilters").onclick = () => {
    Object.assign(state, { dep: "all", climate: "all", quintile: "all", xvar: "poverty_rate" });
    ["socialDepartmentFilter", "socialClimateFilter", "socialQuintileFilter"].forEach(id => ($(id).value = "all"));
    $("socialXVar").value = "poverty_rate";
    bus.call("social");
  };
}
