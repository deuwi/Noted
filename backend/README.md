# Backend Go - Noted API

## Configuration Environment

```bash
cp .env.example .env
# Modifier les variables selon votre environnement
```

## Installation

```bash
go mod download
```

## Lancement

```bash
go run main.go
```

## Endpoints Disponibles

### Notes API

- GET `/api/note` - Toutes les notes
- GET `/api/note/{id}` - Note par ID
- POST `/api/note` - Créer note
- PUT `/api/note/{id}` - Modifier note
- DELETE `/api/note/{id}` - Supprimer note

### Lists API

- GET `/api/lists/byNoteId/{noteId}` - Listes par note
- POST `/api/lists` - Créer liste
- PUT `/api/lists/{id}` - Modifier liste
- DELETE `/api/lists/{id}` - Supprimer liste

### Tasks API

- GET `/api/tasks/byListId/{listId}` - Tâches par liste
- POST `/api/tasks` - Créer tâche
- PUT `/api/tasks/{id}` - Modifier tâche
- DELETE `/api/tasks/{id}` - Supprimer tâche

### Auth API

- POST `/api/auth/verify` - Vérifier token Firebase
- POST `/api/auth/refresh` - Rafraîchir token
- POST `/api/auth/logout` - Déconnexion

### User API

- GET `/api/user/profile` - Profil utilisateur
- PUT `/api/user/profile` - Modifier profil
- GET `/api/user/preferences` - Préférences
- PUT `/api/user/preferences` - Modifier préférences

## Structure du Projet

```
backend/
├── main.go              # Point d'entrée
├── config/              # Configuration
├── models/              # Modèles de données
├── controllers/         # Contrôleurs API
├── services/            # Logique métier
├── middleware/          # Middlewares
├── database/           # Connexion DB
└── utils/              # Utilitaires
```
