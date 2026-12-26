import { useState, useRef } from 'react';
import type { Ingredient, Recipe } from '../types';
import { calculateRecipeTotals } from '../utils/calculator';
import { Plus } from 'lucide-react';

interface RecipeListProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  onAddRecipe: (rec: Omit<Recipe, 'id' | 'createdAt'>) => void;
  onDeleteRecipe: (id: string, name: string, isRoll: boolean) => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export function RecipeList({
  recipes,
  ingredients,
  onAddRecipe,
  onDeleteRecipe,
  onSelectRecipe,
}: RecipeListProps) {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Plats');
  const [newPortions, setNewPortions] = useState('1');
  const [newLaborCost, setNewLaborCost] = useState('');
  const [newWaste, setNewWaste] = useState('');
  const [newMargin, setNewMargin] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'recipes' | 'rolls'>('recipes');

  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddRecipe({
      name: newName,
      category: newCategory,
      portions: parseInt(newPortions) || 1,
      items: [],
      laborCost: parseFloat(newLaborCost) || 0,
      wastePercentage: parseFloat(newWaste) || 0,
      marginPercentage: parseFloat(newMargin) || 0,
    });
    setNewName('');
    setNewCategory('Plats');
    setNewPortions('1');
    setNewLaborCost('');
    setNewWaste('');
    setNewMargin('');
  };

  const filteredRecipes = recipes.filter(recipe => {
    const isRoll = recipe.name.toLowerCase().includes('roll');
    return activeSubTab === 'rolls' ? isRoll : !isRoll;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.125rem' }}>Recettes & Rolls</h2>
        <button
          onClick={() => nameInputRef.current?.focus()}
          style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        >
          <Plus size={16} /> Nouvelle recette
        </button>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem', background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
        <input
          ref={nameInputRef}
          placeholder="Nom de la recette"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          required
        />
        <select
          value={newCategory}
          onChange={e => setNewCategory(e.target.value)}
          required
          style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.6rem', borderRadius: '0.5rem' }}
        >
          {['Entrée', 'Plats', 'Dessert', 'Recette', 'Sauces', 'Condiments'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <input
          type="number"
          placeholder="Portions"
          value={newPortions}
          onChange={e => setNewPortions(e.target.value)}
        />
        <input
          type="number"
          placeholder="Coût main-d'œuvre (€)"
          value={newLaborCost}
          onChange={e => setNewLaborCost(e.target.value)}
        />
        <input
          type="number"
          placeholder="Perte (%)"
          value={newWaste}
          onChange={e => setNewWaste(e.target.value)}
        />
        <input
          type="number"
          placeholder="Marge (%)"
          value={newMargin}
          onChange={e => setNewMargin(e.target.value)}
        />
        <button type="submit" style={{ gridColumn: '1 / -1', background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600 }}>
          Créer la recette
        </button>
      </form>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setActiveSubTab('recipes')}
          style={{
            padding: '0.5rem 1.25rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            fontSize: '0.875rem',
            cursor: 'pointer',
            border: activeSubTab === 'recipes' ? 'none' : '1px solid var(--border)',
            background: activeSubTab === 'recipes' ? 'var(--accent)' : 'var(--surface)',
            color: activeSubTab === 'recipes' ? 'white' : 'var(--text-muted)',
            boxShadow: activeSubTab === 'recipes' ? '0 4px 15px rgba(244, 63, 94, 0.3)' : 'none',
          }}
        >
          Recettes
        </button>
        <button
          onClick={() => setActiveSubTab('rolls')}
          style={{
            padding: '0.5rem 1.25rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            fontSize: '0.875rem',
            cursor: 'pointer',
            border: activeSubTab === 'rolls' ? 'none' : '1px solid var(--border)',
            background: activeSubTab === 'rolls' ? 'var(--accent)' : 'var(--surface)',
            color: activeSubTab === 'rolls' ? 'white' : 'var(--text-muted)',
            boxShadow: activeSubTab === 'rolls' ? '0 4px 15px rgba(244, 63, 94, 0.3)' : 'none',
          }}
        >
          Rolls
        </button>
      </div>

      <div className="desktop-table-container" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Nom</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Catégorie</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Portions</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Coût / portion</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Prix conseillé</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecipes.map(recipe => {
              const totals = calculateRecipeTotals(recipe, ingredients, recipes);
              return (
                <tr key={recipe.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500, cursor: 'pointer' }} onClick={() => onSelectRecipe(recipe)}>
                    {recipe.name}
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{recipe.category}</td>
                  <td style={{ padding: '0.75rem' }}>{recipe.portions}</td>
                  <td style={{ padding: '0.75rem' }}>{totals.costPerPortion.toFixed(2)} €</td>
                  <td style={{ padding: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>{totals.recommendedPriceTTC.toFixed(2)} €</td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={e => { e.stopPropagation(); onDeleteRecipe(recipe.id, recipe.name, recipe.name.toLowerCase().includes('roll')); }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--danger)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline' }}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredRecipes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            {activeSubTab === 'recipes' ? 'Aucune recette trouvée.' : 'Aucun roll trouvé.'}
          </div>
        )}
      </div>

      <div className="mobile-card-container">
        {filteredRecipes.map(recipe => {
          const totals = calculateRecipeTotals(recipe, ingredients, recipes);
          return (
            <div
              key={recipe.id}
              onClick={() => onSelectRecipe(recipe)}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text)' }}>{recipe.name}</span>
                <span className="badge">{recipe.category}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                <div>Portions : <strong style={{ color: 'var(--text)' }}>{recipe.portions}</strong></div>
                <div>Coût/p. : <strong style={{ color: 'var(--text)' }}>{totals.costPerPortion.toFixed(2)} €</strong></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                <div>Prix conseillé : <strong style={{ color: 'var(--success)' }}>{totals.recommendedPriceTTC.toFixed(2)} €</strong></div>
                <button
                  onClick={e => { e.stopPropagation(); onDeleteRecipe(recipe.id, recipe.name, recipe.name.toLowerCase().includes('roll')); }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', padding: '0.25rem 0.5rem' }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          );
        })}
        {filteredRecipes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            {activeSubTab === 'recipes' ? 'Aucune recette trouvée.' : 'Aucun roll trouvé.'}
          </div>
        )}
      </div>
    </div>
  );
}
