// Réglementation : frise des échéances + barres empilées G / F / E par territoire.
import { state, bus, isActive } from "./filters.js";
import { REG_COLORS, pct, fInt, f1, showTip, hideTip } from "./utils.js";
const d3 = window.d3, $ = id => document.getElementById(id);

const share = (rows, ix) => {
  const tot = d3.sum(rows, r => d3.sum(r.cnt)), s = k => d3.sum(rows, r => r.cnt[k]);
  return { n: tot, g: (s(6) / tot) * 100, f: (s(5) / tot) * 100, e: (s(4) / tot) * 100 };
};
export function renderRegulation(data) {
  const el = $("regulationChart"), rows = data.rows.filter(r => r.cnt);
  const head = el.closest(".panel").querySelector(".panel-header");
  if (!$("regLevel")) {
    head.insertAdjacentHTML("beforeend", `<label class="inline-select">Territoire
      <select id="regLevel"><option value="region">Régions</option><option value="dep">Départements (25 plus exposés)</option></select></label>`);
    $("regLevel").onchange = e => { state.regLevel = e.target.value; bus.call("regulation"); };
  }
  $("regLevel").value = state.regLevel;
  const nat = share(rows);

  // --- frise 2025 → 2034 ---
  let tl = $("regTimeline");
  if (!tl) { tl = document.createElement("div"); tl.id = "regTimeline"; el.before(tl); }
  const W = 720, H = 120, x = d3.scaleLinear().domain([2024.5, 2034.8]).range([30, W - 30]);
  const ev = [{ y: 2025, l: "G", c: REG_COLORS.g, v: nat.g, t: "G" }, { y: 2028, l: "F", c: REG_COLORS.f, v: nat.g + nat.f, t: "G + F" }, { y: 2034, l: "E", c: REG_COLORS.e, v: nat.g + nat.f + nat.e, t: "G + F + E" }];
  tl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Frise chronologique des échéances de location">
    <line x1="30" x2="${W - 30}" y1="52" y2="52" stroke="#e6eaf1" stroke-width="4" stroke-linecap="round"/>
    <line x1="${x(2024.5)}" x2="${x(2026.96)}" y1="52" y2="52" stroke="#3569dc" stroke-width="4" stroke-linecap="round"/>
    <text x="${x(2026.96)}" y="30" text-anchor="middle" font-size="10" fill="#3569dc">Aujourd'hui</text>
    <circle cx="${x(2026.96)}" cy="52" r="4" fill="#3569dc"/>
    ${ev.map(d => `<circle cx="${x(d.y)}" cy="52" r="11" fill="${d.c}"/><text x="${x(d.y)}" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${d.l}</text>
      <text x="${x(d.y)}" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#192642">${d.y}</text>
      <text x="${x(d.y)}" y="101" text-anchor="middle" font-size="10" fill="#68758c">${d.t} : ${f1(d.v).replace(".", ",")} % des diagnostics</text>`).join("")}
  </svg>`;

  // --- barres empilées ---
  const key = state.regLevel === "region" ? r => r.region : r => `${r.depNom} (${r.dep})`;
  let g = Array.from(d3.group(rows, key), ([k, v]) => ({ k, ...share(v) })).map(d => ({ ...d, efg: d.g + d.f + d.e }));
  g.sort((a, b) => b.efg - a.efg);
  if (state.regLevel === "dep") g = g.slice(0, 25);
  g.unshift({ k: "France (échantillon)", ...nat, efg: nat.g + nat.f + nat.e });
  const m = { l: 190, r: 40, t: 8, b: 30 }, bh = 22, Hc = m.t + m.b + g.length * (bh + 6);
  const xs = d3.scaleLinear().domain([0, d3.max(g, d => d.efg)]).nice().range([m.l, W - m.r]);
  const y = d3.scaleBand().domain(g.map(d => d.k)).range([m.t, Hc - m.b]).paddingInner(0.22);
  el.innerHTML = "";
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${Hc}`).attr("role", "img").attr("aria-label", "Parts de diagnostics G, F et E par territoire");
  svg.append("g").attr("transform", `translate(0,${Hc - m.b})`).call(d3.axisBottom(xs).ticks(6).tickFormat(v => v + " %")).selectAll("text").attr("fill", "#68758c").attr("font-size", 10);
  svg.append("g").call(gg => gg.selectAll("text").data(g).join("text").attr("x", m.l - 8).attr("y", d => y(d.k) + bh / 2 + 4).attr("text-anchor", "end")
    .attr("font-size", 11).attr("font-weight", d => (d.k.startsWith("France") ? 700 : 400)).attr("fill", "#192642").text(d => d.k));
  const stack = [["g", 0], ["f", 1], ["e", 2]];
  const bars = svg.append("g").selectAll("g").data(g).join("g");
  stack.forEach(([c]) => bars.append("rect").attr("fill", REG_COLORS[c]).attr("height", y.bandwidth()).attr("y", d => y(d.k)).attr("rx", 2)
    .attr("x", d => xs(c === "g" ? 0 : c === "f" ? d.g : d.g + d.f)).attr("width", d => xs(d[c]) - xs(0)));
  bars.append("text").attr("x", d => xs(d.efg) + 6).attr("y", d => y(d.k) + bh / 2 + 4).attr("font-size", 10).attr("fill", "#68758c").text(d => f1(d.efg).replace(".", ",") + " %");
  bars.on("mousemove", (e, d) => showTip(e, `<strong>${d.k}</strong><br>G : ${pct(d.g)} · F : ${pct(d.f)} · E : ${pct(d.e)}<br>${fInt(d.n)} diagnostics (communes ≥ 2 000 hab.)`)).on("mouseleave", hideTip);

  let leg = $("regLegend");
  if (!leg) { leg = document.createElement("div"); leg.id = "regLegend"; leg.className = "chart-footer"; el.after(leg); }
  leg.innerHTML = Object.entries({ g: "Classe G (depuis 2025)", f: "Classe F (2028)", e: "Classe E (2034)" }).map(([c, t]) => `<span><i class="legend-dot" style="background:${REG_COLORS[c]}"></i>${t}</span>`).join("") +
    `<span class="stats-note">Parts calculées sur ${fInt(rows.length)} communes de 2 000 habitants et plus (seules à disposer de la répartition A à G). Part de diagnostics, pas de logements loués.</span>`;
}
export function initRegulation(data) {
  bus.on("regulation.page", () => renderRegulation(data));
}
