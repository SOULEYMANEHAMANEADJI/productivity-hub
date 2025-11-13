# 🚀 Guide de Déploiement

Ce guide explique comment déployer **Productivity Hub** sur différentes plateformes.

## 📋 Prérequis

- Node.js >= 16.0.0
- npm >= 8.0.0
- Un compte sur la plateforme de déploiement choisie

---

## 🌐 Vercel (Recommandé)

### Déploiement automatique depuis GitHub

1. **Connecter le repository**
   - Aller sur [Vercel](https://vercel.com)
   - Cliquer sur "New Project"
   - Importer le repository GitHub

2. **Configuration**
   - **Framework Preset** : Vite
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
   - **Install Command** : `npm install`

3. **Variables d'environnement** (optionnel)
   ```
   VITE_API_BASE_URL=https://your-api-url.com
   ```

4. **Déployer**
   - Cliquer sur "Deploy"
   - Vercel déploiera automatiquement à chaque push sur `main`

### Déploiement via CLI

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Déployer en production
vercel --prod
```

---

## 🟢 Netlify

### Déploiement automatique depuis GitHub

1. **Connecter le repository**
   - Aller sur [Netlify](https://netlify.com)
   - Cliquer sur "Add new site" > "Import an existing project"
   - Connecter le repository GitHub

2. **Configuration**
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
   - **Base directory** : (laisser vide)

3. **Variables d'environnement** (optionnel)
   - Aller dans "Site settings" > "Environment variables"
   - Ajouter `VITE_API_BASE_URL`

4. **Déployer**
   - Cliquer sur "Deploy site"
   - Netlify déploiera automatiquement à chaque push

### Déploiement via CLI

```bash
# Installer Netlify CLI
npm i -g netlify-cli

# Build
npm run build

# Déployer
netlify deploy --prod --dir=dist
```

---

## 📄 GitHub Pages

### Configuration manuelle

1. **Modifier `vite.config.js`**

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/productivity-hub/', // Nom du repository
  // ... reste de la config
});
```

2. **Créer GitHub Actions**

Le workflow est déjà configuré dans `.github/workflows/ci.yml`. Ajoutez un workflow de déploiement :

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

3. **Activer GitHub Pages**
   - Aller dans Settings > Pages
   - Source : GitHub Actions

---

## 🐳 Docker (Optionnel)

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Build et Run

```bash
# Build
docker build -t productivity-hub .

# Run
docker run -p 80:80 productivity-hub
```

---

## 🔧 Configuration de production

### Variables d'environnement

Créez un fichier `.env.production` :

```env
VITE_API_BASE_URL=https://your-api-url.com
```

### Build optimisé

```bash
npm run build
```

Le build génère :
- Code minifié
- Assets optimisés
- Code splitting automatique
- Tree shaking

---

## 📊 Monitoring

### Vercel Analytics

Ajoutez Vercel Analytics pour le monitoring :

```bash
npm install @vercel/analytics
```

```jsx
// src/main.jsx
import { Analytics } from '@vercel/analytics/react';

// Dans le render
<Analytics />
```

---

## 🔒 Sécurité

### Headers de sécurité

Pour Netlify, créez `netlify.toml` :

```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

---

## 🐛 Troubleshooting

### Erreur 404 sur les routes

**Problème** : Les routes React Router retournent 404.

**Solution** : Configurer le serveur pour rediriger toutes les routes vers `index.html`.

- **Vercel** : Automatique
- **Netlify** : Créer `public/_redirects` avec `/* /index.html 200`
- **Nginx** : Voir configuration ci-dessus

### Variables d'environnement non chargées

**Problème** : Les variables `VITE_*` ne sont pas disponibles.

**Solution** : 
- Vérifier que les variables commencent par `VITE_`
- Rebuild après modification
- Vérifier la configuration de la plateforme

---

## 📝 Checklist de déploiement

- [ ] Build local réussi (`npm run build`)
- [ ] Tests passent (`npm run test:modules`)
- [ ] Linting passe (`npm run lint`)
- [ ] Variables d'environnement configurées
- [ ] Base URL configurée dans `vite.config.js` (si GitHub Pages)
- [ ] Documentation à jour
- [ ] README avec liens de déploiement

---

## 🎉 Déploiement réussi !

Une fois déployé, votre application sera accessible publiquement. N'oubliez pas de :

- Tester toutes les fonctionnalités
- Vérifier la responsivité mobile
- Tester le mode hors ligne
- Configurer un domaine personnalisé (optionnel)

