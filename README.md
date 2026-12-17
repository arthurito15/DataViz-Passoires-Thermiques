# THERMO-DATA — Passoires thermiques (D3.js v7)

## Lancer le site
```
python -m http.server 8000      # puis http://localhost:8000
```
Le site charge `data/processed/communes.csv`, `data/processed/meta.json` et `data/geo/communes.topojson` : il faut un serveur (GitHub Pages convient).

## Régénérer les données
1. Placer dans `data/raw/` : `dpe-france-communes-2026.csv`, `dpe-parc-communes-2026.csv`, `DS_FILOSOFI_CC_2023_data.csv`, `statistiques_sdes_dju_donnees_nouvelles_regions_1990_2025_v2_0.xlsx`
2. `pip install pandas openpyxl` puis `python scripts/prepare_data.py`
3. Contours : `communes-version-simplifiee.geojson` de gregoiredavid/france-geojson, simplifié avec
   `npx mapshaper communes.geojson -filter-fields code,nom -simplify 2.5% keep-shapes -o data/geo/communes.topojson format=topojson quantization=8000`

Ne pas versionner `data/raw/` (Filosofi pèse 58 Mo).

## Structure
`js/` : main, data-loader, filters (état + événements), map, overview, social-analysis, charts (nuage + heatmap), profile, regulation, simulator, utils.
