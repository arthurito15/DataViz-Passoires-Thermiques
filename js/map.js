// Carte choroplèthe des communes (canvas : 35 000 polygones) + page Cartographie.
import { INDICATORS, pct, eur, fInt, showTip, hideTip, CLIMATE } from "./utils.js";
import { state, bus, select, isActive } from "./filters.js";
import { profileHTML } from "./profile.js";
const d3 = window.d3;
const N = 32, NO_DATA = "#dfe4ee", OUT = "#f1f3f8";
const FRANCE = { type: "MultiPoint", coordinates: [[-4.8, 48.4], [-1.8, 43.4], [3.0, 42.4], [9.6, 41.3], [9.6, 43.0], [8.2, 49.0], [2.5, 51.1], [-1.9, 49.7]] };

export function createMap(el, data, opts = {}) {
  const interactive = !!opts.interactive, feats = data.features;
  el.innerHTML = ""; el.style.position = "relative";
  const W = el.clientWidth || 640, H = opts.height || (interactive ? 580 : 270), dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.cssText = `width:${W}px;height:${H}px;display:block;touch-action:none`;
  el.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[8, 8], [W - 8, H - 8]], FRANCE);
  const path = d3.geoPath(proj, ctx), plain = d3.geoPath(proj);
  const rowOf = feats.map(f => data.byCode.get(f.properties.code));
  let bounds = null, delaunay = null;
  if (interactive) {
    bounds = feats.map(f => plain.bounds(f));
    delaunay = d3.Delaunay.from(feats.map(f => { const c = plain.centroid(f); return Number.isFinite(c[0]) ? c : [-1e6, -1e6]; }));
  }
  let T = d3.zoomIdentity, cfg = { indicator: "fg_share", dep: "all", region: "all" }, sc, hov = -1, selIdx = -1, raf = 0;
  const inScope = r => (cfg.dep === "all" || r.dep === cfg.dep) && (cfg.region === "all" || r.region === cfg.region);

  function makeScale() {
    const ind = INDICATORS[cfg.indicator];
    const v = data.rows.map(ind.get).filter(x => x != null).sort(d3.ascending);
    const lo = d3.quantile(v, 0.02), hi = d3.quantile(v, 0.98), interp = d3.interpolateRgbBasis(ind.palette);
    sc = { lo, hi, ind, colors: d3.range(N).map(i => interp(i / (N - 1))), interp };
  }
  const binOf = i => {
    const r = rowOf[i];
    if (!r) return -1;
    if (!inScope(r)) return -2;
    const v = sc.ind.get(r);
    return v == null ? -1 : Math.max(0, Math.min(N - 1, Math.floor(((v - sc.lo) / (sc.hi - sc.lo)) * N)));
  };

  function draw() {
    raf = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.translate(T.x, T.y); ctx.scale(T.k, T.k);
    const x0 = -T.x / T.k, y0 = -T.y / T.k, x1 = (W - T.x) / T.k, y1 = (H - T.y) / T.k, groups = new Map();
    for (let i = 0; i < feats.length; i++) {
      if (bounds) { const b = bounds[i]; if (b[1][0] < x0 || b[0][0] > x1 || b[1][1] < y0 || b[0][1] > y1) continue; }
      const k = binOf(i);
      (groups.get(k) || groups.set(k, []).get(k)).push(i);
    }
    ctx.lineWidth = 0.5 / T.k; ctx.lineJoin = "round";
    for (const [k, idx] of groups) {
      const c = k === -1 ? NO_DATA : k === -2 ? OUT : sc.colors[k];
      ctx.beginPath(); idx.forEach(i => path(feats[i]));
      ctx.fillStyle = ctx.strokeStyle = c; ctx.fill(); ctx.stroke();
    }
    for (const [i, col, w] of [[hov, "#3569dc", 1.5], [selIdx, "#172746", 2.2]]) {
      if (i < 0) continue;
      ctx.beginPath(); path(feats[i]); ctx.lineWidth = w / T.k; ctx.strokeStyle = col; ctx.stroke();
    }
  }
  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function legend() {
    if (!interactive) return;
    let L = el.querySelector(".map-overlay-legend");
    if (!L) { L = document.createElement("div"); L.className = "map-overlay-legend"; el.appendChild(L); }
    const u = sc.ind.unit;
    L.innerHTML = `<strong>${sc.ind.label}</strong><div class="grad" style="background:linear-gradient(90deg,${sc.ind.palette.join(",")})"></div>
      <div class="ticks"><span>${d3.format(".0f")(sc.lo)} ${u}</span><span>${d3.format(".0f")(sc.hi)} ${u}</span></div>
      <div class="nodata"><i></i>Donnée non diffusée ou &lt; 30 DPE</div>`;
  }

  function pick(ev) {
    const [mx, my] = d3.pointer(ev, canvas), p = T.invert([mx, my]), ll = proj.invert(p);
    if (!ll) return -1;
    const i = delaunay.find(p[0], p[1]);
    if (d3.geoContains(feats[i], ll)) return i;
    for (const j of delaunay.neighbors(i)) if (d3.geoContains(feats[j], ll)) return j;
    return -1;
  }
  function tipHTML(r) {
    const ind = sc.ind;
    return `<strong>${r.nom}</strong> · ${r.depNom}<br>F+G : ${pct(r.fg_share)}${r.reliable ? "" : " (peu fiable)"} · ${fInt(r.nb_dpe)} DPE<br>
      Pauvreté : ${pct(r.poverty_rate)} · Niveau de vie : ${eur(r.med_income)}<br>Climat : ${CLIMATE[r.climate].label} (${fInt(r.dju)} °C·j)`;
  }

  let zoom;
  if (interactive) {
    zoom = d3.zoom().scaleExtent([1, 60]).translateExtent([[0, 0], [W, H]]).on("zoom", e => { T = e.transform; redraw(); });
    d3.select(canvas).call(zoom)
      .on("mousemove", ev => {
        const i = pick(ev);
        if (i !== hov) { hov = i; redraw(); }
        const r = i >= 0 ? rowOf[i] : null;
        r ? showTip(ev, tipHTML(r)) : hideTip();
      })
      .on("mouseleave", () => { hov = -1; hideTip(); redraw(); })
      .on("click", ev => { const i = pick(ev); if (i >= 0 && rowOf[i]) opts.onSelect?.(rowOf[i].code); });
    const ctl = document.createElement("div");
    ctl.className = "map-zoom-controls";
    ctl.innerHTML = `<button title="Zoom avant">+</button><button title="Zoom arrière">−</button><button title="Vue d'ensemble"><i class="fa-solid fa-expand"></i></button>`;
    const [bi, bo, br] = ctl.querySelectorAll("button");
    bi.onclick = () => d3.select(canvas).transition().duration(250).call(zoom.scaleBy, 1.8);
    bo.onclick = () => d3.select(canvas).transition().duration(250).call(zoom.scaleBy, 1 / 1.8);
    br.onclick = () => fit(null);
    el.appendChild(ctl);
  }
  function fit(dep) {
    if (!zoom) return;
    let t = d3.zoomIdentity;
    if (dep) {
      const idx = d3.range(feats.length).filter(i => feats[i].properties.code.startsWith(dep));
      if (idx.length) {
        const x0 = d3.min(idx, i => bounds[i][0][0]), x1 = d3.max(idx, i => bounds[i][1][0]);
        const y0 = d3.min(idx, i => bounds[i][0][1]), y1 = d3.max(idx, i => bounds[i][1][1]);
        const k = Math.min(60, 0.85 / Math.max((x1 - x0) / W, (y1 - y0) / H));
        t = d3.zoomIdentity.translate(W / 2 - (k * (x0 + x1)) / 2, H / 2 - (k * (y0 + y1)) / 2).scale(k);
      }
    }
    d3.select(canvas).transition().duration(600).call(zoom.transform, t);
  }

  makeScale(); draw(); legend();
  return {
    update(c = {}) {
      const depChanged = c.dep !== undefined && c.dep !== cfg.dep;
      Object.assign(cfg, c); makeScale(); legend(); redraw();
      if (depChanged && interactive) fit(cfg.dep === "all" ? null : cfg.dep);
    },
    setSelected(code) { selIdx = code ? feats.findIndex(f => f.properties.code === code) : -1; redraw(); },
  };
}

