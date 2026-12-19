import { useState } from 'react';
import type { Ingredient, Recipe } from '../types';
import { calculateRecipeTotals, calculateSubRecipeTotalWeight } from '../utils/calculator';
import { ArrowLeft, Edit2 } from 'lucide-react';

interface RecipeDetailProps {
  recipe: Recipe;
  ingredients: Ingredient[];
  recipes: Recipe[];
  onBack: () => void;
  onUpdateRecipe: (rec: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
  onAddIngredient?: (newIng: Omit<Ingredient, 'id'>) => Ingredient;
  onUpdateIngredient?: (updated: Ingredient) => void;
  onSelectSubRecipe: (subRecipe: Recipe) => void;
}

export function RecipeDetail({
  recipe,
  ingredients,
  recipes,
  onBack,
  onUpdateRecipe,
  onDeleteRecipe,
  onSelectSubRecipe,
}: RecipeDetailProps) {
  const totals = calculateRecipeTotals(recipe, ingredients, recipes);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(recipe.name);
  const [editCategory, setEditCategory] = useState(recipe.category);
  const [editPortions, setEditPortions] = useState(recipe.portions.toString());
  const [editLaborCost, setEditLaborCost] = useState(recipe.laborCost.toString());
  const [editWaste, setEditWaste] = useState(recipe.wastePercentage.toString());
  const [editMargin, setEditMargin] = useState(recipe.marginPercentage.toString());

  const handleSave = () => {
    onUpdateRecipe({
      ...recipe,
      name: editName,
      category: editCategory,
      portions: parseInt(editPortions) || 1,
      laborCost: parseFloat(editLaborCost) || 0,
      wastePercentage: parseFloat(editWaste) || 0,
      marginPercentage: parseFloat(editMargin) || 0,
    });
    setEditing(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button
          onClick={onBack}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', padding: '0.5rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        >
          <ArrowLeft size={16} /> Retour
        </button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setEditing(!editing)}
            style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.875rem' }}
          >
            {editing ? 'Annuler' : (<><Edit2 size={16} /> Modifier</>)}
          </button>
          <button
            onClick={() => onDeleteRecipe(recipe.id)}
            style={{ background: 'transparent', border: 'none', color: 'var(--danger)', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.875rem', textDecoration: 'underline' }}
          >
            Supprimer
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={e => { e.preventDefault(); handleSave(); }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <input
            value={editName}
            onChange={e => setEditName(e.target.value)}
            required
          />
          <input
            value={editCategory}
            onChange={e => setEditCategory(e.target.value)}
            required
          />
          <input
            type="number"
            value={editPortions}
            onChange={e => setEditPortions(e.target.value)}
            required
          />
          <input
            type="number"
            value={editLaborCost}
            onChange={e => setEditLaborCost(e.target.value)}
          />
          <input
            type="number"
            value={editWaste}
            onChange={e => setEditWaste(e.target.value)}
          />
          <input
            type="number"
            value={editMargin}
            onChange={e => setEditMargin(e.target.value)}
          />
          <button type="submit" style={{ gridColumn: '1 / -1', background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600 }}>
            Enregistrer les modifications
          </button>
        </form>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Coût ingrédients</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{totals.ingredientsCost.toFixed(2)} €</div>
          </div>
          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Coût total</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{totals.totalCost.toFixed(2)} €</div>
          </div>
          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Coût / portion</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{totals.costPerPortion.toFixed(2)} €</div>
          </div>
          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Prix conseillé TTC</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--success)' }}>{totals.recommendedPriceTTC.toFixed(2)} €</div>
          </div>
        </div>
      )}

      <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Composition</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Ingrédient</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Quantité</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Unité</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Coût</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {recipe.items.map(item => {
              const ingredient = ingredients.find(i => i.id === item.ingredientId);
              const subRecipe = recipes.find(r => r.id === item.ingredientId);
              const itemCost = ingredient
                ? item.quantity * (ingredient.purchasePrice / ingredient.purchaseQuantity)
                : subRecipe
                ? calculateRecipeTotals(subRecipe, ingredients, recipes).totalCost *
                  (item.quantity / calculateSubRecipeTotalWeight(subRecipe, ingredients))
                : 0;
              return (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    {ingredient?.name || subRecipe?.name || 'Inconnu'}
                    {subRecipe && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: '0.25rem' }}>(sous-recette)</span>}
                  </td>
                  <td style={{ padding: '0.75rem' }}>{item.quantity}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{item.unit}</td>
                  <td style={{ padding: '0.75rem' }}>{itemCost.toFixed(2)} €</td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => {
                        if (subRecipe) onSelectSubRecipe(subRecipe);
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline' }}
                    >
                      Voir détail
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
        <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Ajouter un ingrédient</h3>
        <form onSubmit={e => { e.preventDefault(); }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
          <select style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <option value="">Sélectionner un ingrédient</option>
            {ingredients.map(ing => <option key={ing.id} value={ing.id}>{ing.name}</option>)}
          </select>
          <select style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <option value="">Sous-recette</option>
            {recipes.filter(r => r.isSubRecipe).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input type="number" placeholder="Qté" style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }} />
          <select style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <option value="g">g</option>
            <option value="kg">kg</option>
            <option value="ml">ml</option>
            <option value="L">L</option>
            <option value="pièce">pièce</option>
          </select>
          <button type="submit" style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600, gridColumn: '1 / -1' }}>
            Ajouter à la recette
          </button>
        </form>
      </div>
    </div>
  );
}
