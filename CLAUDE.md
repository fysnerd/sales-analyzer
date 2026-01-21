# Sales Analyzer

Application React TypeScript d'analyse et de visualisation des données de ventes.

## Stack Technique

- **Framework**: React 19 avec TypeScript
- **Build**: Create React App (react-scripts)
- **Graphiques**: Chart.js / react-chartjs-2
- **Cartes**: react-simple-maps (carte de France)
- **Excel**: xlsx pour l'import/export
- **PDF**: jsPDF / jspdf-autotable
- **Icons**: lucide-react
- **Date**: date-fns

## Structure du Projet

```
src/
├── App.tsx              # Composant principal, gestion de la navigation
├── components/          # Composants React
│   ├── FileUploader.tsx      # Import de fichiers Excel
│   ├── Dashboard.tsx         # Tableau de bord principal
│   ├── DataTable.tsx         # Affichage tabulaire des données
│   ├── Charts.tsx            # Visualisations graphiques
│   ├── Comparison.tsx        # Comparaison entre périodes
│   ├── FranceMap.tsx         # Carte de France interactive
│   ├── AdvancedFilters.tsx   # Filtrage avancé des données
│   ├── SalesRepPerformance.tsx # Performance des commerciaux
│   ├── ProductTrends.tsx     # Analyse des tendances produits
│   └── InactiveDepartments.tsx # Territoires sans activité
├── data/                # Données statiques
│   ├── allDepartments.ts     # Liste des départements français
│   ├── franceGeoData.ts      # Données géographiques France
│   └── sectors.ts            # Définition des secteurs commerciaux
├── utils/               # Fonctions utilitaires
│   ├── dataProcessing.ts     # Traitement des données
│   ├── geoUtils.ts           # Utilitaires géographiques
│   └── trendAnalysis.ts      # Analyse des tendances
└── types.ts             # Types TypeScript principaux
```

## Types Principaux

- `SalesData`: Données de vente (dept, yearMonth, designation, unites, sector)
- `FileUpload`: Fichier importé avec ses métadonnées
- `FilterOptions`: Options de filtrage
- `ComparisonResult`: Résultat de comparaison entre périodes

## Commandes

```bash
npm start      # Lancer en développement (port 3000)
npm test       # Lancer les tests
npm run build  # Build de production
npm run deploy # Déployer sur GitHub Pages
```

## Fonctionnalités

1. **Import de fichiers Excel** - Upload de fichiers de ventes
2. **Tableau de bord** - Vue d'ensemble des métriques
3. **Graphiques** - Visualisations Chart.js
4. **Comparaison** - Comparer différentes périodes
5. **Carte de France** - Visualisation géographique par département
6. **Performance commerciaux** - Analyse par vendeur
7. **Tendances produits** - Évolution des ventes par produit
8. **Territoires inactifs** - Identifier les zones sans activité
9. **Filtres avancés** - Filtrage multicritères

## Conventions

- Composants fonctionnels React avec hooks
- TypeScript strict
- Fichiers CSS associés aux composants quand nécessaire
- Interface en français (destinée au marché français)
