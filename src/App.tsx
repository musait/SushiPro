import { useState, useEffect } from 'react';
import type { Ingredient, Recipe, SubCategory } from './types';
import { IngredientManager } from './components/IngredientManager';
import { RecipeList } from './components/RecipeList';
import { RecipeDetail } from './components/RecipeDetail';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ProportionCalculator } from './components/ProportionCalculator';
import { UtensilsCrossed, Package, Scale, Fish } from 'lucide-react';
import { supabase } from './lib/supabase';

const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: '1', name: 'Filet de Saumon frais (Label Rouge)', category: 'Poisson', unit: 'kg', purchasePrice: 24.50, purchaseQuantity: 1, supplier: 'Makassar Mer' },
  { id: '2', name: 'Longe de Thon Albacore (Sashimi)', category: 'Poisson', unit: 'kg', purchasePrice: 32.00, purchaseQuantity: 1, supplier: 'Makassar Mer' },
  { id: '3', name: 'Riz à sushi (Nishiki)', category: 'Épicerie', unit: 'kg', purchasePrice: 3.20, purchaseQuantity: 1, supplier: 'Kio import' },
  { id: '4', name: 'Feuilles d’algue Nori (50 pcs)', category: 'Épicerie', unit: 'pièce', purchasePrice: 6.50, purchaseQuantity: 50, supplier: 'Asian Market' },
  { id: '5', name: 'Vinaigre de riz', category: 'Épicerie', unit: 'L', purchasePrice: 4.80, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '6', name: 'Avocats frais', category: 'Fruits & Légumes', unit: 'kg', purchasePrice: 5.50, purchaseQuantity: 1, supplier: 'Primeur Bio' },
  { id: '7', name: 'Fromage frais (Philadelphia)', category: 'Épicerie', unit: 'kg', purchasePrice: 7.20, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '8', name: 'Graines de sésame torréfiées', category: 'Épicerie', unit: 'kg', purchasePrice: 9.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '9', name: 'Barquette sushi 6/8 pièces + couvercle', category: 'Épicerie', unit: 'pièce', purchasePrice: 0.12, purchaseQuantity: 1, supplier: 'PackEO' },
  { id: '10', name: 'Mayonnaise', category: 'Épicerie', unit: 'kg', purchasePrice: 5.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '11', name: 'Sauce Sriracha', category: 'Épicerie', unit: 'kg', purchasePrice: 8.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '12', name: 'Sauce Soja Sucrée', category: 'Épicerie', unit: 'kg', purchasePrice: 6.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '13', name: '7 Épices', category: 'Épicerie', unit: 'kg', purchasePrice: 15.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '14', name: 'Sauce Soja', category: 'Épicerie', unit: 'kg', purchasePrice: 5.50, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '15', name: 'Sucre', category: 'Épicerie', unit: 'kg', purchasePrice: 1.50, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '16', name: 'Vinaigre Blanc', category: 'Épicerie', unit: 'L', purchasePrice: 2.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '17', name: 'Eau', category: 'Épicerie', unit: 'L', purchasePrice: 0.00, purchaseQuantity: 1, supplier: 'Robinet' },
  { id: '18', name: 'Pâte Miso', category: 'Épicerie', unit: 'kg', purchasePrice: 10.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '19', name: 'Dashi', category: 'Épicerie', unit: 'c.à.s', purchasePrice: 12.00, purchaseQuantity: 50, supplier: 'Asian Market' },
  { id: '20', name: 'Sel', category: 'Épicerie', unit: 'kg', purchasePrice: 1.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '21', name: 'Saké', category: 'Épicerie', unit: 'kg', purchasePrice: 14.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '22', name: 'Mirrin', category: 'Épicerie', unit: 'kg', purchasePrice: 9.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '23', name: 'Miel', category: 'Épicerie', unit: 'kg', purchasePrice: 8.50, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '24', name: 'Huile de Sésame', category: 'Épicerie', unit: 'kg', purchasePrice: 16.00, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '25', name: 'Mélange Sel Poivre', category: 'Épicerie', unit: 'kg', purchasePrice: 5.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '26', name: 'Moutarde', category: 'Épicerie', unit: 'kg', purchasePrice: 4.00, purchaseQuantity: 1, supplier: 'Metro' },
  { id: '27', name: 'Sauce Soja Salée', category: 'Épicerie', unit: 'kg', purchasePrice: 5.50, purchaseQuantity: 1, supplier: 'Asian Market' },
  { id: '28', name: 'Orange à jus', category: 'Fruits & Légumes', unit: 'pièce', purchasePrice: 0.40, purchaseQuantity: 1, supplier: 'Primeur' },
];

