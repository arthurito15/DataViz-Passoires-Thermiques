# Document de cadrage — THERMO-DATA

## Cartographie et analyse de la précarité énergétique en France

**Projet de DataViz — Master 2, Université Claude Bernard Lyon 1**  
**Version :** 1.0 — décembre 2026  
**Équipe :** à compléter  
**Dépôt GitHub :** https://github.com/arthurito15/DataViz-Passoires-Thermiques  
**Démonstrateur de référence :** https://lifehabitschanger.github.io/

---

## 1. Résumé du projet

THERMO-DATA est une application web de visualisation interactive consacrée à la performance énergétique des logements et aux inégalités territoriales en France. Elle vise à explorer la répartition des logements diagnostiqués selon leur étiquette DPE, à mettre ces résultats en regard des indicateurs de revenus et de pauvreté des communes, puis à visualiser les territoires potentiellement les plus exposés aux échéances réglementaires concernant la location des logements énergivores.

L'application combinera une carte interactive, des graphiques comparatifs, des filtres territoriaux et un simulateur « what-if ». Ce dernier permettra à l'utilisateur de modifier des hypothèses de rénovation et d'observer immédiatement leur effet théorique sur la composition du parc diagnostiqué. Le simulateur sera pédagogique : il ne constituera ni une prédiction immobilière, ni une estimation officielle des rénovations nécessaires.

Le projet s'appuiera principalement sur les données ouvertes des diagnostics de performance énergétique (ADEME), les indicateurs territoriaux de revenus et de pauvreté de l'INSEE et des référentiels géographiques permettant de représenter les communes. La réalisation des visualisations sera effectuée avec **D3.js v7**, conformément aux consignes du cours.

## 2. Problématique et besoin

La performance énergétique des logements est un enjeu environnemental, économique et social. Les logements classés F ou G, souvent qualifiés de « passoires thermiques », peuvent être associés à des consommations énergétiques élevées et à des difficultés pour les ménages qui les occupent. Cependant, leur répartition n'est pas uniforme sur le territoire. Il est donc utile de comprendre où se concentrent les diagnostics les moins performants et d'examiner si ces territoires présentent également des niveaux de revenus plus faibles ou des taux de pauvreté plus élevés.

Les données existent, mais elles sont publiées par différents organismes, à des échelles et selon des millésimes qui ne coïncident pas toujours. THERMO-DATA répond au besoin de réunir ces informations dans une interface lisible et interactive. La visualisation doit permettre à un citoyen, un étudiant, un journaliste ou un acteur territorial d'explorer les disparités, de comparer des communes et de mieux comprendre les enjeux associés au calendrier réglementaire.

**Question centrale :**  
*Les communes présentant les niveaux de vie les plus faibles sont-elles également celles où la part des logements diagnostiqués classés F et G est la plus élevée, et quels territoires présentent les enjeux les plus importants au regard des échéances réglementaires ?*

Cette question sera étudiée comme une question d'association statistique et de comparaison territoriale. Le projet ne cherchera pas à démontrer une causalité entre pauvreté et performance énergétique.

## 3. Public cible et tâches proposées

### Public principal

- **Citoyens et locataires :** comprendre la situation énergétique de leur territoire.
- **Collectivités et acteurs locaux :** repérer les communes qui cumulent plusieurs indicateurs défavorables.
- **Journalistes, associations et étudiants :** explorer et communiquer des données territoriales.
- **Étudiants et enseignants :** observer un cas concret de croisement de données ouvertes et de visualisation interactive.

### Trois tâches principales

1. **Repérer les territoires les plus concernés.** L'utilisateur sélectionne une région ou un département, observe la carte des communes et identifie celles où la proportion de diagnostics F et G est élevée. Cette tâche est prioritaire car la dimension géographique constitue l'entrée principale de l'analyse.
2. **Comparer précarité énergétique et situation socio-économique.** L'utilisateur examine le revenu médian et le taux de pauvreté en regard de la part de diagnostics F et G. Cette tâche permet d'explorer les éventuelles inégalités territoriales, sans confondre corrélation et causalité.
3. **Explorer les échéances et tester des scénarios de rénovation.** L'utilisateur visualise les parts de diagnostics E, F et G concernées par les différentes échéances, puis modifie des hypothèses de rénovation dans un simulateur. Cette tâche transforme les constats en scénarios pédagogiques compréhensibles.

