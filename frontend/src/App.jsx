import { useState, useEffect } from 'react'
import './App.css'

// Pre-defined list of common ingredients to help users suggest/quick-add
const SUGGESTED_INGREDIENTS = [
  "chicken", "tomato", "pasta", "broccoli", "bell pepper", "potato", "shrimp", "egg", "onion", 
  "garlic", "cheese", "rice", "spinach", "beef", "milk", "butter", "lemon", "chickpeas", "curry powder"
];

const PANTRY_STAPLES = ["oil", "salt", "pepper", "flour", "sugar"];

const MOCK_RECIPES = [
  {
    id: 1,
    name: "Classic Leftover Chicken Stir-Fry",
    description: "A fast and tasty stir-fry that uses up leftover chicken and any veggies you have in the fridge.",
    prepTime: "10 mins",
    cookTime: "15 mins",
    servings: 2,
    difficulty: "Easy",
    dietary: ["Gluten-Free"],
    ingredients: ["chicken", "broccoli", "bell pepper", "garlic", "oil", "salt", "pepper"],
    instructions: [
      "Cut leftover chicken and vegetables into bite-sized pieces.",
      "Heat oil in a large skillet or wok over medium-high heat.",
      "Add minced garlic and stir-fry for 1 minute until fragrant.",
      "Add broccoli and bell peppers, cooking for 5-6 minutes until tender-crisp.",
      "Toss in the chicken and stir-fry for another 3-4 minutes until heated through.",
      "Season with salt and pepper to taste, then serve hot!"
    ],
    nutrition: { calories: 340, protein: "28g", carbs: "12g", fat: "18g" }
  },
  {
    id: 2,
    name: "Pantry Tomato Pasta",
    description: "A comforting bowl of pasta using basic pantry staples and canned or fresh tomatoes.",
    prepTime: "5 mins",
    cookTime: "15 mins",
    servings: 3,
    difficulty: "Easy",
    dietary: ["Vegan", "Vegetarian"],
    ingredients: ["pasta", "tomato", "garlic", "oil", "salt", "pepper"],
    instructions: [
      "Boil pasta in salted water according to package instructions.",
      "Meanwhile, heat oil in a pan and saute minced garlic for 1 minute.",
      "Add chopped tomatoes (fresh or canned) and simmer on medium heat for 10 minutes until a sauce forms.",
      "Season sauce with salt and pepper.",
      "Drain pasta and toss it directly into the sauce, coating it evenly.",
      "Garnish with herbs if available and serve warm."
    ],
    nutrition: { calories: 410, protein: "10g", carbs: "72g", fat: "9g" }
  },
  {
    id: 3,
    name: "Fluffy Golden Pancakes",
    description: "Classic homemade pancakes that are light, fluffy, and use only basic baking staples.",
    prepTime: "10 mins",
    cookTime: "10 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: ["Vegetarian"],
    ingredients: ["flour", "sugar", "salt", "milk", "butter", "egg"],
    instructions: [
      "In a large bowl, whisk together flour, sugar, and salt.",
      "In another bowl, beat the egg, then whisk in the milk and melted butter.",
      "Pour the wet ingredients into the dry ingredients and stir gently until just combined (it's okay if there are lumps).",
      "Heat a lightly oiled griddle or frying pan over medium-high heat.",
      "Pour batter onto the griddle, using approximately 1/4 cup for each pancake.",
      "Cook until bubbles form on top, then flip and cook until golden brown on the other side."
    ],
    nutrition: { calories: 290, protein: "7g", carbs: "48g", fat: "8g" }
  },
  {
    id: 4,
    name: "Classic Egg & Tomato Omelet",
    description: "A quick, protein-packed breakfast or light lunch using eggs and fresh tomatoes.",
    prepTime: "5 mins",
    cookTime: "5 mins",
    servings: 1,
    difficulty: "Easy",
    dietary: ["Gluten-Free", "Vegetarian", "Keto"],
    ingredients: ["egg", "tomato", "butter", "salt", "pepper"],
    instructions: [
      "Whisk eggs in a bowl with a pinch of salt and pepper.",
      "Heat butter in a non-stick skillet over medium heat.",
      "Add chopped tomatoes and saute for 1-2 minutes until slightly softened.",
      "Pour whisked eggs over the tomatoes, swirling the pan to distribute.",
      "Cook for 2-3 minutes until eggs are set, then fold in half and slide onto a plate."
    ],
    nutrition: { calories: 210, protein: "13g", carbs: "3g", fat: "16g" }
  },
  {
    id: 5,
    name: "Hearty Potato Soup",
    description: "Warm, creamy, and filling potato soup using humble ingredients.",
    prepTime: "15 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: ["Gluten-Free", "Vegetarian"],
    ingredients: ["potato", "onion", "butter", "milk", "salt", "pepper"],
    instructions: [
      "Peel potatoes and cut them into small cubes. Dice the onion.",
      "In a large pot, melt butter over medium heat. Saute the onions until translucent (5 mins).",
      "Add potatoes to the pot and cover with water (just enough to submerge them). Bring to a boil.",
      "Reduce heat and simmer for 15 minutes, or until the potatoes are fork-tender.",
      "Mash some of the potatoes in the pot to thicken the soup.",
      "Stir in the milk and cook on low heat for another 5 minutes (do not boil). Season with salt and pepper."
    ],
    nutrition: { calories: 260, protein: "6g", carbs: "38g", fat: "10g" }
  },
  {
    id: 6,
    name: "Garlic Butter Sautéed Shrimp",
    description: "Elegant but incredibly fast shrimp tossed in rich garlic butter.",
    prepTime: "5 mins",
    cookTime: "5 mins",
    servings: 2,
    difficulty: "Easy",
    dietary: ["Gluten-Free", "Keto"],
    ingredients: ["shrimp", "butter", "garlic", "salt", "pepper", "oil"],
    instructions: [
      "Pat shrimp dry with paper towels.",
      "Melt butter and heat oil together in a skillet over medium-high heat (oil prevents butter from burning).",
      "Add minced garlic and cook for 30 seconds until fragrant.",
      "Add shrimp to the pan and cook for 2 minutes on each side, or until they turn pink and opaque.",
      "Season with salt and pepper, stir well to coat, and serve immediately."
    ],
    nutrition: { calories: 280, protein: "24g", carbs: "2g", fat: "20g" }
  }
];

