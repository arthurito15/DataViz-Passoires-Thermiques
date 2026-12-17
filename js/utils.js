// Utilitaires partagés : formats FR, indicateurs, statistiques, infobulle.
const d3 = window.d3;
// d3-selection-multi n'existe pas dans D3 v7 : petit utilitaire équivalent
d3.selection.prototype.attrs = function (o) { for (const k in o) this.attr(k, o[k]); return this; };

export const fr = d3.formatLocale({ decimal: ",", thousands: "\u202f", grouping: [3], currency: ["", "\u00a0€"] });
export const fInt = fr.format(",.0f");
export const f1 = fr.format(",.1f");
export const pct = v => (v == null || Number.isNaN(v) ? "—" : f1(v) + " %");
export const eur = v => (v == null ? "—" : fInt(v) + " €");

export const CLIMATE = {
  high: { label: "Élevée", color: "#3569dc" },
  medium: { label: "Modérée", color: "#48ae81" },
  low: { label: "Faible", color: "#f1b83d" },
};
export const CLASSES = ["a", "b", "c", "d", "e", "f", "g"];
export const DPE_COLORS = ["#2d9a3f", "#4cb848", "#b9d433", "#f3e51d", "#f6b61c", "#ef7d1d", "#e3262b"];
export const REG_COLORS = { g: "#e34d4d", f: "#f3a528", e: "#2eaa72" }; // couleurs de style.css

export const INDICATORS = {
  fg_share: {
    label: "Part F et G", unit: "%", get: r => (r.reliable ? r.fg_share : null),
    palette: ["#f7e8a4", "#f5a342", "#e64b3c"],
    desc: "Part des diagnostics classés F et G (communes avec au moins 30 DPE).",
  },
  poverty_rate: {
    label: "Taux de pauvreté", unit: "%", get: r => r.poverty_rate,
    palette: ["#eaf0ff", "#6f95e8", "#23395f"],
    desc: "Taux de pauvreté à 60 % de la médiane (INSEE Filosofi 2023), uniquement là où il est diffusé.",
  },
  dju: {
    label: "DJU", unit: "°C·j", get: r => r.dju,
    palette: ["#e6f6ed", "#48ae81", "#172746"],
    desc: "Degrés-jours unifiés moyens 2021-2025 (base 17 °C), moyenne régionale SDES.",
  },
};

// ----- statistiques -----
export const wFG = rows => {
  const n = d3.sum(rows, r => r.nb_dpe);
  return n ? d3.sum(rows, r => r.nb_dpe * r.fg_share) / n : null;
};
function pearson(x, y) {
  const mx = d3.mean(x), my = d3.mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}
function rank(a) {
  const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]);
  const r = new Array(a.length);
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
export const spearman = (x, y) => (x.length > 2 ? pearson(rank(x), rank(y)) : null);
export function ols(pts) {
  const mx = d3.mean(pts, p => p[0]), my = d3.mean(pts, p => p[1]);
  let sxy = 0, sxx = 0;
  for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
  const b = sxy / sxx;
  return { a: my - b * mx, b };
}

// ----- infobulle partagée -----
let tipEl;
export function showTip(event, html) {
  if (!tipEl) tipEl = d3.select("body").append("div").attr("class", "map-tooltip").style("display", "none");
  tipEl.html(html).style("display", "block");
  const w = tipEl.node().offsetWidth;
  const x = event.pageX + 16 + w > window.scrollX + window.innerWidth ? event.pageX - w - 12 : event.pageX + 14;
  tipEl.style("left", x + "px").style("top", event.pageY + 14 + "px");
}
export const hideTip = () => tipEl && tipEl.style("display", "none");
