// Fiche communale (profil) : utilisée par l'analyse sociale et la carte.
import { pct, eur, fInt, f1, CLIMATE, DPE_COLORS, CLASSES, wFG } from "./utils.js";
const d3 = window.d3;

export function profileHTML(r, data) {
  const dep = data.depFG.get(r.dep);
  const sameDep = data.rows.filter(x => x.dep === r.dep && x.reliable).sort((a, b) => b.fg_share - a.fg_share);
  const rk = sameDep.findIndex(x => x.code === r.code);
  let peers = "";
  if (r.pov_q != null) {
    const p = data.rows.filter(x => x.reliable && x.climate === r.climate && x.pov_q === r.pov_q);
    peers = `<p class="profile-note">Profil proche (même classe climatique et même quintile de pauvreté) : ${fInt(p.length)} communes, médiane F+G ${pct(d3.median(p, x => x.fg_share))}.</p>`;
  } else peers = `<p class="profile-note">Profil proche indisponible : taux de pauvreté non diffusé pour cette commune.</p>`;
  const bar = r.cnt ? (() => {
    const t = d3.sum(r.cnt);
    return `<div class="dpe-bar" title="Répartition A à G">${r.cnt.map((c, i) =>
      `<span style="width:${(c / t) * 100}%;background:${DPE_COLORS[i]}" title="${CLASSES[i].toUpperCase()} : ${fInt(c)} (${f1((c / t) * 100)} %)"></span>`).join("")}</div>
      <div class="dpe-bar-legend">${CLASSES.map((c, i) => `<span><i style="background:${DPE_COLORS[i]}"></i>${c.toUpperCase()}</span>`).join("")}</div>`;
  })() : `<p class="profile-note">Répartition A à G disponible seulement pour les communes de 2 000 habitants et plus.</p>`;
  return `
    <div class="profile-head"><strong>${r.nom}</strong><span>${r.depNom} (${r.dep}) · ${r.region}</span></div>
    ${r.reliable ? "" : `<p class="profile-warn"><i class="fa-solid fa-triangle-exclamation"></i> Moins de 30 DPE : les parts sont instables.</p>`}
    <div class="profile-grid">
      <div><span>Diagnostics F+G</span><strong>${pct(r.fg_share)}</strong></div>
      <div><span>Diagnostics E+F+G</span><strong>${pct(r.efg_share)}</strong></div>
      <div><span>Nombre de DPE</span><strong>${fInt(r.nb_dpe)}</strong></div>
      <div><span>Taux de pauvreté</span><strong>${pct(r.poverty_rate)}</strong></div>
      <div><span>Niveau de vie médian</span><strong>${eur(r.med_income)}</strong></div>
      <div><span>Rigueur climatique</span><strong>${CLIMATE[r.climate].label} · ${fInt(r.dju)} °C·j</strong></div>
    </div>
    <p class="profile-note">F+G : département ${pct(dep)} · France ${pct(data.natFG)}${rk >= 0 ? ` · rang ${rk + 1}/${sameDep.length} dans le département (communes ≥ 30 DPE)` : ""}.</p>
    ${bar}${peers}`;
}
