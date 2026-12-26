export type Unit = 'g' | 'kg' | 'ml' | 'L' | 'pièce' | 'feuille' | 'c.à.s' | 'c.à.c' | 'portion';

export interface SubCategory {
  id: string;
  name: string;
  parentCategory?: string;
  sortOrder: number;
}

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  unit: Unit;
  purchasePrice: number;
  purchaseQuantity: number;
  supplier?: string;
  notes?: string;
  isSubRecipe?: boolean;
  recipeId?: string;
}

export interface RecipeItem {
  id: string;
  ingredientId?: string;
  subRecipeId?: string;
  quantity: number;
  unit: Unit;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  subCategoryId?: string;
  subCategoryName?: string;
  portions: number;
  items: RecipeItem[];
  laborCost: number;
  wastePercentage: number;
  marginPercentage: number;
  instructions?: string;
  createdAt: string;
  isSubRecipe?: boolean;
}
