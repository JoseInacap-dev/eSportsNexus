import React from 'react';

/**
 * Modal de confirmación reutilizable antes de ejecutar eliminaciones (DELETE).
 */
export default function ConfirmModal({
  open,
  title = 'Confirmar eliminación',
  message,
  confirmLabel = 'Eliminar',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content"
          style={{
            backgroundColor: 'var(--nexus-bg-card)',
            border: '1px solid var(--nexus-border)',
            color: 'var(--nexus-text-primary)',
          }}
        >
          <div
            className="modal-header"
            style={{ borderBottom: '1px solid var(--nexus-border)' }}
          >
            <h5 className="modal-title fw-bold">
              <i className="bi bi-exclamation-octagon-fill text-danger me-2"></i>
              {title}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onCancel}
              disabled={loading}
            />
          </div>
          <div className="modal-body text-secondary">{message}</div>
          <div
            className="modal-footer"
            style={{ borderTop: '1px solid var(--nexus-border)' }}
          >
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-danger fw-semibold"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Eliminando...
                </>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
