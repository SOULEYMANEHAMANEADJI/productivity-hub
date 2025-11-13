# 🤝 Guide de Contribution

Merci de votre intérêt pour contribuer à **Productivity Hub** ! Ce document fournit des directives pour contribuer au projet.

## 📋 Table des matières

- [Code de conduite](#code-de-conduite)
- [Comment contribuer](#comment-contribuer)
- [Processus de développement](#processus-de-développement)
- [Standards de code](#standards-de-code)
- [Commit messages](#commit-messages)
- [Pull Requests](#pull-requests)

---

## 📜 Code de conduite

En participant à ce projet, vous acceptez de respecter le code de conduite :
- Être respectueux et inclusif
- Accepter les critiques constructives
- Se concentrer sur ce qui est meilleur pour la communauté

---

## 🚀 Comment contribuer

### Signaler un bug

1. Vérifiez que le bug n'a pas déjà été signalé dans les [Issues](https://github.com/SOULEYMANEHAMANEADJI/productivity-hub/issues)
2. Créez une nouvelle issue avec :
   - Un titre clair et descriptif
   - Une description détaillée du problème
   - Les étapes pour reproduire
   - Le comportement attendu vs actuel
   - Captures d'écran si applicable

### Proposer une fonctionnalité

1. Vérifiez que la fonctionnalité n'a pas déjà été proposée
2. Créez une issue avec :
   - Un titre clair
   - Une description détaillée
   - Le cas d'usage
   - Des exemples si applicable

### Contribuer au code

1. **Fork** le repository
2. **Clone** votre fork : `git clone https://github.com/VOTRE-USERNAME/productivity-hub.git`
3. **Créez** une branche : `git checkout -b feature/ma-fonctionnalite`
4. **Faites** vos modifications
5. **Testez** vos changements : `npm run lint && npm run test:modules`
6. **Commit** : `git commit -m 'feat: ajout de ma fonctionnalité'`
7. **Push** : `git push origin feature/ma-fonctionnalite`
8. **Ouvrez** une Pull Request

---

## 💻 Processus de développement

### Setup local

```bash
# Cloner le repository
git clone https://github.com/SOULEYMANEHAMANEADJI/productivity-hub.git
cd productivity-hub

# Installer les dépendances
npm install

# Générer les données de test
npm run generate:data

# Démarrer en mode développement
npm run dev:all
```

### Branches

- `main` - Branche principale (production)
- `develop` - Branche de développement
- `feature/*` - Nouvelles fonctionnalités
- `fix/*` - Corrections de bugs
- `docs/*` - Documentation
- `refactor/*` - Refactoring

---

## 📝 Standards de code

### JavaScript/React

- **Indentation** : 2 espaces
- **Guillemets** : Simples (`'`)
- **Point-virgule** : Optionnel (ES modules)
- **Composants** : PascalCase (`MyComponent`)
- **Fichiers** : PascalCase pour composants, camelCase pour utilitaires
- **Props** : Destructuring quand possible

### Exemple

```jsx
import { useState } from 'react';

export default function MyComponent({ title, onAction }) {
  const [state, setState] = useState(null);
  
  const handleClick = () => {
    onAction(state);
  };
  
  return (
    <div className="container">
      <h1>{title}</h1>
      <button onClick={handleClick}>Action</button>
    </div>
  );
}
```

### CSS/Tailwind

- Utiliser les classes Tailwind
- Éviter les styles inline sauf si nécessaire
- Utiliser les breakpoints responsive (`md:`, `lg:`)

### Structure des composants

```jsx
// 1. Imports
import { useState } from 'react';
import { useStore } from '../store/useStore';

// 2. Composant
export default function Component({ prop1, prop2 }) {
  // 3. Hooks
  const [state, setState] = useState();
  const store = useStore();
  
  // 4. Handlers
  const handleAction = () => {
    // ...
  };
  
  // 5. Effects
  useEffect(() => {
    // ...
  }, []);
  
  // 6. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

---

## 📨 Commit messages

Utilisez le format [Conventional Commits](https://www.conventionalcommits.org/) :

```
<type>(<scope>): <description>

[corps optionnel]

[footer optionnel]
```

### Types

- `feat` : Nouvelle fonctionnalité
- `fix` : Correction de bug
- `docs` : Documentation
- `style` : Formatage, CSS
- `refactor` : Refactoring
- `test` : Tests
- `chore` : Tâches de maintenance

### Exemples

```
feat(notes): ajout de la pagination
fix(todo): correction du drag & drop
docs(readme): mise à jour de l'installation
style(ui): amélioration du responsive
refactor(api): optimisation des requêtes
```

---

## 🔍 Pull Requests

### Checklist avant de soumettre

- [ ] Le code suit les standards du projet
- [ ] Les tests passent (`npm run test:modules`)
- [ ] Le linting passe (`npm run lint`)
- [ ] La documentation est à jour
- [ ] Les commits suivent le format Conventional Commits
- [ ] La PR a une description claire

### Template de PR

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Breaking change
- [ ] Documentation

## Comment tester
1. Étape 1
2. Étape 2

## Captures d'écran (si applicable)

## Checklist
- [ ] Code testé
- [ ] Documentation mise à jour
- [ ] Pas de warnings
```

---

## 🧪 Tests

### Tests de validation

```bash
npm run test:modules
```

### Linting

```bash
npm run lint
```

### Build

```bash
npm run build
```

---

## 📚 Documentation

- Mettez à jour le README si nécessaire
- Ajoutez des commentaires JSDoc pour les fonctions complexes
- Documentez les nouvelles fonctionnalités

---

## ❓ Questions ?

N'hésitez pas à ouvrir une [Issue](https://github.com/SOULEYMANEHAMANEADJI/productivity-hub/issues) pour toute question.

---

Merci de contribuer à **Productivity Hub** ! 🎉