// ----- page Cartographie -----
let main = null;
const fiche = data => {
  const el = document.getElementById("mainMap");
  let f = el.querySelector(".map-fiche");
  if (!state.selected) { f?.remove(); return; }
  if (!f) { f = document.createElement("div"); f.className = "map-fiche"; el.appendChild(f); }
  const r = data.byCode.get(state.selected);
  f.innerHTML = `<button class="fiche-close" aria-label="Fermer">×</button>${profileHTML(r, data)}
    <button class="button button-secondary button-full" id="ficheToSocial">Voir dans l'analyse sociale</button>`;
  f.querySelector(".fiche-close").onclick = () => select(null);
  f.querySelector("#ficheToSocial").onclick = () => document.querySelector('.nav-link[data-page="social"]').click();
};

export function renderMap(data) {
  const el = document.getElementById("mainMap");
  document.getElementById("mapIndicatorDescription").textContent = INDICATORS[state.mapIndicator].desc;
  if (!main || main.w !== el.clientWidth) {
    const old = el.querySelector(".map-fiche");
    main = createMap(el, data, { interactive: true, onSelect: select });
    main.w = el.clientWidth;
    if (old) el.appendChild(old);
  }
  main.update({ indicator: state.mapIndicator, dep: state.mapDep });
  main.setSelected(state.selected);
  fiche(data);
}
export function initMapPage(data) {
  bus.on("map.page", () => renderMap(data));
  bus.on("select.map", () => { if (isActive("map")) { main?.setSelected(state.selected); fiche(data); } });
}
