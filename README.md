# Catalogue Formations Dawan

Application mobile **React Native** (Expo) permettant de consulter le catalogue de formations de [Dawan](https://dawan.org).

Les données sont récupérées en temps réel via une API REST. **Aucun stockage local** du catalogue n'est utilisé.

## Fonctionnalités

- **Liste des formations** : affichage du catalogue complet avec titre, durée, description et tarif
- **Détail d'une formation** : consultation des informations complètes (objectifs, prérequis, programme, sessions, etc.)
- **Navigation** : passage de la liste au détail via React Navigation
- **Rafraîchissement** : pull-to-refresh sur la page d'accueil pour recharger les données

## API utilisée

| Endpoint | Description |
|----------|-------------|
| `GET https://dawan.org/public/training/` | Liste des formations |
| `GET https://dawan.org/public/training/show/{slug}` | Détail d'une formation |

Le champ `slug` présent dans la liste est utilisé pour récupérer le détail.

## Prérequis

- [Node.js](https://nodejs.org/) (v18 ou supérieur recommandé)
- [npm](https://www.npmjs.com/)
- [Expo Go](https://expo.dev/go) sur smartphone (optionnel, pour tester sur appareil physique)

## Installation

```bash
git clone <url-du-repo>
cd CC_ReactNative_EnzoOnesti
npm install
```

## Lancement

```bash
npm start
```

Puis :

- Scanner le QR code avec **Expo Go** (Android / iOS)
- Appuyer sur `a` pour lancer l'émulateur Android
- Appuyer sur `w` pour ouvrir la version web

Commandes directes :

```bash
npm run android   # Android
npm run ios       # iOS (macOS requis)
npm run web       # Navigateur web
```

## Structure du projet

```
├── App.tsx                          # Point d'entrée de l'application
└── src/
    ├── components/
    │   └── TrainingCard.tsx         # Carte d'une formation dans la liste
    ├── navigation/
    │   ├── AppNavigator.tsx         # Configuration React Navigation
    │   └── types.ts                 # Types des routes
    ├── screens/
    │   ├── HomeScreen.tsx           # Page d'accueil (liste)
    │   └── TrainingDetailScreen.tsx # Page de détail
    ├── services/
    │   └── api.ts                   # Appels REST vers l'API Dawan
    ├── types/
    │   └── training.ts              # Interfaces TypeScript
    └── utils/
        └── stripHtml.ts             # Nettoyage du HTML des descriptions
```

## Technologies

- [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [React Navigation](https://reactnavigation.org/) (native stack)

