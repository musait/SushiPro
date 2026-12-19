import { useState } from 'react';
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
    setNewCategory('');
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.125rem', margin: 0 }}>Ingrédients & Poissons</h2>
        <button
          onClick={() => setShowScanner(!showScanner)}
          style={{ background: showScanner ? 'var(--surface-hover)' : 'var(--accent-gradient)', border: 'none', color: 'white', padding: '0.6rem 1.1rem', borderRadius: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(244, 63, 94, 0.2)' }}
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
        <button type="submit" style={{ gridColumn: '1 / -1', background: 'var(--accent)', border: 'none', color: 'white', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 600 }}>
          Ajouter l'ingrédient
        </button>
      </form>

      <div className="desktop-table-container" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Nom</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Catégorie</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Unité</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Prix</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Quantité</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Fournisseur</th>
              <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map(ing => {
              const isEditing = editingId === ing.id;
              if (isEditing) {
                return (
                  <tr key={ing.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <input value={editName} onChange={e => setEditName(e.target.value)} autoFocus />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select value={editCategory} onChange={e => setEditCategory(e.target.value)} style={{ background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.4rem 0.6rem', borderRadius: '0.4rem' }}>
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select value={editUnit} onChange={e => setEditUnit(e.target.value as Unit)}>
                        {units.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <input type="number" value={editPrice} onChange={e => setEditPrice(e.target.value)} />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <input type="number" value={editQty} onChange={e => setEditQty(e.target.value)} />
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{ing.supplier || '-'}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <button onClick={handleSaveEdit} style={{ background: 'var(--success)', border: 'none', color: '#0f0f0f', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', marginRight: '0.25rem', fontSize: '0.75rem' }}>Enregistrer</button>
                      <button onClick={() => setEditingId(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem' }}>Annuler</button>
                    </td>
                  </tr>
                );
              }
              return (
                <tr key={ing.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>{ing.name}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{ing.category}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{ing.unit}</td>
                  <td style={{ padding: '0.75rem' }}>{ing.purchasePrice.toFixed(2)} €</td>
                  <td style={{ padding: '0.75rem' }}>{ing.purchaseQuantity} {ing.unit}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{ing.supplier || '-'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => {
                        setEditingId(ing.id);
                        setEditName(ing.name);
                        setEditCategory(ing.category);
                        setEditUnit(ing.unit);
                        setEditPrice(ing.purchasePrice.toString());
                        setEditQty(ing.purchaseQuantity.toString());
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', marginRight: '0.25rem', fontSize: '0.75rem', textDecoration: 'underline' }}
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => onDeleteIngredient(ing.id, ing.name, ing.category === 'Poisson')}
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
      </div>

      <div className="mobile-card-container">
        {ingredients.map(ing => {
          const isEditing = editingId === ing.id;
          if (isEditing) {
            return (
              <div key={ing.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
                  <button onClick={handleSaveEdit} style={{ flex: 1, background: 'var(--success)', border: 'none', color: '#0f0f0f', padding: '0.6rem', borderRadius: '0.4rem', fontWeight: 600 }}>Enregistrer</button>
                  <button onClick={() => setEditingId(null)} style={{ flex: 1, background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '0.6rem', borderRadius: '0.4rem' }}>Annuler</button>
                </div>
              </div>
            );
          }
          return (
            <div key={ing.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 600, fontSize: '1rem' }}>{ing.name}</span>
                <span className="badge">{ing.category}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <span>Prix : <strong style={{ color: 'var(--text)' }}>{ing.purchasePrice.toFixed(2)} €</strong> / {ing.purchaseQuantity} {ing.unit}</span>
                {ing.supplier && <span>Fournisseur : {ing.supplier}</span>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.25rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                <button
                  onClick={() => {
                    setEditingId(ing.id);
                    setEditName(ing.name);
                    setEditCategory(ing.category);
                    setEditUnit(ing.unit);
                    setEditPrice(ing.purchasePrice.toString());
                    setEditQty(ing.purchaseQuantity.toString());
                  }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', padding: '0.25rem 0.5rem' }}
                >
                  Modifier
                </button>
                <button
                  onClick={() => onDeleteIngredient(ing.id, ing.name, ing.category === 'Poisson')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', padding: '0.25rem 0.5rem' }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
