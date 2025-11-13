# 🚀 Productivity Hub

<div align="center">

![Productivity Hub](https://img.shields.io/badge/Productivity-Hub-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.0.8-646CFF?style=for-the-badge&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![CI/CD](https://img.shields.io/github/workflow/status/SOULEYMANEHAMANEADJI/productivity-hub/CI%2FCD%20Pipeline?label=CI%2FCD&style=for-the-badge)
![GitHub last commit](https://img.shields.io/github/last-commit/SOULEYMANEHAMANEADJI/productivity-hub?style=for-the-badge)
![GitHub stars](https://img.shields.io/github/stars/SOULEYMANEHAMANEADJI/productivity-hub?style=for-the-badge&logo=github)

**Une application complète de gestion de productivité moderne et responsive**

[Fonctionnalités](#-fonctionnalités) • [Installation](#-installation) • [Documentation](#-documentation) • [Contribuer](#-contribuer) • [Démo](#-démo)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/SOULEYMANEHAMANEADJI/productivity-hub)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/SOULEYMANEHAMANEADJI/productivity-hub)

</div>

---

## 📋 Table des matières

- [À propos](#-à-propos)
- [Fonctionnalités](#-fonctionnalités)
- [Technologies](#-technologies)
- [Installation](#-installation)
- [Utilisation](#-utilisation)
- [Structure du projet](#-structure-du-projet)
- [API & Base de données](#-api--base-de-données)
- [Développement](#-développement)
- [Tests](#-tests)
- [Déploiement](#-déploiement)
- [Contribuer](#-contribuer)
- [Licence](#-licence)

---

## 🎯 À propos

**Productivity Hub** est une application web complète de gestion de productivité qui combine plusieurs outils essentiels en une seule interface moderne et intuitive. L'application est conçue pour être **100% responsive**, fonctionnant parfaitement sur desktop, tablette et mobile.

### ✨ Points forts

- 🎨 **Interface moderne** avec support du mode sombre
- 📱 **100% Responsive** - Optimisé pour tous les appareils
- ⚡ **Performances** - Optimisé avec Vite et React 18
- 🔄 **Mode hors ligne** - Fonctionne même sans serveur
- 🎯 **Gestion d'erreurs** - Robustesse et validation complète
- 📊 **Statistiques** - Visualisations avec Recharts
- 🎨 **Drag & Drop** - Interface intuitive pour les tâches

---

## 🚀 Fonctionnalités

### 🍅 Pomodoro Timer
- Timer configurable (focus, pause courte, pause longue)
- Statistiques détaillées (sessions, temps total, streak)
- Historique des sessions avec pagination
- Notifications navigateur et sons
- Auto-start configurable

### 📋 Todo Kanban
- Tableau Kanban avec drag & drop
- Filtres avancés (priorité, tags, recherche)
- Statistiques en temps réel
- Gestion des échéances
- Tags personnalisables

### 📝 Notes Markdown
- Éditeur Markdown en temps réel
- Prévisualisation avec support GFM
- Organisation par dossiers
- Recherche et tri avancés
- Pagination intelligente
- Tags et épinglage

### 🎯 Habits Tracker
- Suivi quotidien/hebdomadaire
- Visualisation avec graphiques
- Statistiques de complétion
- Rappels personnalisables
- Objectifs configurables

### ⏱️ Time Tracker
- Timer actif avec arrêt/démarrage
- Suivi par projet
- Historique avec pagination
- Statistiques détaillées
- Export des données

### 📊 Dashboard
- Vue d'ensemble complète
- Graphiques d'activité
- Actions rapides
- Tâches récentes
- Statistiques globales

---

## 🛠️ Technologies

### Frontend
- **React 18.2.0** - Framework UI moderne
- **Vite 5.0.8** - Build tool ultra-rapide
- **Tailwind CSS 3.4.0** - Framework CSS utility-first
- **React Router 6.20.0** - Routing client-side
- **Zustand 4.4.7** - State management léger
- **Framer Motion 10.16.16** - Animations fluides

### UI & UX
- **Lucide React** - Icônes modernes
- **Recharts 2.10.3** - Graphiques interactifs
- **React Hot Toast 2.4.1** - Notifications élégantes
- **@dnd-kit** - Drag & drop accessible
- **React Markdown 9.0.1** - Rendu Markdown

### Backend & Persistance
- **JSON Server 0.17.4** - API REST mock
- **LocalForage 1.10.0** - Storage local (fallback)

### Outils de développement
- **ESLint** - Linting du code
- **Concurrently** - Exécution parallèle de scripts
- **date-fns 3.0.6** - Manipulation de dates

---

## 📦 Installation

### Prérequis

- **Node.js** >= 18.0.0 (recommandé: 18.x ou 20.x)
- **npm** >= 8.0.0 (ou yarn/pnpm)

### Étapes d'installation

1. **Cloner le repository**

```bash
git clone https://github.com/SOULEYMANEHAMANEADJI/productivity-hub.git
cd productivity-hub
```

2. **Installer les dépendances**

```bash
npm install
```

3. **Générer les données par défaut (optionnel)**

```bash
npm run generate:data
```

Cela génère :
- 50 sessions Pomodoro
- 30 tâches avec différentes priorités
- 20 notes Markdown
- 8 habitudes avec complétions
- 40 entrées de temps

---

## 🚀 Utilisation

### Développement

#### Option 1 : Démarrer les deux serveurs séparément

```bash
# Terminal 1 - Serveur JSON (port 3001)
npm run dev:server

# Terminal 2 - Application React (port 5173)
npm run dev
```

#### Option 2 : Démarrer les deux serveurs en même temps (recommandé)

```bash
npm run dev:all
```

L'application sera accessible sur `http://localhost:5173`

### Mode hors ligne

L'application fonctionne même si le serveur JSON n'est pas démarré (mode dégradé) :
- ✅ Les données sont chargées depuis les valeurs par défaut
- ✅ Les modifications sont appliquées localement
- ⚠️ Un bandeau d'avertissement s'affiche
- ⚠️ Les données ne sont pas sauvegardées (perdues au rechargement)

### Production

```bash
# Build pour production
npm run build

# Prévisualiser le build
npm run preview
```

Les fichiers optimisés seront générés dans le dossier `dist/`.

---

## 📁 Structure du projet

```
productivity-hub/
├── .github/
│   └── workflows/
│       └── ci.yml              # CI/CD GitHub Actions
├── public/
│   └── vite.svg                # Favicon
├── scripts/
│   ├── generateData.js         # Générateur de données aléatoires
│   └── testModules.js          # Tests de validation des modules
├── src/
│   ├── components/
│   │   ├── common/             # Composants réutilisables
│   │   │   ├── DataLoader.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── ...
│   │   ├── dashboard/          # Composants Dashboard
│   │   ├── habits/             # Composants Habits Tracker
│   │   ├── layout/             # Layout (Sidebar, Header)
│   │   ├── notes/              # Composants Notes
│   │   ├── pomodoro/           # Composants Pomodoro
│   │   ├── todo/               # Composants Todo Kanban
│   │   └── timetracker/        # Composants Time Tracker
│   ├── hooks/                  # Hooks personnalisés
│   │   ├── useDebounce.js
│   │   ├── useTimer.js
│   │   └── ...
│   ├── pages/                  # Pages de l'application
│   │   ├── Dashboard.jsx
│   │   ├── Pomodoro.jsx
│   │   ├── Todo.jsx
│   │   ├── Notes.jsx
│   │   ├── Habits.jsx
│   │   └── TimeTracker.jsx
│   ├── store/                  # Stores Zustand
│   │   ├── useAppStore.js
│   │   ├── usePomodoroStore.js
│   │   ├── useTodoStore.js
│   │   ├── useNotesStore.js
│   │   ├── useHabitsStore.js
│   │   └── useTimeTrackerStore.js
│   ├── utils/                  # Utilitaires
│   │   ├── api.js              # Service API centralisé
│   │   └── errorHandler.js     # Gestion d'erreurs
│   ├── App.jsx                 # Composant principal
│   ├── main.jsx                # Point d'entrée
│   └── index.css               # Styles globaux
├── db.json                     # Base de données JSON Server
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

---

## 🗄️ API & Base de données

### JSON Server

L'application utilise **JSON Server** comme backend mock pour la persistance des données.

**Port** : `3001`  
**Base URL** : `http://localhost:3001`

### Endpoints disponibles

```
GET    /pomodoroSessions
POST   /pomodoroSessions
PATCH  /pomodoroSessions/:id
DELETE /pomodoroSessions/:id

GET    /tasks
POST   /tasks
PATCH  /tasks/:id
DELETE /tasks/:id

GET    /notes
POST   /notes
PATCH  /notes/:id
DELETE /notes/:id

GET    /habits
POST   /habits
PATCH  /habits/:id
DELETE /habits/:id

GET    /timeEntries
POST   /timeEntries
PATCH  /timeEntries/:id
DELETE /timeEntries/:id
```

### Service API

Toutes les requêtes API sont centralisées dans `src/utils/api.js` avec :
- ✅ Gestion automatique des erreurs
- ✅ Validation des données
- ✅ Mode dégradé (fonctionne sans serveur)
- ✅ Cache de disponibilité du serveur
- ✅ Timeout et retry logic

---

## 💻 Développement

### Scripts disponibles

```bash
# Développement
npm run dev              # Démarrer Vite dev server
npm run dev:server       # Démarrer JSON Server
npm run dev:all          # Démarrer les deux en parallèle

# Build
npm run build            # Build pour production
npm run preview          # Prévisualiser le build

# Tests & Validation
npm run test:modules     # Tester la structure des données
npm run lint             # Linter le code

# Données
npm run generate:data    # Générer des données aléatoires
```

### Linting

Le projet utilise ESLint pour maintenir la qualité du code :

```bash
npm run lint
```

### Format du code

Le code suit les conventions :
- **2 espaces** pour l'indentation
- **Guillemets simples** pour les strings
- **Point-virgule** optionnel (ES modules)
- **Composants** en PascalCase
- **Fichiers** en PascalCase pour composants

---

## 🧪 Tests

### Tests de validation

```bash
npm run test:modules
```

Ce script valide :
- ✅ Format JSON Server (tous les objets sont des tableaux)
- ✅ Cohérence des données (relations entre entités)
- ✅ Structure des objets (champs requis)

### Tests manuels recommandés

- [ ] Tester tous les modules (CRUD)
- [ ] Vérifier la responsivité mobile
- [ ] Tester le mode hors ligne
- [ ] Vérifier la pagination
- [ ] Tester les filtres et la recherche

---

## 🚢 Déploiement

> 📖 **Guide complet** : Voir [DEPLOYMENT.md](DEPLOYMENT.md) pour les instructions détaillées.

### Déploiement rapide

#### Vercel (Recommandé)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/SOULEYMANEHAMANEADJI/productivity-hub)

1. Cliquez sur le bouton ci-dessus
2. Connectez votre repository GitHub
3. Vercel détectera automatiquement Vite
4. Déployez !

#### Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/SOULEYMANEHAMANEADJI/productivity-hub)

1. Cliquez sur le bouton ci-dessus
2. Configurez :
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
3. Déployez !

#### GitHub Pages

Le workflow GitHub Actions est configuré automatiquement. Activez GitHub Pages dans les paramètres du repository.

### Build pour production

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `dist/`.

### Variables d'environnement

Créez un fichier `.env.production` pour la production :

```env
VITE_API_BASE_URL=https://your-api-url.com
```

---

## 🎨 Personnalisation

### Thème

L'application supporte le mode clair et sombre. Le thème est persisté dans la base de données.

### Couleurs

Les couleurs peuvent être personnalisées dans `tailwind.config.js` :

```js
theme: {
  extend: {
    colors: {
      primary: {
        // Vos couleurs personnalisées
      }
    }
  }
}
```

---

## 📝 Validation & Gestion d'erreurs

### Validation des données

Toutes les données sont validées avant d'être envoyées à l'API :

- **Tâches** : Titre requis (max 100 caractères), priorité valide
- **Notes** : Titre requis (max 100 caractères), contenu limité (5000 caractères)
- **Habitudes** : Nom requis (max 100 caractères), fréquence valide, objectif 1-10
- **Pomodoro** : Durées entre 1-60 minutes

### Gestion des erreurs

L'application gère automatiquement :
- ✅ **Erreurs réseau** : Détection serveur indisponible
- ✅ **Erreurs de validation** : Messages clairs
- ✅ **Erreurs serveur** : Codes HTTP (400, 404, 500, etc.)
- ✅ **Mode dégradé** : Fonctionne sans serveur
- ✅ **Optimistic updates** : Mise à jour immédiate de l'UI
- ✅ **Restauration d'état** : Rollback en cas d'erreur

---

## 🔄 Gestion des doublons

L'application gère automatiquement les doublons :
- **Tâches** : Titres en double renommés (ex: "Tâche (1)")
- **Notes** : Titres en double renommés
- **Habitudes** : Noms en double renommés
- **Sessions Pomodoro** : startTime ajustés
- **Entrées de temps** : Combinaisons ajustées

---

## 🤝 Contribuer

Les contributions sont les bienvenues ! 

> 📖 **Guide complet** : Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour les directives détaillées.

### Démarrage rapide

1. **Fork** le projet
2. **Clone** votre fork : `git clone https://github.com/VOTRE-USERNAME/productivity-hub.git`
3. **Créer** une branche : `git checkout -b feature/AmazingFeature`
4. **Faire** vos modifications
5. **Tester** : `npm run lint && npm run test:modules`
6. **Commit** : `git commit -m 'feat: add AmazingFeature'`
7. **Push** : `git push origin feature/AmazingFeature`
8. **Ouvrir** une Pull Request

### Guidelines

- ✅ Suivre les conventions de code (voir [CONTRIBUTING.md](CONTRIBUTING.md))
- ✅ Utiliser [Conventional Commits](https://www.conventionalcommits.org/)
- ✅ Ajouter des tests si nécessaire
- ✅ Mettre à jour la documentation
- ✅ S'assurer que les tests passent

---

## 📄 Licence

Ce projet est sous licence **MIT**. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 📸 Aperçu

### Dashboard
- Vue d'ensemble complète avec statistiques
- Graphiques d'activité interactifs
- Actions rapides

### Modules
- 🍅 **Pomodoro** : Timer avec statistiques
- 📋 **Todo Kanban** : Gestion de tâches avec drag & drop
- 📝 **Notes** : Éditeur Markdown avec organisation
- 🎯 **Habits** : Suivi des habitudes quotidiennes
- ⏱️ **Time Tracker** : Suivi du temps par projet

### Responsive
- ✅ 100% responsive (mobile, tablette, desktop)
- ✅ Menu hamburger sur mobile
- ✅ Layout adaptatif
- ✅ Pagination intelligente

---

## 👤 Auteur

**Souleymane Hamane Adji**

- 👨‍💻 GitHub: [@SOULEYMANEHAMANEADJI](https://github.com/SOULEYMANEHAMANEADJI)
- 📦 Repository: [productivity-hub](https://github.com/SOULEYMANEHAMANEADJI/productivity-hub)
- 🐛 Issues: [Signaler un bug](https://github.com/SOULEYMANEHAMANEADJI/productivity-hub/issues/new?template=bug_report.md)
- 💡 Features: [Proposer une fonctionnalité](https://github.com/SOULEYMANEHAMANEADJI/productivity-hub/issues/new?template=feature_request.md)

---

## 🙏 Remerciements

- [React](https://react.dev/) - Framework UI
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [JSON Server](https://github.com/typicode/json-server) - Mock API
- [Lucide](https://lucide.dev/) - Icônes
- [Recharts](https://recharts.org/) - Graphiques

---

<div align="center">

**Fait avec ❤️ en utilisant React et Vite**

⭐ Si ce projet vous a aidé, n'hésitez pas à lui donner une étoile !

</div>
