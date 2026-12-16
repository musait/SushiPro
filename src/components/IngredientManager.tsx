import { useState } from 'react';
import type { Ingredient } from '../types';

interface IngredientManagerProps {
  ingredients: Ingredient[];
  onAddIngredient: (ing: Omit<Ingredient, 'id'>) => void;
  onAddMultipleIngredients: (ings: Omit<Ingredient, 'id'>[]) => void;
  onUpdateIngredient: (ing: Ingredient) => void;
  onDeleteIngredient: (id: string) => void;
}

export function IngredientManager({
  ingredients,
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
  const [newCategory, setNewCategory] = useState('');
  const [newUnit, setNewUnit] = useState<'g' | 'kg' | 'ml' | 'L' | 'pièce' | 'feuille' | 'c.à.s' | 'c.à.c' | 'portion'>('g');
  const [newPrice, setNewPrice] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newSupplier, setNewSupplier] = useState('');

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

  const categories = [...new Set(ingredients.map(i => i.category))];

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

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Ingrédients</h2>

      <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input
          placeholder="Nom"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          required
        />
        <input
          placeholder="Catégorie"
          value={newCategory}
          onChange={e => setNewCategory(e.target.value)}
          required
          list="ingredient-categories"
        />
        <datalist id="ingredient-categories">
          {categories.map(cat => <option key={cat} value={cat} />)}
        </datalist>
        <select value={newUnit} onChange={e => setNewUnit(e.target.value as any)}>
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

      <div style={{ overflowX: 'auto' }}>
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
                      <input value={editCategory} onChange={e => setEditCategory(e.target.value)} />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select value={editUnit} onChange={e => setEditUnit(e.target.value as any)}>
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
                      onClick={() => onDeleteIngredient(ing.id)}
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
    </div>
  );
}
