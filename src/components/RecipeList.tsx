import { useState, useRef } from 'react';
import type { Ingredient, Recipe, SubCategory } from '../types';
import { calculateRecipeTotals } from '../utils/calculator';
import { Plus, Trash2, Edit3 } from 'lucide-react';

interface RecipeListProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  subCategories: SubCategory[];
  onAddRecipe: (rec: Omit<Recipe, 'id' | 'createdAt'>) => void;
  onDeleteRecipe: (id: string, name: string, isPlat: boolean) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  isLoading?: boolean;
}

export function RecipeList({
  recipes,
  ingredients,
  subCategories,
  onAddRecipe,
  onDeleteRecipe,
  onSelectRecipe,
  isLoading = false,
}: RecipeListProps) {
  const [newName, setNewName] = useState('');
  const [newSubCategoryId, setNewSubCategoryId] = useState(subCategories[0]?.id || '');
  const [newPortions, setNewPortions] = useState('1');
  const [newLaborCost, setNewLaborCost] = useState('');
  const [newWaste, setNewWaste] = useState('');
  const [newMargin, setNewMargin] = useState('');
  const [activeSubCategoryFilter, setActiveSubCategoryFilter] = useState<string>('all');
  const [actionMenuRecipeId, setActionMenuRecipeId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedSubCat = subCategories.find(sc => sc.id === newSubCategoryId);
    const category = selectedSubCat?.parentCategory || 'Plats';
    onAddRecipe({
      name: newName,
      category,
      subCategoryId: newSubCategoryId || undefined,
      subCategoryName: selectedSubCat?.name,
      portions: parseInt(newPortions) || 1,
      items: [],
      laborCost: parseFloat(newLaborCost) || 0,
      wastePercentage: parseFloat(newWaste) || 0,
      marginPercentage: parseFloat(newMargin) || 0,
    });
    setNewName('');
    setNewPortions('1');
    setNewLaborCost('');
    setNewWaste('');
    setNewMargin('');
    setShowForm(false);
  };

  // Strict relational filtering between recipe.subCategoryId and subCategories.id
  const filteredRecipes = recipes.filter(recipe => {
    if (activeSubCategoryFilter === 'all') return true;
    if (activeSubCategoryFilter === 'sub_bases') {
      return recipe.isSubRecipe === true || recipe.subCategoryId === 'sub_bases' || recipe.category === 'Recette' || recipe.category === 'Sauces' || recipe.category === 'Condiments';
    }
    return recipe.subCategoryId === activeSubCategoryFilter;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Gestion des Recettes & Plats</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setTimeout(() => nameInputRef.current?.focus(), 50);
          }}
          style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', boxShadow: '0 4px 15px rgba(244, 63, 94, 0.3)' }}
        >
          <Plus size={16} /> {showForm ? 'Fermer' : 'Nouvelle recette'}
        </button>
      </div>

      {/* Creation form */}
      {showForm && (
        <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem', background: 'var(--surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        <input
          ref={nameInputRef}
          placeholder="Nom de la recette / plat"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          required
        />
        <select
          value={newSubCategoryId}
          onChange={e => setNewSubCategoryId(e.target.value)}
          required
          style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.7rem', borderRadius: 'var(--radius-md)' }}
        >
          <option value="" disabled>Sélectionner sous-catégorie</option>
          {subCategories.map(subCat => (
            <option key={subCat.id} value={subCat.id}>{subCat.name}</option>
          ))}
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
        <button type="submit" style={{ gridColumn: '1 / -1', background: 'var(--accent-gradient)', border: 'none', color: 'white', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontWeight: 600, boxShadow: '0 4px 15px rgba(244, 63, 94, 0.3)' }}>
          Créer la recette
        </button>
      </form>
      )}

      {/* Horizontal Scrollable Sub-category Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '0.5rem' }} className="no-scrollbar">
        <button
          onClick={() => setActiveSubCategoryFilter('all')}
          style={{
            padding: '0.5rem 1.25rem',
            borderRadius: '9999px',
            fontWeight: 600,
            fontSize: '0.875rem',
            cursor: 'pointer',
            border: activeSubCategoryFilter === 'all' ? 'none' : '1px solid var(--border)',
            background: activeSubCategoryFilter === 'all' ? 'var(--accent)' : 'var(--surface)',
            color: activeSubCategoryFilter === 'all' ? 'white' : 'var(--text-muted)',
            boxShadow: activeSubCategoryFilter === 'all' ? '0 4px 15px rgba(244, 63, 94, 0.3)' : 'none',
            flexShrink: 0,
            transition: 'all 0.2s ease',
          }}
        >
          Toutes
        </button>
        {subCategories.map(subCat => {
          const isActive = activeSubCategoryFilter === subCat.id;
          return (
            <button
              key={subCat.id}
              onClick={() => setActiveSubCategoryFilter(subCat.id)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '9999px',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
                border: isActive ? 'none' : '1px solid var(--border)',
                background: isActive ? 'var(--accent)' : 'var(--surface)',
                color: isActive ? 'white' : 'var(--text-muted)',
                boxShadow: isActive ? '0 4px 15px rgba(244, 63, 94, 0.3)' : 'none',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              {subCat.name}
            </button>
          );
        })}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Chargement des recettes...
        </div>
      )}

      {/* Cards Grid */}
      {!isLoading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }} className="ingredients-grid">
          {filteredRecipes.map(recipe => {
            const totals = calculateRecipeTotals(recipe, ingredients, recipes);

            let pressTimer: ReturnType<typeof setTimeout>;
            const handleTouchStart = () => {
              pressTimer = setTimeout(() => {
                setActionMenuRecipeId(recipe.id);
              }, 500);
            };
            const handleTouchEnd = () => {
              clearTimeout(pressTimer);
            };

            return (
              <div
                key={recipe.id}
                onClick={() => onSelectRecipe(recipe)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleTouchStart}
                onMouseUp={handleTouchEnd}
                onMouseLeave={handleTouchEnd}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.3 }}>{recipe.name}</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Coût / portion :</span>
                      <strong style={{ color: 'var(--text)' }}>{totals.costPerPortion.toFixed(2)} €</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Prix conseillé :</span>
                      <strong style={{ color: 'var(--success)' }}>{totals.recommendedPriceTTC.toFixed(2)} €</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Portions :</span>
                      <strong style={{ color: 'var(--text)' }}>{recipe.portions}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Appui long pour actions</span>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onDeleteRecipe(recipe.id, recipe.name, recipe.category === 'Plats');
                    }}
                    style={{ background: 'transparent', border: 'none', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', padding: '0.2rem 0.4rem', textDecoration: 'underline' }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredRecipes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          Aucune recette trouvée dans cette sous-catégorie.
        </div>
      )}

      {/* Action Menu Modal for long press or quick actions */}
      {actionMenuRecipeId && (
        <div className="modal-overlay" onClick={() => setActionMenuRecipeId(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Actions sur la recette</h3>
            {(() => {
              const rec = recipes.find(r => r.id === actionMenuRecipeId);
              if (!rec) return null;
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    onClick={() => {
                      setActionMenuRecipeId(null);
                      onSelectRecipe(rec);
                    }}
                    style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  >
                    <Edit3 size={16} /> Ouvrir / Modifier la composition
                  </button>
                  <button
                    onClick={() => {
                      setActionMenuRecipeId(null);
                      onDeleteRecipe(rec.id, rec.name, rec.category === 'Plats');
                    }}
                    style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} /> Supprimer la recette
                  </button>
                  <button
                    onClick={() => setActionMenuRecipeId(null)}
                    style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '0.6rem', borderRadius: 'var(--radius-md)', marginTop: '0.5rem', cursor: 'pointer' }}
                  >
                    Annuler
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
