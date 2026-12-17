// Graphiques partagés : nuage de points (revenu/pauvreté × part F+G) et heatmap (pauvreté × climat).
import { CLIMATE, pct, fInt, eur, spearman, ols, showTip, hideTip } from "./utils.js";
const d3 = window.d3;
const AX = { fill: "#68758c", "font-size": 10 };

export function drawScatter(el, rows, o) {
  el.innerHTML = "";
  if (!rows.length) { el.innerHTML = `<div class="empty-chart">Aucune commune pour cette sélection.</div>`; return null; }
  const W = 720, H = o.H || 330, m = { t: 14, r: 18, b: 46, l: 50 };
  const xk = o.xKey, xs = rows.map(r => r[xk]), ys = rows.map(r => r.fg_share);
  const x = d3.scaleLinear().domain([d3.min(xs), d3.quantile(xs.slice().sort(d3.ascending), 0.995)]).nice().range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, d3.quantile(ys.slice().sort(d3.ascending), 0.995)]).nice().range([H - m.b, m.t]);
  const rad = d3.scaleSqrt().domain([30, d3.quantile(rows.map(r => r.nb_dpe).sort(d3.ascending), 0.95)]).range([1.8, 7]).clamp(true);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
    .attr("aria-label", `Nuage de points : ${o.xLabel} et part de diagnostics F et G par commune`);
  svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(7).tickFormat(o.xFmt)).call(g => g.selectAll("text").attrs(AX));
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r)).tickFormat(v => v + " %"))
    .call(g => { g.select(".domain").remove(); g.selectAll(".tick line").attr("stroke", "#e6eaf1"); g.selectAll("text").attrs(AX); });
  svg.append("text").attrs({ x: (W + m.l) / 2, y: H - 8, "text-anchor": "middle", ...AX }).text(o.xLabel);
  svg.append("text").attrs({ transform: `translate(14,${(H - m.b + m.t) / 2}) rotate(-90)`, "text-anchor": "middle", ...AX }).text("Part des diagnostics F et G");
  const cx = r => x(Math.min(r[xk], x.domain()[1])), cy = r => y(Math.min(r.fg_share, y.domain()[1]));
  const sorted = rows.slice().sort((a, b) => (a.code === o.selected) - (b.code === o.selected));
  svg.append("g").selectAll("circle").data(sorted).join("circle")
    .attr("cx", cx).attr("cy", cy).attr("r", r => rad(r.nb_dpe))
    .attr("fill", r => CLIMATE[r.climate].color).attr("fill-opacity", 0.5)
    .attr("stroke", r => (r.code === o.selected ? "#172746" : "#fff")).attr("stroke-width", r => (r.code === o.selected ? 2 : 0.3))
    .style("cursor", "pointer")
    .on("mousemove", (ev, r) => showTip(ev, `<strong>${r.nom}</strong> · ${r.depNom}<br>F+G : ${pct(r.fg_share)} (${fInt(r.nb_dpe)} DPE)<br>Pauvreté : ${pct(r.poverty_rate)} · Niveau de vie : ${eur(r.med_income)}`))
    .on("mouseleave", hideTip)
    .on("click", (ev, r) => o.onSelect?.(r.code));
  const { a, b } = ols(rows.map(r => [r[xk], r.fg_share]));
  const [x0, x1] = x.domain(), cl = v => Math.max(m.t, Math.min(H - m.b, y(v)));
  svg.append("line").attrs({ x1: x(x0), y1: cl(a + b * x0), x2: x(x1), y2: cl(a + b * x1), stroke: "#172746", "stroke-width": 1.8, "stroke-dasharray": "6 4" });
  return { n: rows.length, rho: spearman(xs, ys), slope: b };
}

export function drawHeatmap(el, rows) {
  el.innerHTML = "";
  const cls = ["low", "medium", "high"], qs = [5, 4, 3, 2, 1];
  const W = 520, H = 270, m = { l: 128, t: 26, r: 8, b: 10 }, cw = (W - m.l - m.r) / 3, ch = (H - m.t - m.b) / 5;
  const cell = new Map(d3.rollup(rows, v => ({ v: d3.sum(v, r => r.nb_dpe * r.fg_share) / d3.sum(v, r => r.nb_dpe), n: v.length }), r => r.pov_q + "|" + r.climate));
  const vals = Array.from(cell.values(), c => c.v);
  const col = d3.scaleSequential(d3.interpolateRgbBasis(["#f7e8a4", "#f5a342", "#e64b3c"])).domain([d3.min(vals) ?? 0, d3.max(vals) ?? 1]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Part F et G selon pauvreté et rigueur climatique");
  cls.forEach((c, i) => svg.append("text").attrs({ x: m.l + cw * (i + 0.5), y: 16, "text-anchor": "middle", ...AX }).text("Rigueur " + CLIMATE[c].label.toLowerCase()));
  qs.forEach((q, j) => {
    const label = q === 1 ? "Q1 · pauvreté faible" : q === 5 ? "Q5 · pauvreté forte" : "Q" + q;
    svg.append("text").attrs({ x: m.l - 8, y: m.t + ch * (j + 0.5) + 3, "text-anchor": "end", ...AX }).text(label);
    cls.forEach((c, i) => {
      const d = cell.get(q + "|" + c), fill = d ? col(d.v) : "#f1f3f8", l = d ? d3.hsl(fill).l : 1;
      const g = svg.append("g").style("cursor", "default");
      g.append("rect").attrs({ x: m.l + cw * i + 1, y: m.t + ch * j + 1, width: cw - 2, height: ch - 2, rx: 6, fill });
      g.append("text").attrs({ x: m.l + cw * (i + 0.5), y: m.t + ch * (j + 0.5) + 4, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: l < 0.5 ? "#fff" : "#192642" }).text(d ? d3.format(".1f")(d.v).replace(".", ",") + " %" : "—");
      g.on("mousemove", ev => showTip(ev, d ? `Pauvreté Q${q} · rigueur ${CLIMATE[c].label.toLowerCase()}<br>F+G pondéré : ${pct(d.v)}<br>${fInt(d.n)} communes` : "Aucune commune"))
        .on("mouseleave", hideTip);
    });
  });
}
