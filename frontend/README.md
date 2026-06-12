# PantryPal - Frontend (React/Vite)

Welcome to the PantryPal frontend! This is a responsive, modern, mobile-friendly React web application styled with Tailwind CSS v4 and served using Vite.

## 🌟 Value Proposition
PantryPal turns fridge leftovers into dinner! Snap a photo or tap what you've got, and instantly get simple, cookable recipes using only those ingredients (plus a few pantry staples). Reduces food waste, saves grocery money, and kills the "what's for dinner?" decision fatigue.

---

## 🛠 Features Implemented
1. **Responsive, Mobile-First UI**: Styled with Tailwind CSS v4, optimized for both touch/mobile screens and desktop.
2. **Leftover Ingredient Input Area**: Type any ingredient and press enter, or click one of the pre-defined popular leftover suggestions (Chicken, Beef, Tomato, Potato, Egg, Pasta, Spinach, etc.).
3. **Pantry Staples Toggle**: Quickly toggle standard pantry staples like Cooking Oil, Salt, Pepper, Flour, and Sugar. These are assumed to be always on hand and automatically merged into searches.
4. **Interactive Ingredient Tag Chips**: Add and remove selected ingredients instantly. If not logged in as Premium, a 5-ingredient limit is enforced to match the business plan's Free Tier limits!
5. **Demonstration Premium Mode**: A custom switcher in the top right allows team members and testers to simulate a **Premium Subscriber ($3.99/mo)**:
   - Unlocks unlimited ingredient tags (removes the 5-ingredient limit).
   - Unlocks Dietary Filters (Vegan, Keto, Gluten-Free, Vegetarian).
   - Unlocks Recipe Cookbook Saving capabilities.
   - Unlocks Nutritional Fact labels (Calories, Protein, Carbs, Fat) inside the recipe cards and details.
6. **Smart Local Search / Simulation Match Engine**:
   - If the backend is running at `localhost:3001`, the app seamlessly queries it using `/api/recipes?ingredients=...`.
   - If the backend is offline/not running yet, the frontend **automatically activates an Offline Simulation Engine**.
   - It performs client-side ingredient matching on MOCK recipes using a custom matching algorithm, calculates match percentages, highlights owned ingredients, and shows missing ingredients!
7. **Recipe Detail Slide-over/Modal**:
   - Lists ingredients with color-coded markers (Green = you have it, Blue = standard pantry staple, Grey = missing).
   - Step-by-step numbered cooking instructions.
   - Full nutritional labels.

---

## 🚀 Setup & Commands

### Prerequisites
Make sure you have Node.js and npm installed.

### Installing Dependencies
```bash
cd /home/team/shared/pantrypal-frontend
npm install
```

### Running Dev Server (Port 3000)
Vite is preconfigured to bind to `0.0.0.0:3000` so that it is live on the team's public URL. It also reverse-proxies `/api` requests to `localhost:3001`.
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

---

## 📁 Technical Architecture
* **`src/App.jsx`**: Main application file containing state management, interface grids, details modal, premium upgrade popups, and the local matching engine.
* **`src/index.css`**: Configured with Tailwind CSS v4 integration (`@import "tailwindcss";`).
* **`vite.config.js`**: Setup with React, Tailwind CSS v4 compiler plugin, host binding to `0.0.0.0:3000`, and API proxy forwarding `/api` to `http://localhost:3001`.
