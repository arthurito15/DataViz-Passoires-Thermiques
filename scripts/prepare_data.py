"""THERMO-DATA : préparation des données.
Entrées (dossier data/raw, ou RAW_DIR) :
  dpe-france-communes-2026.csv, dpe-parc-communes-2026.csv,
  DS_FILOSOFI_CC_2023_data.csv, statistiques_sdes_dju_donnees_nouvelles_regions_1990_2025_v2_0.xlsx
  data/geo/communes.geojson (France GeoJSON, communes-version-simplifiee)
Sortie : data/processed/communes.csv + data/processed/meta.json
Usage : python scripts/prepare_data.py
"""
import json, os, re, unicodedata
import pandas as pd

RAW = os.environ.get("RAW_DIR", "data/raw")
MIN_DPE = 30  # seuil de fiabilité (cadrage)

def norm(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z]", "", s.lower())

# --- Arrondissements municipaux -> commune entière (contours = communes) ---
def parent(code):
    if code.startswith("751") and len(code) == 5: return "75056"
    if code.startswith("6938") and len(code) == 5: return "69123"
    if code.startswith("132") and len(code) == 5: return "13055"
    return code

# --- DPE agrégé (34 910 lignes) ---
agg = pd.read_csv(f"{RAW}/dpe-france-communes-2026.csv", dtype={"code_insee": str, "code_departement": str})
agg = agg[agg.code_insee.map(parent) == agg.code_insee]          # retire les arrondissements
agg = agg[~agg.code_departement.str.startswith("97")]            # métropole uniquement
agg = agg.rename(columns={"code_insee": "code", "nom_commune": "nom", "code_departement": "dep",
                          "nom_departement": "dep_nom", "pct_passoires_fg": "fg_share",
                          "pct_concernes_efg": "efg_share"})

# --- Parc A-G (communes >= 2 000 hab.) : somme des arrondissements ---
parc = pd.read_csv(f"{RAW}/dpe-parc-communes-2026.csv", dtype={"code_insee": str, "code_departement": str})
region_by_dep = parc.groupby("code_departement").region.first()
cnt = ["nb_a", "nb_b", "nb_c", "nb_d", "nb_e", "nb_f", "nb_g"]
parc["code"] = parc.code_insee.map(parent)
pg = parc.groupby("code").agg(**{c: (c, "sum") for c in cnt}, pop=("population", "sum")).reset_index()

df = agg.merge(pg, on="code", how="left")
df["region"] = df.dep.map(region_by_dep)
tot = df[cnt].sum(axis=1, min_count=7)
df["ab_share"] = ((df.nb_a + df.nb_b) / tot * 100).round(1)

# --- Filosofi 2023 (format long) : niveau de vie médian + taux de pauvreté ---
f = pd.read_csv(f"{RAW}/DS_FILOSOFI_CC_2023_data.csv", sep=";", dtype=str,
                usecols=["GEO", "GEO_OBJECT", "FILOSOFI_MEASURE", "OBS_VALUE"])
f = f[f.GEO_OBJECT.eq("COM") & f.FILOSOFI_MEASURE.isin(["MED_SL", "PR_MD60"])]
f["OBS_VALUE"] = pd.to_numeric(f.OBS_VALUE)
filo = f.pivot_table(index="GEO", columns="FILOSOFI_MEASURE", values="OBS_VALUE", aggfunc="first")
filo = filo.rename(columns={"MED_SL": "med_income", "PR_MD60": "poverty_rate"}).reset_index().rename(columns={"GEO": "code"})
df = df.merge(filo, on="code", how="left")

# --- DJU (repli SDES : moyenne 2021-2025 par région, base 17 °C) ---
dju = pd.read_excel(f"{RAW}/statistiques_sdes_dju_donnees_nouvelles_regions_1990_2025_v2_0.xlsx",
                    sheet_name="DJU 17°C", header=3).dropna(subset=["Code région"])
dju.columns = [str(c).split(".")[0] for c in dju.columns]
years = ["2021", "2022", "2023", "2024", "2025"]
dju["k"] = dju["Nom région"].map(norm)
dju["dju"] = dju[years].apply(pd.to_numeric).mean(axis=1).round(0)
dmap = dict(zip(dju.k, dju.dju))
df["dju"] = df.region.map(norm).map(dmap)
q1, q2 = df.dju.quantile([1 / 3, 2 / 3])
df["climate"] = pd.cut(df.dju, [-1, q1, q2, 1e9], labels=["low", "medium", "high"]).astype("object")

# --- Fiabilité et quintiles de pauvreté (1 = pauvreté la plus faible) ---
df["reliable"] = (df.nb_dpe >= MIN_DPE).astype(int)
base = df[(df.reliable == 1) & df.poverty_rate.notna()]
_, bins = pd.qcut(base.poverty_rate, 5, retbins=True, duplicates="drop")
bins[0], bins[-1] = -1, 1e9
df["pov_q"] = pd.cut(df.poverty_rate, bins, labels=range(1, len(bins))).astype("float")

out = ["code", "nom", "dep", "dep_nom", "region", "pop", "nb_dpe", *cnt, "fg_share", "efg_share", "ab_share",
       "med_income", "poverty_rate", "dju", "climate", "pov_q", "reliable"]
df = df[out]
df.to_csv("data/processed/communes.csv", index=False, float_format="%.1f")

rel = df[df.reliable == 1]
both = rel.dropna(subset=["poverty_rate"])
meta = {
    "communes": len(df), "fiables_30dpe": int(len(rel)),
    "avec_pauvrete": int(df.poverty_rate.notna().sum()), "avec_revenu": int(df.med_income.notna().sum()),
    "avec_repartition_AG": int(df.nb_a.notna().sum()), "analyse_sociale": int(len(both)),
    "spearman_pauvrete_fg": round(both[["poverty_rate", "fg_share"]].corr("spearman").iloc[0, 1], 3),
    "spearman_revenu_fg": round(rel.dropna(subset=["med_income"])[["med_income", "fg_share"]].corr("spearman").iloc[0, 1], 3),
    "seuil_dpe": MIN_DPE, "dju_seuils": [round(q1), round(q2)], "pov_bornes": [round(b, 1) for b in bins[1:-1]],
}
json.dump(meta, open("data/processed/meta.json", "w"), indent=2)
print(json.dumps(meta, indent=2)); print(df.isna().sum().to_string())
