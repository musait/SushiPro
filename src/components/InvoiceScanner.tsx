import { Scan, AlertCircle } from 'lucide-react';

export function InvoiceScanner() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>
        <Scan size={48} />
      </div>
      <h3 style={{ marginBottom: '0.5rem', color: 'var(--text)' }}>Scanner de facture</h3>
      <p style={{ fontSize: '0.875rem', maxWidth: '400px', margin: '0 auto' }}>
        Cette fonctionnalité permettra d'extraire automatiquement les ingrédients et prix depuis une facture fournisseur.
      </p>
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
        <AlertCircle size={16} />
        <span style={{ fontSize: '0.875rem' }}>À venir dans une prochaine version</span>
      </div>
    </div>
  );
}
