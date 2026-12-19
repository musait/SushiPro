import { useState, useEffect } from 'react';
import type { Ingredient, Recipe } from './types';
import { IngredientManager } from './components/IngredientManager';
import { RecipeList } from './components/RecipeList';
import { RecipeDetail } from './components/RecipeDetail';
import { UtensilsCrossed, Package, Fish } from 'lucide-react';

const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: '1', name: 'Filet de Saumon frais (Label Rouge)', category: 'Poissons & Mer', unit: 'kg', purchasePrice: 24.50, purchaseQuantity: 1, supplier: 'Makassar Mer' },
  { id: '2', name: 'Longe de Thon Albacore (Sashimi)', category: 'Poissons & Mer', unit: 'kg', purchasePrice: 32.00, purchaseQuantity: 1, supplier: 'Makassar Mer' },
  { id: '3', name: 'Riz à sushi (Nishiki)', category: 'Épicerie', unit: 'kg', purchasePrice: 3.20, purchaseQuantity: 1, supplier: 'Kio import' },
  { id: '4', name: 'Feuilles d’algue Nori (50 pcs)', category: 'Épicerie', unit: 'pièce', purchasePrice: 6.50, purchaseQuantity: 50, supplier: 'Asian Market' },
  { id: '5', name: 'Vinaigre de riz', category: 'Épicerie', unit: 'L', purchasePrice: 4.80, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '6', name: 'Avocats frais', category: 'Légumes & Herbes', unit: 'kg', purchasePrice: 5.50, purchaseQuantity: 1, supplier: 'Primeur Bio' },
  { id: '7', name: 'Fromage frais (Philadelphia)', category: 'Épicerie', unit: 'kg', purchasePrice: 7.20, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '8', name: 'Graines de sésame torréfiées', category: 'Épicerie', unit: 'kg', purchasePrice: 9.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '9', name: 'Barquette sushi 6/8 pièces + couvercle', category: 'Emballages & Boitage', unit: 'pièce', purchasePrice: 0.12, purchaseQuantity: 1, supplier: 'PackEO' },
];

const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'r1',
    name: 'Riz à Sushi Vinaigré (Base)',
    category: 'Sauces & Bases',
    portions: 20,
    items: [
      { id: 'i1', ingredientId: '3', quantity: 1000, unit: 'g' },
      { id: 'i2', ingredientId: '5', quantity: 180, unit: 'ml' },
    ],
    laborCost: 3.00,
    wastePercentage: 2,
    marginPercentage: 0,
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r2',
    name: 'California Roll Saumon Avocat (8 pcs)',
    category: 'Plats',
    portions: 1,
    items: [
      { id: 'sub1', ingredientId: 'r1', quantity: 120, unit: 'g' },
      { id: 'i4', ingredientId: '4', quantity: 1, unit: 'pièce' },
      { id: 'i1', ingredientId: '1', quantity: 60, unit: 'g' },
      { id: 'i6', ingredientId: '6', quantity: 40, unit: 'g' },
      { id: 'i8', ingredientId: '8', quantity: 5, unit: 'g' },
      { id: 'i9', ingredientId: '9', quantity: 1, unit: 'pièce' },
    ],
    laborCost: 1.20,
    wastePercentage: 8,
    marginPercentage: 75,
    isSubRecipe: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r3',
    name: 'Nigiri Saumon (2 pcs)',
    category: 'Plats',
    portions: 1,
    items: [
      { id: 'sub1', ingredientId: 'r1', quantity: 40, unit: 'g' },
      { id: 'i1', ingredientId: '1', quantity: 30, unit: 'g' },
    ],
    laborCost: 0.50,
    wastePercentage: 5,
    marginPercentage: 75,
    isSubRecipe: false,
    createdAt: new Date().toISOString(),
  }
];

