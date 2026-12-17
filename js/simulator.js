// Simulateur "what-if" : fraction des diagnostics F, G (et E) rénovés, reclassés dans une classe cible choisie.
import { state, bus, isActive } from "./filters.js";
import { DPE_COLORS, CLASSES, fInt, f1, pct, showTip, hideTip } from "./utils.js";
const d3 = window.d3, $ = id => document.getElementById(id);
const IDX = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6 };
let built = false;

function build() {
  const box = document.querySelector(".simulator-controls");
  $("renovationRate").insertAdjacentHTML("afterend", `
    <label class="simulator-label" for="renovationRateF">Part des logements F rénovés <strong id="renovationRateFValue">0 %</strong></label>
    <input type="range" id="renovationRateF" min="0" max="100" value="0" step="5">
    <label class="simulator-label" for="renovationRateE">Part des logements E rénovés (optionnel) <strong id="renovationRateEValue">0 %</strong></label>
    <input type="range" id="renovationRateE" min="0" max="100" value="0" step="5">`);
  $("renovationTarget").insertAdjacentHTML("afterend", `
    <label class="simulator-label" for="simTerritory">Territoire</label><select id="simTerritory"></select>`);
  ["renovationRate", "renovationRateF", "renovationRateE"].forEach(id => $(id).addEventListener("input", () => { label(); run(); }));
  ["renovationTarget", "simTerritory"].forEach(id => $(id).addEventListener("change", run));
  $("runSimulation").onclick = run;
  $("resetSimulation").onclick = () => { $("renovationRate").value = 20; $("renovationRateF").value = 0; $("renovationRateE").value = 0; $("renovationTarget").value = "d"; label(); run(); };
  $("renovationTarget").value = "d";
  built = true;
}
const label = () => { $("renovationRateValue").textContent = $("renovationRate").value + " %"; $("renovationRateFValue").textContent = $("renovationRateF").value + " %"; $("renovationRateEValue").textContent = $("renovationRateE").value + " %"; };

let DATA;
function territories() {
  const rows = DATA.rows.filter(r => r.cnt), sel = state.selected && DATA.byCode.get(state.selected);
  const t = [["nat", "France métropolitaine (communes ≥ 2 000 hab.)"], ...DATA.regions.map(r => ["reg:" + r, r])];
  if (sel?.cnt) t.push(["com", "Commune sélectionnée : " + sel.nom]);
  const cur = $("simTerritory").value, keep = t.some(x => x[0] === cur) ? cur : (sel?.cnt ? "com" : "nat");
  $("simTerritory").innerHTML = t.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  $("simTerritory").value = keep;
}
function counts() {
  const v = $("simTerritory").value;
  let rows = DATA.rows.filter(r => r.cnt);
  if (v.startsWith("reg:")) rows = rows.filter(r => r.region === v.slice(4));
  if (v === "com") rows = [DATA.byCode.get(state.selected)];
  return { c: CLASSES.map((_, i) => d3.sum(rows, r => r.cnt[i])), n: rows.length, name: $("simTerritory").selectedOptions[0].textContent };
}
function simulate(c, rates, target) {
  const after = c.slice(), notes = [], t = IDX[target];
  [["g", rates.g], ["f", rates.f], ["e", rates.e]].forEach(([from, rate]) => {
    if (!rate) return;
    const i = IDX[from];
    if (t >= i) { notes.push(`Classe ${from.toUpperCase()} : la classe cible ${target.toUpperCase()} n'est pas meilleure, aucun logement n'est déplacé.`); return; }
    const m = Math.min(c[i], Math.round((c[i] * rate) / 100));
    after[i] -= m; after[t] += m;
    notes.push(`${rate} % des diagnostics ${from.toUpperCase()} (${fInt(m)} sur ${fInt(c[i])}) sont supposés rénovés et reclassés en ${target.toUpperCase()}.`);
  });
  return { after, notes };
}
const fg = c => ((c[5] + c[6]) / d3.sum(c)) * 100;

function run() {
  if (!DATA) return;
  const { c, n, name } = counts(), target = $("renovationTarget").value;
  const { after, notes } = simulate(c, { g: +$("renovationRate").value, f: +$("renovationRateF").value, e: +$("renovationRateE").value }, target);
  const b0 = fg(c), b1 = fg(after), diff = b1 - b0, tot = d3.sum(c);
  $("simulationResults").innerHTML = `
    <div class="sim-kpis">
      <div><span>Part F+G initiale</span><strong>${pct(b0)}</strong></div>
      <div><span>Part F+G simulée</span><strong>${pct(b1)}</strong></div>
      <div><span>Écart</span><strong class="${diff < 0 ? "pos" : ""}">${diff === 0 ? "0,0" : (diff < 0 ? "−" : "+") + f1(Math.abs(diff)).replace(".", ",")} pt</strong></div>
    </div>
    <div id="simChart"></div>
    <ul class="sim-notes">
      <li>Base : ${fInt(tot)} diagnostics, ${name} (${fInt(n)} commune${n > 1 ? "s" : ""}).</li>
      ${notes.length ? notes.map(x => `<li>${x}</li>`).join("") : "<li>Aucune rénovation simulée : réglez au moins un curseur.</li>"}
      <li>Résultat purement théorique : la nouvelle classe DPE réelle dépend des travaux.</li>
    </ul>`;
  const W = 640, H = 150, m = { l: 74, r: 10, t: 10 }, x = d3.scaleLinear().domain([0, 100]).range([m.l, W - m.r]);
  const svg = d3.select("#simChart").append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Répartition A à G avant et après simulation");
  [["Initiale", c], ["Simulée", after]].forEach(([lab, arr], row) => {
    const y = m.t + row * 52; let acc = 0;
    svg.append("text").attrs({ x: m.l - 8, y: y + 22, "text-anchor": "end", "font-size": 11, fill: "#192642" }).text(lab);
    arr.forEach((v, i) => {
      const w = x((v / tot) * 100) - x(0);
      svg.append("rect").attr("x", x(acc)).attr("y", y).attr("height", 32).attr("width", Math.max(w, 0)).attr("fill", DPE_COLORS[i])
        .on("mousemove", ev => showTip(ev, `Classe ${CLASSES[i].toUpperCase()} (${lab.toLowerCase()}) : ${fInt(v)} diagnostics · ${pct((v / tot) * 100)}`)).on("mouseleave", hideTip);
      if (w > 22) svg.append("text").attrs({ x: x(acc) + w / 2, y: y + 21, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: i === 3 || i === 2 ? "#192642" : "#fff", "pointer-events": "none" }).text(CLASSES[i].toUpperCase());
      acc += (v / tot) * 100;
    });
  });
  svg.append("text").attrs({ x: m.l, y: H - 14, "font-size": 10, fill: "#68758c" }).text("Part des diagnostics par classe, de A (gauche) à G (droite).");
}
export function renderSimulator(data) {
  DATA = data;
  if (!built) build();
  territories(); label(); run();
}
export function initSimulator(data) {
  DATA = data;
  bus.on("select.sim", () => { if (isActive("simulator")) renderSimulator(data); });
}
