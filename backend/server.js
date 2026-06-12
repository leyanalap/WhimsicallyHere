/**
 * PantryPal Backend API Server
 * Zero dependencies — uses only Node.js built-in modules
 * Serves on port 3001, bound to 0.0.0.0
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

const PORT = 3001;
const RECIPES_FILE = path.join(__dirname, 'recipes.json');

// Pantry staples - ingredients users are assumed to always have
const PANTRY_STAPLES = [
  'salt', 'pepper', 'olive oil', 'vegetable oil', 'cooking oil', 'butter',
  'flour', 'sugar', 'eggs', 'milk', 'water', 'garlic', 'onion',
  'black pepper', 'kosher salt', 'sea salt', 'extra virgin olive oil',
  'brown sugar', 'powdered sugar', 'baking powder', 'baking soda',
  'vanilla extract', 'soy sauce', 'ketchup', 'mustard', 'mayonnaise',
  'hot sauce', 'worcestershire sauce', 'rice', 'pasta', 'spaghetti',
  'bread crumbs', 'cornstarch', 'honey', 'maple syrup', 'lemon juice',
  'bay leaf', 'dried oregano', 'dried thyme', 'cumin', 'paprika',
  'cinnamon', 'nutmeg', 'chili powder', 'garlic powder', 'onion powder',
  'salt and pepper'
];

// Load recipes from JSON
let recipesData = null;
function loadRecipes() {
  if (!recipesData) {
    const raw = fs.readFileSync(RECIPES_FILE, 'utf8');
    recipesData = JSON.parse(raw);
  }
  return recipesData;
}

// Reload recipes (for testing if file changes)
function reloadRecipes() {
  recipesData = null;
  return loadRecipes();
}

// Parse query string
function parseQuery(search) {
  const params = {};
  if (search && search.length > 0) {
    const query = search.replace(/^\?/, '');
    for (const part of query.split('&')) {
      const eqIdx = part.indexOf('=');
      if (eqIdx > -1) {
        const key = decodeURIComponent(part.slice(0, eqIdx).replace(/\+/g, ' '));
        const val = decodeURIComponent(part.slice(eqIdx + 1).replace(/\+/g, ' '));
        params[key] = val;
      } else {
        params[decodeURIComponent(part.replace(/\+/g, ' '))] = '';
      }
    }
  }
  return params;
}

// Send JSON response
function sendJSON(res, statusCode, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

// Fuzzy ingredient matching: checks if a user ingredient matches a recipe ingredient
// Supports substring matching: "chicken" matches "chicken breast", "tomato" matches "canned tomatoes"
function ingredientMatches(userIng, recipeIng) {
  return recipeIng.includes(userIng) || userIng.includes(recipeIng);
}

// Recipe matching algorithm
function findMatchingRecipes(userIngredients, recipes) {
  const userIngs = userIngredients.map(s => s.trim().toLowerCase()).filter(s => s.length > 0);
  const stapleSet = new Set(PANTRY_STAPLES.map(s => s.toLowerCase()));
  const results = [];

  for (const recipe of recipes) {
    // Separate required non-pantry vs optional non-pantry ingredients
    const requiredNonPantry = recipe.ingredients.filter(
      ing => ing.required && !stapleSet.has(ing.name.toLowerCase())
    ).map(ing => ing.name.toLowerCase());

    const optionalNonPantry = recipe.ingredients.filter(
      ing => !ing.required && !stapleSet.has(ing.name.toLowerCase())
    ).map(ing => ing.name.toLowerCase());

    const allRecipeIngs = recipe.ingredients.map(ing => ing.name.toLowerCase());

    // Check if user has ALL required non-pantry ingredients (fuzzy match)
    const missingRequired = requiredNonPantry.filter(recipeIng =>
      !userIngs.some(userIng => ingredientMatches(userIng, recipeIng))
    );

    if (missingRequired.length > 0) {
      continue; // Skip - user doesn't have all required ingredients
    }

    // Count user ingredients used in this recipe (fuzzy match)
    const userIngredientsUsed = userIngs.filter(userIng =>
      allRecipeIngs.some(recipeIng => ingredientMatches(userIng, recipeIng))
    ).length;

    // Count optional non-pantry ingredients the user also has (bonus, fuzzy match)
    const optionalMatches = optionalNonPantry.filter(recipeIng =>
      userIngs.some(userIng => ingredientMatches(userIng, recipeIng))
    ).length;

    // Count recipe ingredients the user has (for total ingredient match display)
    const recipeIngredientsMatched = allRecipeIngs.filter(recipeIng =>
      userIngs.some(userIng => ingredientMatches(userIng, recipeIng))
    ).length;

    results.push({
      id: recipe.id,
      name: recipe.name,
      category: recipe.category,
      vegetarian: recipe.vegetarian,
      vegan: recipe.vegan,
      prep_time: recipe.prep_time,
      servings: recipe.servings,
      prepTime: recipe.prep_time,
      cookTime: recipe.cook_time || recipe.prep_time,
      instructions: recipe.instructions,
      ingredients: recipe.ingredients.map(i => i.name),
      difficulty: recipe.difficulty || 'Easy',
      dietary: recipe.dietary || [],
      nutrition: recipe.nutrition || { calories: 0, protein: '0g', carbs: '0g', fat: '0g' },
      description: recipe.description || '',
      match_score: userIngredientsUsed,
      optional_matches: optionalMatches,
      user_ingredients_used: userIngredientsUsed,
      ingredient_match_count: recipeIngredientsMatched,
      total_ingredients: allRecipeIngs.length,
      matchPercent: Math.round((recipeIngredientsMatched / allRecipeIngs.length) * 100),
      ownedCount: recipeIngredientsMatched,
      totalCount: allRecipeIngs.length,
      missing: allRecipeIngs.filter(recipeIng =>
        !userIngs.some(userIng => ingredientMatches(userIng, recipeIng))
      )
    });
  }

  // Sort: most user ingredients used first, then highest match percentage
  results.sort((a, b) => {
    if (b.match_score !== a.match_score) return b.match_score - a.match_score;
    return b.matchPercent - a.matchPercent;
  });

  return results;
}

// Create HTTP server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  const pathname = parsedUrl.pathname;
  const params = parseQuery(parsedUrl.search);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  // Only handle GET requests
  if (req.method !== 'GET') {
    return sendJSON(res, 405, { error: 'Method not allowed' });
  }

  try {
    // Health check
    if (pathname === '/api/health') {
      return sendJSON(res, 200, { status: 'ok', service: 'PantryPal API', port: PORT });
    }

    // GET /api/ingredients - list all known ingredients
    if (pathname === '/api/ingredients') {
      const data = loadRecipes();
      return sendJSON(res, 200, { ingredients: data.ingredients });
    }

    // GET /api/recipes/:id - full recipe detail
    const recipeMatch = pathname.match(/^\/api\/recipes\/(\d+)$/);
    if (recipeMatch) {
      const id = parseInt(recipeMatch[1]);
      const data = loadRecipes();
      const recipe = data.recipes.find(r => r.id === id);
      if (!recipe) {
        return sendJSON(res, 404, { error: 'Recipe not found' });
      }
      return sendJSON(res, 200, { recipe });
    }

    // GET /api/recipes - search recipes by ingredients
    if (pathname === '/api/recipes') {
      const ingredientsParam = params.ingredients || '';
      const limit = parseInt(params.limit) || 20;

      if (!ingredientsParam) {
        const data = loadRecipes();
        return sendJSON(res, 200, { recipes: data.recipes, total: data.recipes.length });
      }

      const userIngredients = ingredientsParam.split(',').map(s => s.trim()).filter(s => s.length > 0);

      if (userIngredients.length === 0) {
        return sendJSON(res, 400, { error: 'Please provide at least one ingredient' });
      }

      const data = loadRecipes();
      const results = findMatchingRecipes(userIngredients, data.recipes);

      return sendJSON(res, 200, {
        recipes: results.slice(0, limit),
        total: results.length,
        user_ingredients: userIngredients,
        query: ingredientsParam
      });
    }

    // 404 for everything else
    sendJSON(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('Server error:', err);
    sendJSON(res, 500, { error: 'Internal server error', message: err.message });
  }
});

// Start server - bind to all interfaces
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🍽️ PantryPal API server running on http://0.0.0.0:${PORT}`);
  console.log(`📡 Endpoints:`);
  console.log(`   GET /api/health`);
  console.log(`   GET /api/ingredients`);
  console.log(`   GET /api/recipes?ingredients=ing1,ing2,ing3`);
  console.log(`   GET /api/recipes/:id`);
});