export function App() {
  const [activeTab, setActiveTab] = useState<'recipes' | 'ingredients'>('recipes');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('sushi_how_much_ingredients');
    return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('sushi_how_much_recipes');
    return saved ? JSON.parse(saved) : INITIAL_RECIPES;
  });

  useEffect(() => {
    localStorage.setItem('sushi_how_much_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('sushi_how_much_recipes', JSON.stringify(recipes));
  }, [recipes]);

  const handleAddIngredient = (newIng: Omit<Ingredient, 'id'>): Ingredient => {
    const ingredient: Ingredient = {
      ...newIng,
      id: Math.random().toString(36).substr(2, 9),
    };
    setIngredients(prev => [...prev, ingredient]);
    return ingredient;
  };

  const handleAddMultipleIngredients = (newIngs: Omit<Ingredient, 'id'>[]) => {
    const formatted: Ingredient[] = newIngs.map(ing => ({
      ...ing,
      id: Math.random().toString(36).substr(2, 9),
    }));
    setIngredients(prev => [...prev, ...formatted]);
  };

  const handleUpdateIngredient = (updated: Ingredient) => {
    setIngredients(ingredients.map(ing => ing.id === updated.id ? updated : ing));
  };

  const handleDeleteIngredient = (id: string) => {
    setIngredients(ingredients.filter(ing => ing.id !== id));
  };

  const handleAddRecipe = (newRec: Omit<Recipe, 'id' | 'createdAt'>) => {
    const recipe: Recipe = {
      ...newRec,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    setRecipes([...recipes, recipe]);
    setSelectedRecipe(recipe);
  };

  const handleUpdateRecipe = (updated: Recipe) => {
    setRecipes(recipes.map(rec => rec.id === updated.id ? updated : rec));
    setSelectedRecipe(updated);
  };

  const handleDeleteRecipe = (id: string) => {
    setRecipes(recipes.filter(rec => rec.id !== id));
    if (selectedRecipe?.id === id) {
      setSelectedRecipe(null);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)', padding: '0.65rem', borderRadius: '1rem', display: 'flex', boxShadow: '0 4px 15px rgba(244, 63, 94, 0.3)' }}>
              <Fish color="white" size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                SushiCost <span className="badge">Pro</span>
              </h1>
              <p style={{ fontSize: '0.75rem', color: '#a1a1aa', margin: 0 }}>Calculateur de coût de revient pour Bar à Sushis & Traiteur</p>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => { setSelectedRecipe(null); setActiveTab('recipes'); }}
              className={`tab-btn ${activeTab === 'recipes' && !selectedRecipe ? 'active' : ''}`}
            >
              <UtensilsCrossed size={16} /> Recettes & Rolls
            </button>
            <button
              onClick={() => { setSelectedRecipe(null); setActiveTab('ingredients'); }}
              className={`tab-btn ${activeTab === 'ingredients' && !selectedRecipe ? 'active' : ''}`}
            >
              <Package size={16} /> Ingrédients & Poissons
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {selectedRecipe ? (
          <div className="card">
            <RecipeDetail
              recipe={selectedRecipe}
              ingredients={ingredients}
              recipes={recipes}
              onBack={() => setSelectedRecipe(null)}
              onUpdateRecipe={handleUpdateRecipe}
              onDeleteRecipe={handleDeleteRecipe}
              onAddIngredient={handleAddIngredient}
              onUpdateIngredient={handleUpdateIngredient}
              onSelectSubRecipe={(subRecipe) => setSelectedRecipe(subRecipe)}
            />
          </div>
        ) : (
          <div>
            {activeTab === 'recipes' ? (
              <RecipeList
                recipes={recipes}
                ingredients={ingredients}
                onAddRecipe={handleAddRecipe}
                onDeleteRecipe={handleDeleteRecipe}
                onSelectRecipe={setSelectedRecipe}
              />
            ) : (
              <IngredientManager
                ingredients={ingredients}
                onAddIngredient={handleAddIngredient}
                onAddMultipleIngredients={handleAddMultipleIngredients}
                onUpdateIngredient={handleUpdateIngredient}
                onDeleteIngredient={handleDeleteIngredient}
              />
            )}
          </div>
        )}
      </main>

      <footer style={{ borderTop: '1px solid #27272a', padding: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: '#71717a' }}>
        SushiCost Pro • Optimisez vos marges sur le saumon, le thon et vos plateaux de sushis
      </footer>
    </div>
  );
}

export default App;