function App() {
  const [ingredients, setIngredients] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [includeStaples, setIncludeStaples] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // Premium tier simulation
  const [demoPremium, setDemoPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [premiumReason, setPremiumReason] = useState("");
  
  // Dietary filter state (Premium feature)
  const [activeDietaryFilters, setActiveDietaryFilters] = useState([]);

  // Check if ingredient already added (case-insensitive)
  const isDuplicate = (name) => {
    return ingredients.some(i => i.toLowerCase() === name.trim().toLowerCase());
  };

  const handleAddIngredient = (name) => {
    const trimmed = name.trim().toLowerCase();
    if (!trimmed) return;

    if (isDuplicate(trimmed)) {
      setInputValue("");
      return;
    }

    // Free tier restriction check
    if (!demoPremium && ingredients.length >= 5) {
      setPremiumReason("Unlimited ingredients is a Premium feature! Free users can search up to 5 ingredients.");
      setShowPremiumModal(true);
      return;
    }

    setIngredients([...ingredients, trimmed]);
    setInputValue("");
  };

  const handleRemoveIngredient = (indexToRemove) => {
    setIngredients(ingredients.filter((_, index) => index !== indexToRemove));
  };

  const togglePantryStaple = () => {
    setIncludeStaples(!includeStaples);
  };

  const handleToggleDietaryFilter = (filter) => {
    if (!demoPremium) {
      setPremiumReason("Dietary filters (like Vegan, Keto, etc.) are a Premium feature!");
      setShowPremiumModal(true);
      return;
    }

    if (activeDietaryFilters.includes(filter)) {
      setActiveDietaryFilters(activeDietaryFilters.filter(f => f !== filter));
    } else {
      setActiveDietaryFilters([...activeDietaryFilters, filter]);
    }
  };

  // Perform search (fetch from API with fallback to local matcher)
  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setHasSearched(true);

    const activeList = [...ingredients];
    if (includeStaples) {
      PANTRY_STAPLES.forEach(staple => {
        if (!activeList.includes(staple)) {
          activeList.push(staple);
        }
      });
    }

    const queryStr = activeList.join(",");

    try {
      const response = await fetch(`/api/recipes?ingredients=${encodeURIComponent(queryStr)}`);
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      const data = await response.json();
      
      // Filter by dietary on backend results if premium dietary filters are on (fallback check)
      let finalData = data;
      if (activeDietaryFilters.length > 0) {
        finalData = data.filter(recipe => 
          activeDietaryFilters.every(filter => 
            recipe.dietary && recipe.dietary.some(d => d.toLowerCase() === filter.toLowerCase())
          )
        );
      }

      setRecipes(finalData);
      setIsUsingFallback(false);
    } catch (err) {
      console.warn("Backend API not reachable or errored. Using client-side high-fidelity mock matcher instead.", err);
      runLocalMatchingEngine(activeList);
    } finally {
      setLoading(false);
    }
  };

  // Run client-side recipe matching
  const runLocalMatchingEngine = (activeList) => {
    setIsUsingFallback(true);

    // Calculate match metrics for each recipe
    const matched = MOCK_RECIPES.map(recipe => {
      // Find matching items
      const recipeIngredients = recipe.ingredients.map(i => i.toLowerCase());
      const owned = recipeIngredients.filter(recipeIng => {
        return activeList.some(userIng => {
          // Absolute or substring match (e.g. "tomato" matches "tomatoes" or "egg" matches "eggs")
          return recipeIng.includes(userIng) || userIng.includes(recipeIng);
        });
      });

      const missing = recipe.ingredients.filter(recipeIng => {
        return !activeList.some(userIng => {
          return recipeIng.toLowerCase().includes(userIng.toLowerCase()) || userIng.toLowerCase().includes(recipeIng.toLowerCase());
        });
      });

      const matchPercent = Math.round((owned.length / recipe.ingredients.length) * 100);

      return {
        ...recipe,
        ownedCount: owned.length,
        totalCount: recipe.ingredients.length,
        matchPercent: matchPercent,
        missing: missing
      };
    });

    // Filter by dietary if set
    let filtered = matched;
    if (activeDietaryFilters.length > 0) {
      filtered = matched.filter(recipe => 
        activeDietaryFilters.every(filter => 
          recipe.dietary && recipe.dietary.some(d => d.toLowerCase() === filter.toLowerCase())
        )
      );
    }

    // Sort by match count descending, then match percentage descending
    filtered.sort((a, b) => {
      if (b.ownedCount !== a.ownedCount) {
        return b.ownedCount - a.ownedCount;
      }
      return b.matchPercent - a.matchPercent;
    });

    setRecipes(filtered);
  };

  // Re-run search/local match when input ingredients or toggles change to keep UI ultra responsive
  useEffect(() => {
    if (hasSearched) {
      handleSearch();
    }
  }, [ingredients, includeStaples, activeDietaryFilters]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Banner & Premium Switcher */}
      <div className="bg-emerald-700 text-white py-1.5 px-4 text-xs font-medium flex justify-between items-center shadow-inner">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-900 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold">PROMO</span>
          <span>Save up to $120/mo on groceries by cooking with leftovers!</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-emerald-200">Demo Premium mode:</span>
          <button 
            onClick={() => {
              setDemoPremium(!demoPremium);
              // Clear premium filters if turning off
              if (demoPremium) {
                setActiveDietaryFilters([]);
              }
            }}
            className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${demoPremium ? 'bg-amber-500' : 'bg-slate-400'}`}
          >
            <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${demoPremium ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
          <span className={`font-bold ${demoPremium ? 'text-amber-300' : 'text-slate-200'}`}>
            {demoPremium ? "Active (PRO)" : "Inactive"}
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-2xl shadow-md shadow-emerald-200">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                PantryPal 
                {demoPremium && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border border-amber-300 tracking-wide">
                    Premium
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-500 font-medium">Turn leftovers into delicious meals instantly</p>
            </div>
          </div>

          {/* Quick Value Metrics */}
          <div className="flex gap-4 md:gap-8 bg-slate-50 py-2 px-4 rounded-xl border border-slate-100">
            <div className="text-center">
              <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Food Waste</div>
              <div className="text-emerald-600 font-extrabold text-sm">-35% Expected</div>
            </div>
            <div className="border-r border-slate-200"></div>
            <div className="text-center">
              <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Grocery Cost</div>
              <div className="text-emerald-600 font-extrabold text-sm">Save $30+/wk</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Ingredients Selection & Inputs */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Ingredient Selector Card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
              </svg>
              What is in your fridge?
            </h2>
            
            <p className="text-xs text-slate-500 mb-4">
              Type or select ingredients. We'll find recipes that maximize the use of what you have!
            </p>

            {/* Input Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleAddIngredient(inputValue);
              }}
              className="flex gap-2 mb-4"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. Chicken, Tomato, Pasta..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  maxLength={40}
                />
                {inputValue.trim() && (
                  <button 
                    type="button"
                    onClick={() => setInputValue("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-lg"
                  >
                    ×
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors duration-150 shadow-sm shadow-emerald-100 flex items-center gap-1.5"
              >
                <span>Add</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                </svg>
              </button>
            </form>

            {/* Quick Add Suggestions */}
            <div className="mb-5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Popular Leftovers</span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {SUGGESTED_INGREDIENTS.filter(item => !isDuplicate(item)).slice(0, 12).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleAddIngredient(item)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-2.5 py-1 rounded-lg border border-slate-200/60 font-medium transition-colors duration-100"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Ingredients List */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Selected Ingredients
                </span>
                <span className={`text-xs font-semibold ${ingredients.length >= 5 && !demoPremium ? 'text-amber-600' : 'text-slate-400'}`}>
                  {ingredients.length} {demoPremium ? "" : "/ 5 limit"}
                </span>
              </div>

              {ingredients.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  <span className="text-slate-400 text-xs font-medium block">No ingredients added yet</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Click suggestions or type above to start!</span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {ingredients.map((ing, idx) => (
                    <span 
                      key={idx} 
                      className="bg-emerald-50 text-emerald-800 text-sm font-semibold pl-3 pr-1.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 animate-fadeIn"
                    >
                      <span>{ing}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(idx)}
                        className="w-5 h-5 rounded-full hover:bg-emerald-100 text-emerald-600 hover:text-emerald-950 font-bold flex items-center justify-center text-xs transition-colors duration-100"
                        title="Remove ingredient"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Pantry Staples Toggle */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="text-slate-700 font-bold text-xs uppercase tracking-wider">Pantry Staples</div>
                  <span className="bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.5 rounded-full font-medium border border-slate-200">
                    Always available
                  </span>
                </div>
                <button
                  onClick={togglePantryStaple}
                  className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${includeStaples ? 'bg-emerald-600' : 'bg-slate-300'}`}
                >
                  <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${includeStaples ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Common items (Salt, Pepper, Cooking Oil, Flour, Sugar) assumed always on hand.
              </p>
              {includeStaples && (
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {PANTRY_STAPLES.map(staple => (
                    <span key={staple} className="bg-slate-100 text-slate-600 text-[11px] px-2 py-0.5 rounded border border-slate-200 font-medium capitalize">
                      ✓ {staple}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Search matched recipes button */}
            <button
              onClick={handleSearch}
              disabled={ingredients.length === 0}
              className={`w-full mt-5 py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all duration-150 flex items-center justify-center gap-2 ${ingredients.length === 0 ? 'bg-slate-300 shadow-none cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-100'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
              <span>Find Match Recipes</span>
            </button>
          </div>

          {/* Premium Subscription Callout (If Free) */}
          {!demoPremium && (
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col gap-3">
              <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-200/50 rounded-full blur-xl"></div>
              <div className="flex items-center gap-2">
                <span className="text-xl">✨</span>
                <span className="font-extrabold text-sm text-amber-900 tracking-tight">PantryPal Pro — $3.99/mo</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed font-medium">
                Unlock unlimited ingredients, allergen filters (gluten-free, keto, dairy-free), calorie tracking, and a smart meal calendar.
              </p>
              <button
                onClick={() => {
                  setPremiumReason("Upgrade to Premium to unlock full cooking schedules, nutritional logs, and dietary planning tools!");
                  setShowPremiumModal(true);
                }}
                className="self-start text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-lg transition-colors duration-100"
              >
                Go Premium Now
              </button>
            </div>
          )}
        </section>

        {/* Right Column: Recipe Search Results */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Status Indicators & Filter Bar */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {hasSearched ? "Matched Recipes" : "Featured Leftover Recipes"}
              </h2>
              {isUsingFallback && hasSearched && (
                <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Local Simulation Active (Backend Offline)
                </span>
              )}
            </div>

            {/* Premium Dietary Filters */}
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-xs font-bold text-slate-400 mr-1 uppercase">Filters:</span>
              {["Vegan", "Keto", "Gluten-Free", "Vegetarian"].map(diet => {
                const isActive = activeDietaryFilters.includes(diet);
                return (
                  <button
                    key={diet}
                    onClick={() => handleToggleDietaryFilter(diet)}
                    className={`text-xs px-2.5 py-1 rounded-full border font-semibold transition-all duration-100 ${isActive ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'}`}
                  >
                    {diet}
                    {!demoPremium && (
                      <span className="text-[9px] text-amber-500 ml-0.5 font-bold">🔒</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Loading/Error State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
              <span className="text-sm font-semibold text-slate-500 mt-4">Analyzing ingredients and recipes...</span>
            </div>
          )}

          {!loading && error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center shadow-sm">
              <span className="text-red-500 text-sm font-bold block mb-1">Could not load recipes</span>
              <p className="text-xs text-red-600 mb-4">{error}</p>
              <button 
                onClick={handleSearch}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg"
              >
                Retry Request
              </button>
            </div>
          )}

          {/* Empty Search State */}
          {!loading && !error && !hasSearched && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm flex flex-col items-center gap-4">
              <div className="bg-emerald-50 text-emerald-600 p-4 rounded-full">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Your Recipe Feed is Empty</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1 mx-auto leading-relaxed">
                  Enter ingredients (e.g. "chicken" and "tomato") and click the matching button to search our smart database!
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs mt-2">
                <button
                  onClick={() => {
                    setIngredients(["chicken", "broccoli", "bell pepper"]);
                    setHasSearched(true);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs transition-colors duration-100"
                >
                  💡 Load Demo Ingredients & Search
                </button>
              </div>
            </div>
          )}

          {/* Recipes Cards Grid */}
          {!loading && !error && hasSearched && (
            recipes.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                <span className="text-slate-400 text-2xl">🔍</span>
                <h3 className="font-extrabold text-base text-slate-900 mt-2">No Matching Recipes Found</h3>
                <p className="text-xs text-slate-500 max-w-md mt-1 mx-auto leading-relaxed">
                  We couldn't find recipes matching your exact ingredient list. Try adding more common leftovers (like egg, pasta, or potato) or turning on Pantry Staples!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recipes.map((recipe) => {
                  const matchRatio = recipe.matchPercent !== undefined ? recipe.matchPercent : 100;
                  const hasMissing = recipe.missing && recipe.missing.length > 0;
                  
                  return (
                    <div 
                      key={recipe.id}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:border-slate-300 transition-all duration-150 flex flex-col h-full cursor-pointer group"
                      onClick={() => setSelectedRecipe(recipe)}
                    >
                      {/* Top status bar on card */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wide">
                              {recipe.difficulty}
                            </span>
                            {/* Match score badge */}
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${matchRatio >= 80 ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-800 border border-amber-200'}`}>
                              {matchRatio}% Match
                            </span>
                          </div>

                          <h3 className="font-extrabold text-slate-900 leading-snug group-hover:text-emerald-600 transition-colors duration-100 text-base mb-1">
                            {recipe.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                            {recipe.description}
                          </p>
                        </div>

                        {/* Ingredients statistics */}
                        <div className="border-t border-slate-100 pt-3 mt-auto">
                          <div className="flex justify-between text-[11px] text-slate-400 font-bold mb-1.5 uppercase">
                            <span>Ingredients details</span>
                            <span className="text-emerald-600">
                              {recipe.ownedCount !== undefined ? `${recipe.ownedCount} / ${recipe.totalCount}` : `${recipe.ingredients.length} total`}
                            </span>
                          </div>
                          
                          {/* Display missing list summary */}
                          {hasMissing && (
                            <div className="text-[10px] text-slate-500 font-medium truncate leading-tight">
                              <span className="text-amber-600 font-semibold">Missing: </span>
                              {recipe.missing.join(", ")}
                            </div>
                          )}
                          {!hasMissing && (
                            <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 leading-tight">
                              <span>✓ You have all ingredients!</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center">
                        <span className="flex items-center gap-1 font-medium">
                          ⏱ {recipe.prepTime ? `${recipe.prepTime} + ${recipe.cookTime}` : `${recipe.cookTime || '15m'} total`}
                        </span>
                        <span className="text-emerald-600 group-hover:underline font-bold flex items-center gap-0.5">
                          <span>View Steps</span>
                          <span>→</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 mt-12 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>© 2026 PantryPal Inc. Built for home cooks and eco-friendly kitchens.</span>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-600 cursor-pointer" onClick={() => setDemoPremium(!demoPremium)}>
              {demoPremium ? "Disable Premium Demo" : "Enable Premium Demo"}
            </span>
          </div>
        </div>
      </footer>

      {/* RECIPE DETAIL VIEW (MODAL) */}
      {selectedRecipe && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-scaleUp">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white p-6 relative">
              <button 
                onClick={() => setSelectedRecipe(null)}
                className="absolute right-5 top-5 w-8 h-8 rounded-full bg-black/20 hover:bg-black/35 text-white font-bold flex items-center justify-center text-lg transition-colors duration-100 focus:outline-none"
              >
                ×
              </button>
              
              <div className="flex gap-2 mb-2">
                <span className="bg-white/20 text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                  {selectedRecipe.difficulty}
                </span>
                {selectedRecipe.dietary && selectedRecipe.dietary.map(tag => (
                  <span key={tag} className="bg-emerald-900/40 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>

              <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight mb-2 pr-10">
                {selectedRecipe.name}
              </h2>
              
              <p className="text-xs text-emerald-100 max-w-xl">
                {selectedRecipe.description}
              </p>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Column: Ingredients List */}
              <div className="md:col-span-5 flex flex-col gap-4">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Ingredients Needed</h3>
                  <div className="flex flex-col gap-1.5">
                    {selectedRecipe.ingredients.map((ing, idx) => {
                      // Determine status of this ingredient for this user
                      const isOwned = ingredients.some(userIng => 
                        ing.toLowerCase().includes(userIng.toLowerCase()) || userIng.toLowerCase().includes(ing.toLowerCase())
                      );
                      const isStaple = PANTRY_STAPLES.some(staple => staple.toLowerCase() === ing.toLowerCase());
                      const hasAccess = isOwned || (includeStaples && isStaple);

                      return (
                        <div 
                          key={idx}
                          className={`flex items-center gap-2 p-2 rounded-lg text-xs font-medium border ${hasAccess ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${hasAccess ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                            {hasAccess ? "✓" : "•"}
                          </span>
                          <span className="capitalize">{ing}</span>
                          {isStaple && (
                            <span className="text-[9px] text-slate-400 ml-auto bg-slate-100 px-1 py-0.2 rounded">Staple</span>
                          )}
                          {!isStaple && isOwned && (
                            <span className="text-[9px] text-emerald-600 ml-auto bg-emerald-100 px-1 py-0.2 rounded font-bold">Have</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cook info blocks */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Prep Time</div>
                    <div className="text-sm font-bold text-slate-800">{selectedRecipe.prepTime || "10 mins"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Cook Time</div>
                    <div className="text-sm font-bold text-slate-800">{selectedRecipe.cookTime || "15 mins"}</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Steps & Instructions */}
              <div className="md:col-span-7 flex flex-col gap-4">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2.5">Instructions</h3>
                  <ol className="flex flex-col gap-3.5">
                    {selectedRecipe.instructions.map((step, idx) => (
                      <li key={idx} className="flex gap-3 text-xs leading-relaxed text-slate-700">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <p className="flex-1 pt-0.5 font-medium">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Nutritional label (Locked behind Premium switch, but shown beautifully if PRO) */}
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Nutritional Facts</h3>
                    {!demoPremium && (
                      <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-amber-300">
                        🔒 PRO Only
                      </span>
                    )}
                  </div>

                  {!demoPremium ? (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-[11px] text-slate-500 font-medium">
                      <span>Subscribe to Premium to view caloric values, macro-nutritional tables, and download custom logs.</span>
                      <button 
                        onClick={() => {
                          setPremiumReason("Upgrade to unlock detailed caloric maps and vitamin profiles for every leftover meal!");
                          setShowPremiumModal(true);
                        }}
                        className="text-[10px] text-amber-700 hover:text-amber-900 font-extrabold block w-full mt-1.5 underline"
                      >
                        Learn more about Premium ($3.99/mo)
                      </button>
                    </div>
                  ) : (
                    <div className="bg-slate-900 text-white rounded-xl p-3 text-[11px] font-mono grid grid-cols-4 gap-2 text-center divide-x divide-slate-800 animate-slideDown">
                      <div>
                        <div className="text-slate-400 text-[9px]">Calories</div>
                        <div className="text-sm font-bold text-amber-300">{selectedRecipe.nutrition?.calories || "300"}kcal</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[9px]">Protein</div>
                        <div className="text-sm font-bold">{selectedRecipe.nutrition?.protein || "12g"}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[9px]">Carbs</div>
                        <div className="text-sm font-bold">{selectedRecipe.nutrition?.carbs || "45g"}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[9px]">Fat</div>
                        <div className="text-sm font-bold">{selectedRecipe.nutrition?.fat || "10g"}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-between items-center">
              <span className="text-xs text-slate-500 font-medium">Servings: {selectedRecipe.servings || 2}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (!demoPremium) {
                      setPremiumReason("Saving recipes and compiling digital meal books is a Premium feature!");
                      setShowPremiumModal(true);
                    } else {
                      alert("Recipe successfully saved to your Premium meal cookbook!");
                    }
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs border border-slate-200 transition-colors duration-100 flex items-center gap-1"
                >
                  <span>Save Recipe</span>
                  {!demoPremium && <span>🔒</span>}
                </button>
                <button
                  onClick={() => {
                    alert(`Enjoy cooking! Let's decrease food waste together.`);
                    setSelectedRecipe(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-xs transition-colors duration-100"
                >
                  Start Cooking!
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* PREMIUM SUBSCRIPTION MODAL */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl p-6 text-center animate-scaleUp relative border border-amber-200">
            <div className="absolute right-4 top-4">
              <button 
                onClick={() => setShowPremiumModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="text-4xl mb-3">💎</div>
            <h3 className="text-lg font-black text-slate-900 mb-1">Upgrade to Premium</h3>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-4 inline-block">
              Just $3.99 / month
            </span>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed font-medium">
              {premiumReason || "Unlock unlimited ingredients, allergen exclusions, nutritional tracking, and custom shopping lists."}
            </p>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setDemoPremium(true);
                  setShowPremiumModal(false);
                  alert("Awesome choice! PantryPal Pro simulation activated for this session. Enjoy the premium experience!");
                }}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black py-2.5 rounded-xl text-xs transition-all duration-150 shadow-md shadow-amber-200"
              >
                Unlock Premium Now
              </button>
              <button
                onClick={() => setShowPremiumModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs transition-colors duration-100"
              >
                Maybe Later
              </button>
            </div>
            
            <span className="text-[9px] text-slate-400 block mt-4">
              Secured payments. Cancel anytime. 7-day money-back guarantee.
            </span>
          </div>
        </div>
      )}

    </div>
  )
}

export default App
