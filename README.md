# Recouvra+ 📋

**API REST de gestion du recouvrement de créances**

---

## 🚀 Démarrage rapide

### Prérequis
- Node.js 22+
- MongoDB (local ou Atlas)

### Installation

```bash
git clone <repo>
cd recouvra-plus
npm install
cp .env.example .env
# Configurer les variables dans .env
npm run dev
```

### Variables d'environnement

| Variable | Description | Exemple |
|---|---|---|
| `PORT` | Port du serveur | `3000` |
| `MONGODB_URI` | URI MongoDB | `mongodb://localhost:27017/recouvra` |
| `JWT_SECRET` | Clé secrète JWT | `ma_cle_secrete` |
| `JWT_EXPIRES_IN` | Durée du token | `7d` |

---

## 🏗️ Architecture

```
recouvra-plus/
├── src/
│   ├── app.js                    # Point d'entrée Express
│   ├── config/
│   │   ├── database.js           # Connexion MongoDB
│   │   └── swagger.js            # Config Swagger
│   ├── controllers/              # Logique métier
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── clientController.js
│   │   ├── factureController.js
│   │   ├── paiementController.js
│   │   ├── actionController.js
│   │   └── statsController.js
│   ├── middlewares/
│   │   ├── auth.js               # JWT + RBAC
│   │   ├── validate.js           # Validation Joi
│   │   └── errorHandler.js       # Gestion d'erreurs centralisée
│   ├── models/                   # Schémas Mongoose
│   │   ├── User.js
│   │   ├── Client.js
│   │   ├── Facture.js
│   │   ├── Paiement.js
│   │   └── ActionRecouvrement.js
│   ├── routes/                   # Définition des routes + Swagger
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── clients.js
│   │   ├── factures.js
│   │   ├── paiementsActions.js
│   │   └── stats.js
│   └── validations/
│       └── schemas.js            # Schémas Joi
└── tests/                        # Tests Jest + Supertest
    ├── auth.test.js
    ├── clients.test.js
    └── factures.test.js
```

---

## 📡 Endpoints API

**Base URL:** `http://localhost:3000/api/v1`

### 🔐 Auth
| Méthode | Route | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Créer un compte | ❌ |
| POST | `/auth/login` | Se connecter | ❌ |
| GET | `/auth/me` | Mon profil | ✅ |

### 👥 Utilisateurs
| Méthode | Route | Rôles |
|---|---|---|
| GET | `/users` | admin, manager |
| GET | `/users/:id` | admin, manager |
| PUT | `/users/:id` | admin |
| DELETE | `/users/:id` | admin |

### 🏢 Clients
| Méthode | Route | Rôles |
|---|---|---|
| GET | `/clients` | tous |
| GET | `/clients/:id` | tous |
| POST | `/clients` | tous |
| PUT | `/clients/:id` | tous |
| DELETE | `/clients/:id` | admin, manager |

### 🧾 Factures
| Méthode | Route | Description |
|---|---|---|
| GET | `/factures` | Lister |
| POST | `/factures` | Créer |
| PUT | `/factures/:id` | Modifier |
| PATCH | `/factures/:id/statut` | Changer le statut |
| DELETE | `/factures/:id` | Supprimer |

### 💰 Paiements
| Méthode | Route | Description |
|---|---|---|
| GET | `/paiements` | Lister |
| GET | `/paiements/:id` | Détail |
| POST | `/paiements` | Enregistrer un paiement |

### 📞 Actions de recouvrement
| Méthode | Route | Description |
|---|---|---|
| GET | `/actions` | Lister |
| GET | `/actions/:id` | Détail |
| POST | `/actions` | Créer |
| PUT | `/actions/:id` | Modifier |
| DELETE | `/actions/:id` | Supprimer |

### 📊 Statistiques
| Méthode | Route | Rôles |
|---|---|---|
| GET | `/stats` | admin, manager |

---

## 🛡️ Rôles & Permissions

| Rôle | Description |
|---|---|
| `agent` | Gère ses propres clients et actions |
| `manager` | Accès étendu, voit tous les clients |
| `admin` | Accès total, gestion des utilisateurs |

---

## 🧪 Tests

```bash
npm test                  # Lancer les tests
npm run test:coverage     # Avec couverture de code
```

Tests couverts :
- Authentification (register, login, me)
- CRUD clients avec validation et permissions
- Création factures et enregistrement paiements
- Règles métier (montant paiement ≤ reste dû, etc.)

---

## 📚 Documentation Swagger

Disponible sur : **http://localhost:3000/api-docs**

---

## 🔧 Stack technique

| Technologie | Usage |
|---|---|
| Node.js 22 | Runtime |
| Express.js | Framework HTTP |
| MongoDB + Mongoose | Base de données |
| JWT (jsonwebtoken) | Authentification |
| Joi | Validation des données |
| Swagger (swagger-jsdoc) | Documentation API |
| Jest + Supertest | Tests unitaires |
| bcryptjs | Hachage des mots de passe |