## 4. Périmètre fonctionnel et visualisations

L'interface sera organisée en cinq vues liées entre elles. Une sélection territoriale effectuée dans une vue devra, dans la mesure du possible, mettre à jour les autres graphiques.

### 4.1 Vue d'ensemble — Tableau de bord national

Indicateurs envisagés :
- nombre de diagnostics retenus dans le périmètre d'analyse ;
- part des diagnostics classés F et G ;
- part des diagnostics classés E, F et G ;
- part des diagnostics classés A et B ;
- nombre de communes disposant des indicateurs nécessaires.

Visualisations :
- cartes KPI ;
- histogramme de répartition des classes DPE A à G ;
- comparaison régionale ou départementale ;
- filtres par région, département et millésime lorsque les données le permettent.

Les valeurs ne seront affichées qu'après contrôle et calcul à partir des fichiers effectivement retenus. Aucun chiffre ne sera prérempli à titre d'exemple comme s'il s'agissait d'un résultat observé.

### 4.2 Cartographie — Où se trouvent les logements énergivores ?

Visualisation principale : carte choroplèthe des communes, colorées selon la part des diagnostics F et G.

Interactions :
- survol : nom de la commune et indicateurs essentiels ;
- clic : sélection persistante et ouverture d'une fiche communale ;
- filtres région et département ;
- choix de l'indicateur cartographié : part F-G, part E-F-G, part A-B ou nombre de diagnostics, si disponible ;
- légende explicite et traitement visuel des données manquantes.

La carte représentera les indicateurs agrégés par commune. Elle ne devra pas laisser croire qu'elle localise précisément chaque logement.

### 4.3 Analyse sociale — Revenus et précarité énergétique

Visualisations :
- nuage de points : revenu médian (axe horizontal) et part F-G (axe vertical) ;
- taille des points : nombre de diagnostics, si l'indicateur est disponible et comparable ;
- couleur : région ou classe de taux de pauvreté ;
- droite de tendance descriptive, avec indication de la méthode utilisée ;
- tableau des communes sélectionnées et possibilité de comparer plusieurs territoires.

Analyses possibles :
- coefficient de corrélation de Pearson ou de Spearman, selon la distribution et les hypothèses ;
- comparaison par quartiles de revenu ;
- repérage des communes situées simultanément dans les groupes de revenu faible et de part F-G élevée.

Les résultats devront rappeler que les données sont agrégées à l'échelle communale. Une relation observée entre deux indicateurs communaux ne permet pas de conclure qu'un ménage pauvre occupe nécessairement un logement classé F ou G. C'est une limite liée à l'analyse écologique.

### 4.4 Réglementation — Échéances de location

La vue présentera les échéances nationales applicables aux logements loués à usage de résidence principale, en s'appuyant sur les pages officielles en vigueur au moment de la publication.

Repères à afficher :
- depuis le 1er janvier 2025 : logements classés G ;
- à partir du 1er janvier 2028 : logements classés F ;
- à partir du 1er janvier 2034 : logements classés E.

Visualisations :
- frise chronologique ;
- barres empilées des classes DPE par territoire ;
- indicateur de part des diagnostics E, F et G ;
- comparaison entre communes, départements ou régions.

**Précaution d'interprétation :** la part E-F-G observée dans la base DPE ne représente pas automatiquement le nombre de logements effectivement interdits à la location. Le statut locatif, la validité du diagnostic, les règles applicables et les caractéristiques du logement doivent être pris en compte. Le projet parlera donc de « diagnostics correspondant aux classes visées par les échéances » ou de « parc diagnostiqué potentiellement concerné », et non d'un décompte officiel des logements interdits.

