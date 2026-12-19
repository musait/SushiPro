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

export function calculateSubRecipeTotalWeight(
  recipe: Recipe, 
  allIngredients: Ingredient[], 
  allRecipes: Recipe[] = [], 
  visited: Set<string> = new Set()
): number {
  if (visited.has(recipe.id)) return 0;
  const newVisited = new Set(visited);
  newVisited.add(recipe.id);

  let totalWeight = 0;
  recipe.items.forEach(item => {
    if (item.subRecipeId) {
      const subRecipe = allRecipes.find(r => r.id === item.subRecipeId);
      if (subRecipe) {
        calculateSubRecipeTotalWeight(subRecipe, allIngredients, allRecipes, newVisited);
        const std = convertToStandardUnit(item.quantity, item.unit);
        if (std.standardUnit === 'g' || std.standardUnit === 'ml') {
          totalWeight += std.amount;
        }
      }
    } else if (item.ingredientId) {
      const ingredient = allIngredients.find(ing => ing.id === item.ingredientId);
      if (ingredient) {
        if (ingredient.isSubRecipe && ingredient.recipeId) {
          const subRecipe = allRecipes.find(r => r.id === ingredient.recipeId);
          if (subRecipe) {
            calculateSubRecipeTotalWeight(subRecipe, allIngredients, allRecipes, newVisited);
            const std = convertToStandardUnit(item.quantity, item.unit);
            if (std.standardUnit === 'g' || std.standardUnit === 'ml') {
              totalWeight += std.amount;
            }
          }
        } else {
          const std = convertToStandardUnit(item.quantity, item.unit);
          if (std.standardUnit === 'g' || std.standardUnit === 'ml') {
            totalWeight += std.amount;
          }
        }
      }
    }
  });
  return totalWeight;
}

export function calculateRecipeTotals(
  recipe: Recipe, 
  allIngredients: Ingredient[], 
  allRecipes: Recipe[],
  visited: Set<string> = new Set()
): {
  ingredientsCost: number;
  totalCostBeforeLabor: number;
  totalCost: number;
  costPerPortion: number;
  recommendedPriceTTC: number;
  pricePerPortion: number;
} {
  if (visited.has(recipe.id)) {
    return {
      ingredientsCost: 0,
      totalCostBeforeLabor: 0,
      totalCost: 0,
      costPerPortion: 0,
      recommendedPriceTTC: 0,
      pricePerPortion: 0
    };
  }

  const newVisited = new Set(visited);
  newVisited.add(recipe.id);

  let ingredientsCost = 0;

  recipe.items.forEach(item => {
    if (item.subRecipeId) {
      const subRecipe = allRecipes.find(r => r.id === item.subRecipeId);
      if (subRecipe) {
        const subTotals = calculateRecipeTotals(subRecipe, allIngredients, allRecipes, newVisited);
        const subWeight = calculateSubRecipeTotalWeight(subRecipe, allIngredients, allRecipes, newVisited);
        const costPerGram = subWeight > 0 ? subTotals.totalCost / subWeight : 0;
        
        const itemStd = convertToStandardUnit(item.quantity, item.unit);
        ingredientsCost += itemStd.amount * costPerGram;
      }
    } else if (item.ingredientId) {
      const ingredient = allIngredients.find(ing => ing.id === item.ingredientId);
      if (ingredient) {
        if (ingredient.isSubRecipe && ingredient.recipeId) {
          const subRecipe = allRecipes.find(r => r.id === ingredient.recipeId);
          if (subRecipe) {
            const subTotals = calculateRecipeTotals(subRecipe, allIngredients, allRecipes, newVisited);
            const subWeight = calculateSubRecipeTotalWeight(subRecipe, allIngredients, allRecipes, newVisited);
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
          const subTotals = calculateRecipeTotals(subRecipeDirect, allIngredients, allRecipes, newVisited);
          const subWeight = calculateSubRecipeTotalWeight(subRecipeDirect, allIngredients, allRecipes, newVisited);
          const costPerGram = subWeight > 0 ? subTotals.totalCost / subWeight : 0;
          
          const itemStd = convertToStandardUnit(item.quantity, item.unit);
          ingredientsCost += itemStd.amount * costPerGram;
        }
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
