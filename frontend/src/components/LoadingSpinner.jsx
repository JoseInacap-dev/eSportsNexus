import React from 'react';

/**
 * Spinner de carga estilizado con el color de acento NEXUS (#A3FF12).
 */
export default function LoadingSpinner({ text = 'Cargando datos desde Render...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
      <div
        className="spinner-border mb-3"
        role="status"
        style={{ color: 'var(--nexus-accent)', width: '2.5rem', height: '2.5rem' }}
      >
        <span className="visually-hidden">Cargando...</span>
      </div>
      <div className="small">{text}</div>
    </div>
  );
}