const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'r1',
    name: 'Riz à Sushi Vinaigré (Base)',
    category: 'Entrée',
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
  },
  {
    id: 'r4',
    name: 'Mayonnaise Épicée',
    category: 'Sauces',
    portions: 1,
    items: [
      { id: 'mi1', ingredientId: '10', quantity: 4.700, unit: 'kg' },
      { id: 'mi2', ingredientId: '11', quantity: 0.140, unit: 'kg' },
      { id: 'mi3', ingredientId: '12', quantity: 0.130, unit: 'kg' },
      { id: 'mi4', ingredientId: '13', quantity: 0.055, unit: 'kg' },
      { id: 'mi5', ingredientId: '14', quantity: 0.100, unit: 'kg' },
    ],
    laborCost: 1.00,
    wastePercentage: 2,
    marginPercentage: 70,
    instructions: "Mélange tout les ingreduit directement dans un grand récipient à l'aide d'un fouet",
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r5',
    name: 'Pickles "Le 1,2,3"',
    category: 'Condiments',
    portions: 1,
    items: [
      { id: 'pi1', ingredientId: '15', quantity: 1, unit: 'kg' },
      { id: 'pi2', ingredientId: '16', quantity: 2, unit: 'kg' },
      { id: 'pi3', ingredientId: '17', quantity: 3, unit: 'kg' },
    ],
    laborCost: 1.50,
    wastePercentage: 5,
    marginPercentage: 70,
    instructions: "Melanger tout les ingredient dans une casserole. Remuer pour dissoudre le sucre. Mettre les legumes couper dans des sceaux. Obtenir une ebulition. Retirer du feu. Verse directement sur les legumes. Ferme directement le couvercle hermetiquement. Laisser reposer au minimum 4 heures.",
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r6',
    name: 'Soupe Miso',
    category: 'Entrée',
    portions: 1,
    items: [
      { id: 'so1', ingredientId: '18', quantity: 0.500, unit: 'kg' },
      { id: 'so2', ingredientId: '17', quantity: 6, unit: 'kg' },
      { id: 'so3', ingredientId: '19', quantity: 5, unit: 'c.à.s' },
    ],
    laborCost: 1.00,
    wastePercentage: 2,
    marginPercentage: 70,
    instructions: "Mettre tout les ingreduit sur le feu. Remue avec un fouet a feu doux. Reirer du fou une fois tout les indreduit dissous",
    isSubRecipe: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r7',
    name: 'Vinaigre de Riz pour Sushi',
    category: 'Sauces',
    portions: 1,
    items: [
      { id: 'vr1', ingredientId: '5', quantity: 10, unit: 'kg' },
      { id: 'vr2', ingredientId: '15', quantity: 6.500, unit: 'kg' },
      { id: 'vr3', ingredientId: '20', quantity: 0.500, unit: 'kg' },
      { id: 'vr4', ingredientId: '21', quantity: 0.400, unit: 'kg' },
      { id: 'vr5', ingredientId: '22', quantity: 0.400, unit: 'kg' },
    ],
    laborCost: 2.00,
    wastePercentage: 2,
    marginPercentage: 70,
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r8',
    name: 'Marinade Salade de Chou',
    category: 'Sauces',
    portions: 1,
    items: [
      { id: 'ms1', ingredientId: '10', quantity: 1.500, unit: 'kg' },
      { id: 'ms2', ingredientId: '23', quantity: 1.500, unit: 'kg' },
      { id: 'ms3', ingredientId: '5', quantity: 1.500, unit: 'kg' },
      { id: 'ms4', ingredientId: '24', quantity: 0.300, unit: 'kg' },
      { id: 'ms5', ingredientId: '25', quantity: 0.060, unit: 'kg' },
      { id: 'ms6', ingredientId: '26', quantity: 0.300, unit: 'kg' },
    ],
    laborCost: 1.50,
    wastePercentage: 3,
    marginPercentage: 70,
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r9',
    name: 'Sauce Teriyaki / Spéciale',
    category: 'Sauces',
    portions: 1,
    items: [
      { id: 'st1', ingredientId: '27', quantity: 5, unit: 'kg' },
      { id: 'st2', ingredientId: '15', quantity: 10, unit: 'kg' },
      { id: 'st3', ingredientId: '28', quantity: 8, unit: 'pièce' },
      { id: 'st4', ingredientId: '19', quantity: 3, unit: 'c.à.s' },
      { id: 'st5', ingredientId: '21', quantity: 0.500, unit: 'kg' },
      { id: 'st6', ingredientId: '22', quantity: 0.500, unit: 'kg' },
    ],
    laborCost: 2.00,
    wastePercentage: 3,
    marginPercentage: 70,
    isSubRecipe: true,
    createdAt: new Date().toISOString(),
  }
];

