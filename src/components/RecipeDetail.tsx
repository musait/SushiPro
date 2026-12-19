import { useState, useRef, useEffect } from 'react';
import type { Ingredient, Recipe, Unit } from '../types';
import { calculateRecipeTotals, calculateSubRecipeTotalWeight, calculateRecipeItemCost } from '../utils/calculator';
import { ArrowLeft, Edit2, Search, Plus, Scale } from 'lucide-react';

interface RecipeDetailProps {
  recipe: Recipe;
  ingredients: Ingredient[];
  recipes: Recipe[];
  onBack: () => void;
  onUpdateRecipe: (rec: Recipe) => void;
  onDeleteRecipe: (id: string, name: string, isRoll: boolean) => void;
  onAddIngredient: (newIng: Omit<Ingredient, 'id'>) => Ingredient;
  onUpdateIngredient?: (updated: Ingredient) => void;
  onSelectSubRecipe: (subRecipe: Recipe) => void;
  onOpenProportions?: () => void;
}

export function RecipeDetail({
  recipe,
  ingredients,
  recipes,
  onBack,
  onUpdateRecipe,
  onDeleteRecipe,
  onAddIngredient,
  onSelectSubRecipe,
  onOpenProportions,
}: RecipeDetailProps) {
  const totals = calculateRecipeTotals(recipe, ingredients, recipes);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(recipe.name);
  const [editCategory, setEditCategory] = useState(recipe.category);
  const [editPortions, setEditPortions] = useState(recipe.portions.toString());
  const [editLaborCost, setEditLaborCost] = useState(recipe.laborCost.toString());
  const [editWaste, setEditWaste] = useState(recipe.wastePercentage.toString());
  const [editMargin, setEditMargin] = useState(recipe.marginPercentage.toString());

  // Add ingredient search & creation on the fly state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [addQuantity, setAddQuantity] = useState('');
  const [addUnit, setAddUnit] = useState<Unit>('g');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [itemFilter, setItemFilter] = useState<'all' | 'ingredient' | 'subRecipe'>('all');

  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newCategory, setNewCategory] = useState('Épicerie');
  const [newPrice, setNewPrice] = useState('');
  const [newPurchaseQty, setNewPurchaseQty] = useState('1');
  const [newPurchaseUnit, setNewPurchaseUnit] = useState<Unit>('kg');

  // Edit item in recipe composition state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editItemQty, setEditItemQty] = useState('');
  const [editItemUnit, setEditItemUnit] = useState<Unit>('g');

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredIngredients = (itemFilter === 'all' || itemFilter === 'ingredient')
    ? ingredients.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
  const filteredSubRecipes = (itemFilter === 'all' || itemFilter === 'subRecipe')
    ? recipes.filter(r => r.id !== recipe.id && (r.isSubRecipe || r.category === 'Recette') && r.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const exactMatchExists = [...ingredients, ...recipes.filter(r => r.id !== recipe.id && (r.isSubRecipe || r.category === 'Recette'))].some(
    item => item.name.toLowerCase() === searchQuery.trim().toLowerCase()
  );

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    let targetId = selectedId;
    let isSubRecipeTarget = false;

    if (isCreatingNew) {
      if (!searchQuery.trim()) return;
      const created = onAddIngredient({
        name: searchQuery.trim(),
        category: newCategory.trim() || 'Épicerie',
        unit: newPurchaseUnit,
        purchasePrice: parseFloat(newPrice) || 0,
        purchaseQuantity: parseFloat(newPurchaseQty) || 1,
      });
      targetId = created.id;
      isSubRecipeTarget = false;
    } else {
      isSubRecipeTarget = recipes.some(r => r.id === targetId);
    }

    if (!targetId) return;
    const qty = parseFloat(addQuantity);
    if (isNaN(qty) || qty <= 0) return;

    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      ...(isSubRecipeTarget ? { subRecipeId: targetId } : { ingredientId: targetId }),
      quantity: qty,
      unit: addUnit,
    };

    onUpdateRecipe({
      ...recipe,
      items: [...recipe.items, newItem],
    });

    setSearchQuery('');
    setSelectedId('');
    setAddQuantity('');
    setIsCreatingNew(false);
    setNewPrice('');
  };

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
          {onOpenProportions && (
            <button
              onClick={onOpenProportions}
              style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--accent)', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
            >
              <Scale size={16} /> Calcul proportions
            </button>
          )}
          <button
            onClick={() => setEditing(!editing)}
            style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.875rem' }}
          >
            {editing ? 'Annuler' : (<><Edit2 size={16} /> Modifier</>)}
          </button>
          <button
            onClick={() => onDeleteRecipe(recipe.id, recipe.name, recipe.name.toLowerCase().includes('roll'))}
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
          <select
            value={editCategory}
            onChange={e => setEditCategory(e.target.value)}
            required
            style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}
          >
            {['Entrée', 'Plats', 'Dessert', 'Recette', 'Sauces', 'Condiments'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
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
              const ingredient = item.ingredientId ? ingredients.find(i => i.id === item.ingredientId) : undefined;
              const subRecipe = recipes.find(r => r.id === item.subRecipeId) || (item.ingredientId ? recipes.find(r => r.id === item.ingredientId) : undefined);
              const itemCost = item.subRecipeId || subRecipe
                ? (() => {
                    const sr = subRecipe || recipes.find(r => r.id === item.subRecipeId);
                    if (!sr) return 0;
                    const subTotals = calculateRecipeTotals(sr, ingredients, recipes);
                    const subWeight = calculateSubRecipeTotalWeight(sr, ingredients, recipes);
                    return subWeight > 0 ? subTotals.totalCost * (item.quantity / subWeight) : 0;
                  })()
                : ingredient
                ? calculateRecipeItemCost(item.quantity, item.unit, ingredient)
                : 0;
              const isEditingItem = editingItemId === item.id;

              if (isEditingItem) {
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                      {ingredient?.name || subRecipe?.name || 'Inconnu'}
                      {subRecipe && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: '0.25rem' }}>(sous-recette)</span>}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <input
                        type="number"
                        step="any"
                        value={editItemQty}
                        onChange={e => setEditItemQty(e.target.value)}
                        style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', width: '80px', fontSize: '0.875rem' }}
                        autoFocus
                      />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select
                        value={editItemUnit}
                        onChange={e => setEditItemUnit(e.target.value as Unit)}
                        style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                      >
                        <option value="g">g</option>
                        <option value="kg">kg</option>
                        <option value="ml">ml</option>
                        <option value="L">L</option>
                        <option value="pièce">pièce</option>
                        <option value="feuille">feuille</option>
                        <option value="c.à.s">c.à.s</option>
                        <option value="c.à.c">c.à.c</option>
                        <option value="portion">portion</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{itemCost.toFixed(2)} €</td>
                    <td style={{ padding: '0.75rem' }}>
                      <button
                        onClick={() => {
                          const qty = parseFloat(editItemQty);
                          if (isNaN(qty) || qty <= 0) return;
                          onUpdateRecipe({
                            ...recipe,
                            items: recipe.items.map(i => i.id === item.id ? { ...i, quantity: qty, unit: editItemUnit } : i),
                          });
                          setEditingItemId(null);
                        }}
                        style={{ background: 'var(--success)', border: 'none', color: '#0f0f0f', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', marginRight: '0.25rem', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Enregistrer
                      </button>
                      <button
                        onClick={() => setEditingItemId(null)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        Annuler
                      </button>
                    </td>
                  </tr>
                );
              }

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
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline', cursor: 'pointer' }}
                    >
                      {subRecipe ? 'Voir détail' : ''}
                    </button>
                    <button
                      onClick={() => {
                        setEditingItemId(item.id);
                        setEditItemQty(item.quantity.toString());
                        setEditItemUnit(item.unit);
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: subRecipe ? '0.5rem' : '0' }}
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => {
                        onUpdateRecipe({
                          ...recipe,
                          items: recipe.items.filter(i => i.id !== item.id),
                        });
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--danger)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: '0.5rem' }}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
        <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Ajouter un ingrédient ou une sous-recette</h3>
        <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 90px', gap: '0.75rem', alignItems: 'center' }}>
            {/* Search / Select Ingredient Input with Autocomplete Dropdown */}
            <div style={{ position: 'relative' }} ref={searchContainerRef}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0 0.5rem' }}>
                <Search size={16} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Rechercher ou créer un ingrédient..."
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setSelectedId('');
                    setIsCreatingNew(false);
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text)', padding: '0.5rem 0', width: '100%', outline: 'none' }}
                />
              </div>

              {isDropdownOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0.5rem', boxShadow: '0 10px 25px rgba(0,0,0,0.3)', zIndex: 50, maxHeight: '250px', overflowY: 'auto' }}>
                  {/* Filter Header inside dropdown */}
                  <div style={{ display: 'flex', gap: '0.4rem', padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemFilter('all');
                      }}
                      style={{
                        background: itemFilter === 'all' ? 'var(--accent)' : 'var(--surface)',
                        color: itemFilter === 'all' ? 'white' : 'var(--text-muted)',
                        border: '1px solid var(--border)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '0.375rem',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Tous
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemFilter('ingredient');
                      }}
                      style={{
                        background: itemFilter === 'ingredient' ? 'var(--accent)' : 'var(--surface)',
                        color: itemFilter === 'ingredient' ? 'white' : 'var(--text-muted)',
                        border: '1px solid var(--border)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '0.375rem',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Ingrédients
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemFilter('subRecipe');
                      }}
                      style={{
                        background: itemFilter === 'subRecipe' ? 'var(--accent)' : 'var(--surface)',
                        color: itemFilter === 'subRecipe' ? 'white' : 'var(--text-muted)',
                        border: '1px solid var(--border)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '0.375rem',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Sous-recettes
                    </button>
                  </div>
                  {filteredIngredients.length > 0 && (
                    <div style={{ padding: '0.25rem 0' }}>
                      <div style={{ padding: '0.25rem 0.75rem', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>INGRÉDIENTS</div>
                      {filteredIngredients.map(ing => (
                        <div
                          key={ing.id}
                          onClick={() => {
                            setSelectedId(ing.id);
                            setSearchQuery(ing.name);
                            setIsCreatingNew(false);
                            setIsDropdownOpen(false);
                          }}
                          style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', fontSize: '0.875rem' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-hover)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          {ing.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({ing.category})</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {filteredSubRecipes.length > 0 && (
                    <div style={{ padding: '0.25rem 0', borderTop: filteredIngredients.length > 0 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ padding: '0.25rem 0.75rem', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>SOUS-RECETTES</div>
                      {filteredSubRecipes.map(sub => (
                        <div
                          key={sub.id}
                          onClick={() => {
                            setSelectedId(sub.id);
                            setSearchQuery(sub.name);
                            setIsCreatingNew(false);
                            setIsDropdownOpen(false);
                          }}
                          style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', fontSize: '0.875rem' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-hover)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          {sub.name} <span style={{ color: 'var(--accent)', fontSize: '0.75rem' }}>(sous-recette)</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchQuery.trim() && !exactMatchExists && (
                    <div
                      onClick={() => {
                        setIsCreatingNew(true);
                        setSelectedId('');
                        setIsDropdownOpen(false);
                      }}
                      style={{ padding: '0.75rem', cursor: 'pointer', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border)' }}
                    >
                      <Plus size={16} /> Créer l'ingrédient &laquo; {searchQuery.trim()} &raquo; à la volée
                    </div>
                  )}

                  {filteredIngredients.length === 0 && filteredSubRecipes.length === 0 && !searchQuery.trim() && (
                    <div style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
                      Tapez le nom d'un ingrédient...
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quantity */}
            <input
              type="number"
              step="any"
              placeholder="Qté"
              value={addQuantity}
              onChange={e => setAddQuantity(e.target.value)}
              required
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', width: '100%', outline: 'none', fontSize: '0.9rem' }}
            />

            {/* Unit */}
            <select
              value={addUnit}
              onChange={e => setAddUnit(e.target.value as Unit)}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.5rem', borderRadius: '0.5rem', width: '100%', outline: 'none', fontSize: '0.9rem' }}
            >
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="ml">ml</option>
              <option value="L">L</option>
              <option value="pièce">pièce</option>
              <option value="feuille">feuille</option>
              <option value="c.à.s">c.à.s</option>
              <option value="c.à.c">c.à.c</option>
              <option value="portion">portion</option>
            </select>
          </div>

          {/* On-the-fly creation extra fields */}
          {isCreatingNew && (
            <div style={{ background: 'var(--surface)', border: '1px dashed var(--accent)', padding: '1rem', borderRadius: '0.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', animation: 'fadeIn 0.2s ease-in-out' }}>
              <div style={{ gridColumn: '1 / -1', fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)' }}>
                ✨ Nouvel ingrédient à créer : &laquo; {searchQuery.trim()} &raquo;
              </div>
              <input
                type="text"
                placeholder="Catégorie (ex: Épicerie)"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                required
                style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}
              />
              <input
                type="number"
                step="any"
                placeholder="Prix d'achat (€)"
                value={newPrice}
                onChange={e => setNewPrice(e.target.value)}
                required
                style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}
              />
              <input
                type="number"
                step="any"
                placeholder="Qté d'achat"
                value={newPurchaseQty}
                onChange={e => setNewPurchaseQty(e.target.value)}
                required
                style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}
              />
              <select
                value={newPurchaseUnit}
                onChange={e => setNewPurchaseUnit(e.target.value as Unit)}
                style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.5rem' }}
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="pièce">pièce</option>
                <option value="feuille">feuille</option>
                <option value="c.à.s">c.à.s</option>
                <option value="c.à.c">c.à.c</option>
                <option value="portion">portion</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer' }}
          >
            {isCreatingNew ? 'Créer l\'ingrédient & Ajouter à la recette' : 'Ajouter à la recette'}
          </button>
        </form>
      </div>
    </div>
  );
}
