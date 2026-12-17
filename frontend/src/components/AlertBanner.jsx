import React from 'react';

/**
 * Banner de retroalimentación visual con las clases oficiales `.nexus-alert`.
 */
export default function AlertBanner({ alert, onClose }) {
  if (!alert || !alert.message) return null;

  const type = alert.type || 'info';
  const icon =
    type === 'success'
      ? 'bi-check-circle-fill'
      : type === 'danger' || type === 'error'
        ? 'bi-exclamation-triangle-fill'
        : 'bi-info-circle-fill';

  return (
    <div className={`nexus-alert nexus-alert-${type === 'error' ? 'danger' : type} mb-3`}>
      <i className={`bi ${icon} fs-5`}></i>
      <div className="flex-grow-1">{alert.message}</div>
      {onClose && (
        <button
          type="button"
          className="btn-close btn-close-white ms-2"
          aria-label="Cerrar alerta"
          onClick={onClose}
        />
      )}
    </div>
  );
}