function getCategoryId(categoryName: string): string {
  if (!categoryName) return 'cat_epicerie';
  if (categoryName.startsWith('cat_')) return categoryName;
  const map: Record<string, string> = {
    'Épicerie': 'cat_epicerie',
    'Epicerie': 'cat_epicerie',
    'Poisson': 'cat_poisson',
    'Fruits & Légumes': 'cat_fruits_legumes',
    'Fruits et Légumes': 'cat_fruits_legumes',
    'Condiments': 'cat_condiments',
    'Sauces': 'cat_sauces',
  };
  return map[categoryName] || `cat_${categoryName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

function getCategoryName(categoryId: string): string {
  if (!categoryId) return 'Épicerie';
  if (!categoryId.startsWith('cat_')) return categoryId;
  const map: Record<string, string> = {
    'cat_epicerie': 'Épicerie',
    'cat_poisson': 'Poisson',
    'cat_fruits_legumes': 'Fruits & Légumes',
    'cat_condiments': 'Condiments',
    'cat_sauces': 'Sauces',
  };
  return map[categoryId] || categoryId.replace('cat_', '').replace(/_/g, ' ');
}

const DEFAULT_SUB_CATEGORIES: SubCategory[] = [
  { id: 'sub_bases', name: 'Bases & Sauces', parentCategory: 'Recette', sortOrder: 1 },
  { id: 'sub_entrees', name: 'Entrées', parentCategory: 'Plats', sortOrder: 1 },
  { id: 'sub_menus', name: 'Menus', parentCategory: 'Plats', sortOrder: 2 },
  { id: 'sub_plateaux', name: 'Plateaux', parentCategory: 'Plats', sortOrder: 3 },
  { id: 'sub_signatures', name: 'Signatures', parentCategory: 'Plats', sortOrder: 4 },
  { id: 'sub_chirashi', name: 'Chirashi', parentCategory: 'Plats', sortOrder: 5 },
  { id: 'sub_nigiri', name: 'Nigiri', parentCategory: 'Plats', sortOrder: 6 },
  { id: 'sub_snow', name: 'Snow', parentCategory: 'Plats', sortOrder: 7 },
  { id: 'sub_poke_bowl', name: 'Poke Bowl', parentCategory: 'Plats', sortOrder: 8 },
  { id: 'sub_ura_maki', name: 'Ura Maki', parentCategory: 'Plats', sortOrder: 9 },
  { id: 'sub_maki', name: 'Maki', parentCategory: 'Plats', sortOrder: 10 },
  { id: 'sub_sashimi', name: 'Sashimi', parentCategory: 'Plats', sortOrder: 11 },
  { id: 'sub_temaki', name: 'Temaki', parentCategory: 'Plats', sortOrder: 12 },
  { id: 'sub_riz_tartare', name: 'Riz Tartare', parentCategory: 'Plats', sortOrder: 13 },
];

export function App() {
  const [activeTab, setActiveTab] = useState<'recipes' | 'ingredients' | 'proportions'>(() => {
    const saved = localStorage.getItem('sushi_how_much_active_tab');
    return (saved === 'recipes' || saved === 'ingredients' || saved === 'proportions') ? saved : 'recipes';
  });

  useEffect(() => {
    localStorage.setItem('sushi_how_much_active_tab', activeTab);
  }, [activeTab]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [proportionInitialRecipeId, setProportionInitialRecipeId] = useState<string | undefined>(undefined);
  const [categories, setCategories] = useState<string[]>(['Épicerie', 'Poisson', 'Fruits & Légumes']);
  const [subCategories, setSubCategories] = useState<SubCategory[]>(() => {
    const saved = localStorage.getItem('sushi_how_much_sub_categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((sc: SubCategory) => sc.id.startsWith('sub-'))) {
          localStorage.removeItem('sushi_how_much_sub_categories');
          return DEFAULT_SUB_CATEGORIES;
        }
        return parsed;
      } catch {
        return DEFAULT_SUB_CATEGORIES;
      }
    }
    return DEFAULT_SUB_CATEGORIES;
  });
  const [isRecipesLoading, setIsRecipesLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('sushi_how_much_sub_categories', JSON.stringify(subCategories));
  }, [subCategories]);

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('sushi_how_much_ingredients');
    return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('sushi_how_much_recipes');
    return saved ? JSON.parse(saved) : INITIAL_RECIPES;
  });

  // Fetch from Supabase on mount
  useEffect(() => {
    async function loadData() {
      setIsRecipesLoading(true);
      try {
        const { data: catData, error: catError } = await supabase.from('categories').select('*');
        if (!catError && catData && catData.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const catNames = catData.map((c: any) => c.name || getCategoryName(c.id));
          setCategories(catNames);
        }

        const { data: subCatData, error: subCatError } = await supabase.from('sub_categories').select('*').order('sort_order', { ascending: true });
        if (!subCatError && subCatData && subCatData.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mappedSubCats: SubCategory[] = subCatData.map((sc: any) => ({
            id: sc.id,
            name: sc.name,
            parentCategory: sc.parent_category,
            sortOrder: sc.sort_order,
          }));
          setSubCategories(mappedSubCats);
        }

        const { data: ingData, error: ingError } = await supabase.from('ingredients').select('*, categories(id, name)');
        if (!ingError && ingData && ingData.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mappedIngredients: Ingredient[] = ingData.map((i: any) => ({
            id: i.id,
            name: i.name,
            category: i.categories?.name || getCategoryName(i.category_id || i.category),
            unit: i.unit,
            purchasePrice: i.purchase_price,
            purchaseQuantity: i.purchase_quantity,
            supplier: i.supplier,
            notes: i.notes,
            isSubRecipe: i.is_sub_recipe,
            recipeId: i.recipe_id,
          }));
          setIngredients(mappedIngredients);
        }

        const { data: recData, error: recError } = await supabase.from('recipes').select('*, recipe_items!recipe_items_recipe_id_fkey(*), sub_categories(id, name, parent_category)');
        console.log('Supabase recipes response:', { recData, recError });
        if (recError) {
          console.error('Error fetching recipes from Supabase:', recError);
        }
        if (recData && recData.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mappedRecipes: Recipe[] = recData.map((r: any) => ({
            id: r.id,
            name: r.name,
            category: r.category,
            subCategoryId: r.sub_category_id,
            subCategoryName: r.sub_categories?.name,
            portions: r.portions,
            laborCost: r.labor_cost,
            wastePercentage: r.waste_percentage,
            marginPercentage: r.margin_percentage,
            instructions: r.instructions,
            isSubRecipe: r.is_sub_recipe,
            createdAt: r.created_at,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            items: (r.recipe_items || []).map((item: any) => ({
              id: item.id,
              ingredientId: item.ingredient_id,
              quantity: item.quantity,
              unit: item.unit,
            })),
          }));
          setRecipes(mappedRecipes);
        }
      } catch (err) {
        console.warn('Could not load from Supabase, using local fallback:', err);
      } finally {
        setIsRecipesLoading(false);
      }
    }
    loadData();
  }, []);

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

    // Sync to Supabase
    supabase.from('ingredients').insert({
      id: ingredient.id,
      name: ingredient.name,
      category_id: getCategoryId(ingredient.category),
      unit: ingredient.unit,
      purchase_price: ingredient.purchasePrice,
      purchase_quantity: ingredient.purchaseQuantity,
      supplier: ingredient.supplier,
      notes: ingredient.notes,
      is_sub_recipe: ingredient.isSubRecipe,
      recipe_id: ingredient.recipeId,
    }).then(({ error }) => {
      if (error) console.error('Error inserting ingredient to Supabase:', error);
    });

    return ingredient;
  };

  const handleAddMultipleIngredients = (newIngs: Omit<Ingredient, 'id'>[]) => {
    const formatted: Ingredient[] = newIngs.map(ing => ({
      ...ing,
      id: Math.random().toString(36).substr(2, 9),
    }));
    setIngredients(prev => [...prev, ...formatted]);

    // Sync to Supabase
    const rows = formatted.map(ingredient => ({
      id: ingredient.id,
      name: ingredient.name,
      category_id: getCategoryId(ingredient.category),
      unit: ingredient.unit,
      purchase_price: ingredient.purchasePrice,
      purchase_quantity: ingredient.purchaseQuantity,
      supplier: ingredient.supplier,
      notes: ingredient.notes,
      is_sub_recipe: ingredient.isSubRecipe,
      recipe_id: ingredient.recipeId,
    }));
    supabase.from('ingredients').insert(rows).then(({ error }) => {
      if (error) console.error('Error inserting multiple ingredients to Supabase:', error);
    });
  };

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    name: string;
    itemType: 'ingrédient' | 'poisson' | 'recette' | 'plat';
    onConfirm: () => void;
  } | null>(null);

  const handleUpdateIngredient = (updated: Ingredient) => {
    setIngredients(ingredients.map(ing => ing.id === updated.id ? updated : ing));

    supabase.from('ingredients').update({
      name: updated.name,
      category_id: getCategoryId(updated.category),
      unit: updated.unit,
      purchase_price: updated.purchasePrice,
      purchase_quantity: updated.purchaseQuantity,
      supplier: updated.supplier,
      notes: updated.notes,
      is_sub_recipe: updated.isSubRecipe,
      recipe_id: updated.recipeId,
    }).eq('id', updated.id).then(({ error }) => {
      if (error) console.error('Error updating ingredient in Supabase:', error);
    });
  };

  const requestDeleteIngredient = (id: string, name: string, isFish: boolean) => {
    setDeleteModal({
      isOpen: true,
      name,
      itemType: isFish ? 'poisson' : 'ingrédient',
      onConfirm: () => {
        setIngredients(ingredients.filter(ing => ing.id !== id));
        setDeleteModal(null);

        supabase.from('ingredients').delete().eq('id', id).then(({ error }) => {
          if (error) console.error('Error deleting ingredient from Supabase:', error);
        });
      },
    });
  };

  const handleAddRecipe = (newRec: Omit<Recipe, 'id' | 'createdAt'>) => {
    const recipe: Recipe = {
      ...newRec,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    setRecipes([...recipes, recipe]);

    // Sync recipe and items to Supabase
    supabase.from('recipes').insert({
      id: recipe.id,
      name: recipe.name,
      category: recipe.category,
      sub_category_id: recipe.subCategoryId,
      portions: recipe.portions,
      labor_cost: recipe.laborCost,
      waste_percentage: recipe.wastePercentage,
      margin_percentage: recipe.marginPercentage,
      instructions: recipe.instructions,
      is_sub_recipe: recipe.isSubRecipe,
      created_at: recipe.createdAt,
    }).then(({ error }) => {
      if (error) {
        console.error('Error inserting recipe to Supabase:', error);
        return;
      }
      if (recipe.items && recipe.items.length > 0) {
        const itemRows = recipe.items.map(item => ({
          id: item.id,
          recipe_id: recipe.id,
          ingredient_id: item.ingredientId,
          quantity: item.quantity,
          unit: item.unit,
        }));
        supabase.from('recipe_items').insert(itemRows).then(({ error: itemError }) => {
          if (itemError) console.error('Error inserting recipe items to Supabase:', itemError);
        });
      }
    });
  };

  const handleUpdateRecipe = (updated: Recipe) => {
    setRecipes(recipes.map(rec => rec.id === updated.id ? updated : rec));
    setSelectedRecipe(updated);

    supabase.from('recipes').update({
      name: updated.name,
      category: updated.category,
      sub_category_id: updated.subCategoryId,
      portions: updated.portions,
      labor_cost: updated.laborCost,
      waste_percentage: updated.wastePercentage,
      margin_percentage: updated.marginPercentage,
      instructions: updated.instructions,
      is_sub_recipe: updated.isSubRecipe,
    }).eq('id', updated.id).then(async ({ error }) => {
      if (error) {
        console.error('Error updating recipe in Supabase:', error);
        return;
      }
      // Replace recipe items: delete existing then insert new
      await supabase.from('recipe_items').delete().eq('recipe_id', updated.id);
      if (updated.items && updated.items.length > 0) {
        const itemRows = updated.items.map(item => ({
          id: item.id,
          recipe_id: updated.id,
          ingredient_id: item.ingredientId,
          quantity: item.quantity,
          unit: item.unit,
        }));
        await supabase.from('recipe_items').insert(itemRows);
      }
    });
  };

  const requestDeleteRecipe = (id: string, name: string, isPlat: boolean) => {
    setDeleteModal({
      isOpen: true,
      name,
      itemType: isPlat ? 'plat' : 'recette',
      onConfirm: () => {
        setRecipes(recipes.filter(rec => rec.id !== id));
        if (selectedRecipe?.id === id) {
          setSelectedRecipe(null);
        }
        setDeleteModal(null);

        supabase.from('recipes').delete().eq('id', id).then(({ error }) => {
          if (error) console.error('Error deleting recipe from Supabase:', error);
        });
      },
    });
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

          <nav className="desktop-nav" style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('recipes'); }}
              className={`tab-btn ${activeTab === 'recipes' && !selectedRecipe ? 'active' : ''}`}
            >
              <UtensilsCrossed size={16} /> Recettes & Plats
            </button>
            <button
              onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('ingredients'); }}
              className={`tab-btn ${activeTab === 'ingredients' && !selectedRecipe ? 'active' : ''}`}
            >
              <Package size={16} /> Ingrédients & Poissons
            </button>
            <button
              onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('proportions'); }}
              className={`tab-btn ${activeTab === 'proportions' && !selectedRecipe ? 'active' : ''}`}
            >
              <Scale size={16} /> Calcul de Proportions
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
                onDeleteRecipe={requestDeleteRecipe}
                onAddIngredient={handleAddIngredient}
                onUpdateIngredient={handleUpdateIngredient}
                onSelectSubRecipe={(subRecipe) => setSelectedRecipe(subRecipe)}
                onOpenProportions={() => {
                  const recId = selectedRecipe.id;
                  setSelectedRecipe(null);
                  setProportionInitialRecipeId(recId);
                  setActiveTab('proportions');
                }}
              />
            </div>
          ) : (
            <div>
              {activeTab === 'recipes' ? (
                <RecipeList
                  recipes={recipes}
                  ingredients={ingredients}
                  subCategories={subCategories.filter(sc => sc.parentCategory === 'Plats' || sc.id === 'sub_bases')}
                  isLoading={isRecipesLoading}
                  onAddRecipe={handleAddRecipe}
                  onDeleteRecipe={requestDeleteRecipe}
                  onSelectRecipe={setSelectedRecipe}
                />
              ) : activeTab === 'ingredients' ? (
                <IngredientManager
                  ingredients={ingredients}
                  categories={categories}
                  onAddIngredient={handleAddIngredient}
                  onAddMultipleIngredients={handleAddMultipleIngredients}
                  onUpdateIngredient={handleUpdateIngredient}
                  onDeleteIngredient={requestDeleteIngredient}
                />
              ) : (
                <ProportionCalculator
                  recipes={recipes}
                  ingredients={ingredients}
                  onUpdateRecipe={handleUpdateRecipe}
                  initialRecipeId={proportionInitialRecipeId}
                />
              )}
            </div>
          )}
        </main>

        {deleteModal && (
          <DeleteConfirmModal
            isOpen={deleteModal.isOpen}
            itemName={deleteModal.name}
            itemType={deleteModal.itemType}
            onConfirm={deleteModal.onConfirm}
            onCancel={() => setDeleteModal(null)}
          />
        )}

      <footer style={{ borderTop: '1px solid #27272a', padding: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: '#71717a', paddingBottom: '5rem' }}>
        SushiCost Pro • Optimisez vos marges sur le saumon, le thon et vos plateaux de sushis
      </footer>

      <nav className="mobile-bottom-nav">
        <button
          onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('recipes'); }}
          className={`mobile-nav-btn ${activeTab === 'recipes' && !selectedRecipe ? 'active' : ''}`}
        >
          <UtensilsCrossed size={20} />
          <span>Recettes</span>
        </button>
        <button
          onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('ingredients'); }}
          className={`mobile-nav-btn ${activeTab === 'ingredients' && !selectedRecipe ? 'active' : ''}`}
        >
          <Package size={20} />
          <span>Ingrédients</span>
        </button>
        <button
          onClick={() => { setSelectedRecipe(null); setProportionInitialRecipeId(undefined); setActiveTab('proportions'); }}
          className={`mobile-nav-btn ${activeTab === 'proportions' && !selectedRecipe ? 'active' : ''}`}
        >
          <Scale size={20} />
          <span>Proportions</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