### 4.5 Simulateur « What-if » — Scénarios de rénovation

Le simulateur s'inspirera de l'approche interactive du projet pédagogique Life Habits Changer, présenté dans le support de cours. L'utilisateur pourra choisir une commune ou un territoire agrégé et modifier des hypothèses.

Paramètres :
- part des diagnostics F rénovés ;
- part des diagnostics G rénovés ;
- éventuellement part des diagnostics E rénovés ;
- choix d'une hypothèse de reclassement après rénovation, si cette hypothèse est explicitement définie.

Résultats affichés :
- situation initiale et situation simulée ;
- effectifs théoriques par classe ;
- nouvelle part F-G ;
- différence en points de pourcentage ;
- représentation avant/après.

**Hypothèse minimale du prototype :** lorsqu'un utilisateur indique qu'une fraction des diagnostics F ou G est rénovée, cette fraction est retirée du groupe F-G dans la simulation. Le projet ne prétendra pas déterminer la nouvelle classe DPE réelle de chaque logement. Si une hypothèse de reclassement (par exemple G vers D) est proposée, elle sera clairement identifiée comme un scénario choisi par l'utilisateur, et non comme un effet garanti des travaux.

Les calculs devront être cohérents avec les effectifs de départ, empêcher les valeurs négatives et afficher les hypothèses appliquées.

## 5. Sources de données choisies

### 5.1 Données DPE de l'ADEME

