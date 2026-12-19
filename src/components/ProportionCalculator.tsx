import { useState, useMemo } from 'react';
import type { Ingredient, Recipe } from '../types';
import { calculateRecipeTotals, convertToStandardUnit, calculateSubRecipeTotalWeight } from '../utils/calculator';
import { Scale, Check, Printer, Layers } from 'lucide-react';

interface ProportionCalculatorProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  onUpdateRecipe: (recipe: Recipe) => void;
  initialRecipeId?: string;
}

export function ProportionCalculator({
  recipes,
  ingredients,
  onUpdateRecipe,
  initialRecipeId,
}: ProportionCalculatorProps) {
  const subRecipes = useMemo(() => {
    return recipes.filter(r => r.isSubRecipe || r.category === 'Recette');
  }, [recipes]);

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    initialRecipeId && recipes.some(r => r.id === initialRecipeId)
      ? initialRecipeId
      : subRecipes[0]?.id || recipes[0]?.id || ''
  );

  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId);

  // Anchor ingredient state
  const [anchorItemId, setAnchorItemId] = useState<string>(
    selectedRecipe && selectedRecipe.items.length > 0 ? selectedRecipe.items[0].id : ''
  );
  const [anchorQuantity, setAnchorQuantity] = useState<string>(
    selectedRecipe && selectedRecipe.items.length > 0 ? selectedRecipe.items[0].quantity.toString() : '100'
  );

  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // When recipe changes, reset anchor item to the first item
  const handleRecipeChange = (id: string) => {
    setSelectedRecipeId(id);
    const rec = recipes.find(r => r.id === id);
    if (rec && rec.items.length > 0) {
      setAnchorItemId(rec.items[0].id);
      setAnchorQuantity(rec.items[0].quantity.toString());
    } else {
      setAnchorItemId('');
      setAnchorQuantity('');
    }
    setAppliedSuccess(false);
  };

  // Base metrics & weights
  const baseMetrics = useMemo(() => {
    if (!selectedRecipe) return { totalWeight: 0, items: [] };

    let totalWeight = 0;
    const itemDetails = selectedRecipe.items.map(item => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      const sub = recipes.find(r => r.id === item.ingredientId);
      const std = convertToStandardUnit(item.quantity, item.unit);
      
      let itemWeight = 0;
      if (std.standardUnit === 'g' || std.standardUnit === 'ml') {
        itemWeight = std.amount;
      } else if (sub) {
        itemWeight = calculateSubRecipeTotalWeight(sub, ingredients) * item.quantity;
      } else {
        itemWeight = item.quantity * 50;
      }

      totalWeight += itemWeight;
      return {
        item,
        name: ing?.name || sub?.name || 'Ingrédient',
        itemWeight,
        stdUnit: std.standardUnit,
      };
    });

    return { totalWeight: totalWeight > 0 ? totalWeight : 1, items: itemDetails };
  }, [selectedRecipe, ingredients, recipes]);

  // Compute scale multiplier based on anchor ingredient
  const multiplier = useMemo(() => {
    if (!selectedRecipe) return 1;
    const targetQ = parseFloat(anchorQuantity);
    const anchorObj = selectedRecipe.items.find(i => i.id === anchorItemId);
    if (isNaN(targetQ) || !anchorObj || anchorObj.quantity <= 0) return 1;
    return targetQ / anchorObj.quantity;
  }, [selectedRecipe, anchorItemId, anchorQuantity]);

  if (!selectedRecipe) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>Aucune recette disponible pour le calcul de proportions.</p>
      </div>
    );
  }

  const anchorItemObj = selectedRecipe.items.find(i => i.id === anchorItemId);
  const anchorIng = anchorItemObj ? ingredients.find(i => i.id === anchorItemObj.ingredientId) : null;
  const anchorSub = anchorItemObj ? recipes.find(r => r.id === anchorItemObj.ingredientId) : null;

  const totals = calculateRecipeTotals(selectedRecipe, ingredients, recipes);
  const scaledTotals = {
    ingredientsCost: totals.ingredientsCost * multiplier,
    totalCost: totals.totalCost * multiplier,
    costPerPortion: totals.costPerPortion,
    recommendedPriceTTC: totals.recommendedPriceTTC * multiplier,
  };

  const handleApplyToRecipe = () => {
    const newPortions = Math.round(selectedRecipe.portions * multiplier);
    const updatedItems = selectedRecipe.items.map(item => ({
      ...item,
      quantity: Number((item.quantity * multiplier).toFixed(2)),
    }));

    onUpdateRecipe({
      ...selectedRecipe,
      portions: newPortions > 0 ? newPortions : 1,
      items: updatedItems,
    });

    setAppliedSuccess(true);
    setTimeout(() => setAppliedSuccess(false), 3000);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scale size={22} color="var(--accent)" /> Outil de Calcul de Proportions par Ingrédient Ancre
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Ajustez la quantité d'un ingrédient clé que vous avez en stock, et la recette entière s'adapte automatiquement.
          </p>
        </div>

        {/* Recipe Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Recette :</label>
          <select
            value={selectedRecipeId}
            onChange={e => handleRecipeChange(e.target.value)}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontWeight: 600 }}
          >
            {subRecipes.map(r => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.portions} {r.portions > 1 ? 'portions' : 'portion'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Anchor Ingredient Control Panel */}
      <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--surface)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', fontWeight: 600, fontSize: '0.95rem' }}>
            <Layers size={18} /> Ingrédient de référence (Ancre)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                Choisir l'ingrédient à fixer :
              </label>
              <select
                value={anchorItemId}
                onChange={e => {
                  setAnchorItemId(e.target.value);
                  const found = selectedRecipe.items.find(i => i.id === e.target.value);
                  if (found) setAnchorQuantity(found.quantity.toString());
                }}
                style={{ width: '100%', background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.6rem 0.8rem', borderRadius: '0.5rem', fontWeight: 500 }}
              >
                {selectedRecipe.items.map(item => {
                  const ing = ingredients.find(i => i.id === item.ingredientId);
                  const sub = recipes.find(r => r.id === item.ingredientId);
                  return (
                    <option key={item.id} value={item.id}>
                      {ing?.name || sub?.name || 'Ingrédient'} (Base : {item.quantity} {item.unit})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                Nouvelle quantité disponible / souhaitée :
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={anchorQuantity}
                  onChange={e => setAnchorQuantity(e.target.value)}
                  style={{ flex: 1, fontWeight: 600, fontSize: '1rem' }}
                />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {anchorItemObj?.unit}
                </span>
              </div>
            </div>

            <div style={{ background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '0.75rem 1rem', borderRadius: '0.5rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Coefficient multiplicateur :</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)' }}>×{multiplier.toFixed(3)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                ({anchorIng?.name || anchorSub?.name} : {anchorItemObj?.quantity} {anchorItemObj?.unit} → {anchorQuantity} {anchorItemObj?.unit})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scaled Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Coût Ingrédients (Lot)</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{scaledTotals.ingredientsCost.toFixed(2)} €</div>
        </div>
        <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Coût Total (Lot)</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{scaledTotals.totalCost.toFixed(2)} €</div>
        </div>
        <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Portions Estimées</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{Math.round(selectedRecipe.portions * multiplier)} parts</div>
        </div>
        <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Prix Vente TTC Conseillé</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--success)' }}>{scaledTotals.recommendedPriceTTC.toFixed(2)} €</div>
        </div>
      </div>

      {/* Composition Table with Scaled Proportions */}
      <div className="card" style={{ padding: '0', overflow: 'hidden', marginBottom: '1.5rem' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Composition proportionnelle recalculée ({selectedRecipe.items.length} éléments)</h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Basé sur {anchorIng?.name || anchorSub?.name || 'l\'ingrédient ancre'}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Ingrédient / Sous-recette</th>
                <th style={{ padding: '0.75rem 1rem' }}>Qté Base</th>
                <th style={{ padding: '0.75rem 1rem' }}>Qté Recalculée (Lot)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Proportion (%)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Coût Estimé</th>
              </tr>
            </thead>
            <tbody>
              {selectedRecipe.items.map((item, index) => {
                const detail = baseMetrics.items[index];
                const scaledQty = item.quantity * multiplier;
                const percentage = baseMetrics.totalWeight > 0 ? (detail.itemWeight / baseMetrics.totalWeight) * 100 : 0;
                
                const ing = ingredients.find(i => i.id === item.ingredientId);
                const sub = recipes.find(r => r.id === item.ingredientId);
                const itemCost = ing
                  ? scaledQty * (ing.purchasePrice / ing.purchaseQuantity)
                  : sub
                  ? calculateRecipeTotals(sub, ingredients, recipes).totalCost *
                    (scaledQty / calculateSubRecipeTotalWeight(sub, ingredients))
                  : 0;

                const isAnchor = item.id === anchorItemId;

                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border)', background: isAnchor ? 'rgba(244, 63, 94, 0.04)' : 'transparent' }}>
                    <td style={{ padding: '1rem', fontWeight: isAnchor ? 700 : 500 }}>
                      {detail.name}
                      {sub && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: '0.3rem' }}>(sous-recette)</span>}
                      {isAnchor && <span className="badge" style={{ marginLeft: '0.5rem', fontSize: '0.65rem' }}>Ancre</span>}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                      {item.quantity} {item.unit}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--accent)' }}>
                      {scaledQty >= 10 ? scaledQty.toFixed(1) : scaledQty.toFixed(2)} {item.unit}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, background: 'var(--surface-hover)', height: '6px', borderRadius: '3px', overflow: 'hidden', maxWidth: '100px' }}>
                          <div style={{ width: `${Math.min(percentage, 100)}%`, background: 'var(--accent)', height: '100%', borderRadius: '3px' }}></div>
                        </div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', minWidth: '45px' }}>{percentage.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{itemCost.toFixed(2)} €</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
        {appliedSuccess && (
          <span style={{ color: 'var(--success)', fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Check size={16} /> Recette mise à jour avec succès !
          </span>
        )}

        <button
          onClick={() => window.print()}
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.75rem 1.25rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        >
          <Printer size={16} /> Imprimer la feuille de lot
        </button>

        <button
          onClick={handleApplyToRecipe}
          style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        >
          <Check size={16} /> Appliquer ces proportions à la recette
        </button>
      </div>
    </div>
  );
}
