import { useState, useRef } from 'react';
import type { Ingredient, Unit } from '../types';
import { InvoiceScanner } from './InvoiceScanner';
import { Scan } from 'lucide-react';

interface IngredientManagerProps {
  ingredients: Ingredient[];
  categories?: string[];
  onAddIngredient: (ing: Omit<Ingredient, 'id'>) => void;
  onAddMultipleIngredients?: (newIngs: Omit<Ingredient, 'id'>[]) => void;
  onUpdateIngredient: (ing: Ingredient) => void;
  onDeleteIngredient: (id: string, name: string, isFish: boolean) => void;
}

export function IngredientManager({
  ingredients,
  categories: propCategories,
  onAddIngredient,
  onAddMultipleIngredients,
  onUpdateIngredient,
  onDeleteIngredient,
}: IngredientManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editUnit, setEditUnit] = useState<'g' | 'kg' | 'ml' | 'L' | 'pièce' | 'feuille' | 'c.à.s' | 'c.à.c' | 'portion'>('g');
  const [editPrice, setEditPrice] = useState('');
  const [editQty, setEditQty] = useState('');

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Épicerie');
  const [newUnit, setNewUnit] = useState<'g' | 'kg' | 'ml' | 'L' | 'pièce' | 'feuille' | 'c.à.s' | 'c.à.c' | 'portion'>('g');
  const [newPrice, setNewPrice] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newSupplier, setNewSupplier] = useState('');

  const [showScanner, setShowScanner] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const units: { value: Unit; label: string }[] = [
    { value: 'g', label: 'g' },
    { value: 'kg', label: 'kg' },
    { value: 'ml', label: 'ml' },
    { value: 'L', label: 'L' },
    { value: 'pièce', label: 'pièce' },
    { value: 'feuille', label: 'feuille' },
    { value: 'c.à.s', label: 'c.à.s' },
    { value: 'c.à.c', label: 'c.à.c' },
    { value: 'portion', label: 'portion' },
  ];

  const categories = propCategories && propCategories.length > 0 ? propCategories : ['Épicerie', 'Poisson', 'Fruits & Légumes'];

  const handleSaveEdit = () => {
    const ing = ingredients.find(i => i.id === editingId);
    if (!ing) return;
    onUpdateIngredient({
      ...ing,
      name: editName,
      category: editCategory,
      unit: editUnit,
      purchasePrice: parseFloat(editPrice) || 0,
      purchaseQuantity: parseFloat(editQty) || 0,
    });
    setEditingId(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddIngredient({
      name: newName,
      category: newCategory,
      unit: newUnit,
      purchasePrice: parseFloat(newPrice) || 0,
      purchaseQuantity: parseFloat(newQty) || 0,
      supplier: newSupplier || undefined,
    });
    setNewName('');
    setNewCategory('Épicerie');
    setNewUnit('g');
    setNewPrice('');
    setNewQty('');
    setNewSupplier('');
  };

  const handleAddMultiple = (newIngs: Omit<Ingredient, 'id'>[]) => {
    if (onAddMultipleIngredients) {
      onAddMultipleIngredients(newIngs);
    } else {
      newIngs.forEach(ing => onAddIngredient(ing));
    }
  };

  const handleStart = (id: string) => {
    if (editingId) return;
    pressTimerRef.current = setTimeout(() => {
      setActionMenuId(id);
    }, 500); // 500ms long press
  };

  const handleEnd = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.125rem', margin: 0 }}>Ingrédients & Poissons</h2>
        <button
          onClick={() => setShowScanner(!showScanner)}
          style={{ background: showScanner ? 'var(--surface-hover)' : 'var(--accent-gradient)', border: 'none', color: 'white', padding: '0.6rem 1.1rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(244, 63, 94, 0.2)', cursor: 'pointer' }}
        >
          <Scan size={18} /> {showScanner ? 'Fermer le scanner' : 'Scanner une facture (OCR)'}
        </button>
      </div>

      {showScanner && (
        <InvoiceScanner
          onAddMultipleIngredients={handleAddMultiple}
          onCancel={() => setShowScanner(false)}
        />
      )}

      <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem', background: 'var(--surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        <input
          placeholder="Nom"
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
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <select value={newUnit} onChange={e => setNewUnit(e.target.value as Unit)}>
          {units.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
        </select>
        <input
          type="number"
          placeholder="Prix achat"
          value={newPrice}
          onChange={e => setNewPrice(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Quantité"
          value={newQty}
          onChange={e => setNewQty(e.target.value)}
          required
        />
        <input
          placeholder="Fournisseur (optionnel)"
          value={newSupplier}
          onChange={e => setNewSupplier(e.target.value)}
        />
        <button type="submit" style={{ gridColumn: '1 / -1', background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer' }}>
          Ajouter l'ingrédient
        </button>
      </form>

      <div className="ingredients-grid">
        {ingredients.map(ing => {
          const isEditing = editingId === ing.id;
          const isMenuOpen = actionMenuId === ing.id;

          if (isEditing) {
            return (
              <div key={ing.id} style={{ gridColumn: '1 / -1', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent)', marginBottom: '0.25rem' }}>Modifier l'ingrédient</div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nom</label>
                  <input value={editName} onChange={e => setEditName(e.target.value)} style={{ width: '100%', marginTop: '0.2rem' }} autoFocus />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Catégorie</label>
                    <select value={editCategory} onChange={e => setEditCategory(e.target.value)} style={{ width: '100%', marginTop: '0.2rem', background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem', borderRadius: '0.4rem' }}>
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unité</label>
                    <select value={editUnit} onChange={e => setEditUnit(e.target.value as Unit)} style={{ width: '100%', marginTop: '0.2rem' }}>
                      {units.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Prix (€)</label>
                    <input type="number" value={editPrice} onChange={e => setEditPrice(e.target.value)} style={{ width: '100%', marginTop: '0.2rem' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quantité</label>
                    <input type="number" value={editQty} onChange={e => setEditQty(e.target.value)} style={{ width: '100%', marginTop: '0.2rem' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button onClick={handleSaveEdit} style={{ flex: 1, background: 'var(--success)', border: 'none', color: '#0f0f0f', padding: '0.6rem', borderRadius: '0.4rem', fontWeight: 600, cursor: 'pointer' }}>Enregistrer</button>
                  <button onClick={() => setEditingId(null)} style={{ flex: 1, background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '0.6rem', borderRadius: '0.4rem', cursor: 'pointer' }}>Annuler</button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={ing.id}
              onMouseDown={() => handleStart(ing.id)}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={() => handleStart(ing.id)}
              onTouchEnd={handleEnd}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.75rem',
                position: 'relative',
                userSelect: 'none',
                cursor: 'pointer',
                minHeight: '130px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', width: '100%' }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }} title={ing.name}>{ing.name}</span>
                <div>
                  <span className="badge" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', whiteSpace: 'nowrap', display: 'inline-block' }}>{ing.category}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.85rem' }}>
                <div style={{ color: 'var(--text-muted)' }}>
                  Prix : <strong style={{ color: 'var(--text)' }}>{ing.purchasePrice.toFixed(2)} €</strong> / {ing.purchaseQuantity} {ing.unit}
                </div>
                {ing.supplier && (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Fournisseur : {ing.supplier}
                  </div>
                )}
              </div>

              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', opacity: 0.7, textAlign: 'right', fontStyle: 'italic' }}>
                Appui long pour actions
              </div>

              {isMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(19, 27, 46, 0.95)',
                    backdropFilter: 'blur(8px)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '0.6rem',
                    zIndex: 10,
                    padding: '1rem',
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text)', marginBottom: '0.2rem', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                    {ing.name}
                  </div>
                  <button
                    onClick={() => {
                      setActionMenuId(null);
                      setEditingId(ing.id);
                      setEditName(ing.name);
                      setEditCategory(ing.category);
                      setEditUnit(ing.unit);
                      setEditPrice(ing.purchasePrice.toString());
                      setEditQty(ing.purchaseQuantity.toString());
                    }}
                    style={{
                      width: '100%',
                      background: 'var(--accent)',
                      border: 'none',
                      color: 'white',
                      padding: '0.5rem',
                      borderRadius: '0.4rem',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => {
                      setActionMenuId(null);
                      onDeleteIngredient(ing.id, ing.name, ing.category === 'Poisson');
                    }}
                    style={{
                      width: '100%',
                      background: 'var(--danger)',
                      border: 'none',
                      color: 'white',
                      padding: '0.5rem',
                      borderRadius: '0.4rem',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    🗑️ Supprimer
                  </button>
                  <button
                    onClick={() => setActionMenuId(null)}
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '0.4rem',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      marginTop: '0.2rem',
                    }}
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
