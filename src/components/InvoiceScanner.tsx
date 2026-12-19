import { useState } from 'react';
import { Scan, Upload, CheckCircle, Trash2, Plus, Sparkles, ArrowLeft } from 'lucide-react';
import type { Ingredient, Unit } from '../types';

interface InvoiceScannerProps {
  onAddMultipleIngredients: (newIngs: Omit<Ingredient, 'id'>[]) => void;
  onCancel: () => void;
}

interface ExtractedItem {
  name: string;
  category: string;
  unit: Unit;
  purchasePrice: number;
  purchaseQuantity: number;
  supplier: string;
}

const SAMPLE_INVOICES = [
  {
    id: 'makassar',
    title: 'Facture Poisson (Makassar Mer)',
    supplier: 'Makassar Mer',
    items: [
      { name: 'Pavé de Saumon Label Rouge', category: 'Poisson', unit: 'kg' as Unit, purchasePrice: 26.00, purchaseQuantity: 1, supplier: 'Makassar Mer' },
      { name: 'Dos de Cabillaud Sauvage', category: 'Poisson', unit: 'kg' as Unit, purchasePrice: 28.50, purchaseQuantity: 1, supplier: 'Makassar Mer' },
      { name: 'Longe de Thon Rouge Sashimi', category: 'Poisson', unit: 'kg' as Unit, purchasePrice: 35.00, purchaseQuantity: 1, supplier: 'Makassar Mer' },
      { name: 'Gambas décortiquées crues', category: 'Poisson', unit: 'kg' as Unit, purchasePrice: 22.00, purchaseQuantity: 1, supplier: 'Makassar Mer' }
    ]
  },
  {
    id: 'kio',
    title: 'Facture Épicerie Japonaise (Kio Import)',
    supplier: 'Kio import',
    items: [
      { name: 'Riz Japonais Nishiki 5kg', category: 'Épicerie', unit: 'kg' as Unit, purchasePrice: 18.50, purchaseQuantity: 5, supplier: 'Kio import' },
      { name: 'Vinaigre de Riz Supérieur 2L', category: 'Épicerie', unit: 'L' as Unit, purchasePrice: 9.60, purchaseQuantity: 2, supplier: 'Kio import' },
      { name: 'Feuilles Nori Gold (100 pcs)', category: 'Épicerie', unit: 'pièce' as Unit, purchasePrice: 12.00, purchaseQuantity: 100, supplier: 'Kio import' },
      { name: 'Pâte Wasabi authentique', category: 'Épicerie', unit: 'g' as Unit, purchasePrice: 8.50, purchaseQuantity: 500, supplier: 'Kio import' }
    ]
  },
  {
    id: 'metro',
    title: 'Facture Généraliste (Metro / Primeur)',
    supplier: 'Metro',
    items: [
      { name: 'Avocats Hass (colis 2kg)', category: 'Fruits & Légumes', unit: 'kg' as Unit, purchasePrice: 11.00, purchaseQuantity: 2, supplier: 'Metro' },
      { name: 'Fromage Frais Philadelphia', category: 'Épicerie', unit: 'kg' as Unit, purchasePrice: 7.20, purchaseQuantity: 1, supplier: 'Metro' },
      { name: 'Barquettes Sushi + Couvercle (100pcs)', category: 'Épicerie', unit: 'pièce' as Unit, purchasePrice: 14.00, purchaseQuantity: 100, supplier: 'PackEO' }
    ]
  }
];

