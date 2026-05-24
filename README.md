# NeuroProfile

Outil de cotation et de visualisation des résultats neuropsychologiques pédiatriques. Conçu pour les neuropsychologues en Suisse romande.

## Fonctionnalités

- **Saisie des scores WISC-V** : 10 subtests principaux, 5 indices, QIT et IAG
- **Calcul automatique** : percentiles, qualificatifs, intervalles de confiance (95%)
- **Profil cognitif visuel** : graphiques à barres avec zones normatives (Chart.js)
- **Analyse des écarts** : détection automatique des dissociations inter-indices et de l'hétérogénéité intra-indices
- **Interprétation assistée** : génération d'un brouillon clinique basé sur les patterns de scores (éditable avant export)
- **Export Word (.docx)** : rapport structuré avec tableaux, graphiques et interprétation
- **Export PDF** : via la boîte de dialogue d'impression du navigateur

## Installation

Aucune installation requise. L'application fonctionne entièrement dans le navigateur.

1. Télécharger ou cloner le dépôt
2. Ouvrir `index.html` dans un navigateur (Chrome, Firefox, Safari, Edge)

Aucune connexion internet nécessaire. Aucune donnée n'est transmise ou stockée.

## Utilisation

1. Remplir les informations du patient (nom, dates, motif de consultation)
2. Entrer les notes standard des subtests (échelle 1–19) et les scores composites des indices (échelle 40–160)
3. Cliquer sur « Analyser le profil »
4. Réviser et modifier l'interprétation générée selon votre jugement clinique
5. Exporter le rapport en Word ou PDF

Les scores doivent être saisis manuellement à partir de vos cotations (Q-global, tables du manuel). L'application ne convertit pas les notes brutes en notes standard.

## Structure du projet

```
NeuroProfile/
├── index.html          # Interface utilisateur
├── css/style.css       # Styles
├── js/
│   ├── wisc5.js        # Définitions et logique de cotation WISC-V
│   ├── charts.js       # Graphiques (Chart.js)
│   ├── interpretation.js  # Génération du texte d'interprétation
│   ├── export.js       # Export Word (docx.js) et PDF
│   └── app.js          # Orchestration et événements
└── lib/                # Bibliothèques vendorisées (Chart.js, docx.js, FileSaver.js)
```

## Confidentialité

Toutes les données restent sur l'ordinateur de l'utilisateur. Rien n'est envoyé sur internet. Les données sont effacées au rafraîchissement de la page.

## Roadmap

- Phase 1 : WISC-V (actuelle)
- Phase 2 : Batteries complémentaires (NEPSY-II, CMS, TEA-Ch)
- Phase 3 : Templates de bilans combinés (TDA/H, bilan complet)
- Phase 4 : Personnalisation et sauvegarde locale

## Configuration requise

- Navigateur web moderne (Chrome recommandé, Firefox, Safari, Edge)
- macOS, Windows ou Linux

## Licence

Usage privé / professionnel. Non destiné à la redistribution.
