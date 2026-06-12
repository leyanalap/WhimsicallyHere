# PantryPal 🍽️

Turn fridge leftovers into dinner. Snap a photo or tap what you've got, and instantly get simple, cookable recipes using only those ingredients (plus a few pantry staples).

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS v4 (port 3000)
- **Backend**: Node.js zero-dependency API server (port 3001)
- **Database**: 55 seeded recipes across breakfast, lunch, dinner, appetizer, dessert

## Quick Start

### Backend
```bash
cd backend
node server.js
# API running on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# UI running on http://localhost:3000
# (proxies /api to backend on 3001)
```

## API Endpoints
- `GET /api/health` — health check
- `GET /api/ingredients` — list all known ingredients
- `GET /api/recipes?ingredients=chicken,tomato` — find matching recipes
- `GET /api/recipes/:id` — full recipe detail

## Features
- 🔍 Ingredient-based recipe matching with fuzzy search
- 🥘 Pantry staples toggle (assume common items always available)
- 🎯 Match percentage on each recipe
- 💎 Premium demo mode (free tier: 5-ingredient limit, premium: unlimited)
- 📋 Recipe detail modal with step-by-step instructions
- 🥗 Dietary filters (Vegan, Keto, Gluten-Free)
- 📊 Smart offline fallback when backend is unavailable

## Revenue Model
- **Free**: Recipe suggestions from up to 5 ingredients
- **Premium ($3.99/mo)**: Unlimited ingredients, dietary filters, meal planning, nutritional breakdowns
