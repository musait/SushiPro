import type { Ingredient, Recipe, Unit } from '../types';

export function convertToStandardUnit(quantity: number, unit: Unit): { amount: number; standardUnit: 'g' | 'ml' | 'pièce' | 'portion' } {
  switch (unit) {
    case 'kg':
      return { amount: quantity * 1000, standardUnit: 'g' };
    case 'g':
      return { amount: quantity, standardUnit: 'g' };
    case 'L':
      return { amount: quantity * 1000, standardUnit: 'ml' };
    case 'ml':
      return { amount: quantity, standardUnit: 'ml' };
    case 'c.à.s':
      return { amount: quantity * 15, standardUnit: 'g' };
    case 'c.à.c':
      return { amount: quantity * 5, standardUnit: 'g' };
    case 'portion':
      return { amount: quantity, standardUnit: 'portion' };
    case 'pièce':
    case 'feuille':
    default:
      return { amount: quantity, standardUnit: 'pièce' };
  }
}

export function getPricePerStandardUnit(ingredient: Ingredient): { pricePerUnit: number; standardUnit: string } {
  const purchaseStd = convertToStandardUnit(ingredient.purchaseQuantity, ingredient.unit);
  
  if (purchaseStd.amount <= 0) return { pricePerUnit: 0, standardUnit: purchaseStd.standardUnit };

  const pricePerUnit = ingredient.purchasePrice / purchaseStd.amount;
  return {
    pricePerUnit,
    standardUnit: purchaseStd.standardUnit === 'g' ? 'g' : purchaseStd.standardUnit === 'ml' ? 'ml' : 'pièce'
  };
}

export function calculateRecipeItemCost(itemQuantity: number, itemUnit: Unit, ingredient: Ingredient): number {
  if (!ingredient) return 0;
  
  const itemStd = convertToStandardUnit(itemQuantity, itemUnit);
  const { pricePerUnit } = getPricePerStandardUnit(ingredient);
  
  return itemStd.amount * pricePerUnit;
}

export function calculateSubRecipeTotalWeight(recipe: Recipe, allIngredients: Ingredient[]): number {
  let totalWeight = 0;
  recipe.items.forEach(item => {
    const ingredient = allIngredients.find(ing => ing.id === item.ingredientId);
    if (ingredient) {
      const std = convertToStandardUnit(item.quantity, item.unit);
      if (std.standardUnit === 'g' || std.standardUnit === 'ml') {
        totalWeight += std.amount;
      }
    }
  });
  return totalWeight;
}

export function calculateRecipeTotals(
  recipe: Recipe, 
  allIngredients: Ingredient[], 
  allRecipes: Recipe[]
): {
  ingredientsCost: number;
  totalCostBeforeLabor: number;
  totalCost: number;
  costPerPortion: number;
  recommendedPriceTTC: number;
  pricePerPortion: number;
} {
  let ingredientsCost = 0;

  recipe.items.forEach(item => {
    const ingredient = allIngredients.find(ing => ing.id === item.ingredientId);
    if (ingredient) {
      if (ingredient.isSubRecipe && ingredient.recipeId) {
        const subRecipe = allRecipes.find(r => r.id === ingredient.recipeId);
        if (subRecipe) {
          const subTotals = calculateRecipeTotals(subRecipe, allIngredients, allRecipes);
          const subWeight = calculateSubRecipeTotalWeight(subRecipe, allIngredients);
          const costPerGram = subWeight > 0 ? subTotals.totalCost / subWeight : 0;
          
          const itemStd = convertToStandardUnit(item.quantity, item.unit);
          ingredientsCost += itemStd.amount * costPerGram;
        }
      } else {
        const itemStd = convertToStandardUnit(item.quantity, item.unit);
        const purchaseStd = convertToStandardUnit(ingredient.purchaseQuantity, ingredient.unit);
        if (purchaseStd.amount > 0) {
          const pricePerUnit = ingredient.purchasePrice / purchaseStd.amount;
          ingredientsCost += itemStd.amount * pricePerUnit;
        }
      }
    } else {
      const subRecipeDirect = allRecipes.find(r => r.id === item.ingredientId);
      if (subRecipeDirect) {
        const subTotals = calculateRecipeTotals(subRecipeDirect, allIngredients, allRecipes);
        const subWeight = calculateSubRecipeTotalWeight(subRecipeDirect, allIngredients);
        const costPerGram = subWeight > 0 ? subTotals.totalCost / subWeight : 0;
        
        const itemStd = convertToStandardUnit(item.quantity, item.unit);
        ingredientsCost += itemStd.amount * costPerGram;
      }
    }
  });

  const wasteMultiplier = 1 + ((recipe.wastePercentage || 0) / 100);
  const totalCostBeforeLabor = ingredientsCost * wasteMultiplier;
  const totalCost = totalCostBeforeLabor + (recipe.laborCost || 0);

  const divisor = recipe.portions > 0 ? recipe.portions : 1;
  const costPerPortion = totalCost / divisor;

  let recommendedPriceTTC = 0;
  if (recipe.marginPercentage < 100 && recipe.marginPercentage >= 0) {
    const marginFactor = 1 - (recipe.marginPercentage / 100);
    recommendedPriceTTC = totalCost / marginFactor;
  }

  const pricePerPortion = recommendedPriceTTC / divisor;

  return {
    ingredientsCost,
    totalCostBeforeLabor,
    totalCost,
    costPerPortion,
    recommendedPriceTTC,
    pricePerPortion
  };
}