export function InvoiceScanner({ onAddMultipleIngredients, onCancel }: InvoiceScannerProps) {
  const [step, setStep] = useState<'upload' | 'scanning' | 'review'>('upload');
  const [extractedItems, setExtractedItems] = useState<ExtractedItem[]>([]);
  const [rawText, setRawText] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    simulateOCR(file.name);
  };

  const simulateOCR = (sourceName: string) => {
    setStep('scanning');
    setTimeout(() => {
      const items: ExtractedItem[] = [
        { name: `Saumon Frais (${sourceName})`, category: 'Poisson', unit: 'kg', purchasePrice: 25.00, purchaseQuantity: 1, supplier: 'Fournisseur Facture' },
        { name: `Thon Albacore (${sourceName})`, category: 'Poisson', unit: 'kg', purchasePrice: 33.00, purchaseQuantity: 1, supplier: 'Fournisseur Facture' },
        { name: `Riz Sushi Extra (${sourceName})`, category: 'Épicerie', unit: 'kg', purchasePrice: 4.50, purchaseQuantity: 1, supplier: 'Fournisseur Facture' },
      ];
      setExtractedItems(items);
      setStep('review');
    }, 1800);
  };

  const handleSelectPreset = (preset: typeof SAMPLE_INVOICES[0]) => {
    setSelectedFileName(preset.title);
    setStep('scanning');
    setTimeout(() => {
      setExtractedItems(preset.items);
      setStep('review');
    }, 1200);
  };

  const handleTextParse = () => {
    if (!rawText.trim()) return;
    setStep('scanning');
    setTimeout(() => {
      const lines = rawText.split('\n').filter(l => l.trim().length > 0);
      const items: ExtractedItem[] = lines.map((line, idx) => {
        return {
          name: line.trim() || `Article ${idx + 1}`,
          category: line.toLowerCase().includes('saumon') || line.toLowerCase().includes('thon') || line.toLowerCase().includes('poisson') || line.toLowerCase().includes('cabillaud') ? 'Poisson' : 'Épicerie',
          unit: 'kg',
          purchasePrice: 15.00,
          purchaseQuantity: 1,
          supplier: 'Fournisseur OCR',
        };
      });
      if (items.length === 0) {
        items.push({
          name: 'Produit facturé scanné',
          category: 'Poisson',
          unit: 'kg',
          purchasePrice: 20.00,
          purchaseQuantity: 1,
          supplier: 'Fournisseur OCR',
        });
      }
      setExtractedItems(items);
      setStep('review');
    }, 1500);
  };

  const handleItemChange = (index: number, field: keyof ExtractedItem, value: string | number | Unit) => {
    const updated = [...extractedItems];
    updated[index] = { ...updated[index], [field]: value };
    setExtractedItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    setExtractedItems(extractedItems.filter((_, i) => i !== index));
  };

  const handleAddItem = () => {
    setExtractedItems([
      ...extractedItems,
      { name: 'Nouvel ingrédient', category: 'Épicerie', unit: 'kg', purchasePrice: 10.00, purchaseQuantity: 1, supplier: 'Fournisseur' }
    ]);
  };

  const handleConfirmImport = () => {
    if (extractedItems.length === 0) return;
    onAddMultipleIngredients(extractedItems);
    setSuccessMessage(`${extractedItems.length} ingrédients et poissons importés avec succès !`);
    setTimeout(() => {
      onCancel();
    }, 1200);
  };

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'var(--accent-gradient)', padding: '0.5rem', borderRadius: '0.5rem', color: 'white' }}>
            <Scan size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)' }}>Scanner OCR de Facture Fournisseur</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Extraction automatique des poissons, fruits de mer et ingrédients</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '0.4rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <ArrowLeft size={14} /> Retour
        </button>
      </div>

      {successMessage && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--success)', color: 'var(--success)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>
          <CheckCircle size={18} /> {successMessage}
        </div>
      )}

      {step === 'upload' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ border: '2px dashed var(--border)', borderRadius: 'var(--radius-md)', padding: '2rem', textAlign: 'center', background: 'rgba(11, 15, 25, 0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={36} color="var(--accent)" style={{ marginBottom: '0.75rem' }} />
              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.3rem', color: 'var(--text)' }}>Télécharger une facture (PDF, Image)</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Glissez votre fichier ici ou parcourez votre appareil</p>
              <label style={{ background: 'var(--accent)', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                Parcourir les fichiers
                <input type="file" accept="image/*,.pdf" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Ou tester avec un exemple de facture :</span>
              {SAMPLE_INVOICES.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  style={{ textAlign: 'left', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border)', padding: '0.75rem 1rem', borderRadius: '0.5rem', color: 'var(--text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{preset.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{preset.items.length} articles (Poissons, Épicerie...)</div>
                  </div>
                  <Sparkles size={16} color="var(--accent)" />
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Ou collez le texte brut de la facture (bon de livraison / items) :</span>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <textarea
                placeholder="Ex: 2kg Saumon Label Rouge 52.00€&#10;1kg Thon Rouge 35.00€&#10;5kg Riz Sushi 18.50€"
                value={rawText}
                onChange={e => setRawText(e.target.value)}
                rows={3}
                style={{ flex: 1, resize: 'vertical' }}
              />
              <button
                onClick={handleTextParse}
                disabled={!rawText.trim()}
                style={{ background: 'var(--accent)', border: 'none', color: 'white', padding: '0 1.25rem', borderRadius: '0.5rem', fontWeight: 600, opacity: rawText.trim() ? 1 : 0.5 }}
              >
                Analyser OCR
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'scanning' && (
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <div style={{ display: 'inline-block', animation: 'spin 1.5s linear infinite', marginBottom: '1rem', color: 'var(--accent)' }}>
            <Sparkles size={40} />
          </div>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--text)' }}>Analyse OCR en cours...</h4>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Extraction intelligente des libellés, quantités, unités et prix pour <strong>{selectedFileName || 'la facture'}</strong></p>
        </div>
      )}

      {step === 'review' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)' }}>
                Articles extraits de : <span style={{ color: 'var(--accent)' }}>{selectedFileName}</span>
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vérifiez et ajustez les informations avant de les intégrer à vos ingrédients et poissons.</p>
            </div>
            <button
              onClick={handleAddItem}
              style={{ background: 'transparent', border: '1px dashed var(--accent)', color: 'var(--accent)', padding: '0.4rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            >
              <Plus size={14} /> Ajouter un article
            </button>
          </div>

          <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '0.5rem' }}>Nom de l'ingrédient / Poisson</th>
                  <th style={{ padding: '0.5rem' }}>Catégorie</th>
                  <th style={{ padding: '0.5rem' }}>Quantité</th>
                  <th style={{ padding: '0.5rem' }}>Unité</th>
                  <th style={{ padding: '0.5rem' }}>Prix Total (€)</th>
                  <th style={{ padding: '0.5rem' }}>Fournisseur</th>
                  <th style={{ padding: '0.5rem', width: '40px' }}></th>
                </tr>
              </thead>
              <tbody>
                {extractedItems.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.5rem' }}>
                      <input
                        value={item.name}
                        onChange={e => handleItemChange(idx, 'name', e.target.value)}
                        style={{ width: '100%', padding: '0.4rem 0.6rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.5rem' }}>
                      <select
                        value={item.category}
                        onChange={e => handleItemChange(idx, 'category', e.target.value)}
                        style={{ width: '130px', padding: '0.4rem 0.6rem', background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '0.4rem' }}
                      >
                        {['Épicerie', 'Poisson', 'Fruits & Légumes'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '0.5rem' }}>
                      <input
                        type="number"
                        value={item.purchaseQuantity}
                        onChange={e => handleItemChange(idx, 'purchaseQuantity', parseFloat(e.target.value) || 1)}
                        style={{ width: '80px', padding: '0.4rem 0.6rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.5rem' }}>
                      <select
                        value={item.unit}
                        onChange={e => handleItemChange(idx, 'unit', e.target.value as Unit)}
                        style={{ padding: '0.4rem 0.6rem' }}
                      >
                        <option value="kg">kg</option>
                        <option value="g">g</option>
                        <option value="L">L</option>
                        <option value="ml">ml</option>
                        <option value="pièce">pièce</option>
                        <option value="portion">portion</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.5rem' }}>
                      <input
                        type="number"
                        step="0.01"
                        value={item.purchasePrice}
                        onChange={e => handleItemChange(idx, 'purchasePrice', parseFloat(e.target.value) || 0)}
                        style={{ width: '90px', padding: '0.4rem 0.6rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.5rem' }}>
                      <input
                        value={item.supplier}
                        onChange={e => handleItemChange(idx, 'supplier', e.target.value)}
                        style={{ width: '110px', padding: '0.4rem 0.6rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                      <button
                        onClick={() => handleRemoveItem(idx)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.2rem' }}
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              onClick={() => setStep('upload')}
              style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.6rem 1rem', borderRadius: '0.5rem', fontWeight: 500 }}
            >
              Scanner un autre document
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={extractedItems.length === 0}
              style={{ background: 'var(--success)', border: 'none', color: '#0f0f0f', padding: '0.6rem 1.25rem', borderRadius: '0.5rem', fontWeight: 700, opacity: extractedItems.length > 0 ? 1 : 0.5 }}
            >
              Importer les {extractedItems.length} articles dans l'inventaire
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
