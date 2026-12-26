import { useState, useMemo } from 'react';
import type { Ingredient, Recipe } from '../types';
import { calculateRecipeTotals, convertToStandardUnit, calculateSubRecipeTotalWeight } from '../utils/calculator';
import { Scale, Check, Printer, Layers, Search, X, ArrowLeft } from 'lucide-react';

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
  // --- Desktop State ---
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    initialRecipeId && recipes.some(r => r.id === initialRecipeId)
      ? initialRecipeId
      : recipes[0]?.id || ''
  );

  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId);

  const [anchorItemId, setAnchorItemId] = useState<string>(
    selectedRecipe && selectedRecipe.items.length > 0 ? selectedRecipe.items[0].id : ''
  );
  const [anchorQuantity, setAnchorQuantity] = useState<string>(
    selectedRecipe && selectedRecipe.items.length > 0 ? selectedRecipe.items[0].quantity.toString() : '100'
  );

  const [appliedSuccess, setAppliedSuccess] = useState(false);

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

  // Base metrics & weights for desktop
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

  const multiplier = useMemo(() => {
    if (!selectedRecipe) return 1;
    const targetQ = parseFloat(anchorQuantity);
    const anchorObj = selectedRecipe.items.find(i => i.id === anchorItemId);
    if (isNaN(targetQ) || !anchorObj || anchorObj.quantity <= 0) return 1;
    return targetQ / anchorObj.quantity;
  }, [selectedRecipe, anchorItemId, anchorQuantity]);

  const anchorItemObj = selectedRecipe ? selectedRecipe.items.find(i => i.id === anchorItemId) : null;
  const anchorIng = anchorItemObj ? ingredients.find(i => i.id === anchorItemObj.ingredientId) : null;
  const anchorSub = anchorItemObj ? recipes.find(r => r.id === anchorItemObj.ingredientId) : null;

  const totals = selectedRecipe ? calculateRecipeTotals(selectedRecipe, ingredients, recipes) : { ingredientsCost: 0, totalCost: 0, costPerPortion: 0, recommendedPriceTTC: 0 };
  const scaledTotals = {
    ingredientsCost: totals.ingredientsCost * multiplier,
    totalCost: totals.totalCost * multiplier,
    costPerPortion: totals.costPerPortion,
    recommendedPriceTTC: totals.recommendedPriceTTC * multiplier,
  };

  const handleApplyToRecipe = () => {
    if (!selectedRecipe) return;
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


  // --- Mobile State Machine (3 steps) ---
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3>(1);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [mobileSelectedRecipeId, setMobileSelectedRecipeId] = useState<string | null>(
    initialRecipeId && recipes.some(r => r.id === initialRecipeId)
      ? initialRecipeId
      : recipes[0]?.id || null
  );
  const [mobileAnchorItemId, setMobileAnchorItemId] = useState<string | null>(() => {
    const rec = initialRecipeId ? recipes.find(r => r.id === initialRecipeId) : recipes[0];
    return rec && rec.items.length > 0 ? rec.items[0].id : null;
  });
  const [mobileAnchorQuantity, setMobileAnchorQuantity] = useState<string>(() => {
    const rec = initialRecipeId ? recipes.find(r => r.id === initialRecipeId) : recipes[0];
    return rec && rec.items.length > 0 ? rec.items[0].quantity.toString() : '';
  });

  const mobileSelectedRecipe = recipes.find(r => r.id === mobileSelectedRecipeId);

  // Filter recipes for Mobile Step 1 (case-insensitive and accent-insensitive)
  const normalizedQuery = mobileSearchQuery.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const mobileFilteredRecipes = recipes.filter(r =>
    r.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(normalizedQuery)
  );

  const handleMobileSelectRecipe = (r: Recipe) => {
    setMobileSelectedRecipeId(r.id);
    if (r.items.length > 0) {
      setMobileAnchorItemId(r.items[0].id);
      setMobileAnchorQuantity(r.items[0].quantity.toString());
    } else {
      setMobileAnchorItemId(null);
      setMobileAnchorQuantity('');
    }
    setMobileStep(2);
  };

  const mobileAnchorItemObj = mobileSelectedRecipe?.items.find(i => i.id === mobileAnchorItemId);
  const mobileAnchorIng = mobileAnchorItemObj ? ingredients.find(i => i.id === mobileAnchorItemObj.ingredientId) : null;
  const mobileAnchorSub = mobileAnchorItemObj ? recipes.find(r => r.id === mobileAnchorItemObj.ingredientId) : null;

  const parsedMobileAnchorQty = parseFloat(mobileAnchorQuantity.replace(',', '.'));
  const isMobileQtyValid = !isNaN(parsedMobileAnchorQty) && parsedMobileAnchorQty > 0;

  const mobileFactor = mobileAnchorItemObj && mobileAnchorItemObj.quantity > 0
    ? parsedMobileAnchorQty / mobileAnchorItemObj.quantity
    : 1;


  return (
    <div>
      {/* ================= DESKTOP VIEW (.desktop-proportion-view) ================= */}
      <div className="desktop-proportion-view">
        {!selectedRecipe ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>Aucune recette disponible pour le calcul de proportions.</p>
          </div>
        ) : (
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
                  {recipes.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name}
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
        )}
      </div>


      {/* ================= MOBILE VIEW (.mobile-proportion-view) ================= */}
      <div className="mobile-proportion-view">
        {/* STEP 1: Recipe Selection */}
        {mobileStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <Scale size={22} color="var(--accent)" /> Calcul de Proportions
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sélectionnez une recette pour commencer</p>
            </div>

            {/* Search Bar */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={20} style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Rechercher une recette..."
                value={mobileSearchQuery}
                onChange={e => setMobileSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '48px',
                  paddingLeft: '2.75rem',
                  paddingRight: '2.5rem',
                  paddingTop: '0.75rem',
                  paddingBottom: '0.75rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.75rem',
                  color: 'var(--text)',
                  fontSize: '1rem',
                  outline: 'none',
                }}
              />
              {mobileSearchQuery && (
                <button
                  onClick={() => setMobileSearchQuery('')}
                  style={{ position: 'absolute', right: '0.75rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                >
                  <X size={20} />
                </button>
              )}
            </div>

            {/* Recipe List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {mobileFilteredRecipes.length === 0 ? (
                <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Aucune recette trouvée
                </div>
              ) : (
                mobileFilteredRecipes.map(r => (
                  <button
                    key={r.id}
                    onClick={() => handleMobileSelectRecipe(r)}
                    style={{
                      width: '100%',
                      minHeight: '56px',
                      padding: '1rem',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>{r.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {r.category} • {r.portions} portions ({r.items.length} ingrédients)
                      </div>
                    </div>
                    <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.25rem' }}>→</div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Anchor Ingredient & Quantity */}
        {mobileStep === 2 && mobileSelectedRecipe && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Header with Back button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                onClick={() => setMobileStep(1)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.75rem',
                  padding: '0.6rem',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Étape 2 / 3</div>
                <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)' }}>{mobileSelectedRecipe.name}</div>
              </div>
            </div>

            <div className="card" style={{ background: 'var(--surface)', padding: '1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={18} color="var(--accent)" /> Choisissez l'ingrédient ancre (référence)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Cet ingrédient servira de base pour redimensionner toute la recette.
              </div>

              {/* List of anchor candidate items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
                {mobileSelectedRecipe.items.map(item => {
                  const ing = ingredients.find(i => i.id === item.ingredientId);
                  const sub = recipes.find(r => r.id === item.ingredientId);
                  const isSelected = item.id === mobileAnchorItemId;
                  const itemName = ing?.name || sub?.name || 'Ingrédient';

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setMobileAnchorItemId(item.id);
                        setMobileAnchorQuantity(item.quantity.toString());
                      }}
                      style={{
                        width: '100%',
                        minHeight: '52px',
                        padding: '0.85rem 1rem',
                        borderRadius: '0.75rem',
                        border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                        background: isSelected ? 'rgba(244, 63, 94, 0.08)' : 'var(--background)',
                        color: 'var(--text)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontWeight: isSelected ? 600 : 500,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: isSelected ? '2px solid var(--accent)' : '2px solid var(--text-muted)',
                          background: isSelected ? 'var(--accent)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          {isSelected && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white' }} />}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.9rem' }}>{itemName}</div>
                          {sub && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>(sous-recette)</span>}
                        </div>
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)' }}>
                        {item.quantity} {item.unit}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Input Card */}
            {mobileAnchorItemObj && (
              <div className="card" style={{ background: 'var(--surface)', padding: '1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>
                  Nouvelle quantité pour <span style={{ color: 'var(--accent)' }}>{mobileAnchorIng?.name || mobileAnchorSub?.name}</span> :
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex : 3,5"
                    value={mobileAnchorQuantity}
                    onChange={e => setMobileAnchorQuantity(e.target.value)}
                    style={{
                      flex: 1,
                      minHeight: '52px',
                      padding: '0.75rem 1rem',
                      background: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '0.75rem',
                      color: 'var(--text)',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      textAlign: 'center',
                      outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '55px' }}>
                    {mobileAnchorItemObj.unit}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  Quantité d'origine : {mobileAnchorItemObj.quantity} {mobileAnchorItemObj.unit}
                </div>
              </div>
            )}

            {/* Calculate Button */}
            <button
              disabled={!isMobileQtyValid}
              onClick={() => setMobileStep(3)}
              style={{
                width: '100%',
                minHeight: '52px',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '1rem',
                border: 'none',
                background: isMobileQtyValid ? 'var(--accent)' : 'var(--surface-hover)',
                color: isMobileQtyValid ? 'white' : 'var(--text-muted)',
                cursor: isMobileQtyValid ? 'pointer' : 'not-allowed',
                opacity: isMobileQtyValid ? 1 : 0.6,
                boxShadow: isMobileQtyValid ? '0 4px 12px rgba(244, 63, 94, 0.3)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              Calculer les proportions →
            </button>
          </div>
        )}

        {/* STEP 3: Raw Result */}
        {mobileStep === 3 && mobileSelectedRecipe && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Header with Recipe Name & Base reminder */}
            <div className="card" style={{ background: 'var(--surface)', padding: '1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Résultat du calcul</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Facteur : ×{mobileFactor.toFixed(2)}</span>
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)' }}>{mobileSelectedRecipe.name}</h2>
              {mobileAnchorItemObj && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)' }}></span>
                  Base : {mobileAnchorQuantity.replace('.', ',')} {mobileAnchorItemObj.unit} de {mobileAnchorIng?.name || mobileAnchorSub?.name}
                </div>
              )}
            </div>

            {/* Ingredients Scaled List (Ultra-readable, no cost/prices) */}
            <div className="card" style={{ padding: '0', borderRadius: '0.75rem', border: '1px solid var(--border)', overflow: 'hidden', background: 'var(--surface)' }}>
              <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)', background: 'var(--background)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Composition ({mobileSelectedRecipe.items.length} éléments)
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {mobileSelectedRecipe.items.map(item => {
                  const ing = ingredients.find(i => i.id === item.ingredientId);
                  const sub = recipes.find(r => r.id === item.ingredientId);
                  const scaledQty = item.quantity * mobileFactor;
                  const formattedQty = Number(scaledQty.toFixed(3)).toString().replace('.', ',');
                  const isAnchor = item.id === mobileAnchorItemId;
                  const itemName = ing?.name || sub?.name || 'Ingrédient';

                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--border)',
                        background: isAnchor ? 'rgba(244, 63, 94, 0.08)' : 'transparent',
                        borderLeft: isAnchor ? '4px solid var(--accent)' : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <span style={{ fontSize: '1rem', fontWeight: isAnchor ? 700 : 500, color: isAnchor ? 'var(--text)' : 'var(--text)' }}>
                          {itemName}
                        </span>
                        {sub && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Sous-recette</span>}
                        {isAnchor && <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase' }}>⭐ Ingrédient ancre</span>}
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>
                          {formattedQty} {item.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons at bottom (above nav bar) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                onClick={() => setMobileStep(2)}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  background: 'var(--surface-hover)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  borderRadius: '0.75rem',
                  fontWeight: 600,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Modifier la quantité
              </button>

              <button
                onClick={() => {
                  setMobileStep(1);
                  setMobileSearchQuery('');
                  setMobileSelectedRecipeId(recipes[0]?.id || null);
                  if (recipes[0]?.items.length > 0) {
                    setMobileAnchorItemId(recipes[0].items[0].id);
                    setMobileAnchorQuantity(recipes[0].items[0].quantity.toString());
                  } else {
                    setMobileAnchorItemId(null);
                    setMobileAnchorQuantity('');
                  }
                }}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  background: 'var(--accent)',
                  border: 'none',
                  color: 'white',
                  borderRadius: '0.75rem',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(244, 63, 94, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Nouvelle recette
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
