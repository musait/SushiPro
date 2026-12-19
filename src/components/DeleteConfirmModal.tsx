import { AlertTriangle, X } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  itemName: string;
  itemType: 'ingrédient' | 'poisson' | 'recette' | 'roll';
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  itemName,
  itemType,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  const articleMap = {
    ingrédient: 'cet ingrédient',
    poisson: 'ce poisson',
    recette: 'cette recette',
    roll: 'ce roll',
  };

  const article = articleMap[itemType] || "cet élément";

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', padding: '0.5rem', borderRadius: '0.75rem', display: 'flex' }}>
              <AlertTriangle color="var(--danger)" size={22} />
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--text)' }}>
              Confirmer la suppression
            </h3>
          </div>
          <button
            onClick={onCancel}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
          >
            <X size={20} />
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
          Êtes-vous sûr de vouloir supprimer {article} <strong style={{ color: 'var(--text)' }}>« {itemName} »</strong> ? Cette action est définitive.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{ flex: 1, background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.7rem', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              flex: 1,
              background: 'var(--danger)',
              border: 'none',
              color: 'white',
              padding: '0.7rem',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