**Source principale :** [DPE Logements existants depuis juillet 2021 — ADEME](https://data.ademe.fr/datasets/meg-83tjwtg8dyz4vv7h1dqe)  
**API et présentation :** [API DPE logements — data.gouv.fr](https://www.data.gouv.fr/dataservices/api-dpe-logements)

Intérêt :
- étiquette énergie A à G ;
- classe GES ;
- caractéristiques du logement et du diagnostic ;
- possibilité d'étudier les diagnostics selon les caractéristiques disponibles.

Limites :
- un diagnostic n'est pas nécessairement un logement unique dans le temps ;
- les logements sans diagnostic récent ne sont pas représentés ;
- les diagnostics sont réalisés dans des contextes particuliers (vente, location, construction, etc.) ;
- les champs disponibles et leur qualité doivent être vérifiés avant traitement ;
- les données individuelles peuvent être volumineuses et nécessiter un prétraitement.

Le périmètre principal envisagé est celui des logements existants diagnostiqués depuis le 1er juillet 2021. Les logements neufs ne seront ajoutés que si cela répond à une question clairement définie et si leur intégration est méthodologiquement cohérente.

### 5.2 DPE agrégés par commune

**Source complémentaire :** [Performance énergétique du parc de logements par commune — millésime 2026](https://www.data.gouv.fr/datasets/performance-energetique-du-parc-de-logements-par-commune-dpe-millesime-2026)

Intérêt :
- répartition des diagnostics par classe A à G ;
- part des diagnostics F et G ;
- part des classes performantes ;
- comparaison avec la moyenne départementale ;
- format agrégé plus adapté à une première carte nationale.

Limites :
- couverture limitée aux communes présentes dans le fichier ;
- nombre de diagnostics variable selon les communes ;
- indicateurs issus de diagnostics, pas d'un recensement exhaustif de tous les logements ;
- il faudra documenter le producteur, le millésime, la méthode d'agrégation et la date de téléchargement.

**Autre ressource utile :** [Agrégats DPE par commune, département et région — data.gouv.fr](https://www.data.gouv.fr/datasets/diagnostics-de-performance-energetique-dpe-des-logements-en-france-agregats-par-commune-departement-et-region-2026).

Cette source pourra servir de solution de repli ou de comparaison, après vérification de sa méthode et de son millésime. Il ne faudra pas mélanger directement plusieurs agrégations sans vérifier qu'elles utilisent le même périmètre.

### 5.3 Revenus et pauvreté — INSEE Filosofi

**Source :** [Indicateurs sur les revenus et la pauvreté au niveau local en 2023](https://www.insee.fr/fr/statistiques/8984752)

Indicateurs recherchés :
- niveau de vie médian ;
- taux de pauvreté ;
- code géographique de la commune.

Intérêt : mettre en regard la situation socio-économique des communes et leurs indicateurs DPE.

Limites :
- les millésimes des revenus et des DPE peuvent différer ;
- certains indicateurs ne sont pas diffusés pour toutes les communes, notamment en raison du secret statistique ;
- la disponibilité des variables dépend de la taille de la population et des règles de diffusion ;
- la documentation INSEE devra être consultée avant toute interprétation.

Le millésime 2023 est le dernier disponible dans la source identifiée lors du cadrage. L'INSEE signale des changements méthodologiques entre Filosofi et Filosofi 2 : les séries de millésimes différents ne devront donc pas être comparées sans précaution.

### 5.4 Référentiels géographiques

**Source envisagée :** [france-geojson — GitHub](https://github.com/gregoiredavid/france-geojson)

Intérêt :
- contours géographiques pour les cartes ;
- association des formes géographiques avec les codes INSEE des communes.

Limites :
- vérifier le millésime du découpage territorial ;
- vérifier le format et la granularité des fichiers ;
- s'assurer que les codes géographiques correspondent à ceux des données DPE et INSEE.

### 5.5 Sources réglementaires

- [Service-Public — Diagnostic de performance énergétique](https://www.service-public.fr/particuliers/actualites/A14608)
- [Service-Public — Logement à louer décent](https://www.service-public.fr/particuliers/vosdroits/F35978)

Ces pages seront utilisées pour documenter les échéances et les précautions juridiques. Les règles devront être revérifiées à la date de publication finale.

### 5.6 Stratégie de fusion

La clé de jointure privilégiée sera le **code officiel géographique de la commune (code INSEE)**.

Étapes :
1. télécharger les données DPE agrégées et noter leur date, leur millésime et leur licence ;
2. télécharger les indicateurs INSEE et leur documentation ;
3. récupérer le référentiel géographique correspondant ;
4. normaliser les codes commune (chaînes de caractères, zéros initiaux conservés) ;
5. vérifier les doublons, les valeurs manquantes et les communes non appariées ;
6. effectuer une jointure contrôlée sur le code INSEE ;
7. produire un fichier agrégé final documenté pour la visualisation ;
8. comparer les totaux et proportions avant et après fusion.

Les codes INSEE doivent être conservés comme chaînes de caractères. Les noms de communes seuls ne constituent pas une clé de jointure fiable.

### Plan de secours

Si l'API ou les fichiers DPE détaillés sont trop volumineux, instables ou difficiles à traiter dans le temps imparti, le projet utilisera en priorité le fichier DPE déjà agrégé par commune. Si la jointure avec Filosofi 2023 présente trop de valeurs manquantes ou des incompatibilités géographiques, une analyse DPE seule sera conservée pour la carte nationale, tandis que l'analyse sociale sera limitée aux communes correctement appariées. Le périmètre réduit sera indiqué dans l'interface et dans le rapport.

## 6. Travaux importants et inspirations

### 6.1 Life Habits Changer — Simulation interactive

Lien : https://lifehabitschanger.github.io/

Intérêt :
- interface avec paramètres modifiables ;
- comparaison de profils ;
- graphiques mis à jour en fonction des choix ;
- logique de simulation « what-if ».

Apport pour THERMO-DATA : reprendre le principe d'une interface où l'utilisateur modifie des hypothèses et voit les conséquences sur les indicateurs. Le domaine sera adapté au logement et à la rénovation énergétique.

Amélioration envisagée : relier les paramètres à un territoire sélectionné et afficher clairement les hypothèses, les limites et les valeurs de départ.

### 6.2 Observatoire du DPE par département et commune

Lien : https://www.data.gouv.fr/reuses/observatoire-du-dpe-par-departement-et-par-commune

Intérêt :
- exploration à plusieurs échelles géographiques ;
- présentation de données DPE agrégées ;
- comparaison entre communes et départements.

Apport pour THERMO-DATA : s'inspirer de la navigation territoriale et des indicateurs synthétiques.

Amélioration envisagée : ajouter une dimension socio-économique, une analyse croisée des revenus et un simulateur de scénarios.

### 6.3 Performance énergétique des logements, commune par commune

Lien : https://www.data.gouv.fr/reuses/performance-energetique-des-logements-dpe-commune-par-commune

Intérêt :
- carte interactive des communes ;
- part des passoires F et G ;
- consultation des indicateurs à l'échelle communale.

Apport pour THERMO-DATA : s'inspirer de la carte, de la fiche commune et des indicateurs cartographiés.

Amélioration envisagée : enrichir la lecture territoriale par les revenus, le taux de pauvreté et les échéances réglementaires.

### 6.4 Références techniques

- [D3.js](https://github.com/d3/d3) : bibliothèque principale de visualisation.
- [D3-geo](https://github.com/d3/d3-geo) : projections cartographiques et géométries.
- [TopoJSON](https://github.com/topojson/topojson) : représentation compacte des frontières géographiques.
- [France GeoJSON](https://github.com/gregoiredavid/france-geojson) : contours administratifs français.

Ces références techniques ne sont pas des études sur la précarité énergétique ; elles sont retenues pour leur utilité dans la conception et le développement des visualisations.

## 7. Approche méthodologique et traitement des données

### 7.1 Préparation

- inspection des fichiers et de leurs dictionnaires ;
- sélection des champs utiles ;
- contrôle des types et formats ;
- suppression ou traitement documenté des diagnostics annulés ou remplacés lorsque le champ le permet ;
- vérification des classes DPE ;
- traitement des valeurs manquantes ;
- agrégation par code commune si nécessaire ;
- contrôle des doublons et de la cohérence des effectifs.

### 7.2 Indicateurs

Indicateurs principaux :
- **Nombre de diagnostics valides** : nombre d'enregistrements retenus dans le périmètre défini.
- **Part F-G** : (nombre de diagnostics F + nombre de diagnostics G) / nombre de diagnostics dont l'étiquette est exploitable × 100.
- **Part E-F-G** : (nombre de diagnostics E + F + G) / nombre de diagnostics dont l'étiquette est exploitable × 100.
- **Part A-B** : (nombre de diagnostics A + nombre de diagnostics B) / nombre de diagnostics dont l'étiquette est exploitable × 100.
- **Niveau de vie médian** : indicateur INSEE au niveau communal.
- **Taux de pauvreté** : indicateur INSEE au niveau communal, selon la définition et le seuil documentés par l'INSEE.

Les dénominateurs devront être explicités. Une valeur manquante ne sera jamais transformée automatiquement en zéro.

### 7.3 Analyse statistique

- statistiques descriptives ;
- distributions et comparaisons par région/département ;
- corrélation de Spearman et/ou Pearson selon les propriétés des données ;
- comparaison par groupes de niveaux de vie ;
- identification de valeurs atypiques à vérifier.

Les résultats seront accompagnés du nombre de communes incluses et de la couverture des données. Les communes sans indicateur INSEE ou avec trop peu de diagnostics ne seront pas silencieusement exclues : leur absence sera documentée.

## 8. Conception technique

### Technologies

- **HTML5 / CSS3** : structure et mise en page ;
- **JavaScript** : interactions et logique applicative ;
- **D3.js v7** : graphiques, échelles, axes, interactions et cartes ;
- **TopoJSON / GeoJSON** : données géographiques ;
- **Python (pandas)** : exploration, nettoyage, agrégation et préparation des données en amont ;
- **Git et GitHub** : versionnement, issues, suivi et documentation ;
- **GitHub Pages** : publication de la démonstration.

Conformément au support de cours, les visualisations seront développées en D3.js v7. Aucun outil de visualisation de substitution tel que Tableau ne sera utilisé pour produire les graphiques du projet.

### Architecture de fichiers envisagée

```text
DataViz-Passoires-Thermiques/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── data-loader.js
│   ├── filters.js
│   ├── map.js
│   ├── overview.js
│   ├── social-analysis.js
│   ├── regulation.js
│   └── simulator.js
├── data/
│   ├── processed/
│   │   ├── dpe_communes.csv
│   │   ├── filosofi_communes.csv
│   │   └── dpe_social_joined.csv
│   └── geo/
│       └── communes.geojson
├── notebooks/
│   └── data_preparation.ipynb
├── docs/
│   ├── cadrage.md
│   ├── methodology.md
│   └── sources.md
└── avancement/
    ├── etape-01-cadrage.md
    ├── etape-02-donnees.md
    ├── etape-03-maquettes.md
    └── etape-04-implementation.md
```

Les fichiers volumineux ou soumis à des contraintes de diffusion ne seront pas nécessairement versionnés dans Git. Le dépôt contiendra les scripts de préparation, les dictionnaires, les sources et, si possible, des fichiers agrégés légers nécessaires à la démonstration.

### Principes d'interface

- interface en français ;
- navigation simple entre les cinq vues ;
- palette cohérente avec les classes DPE ;
- légendes et unités toujours visibles ;
- infobulles compréhensibles ;
- filtres synchronisés ;
- affichage des sources et de la date des données ;
- adaptation aux écrans d'ordinateur et de tablette ;
- message explicite lorsqu'une donnée est indisponible.

## 9. Organisation du groupe

### Communication et suivi

- dépôt GitHub comme espace central du code et du suivi ;
- GitHub Issues pour les tâches, anomalies et questions ;
- GitHub Projects pour visualiser l'avancement ;
- échanges rapides via [outil à confirmer : WhatsApp, Discord, Slack ou email] ;
- réunions de synchronisation [fréquence à définir].

### Répartition des rôles

Les rôles sont indicatifs et chaque membre devra contribuer à la conception et au code des visualisations.

| Rôle | Responsabilités | Membre |
|---|---|---|
| Coordination et documentation | planning, cadrage, suivi, cohérence globale | À compléter |
| Données et qualité | collecte, nettoyage, jointures, indicateurs | À compléter |
| Cartographie et D3.js | carte, projections, interactions géographiques | À compléter |
| Graphiques et simulateur | graphiques sociaux, réglementation, What-if | À compléter |

### Sessions de travail

À compléter collectivement :
- session 1 : validation du cadrage et des sources ;
- session 2 : exploration, nettoyage et jointure ;
- session 3 : validation des maquettes ;
- session 4 : développement et intégration ;
- session 5 : tests, corrections et préparation de la démonstration.

Les dates et la participation de chaque membre seront consignées dans le suivi GitHub.

## 10. Esquisses et maquettes finales

Les premières maquettes devront représenter :

1. **Vue générale :** titre, filtres géographiques, indicateurs clés, répartition DPE et comparaison régionale.
2. **Carte :** carte de France, légende, filtres et fiche détaillée d'une commune.
3. **Analyse sociale :** nuage de points revenu médian / part F-G, tendance et tableau comparatif.
4. **Réglementation :** frise chronologique et distribution E-F-G.
5. **Simulation :** panneau de paramètres à droite et graphique comparatif à gauche, dans l'esprit de la capture Life Habits Changer fournie comme référence.

Les maquettes finales seront ajoutées dans ce dépôt ou dans le wiki avec des captures et une courte explication des interactions.

## 11. Risques, limites et précautions

| Risque | Conséquence | Réponse prévue |
|---|---|---|
| DPE non exhaustifs | Représentation partielle du parc | Parler de diagnostics/logements diagnostiqués et afficher la couverture |
| Millésimes différents | Comparaison temporelle imparfaite | Afficher les millésimes et éviter les conclusions temporelles abusives |
| Codes géographiques incompatibles | Échec de jointure | Normaliser et contrôler les codes INSEE |
| Valeurs manquantes INSEE | Échantillon social réduit | Documenter les communes exclues et leurs raisons |
| Volume de données élevé | Application lente | Prétraiter et agréger les données avant publication |
| Interprétation causale abusive | Conclusion trompeuse | Présenter les résultats comme des associations territoriales |
| Simulateur trop ambitieux | Résultats irréalistes | Limiter le prototype à des hypothèses simples et explicites |
| Évolution de la réglementation | Informations obsolètes | Vérifier les sources officielles avant le rendu |

## 12. Livrables attendus

- document de cadrage publié dans le wiki GitHub ;
- cahier d'avancement mis à jour à chaque étape ;
- inventaire des sources et dictionnaire des données ;
- scripts ou notebooks de préparation ;
- jeu de données agrégé et documenté ;
- maquettes des cinq vues ;
- application web interactive développée avec D3.js v7 ;
- démonstration publiée sur GitHub Pages ;
- présentation orale et démonstration du fonctionnement ;
- bilan des limites et pistes d'amélioration.

## 13. Critères de réussite

Le projet sera considéré comme réussi si :

1. les sources et les transformations sont documentées et reproductibles ;
2. la jointure DPE / INSEE est contrôlée et justifiée ;
3. la carte permet d'identifier et de comparer les territoires ;
4. les graphiques répondent clairement aux questions de départ ;
5. les interactions sont cohérentes entre les vues ;
6. le simulateur met à jour ses résultats sans incohérence ;
7. les limites méthodologiques sont visibles ;
8. l'application est accessible en ligne et fonctionne sans outil de visualisation autre que D3.js pour les graphiques.

## 14. Conclusion

THERMO-DATA ambitionne de rendre compréhensible un enjeu complexe en reliant trois dimensions : la performance énergétique des logements diagnostiqués, la situation socio-économique des territoires et les échéances réglementaires. La carte permettra de localiser les disparités, l'analyse statistique d'explorer les associations entre revenus et DPE, et le simulateur de tester des scénarios pédagogiques.

La valeur ajoutée du projet ne résidera pas uniquement dans la quantité de données affichées, mais dans la cohérence des interactions, la transparence des méthodes et la capacité de l'utilisateur à passer d'une vue nationale à une analyse territoriale puis à une simulation.

---

## Références et liens utiles

### Données
- ADEME — DPE logements existants : https://data.ademe.fr/datasets/meg-83tjwtg8dyz4vv7h1dqe
- API DPE logements : https://www.data.gouv.fr/dataservices/api-dpe-logements
- DPE agrégé par commune, millésime 2026 : https://www.data.gouv.fr/datasets/performance-energetique-du-parc-de-logements-par-commune-dpe-millesime-2026
- Agrégats DPE multi-échelles : https://www.data.gouv.fr/datasets/diagnostics-de-performance-energetique-dpe-des-logements-en-france-agregats-par-commune-departement-et-region-2026
- INSEE Filosofi 2023 : https://www.insee.fr/fr/statistiques/8984752
- France GeoJSON : https://github.com/gregoiredavid/france-geojson

### Inspirations
- Life Habits Changer : https://lifehabitschanger.github.io/
- Observatoire du DPE : https://www.data.gouv.fr/reuses/observatoire-du-dpe-par-departement-et-par-commune
- Performance énergétique commune par commune : https://www.data.gouv.fr/reuses/performance-energetique-des-logements-dpe-commune-par-commune
- D3.js : https://github.com/d3/d3
- D3-geo : https://github.com/d3/d3-geo
- TopoJSON : https://github.com/topojson/topojson

### Réglementation
- Service-Public — DPE : https://www.service-public.fr/particuliers/actualites/A14608
- Service-Public — Logement décent : https://www.service-public.fr/particuliers/vosdroits/F35978

*Document de travail : les choix de périmètre, les millésimes, les variables effectivement disponibles et les membres responsables devront être confirmés après inspection des fichiers sources et validation collective.*
