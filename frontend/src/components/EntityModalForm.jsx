import React, { useEffect, useState } from 'react';

/**
 * Formulario modal reutilizable para crear y editar registros vía POST / PATCH.
 * Recibe la definición declarativa de campos (`fields`) y los valores iniciales.
 */
export default function EntityModalForm({
  open,
  title,
  fields,
  initialValues,
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({});
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      const next = {};
      fields.forEach((f) => {
        const raw = initialValues?.[f.name];
        next[f.name] = raw !== undefined && raw !== null ? raw : f.defaultValue ?? '';
      });
      setValues(next);
      setValidationError('');
    }
  }, [open, initialValues, fields]);

  if (!open) return null;

  const handleChange = (name, val) => {
    setValues((prev) => ({ ...prev, [name]: val }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required && !String(values[f.name] ?? '').trim()) {
        setValidationError(`El campo "${f.label}" es obligatorio.`);
        return;
      }
    }
    setValidationError('');
    onSubmit(values);
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div
          className="modal-content"
          style={{
            backgroundColor: 'var(--nexus-bg-card)',
            border: '1px solid var(--nexus-border)',
            color: 'var(--nexus-text-primary)',
          }}
        >
          <form onSubmit={handleSubmit}>
            <div
              className="modal-header"
              style={{ borderBottom: '1px solid var(--nexus-border)' }}
            >
              <h5 className="modal-title fw-bold">{title}</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={onCancel}
                disabled={submitting}
              />
            </div>

            <div className="modal-body">
              {validationError && (
                <div className="nexus-alert nexus-alert-danger mb-3">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <div>{validationError}</div>
                </div>
              )}

              <div className="row g-3">
                {fields.map((field) => (
                  <div key={field.name} className={field.colClass || 'col-md-6'}>
                    <label className="form-label text-secondary small fw-semibold">
                      {field.label}
                      {field.required && <span className="text-danger ms-1">*</span>}
                    </label>

                    {field.type === 'select' ? (
                      <select
                        className="form-select bg-dark text-light border-secondary"
                        value={values[field.name] ?? ''}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        required={field.required}
                      >
                        <option value="">Selecciona...</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        className="form-control bg-dark text-light border-secondary"
                        rows={3}
                        value={values[field.name] ?? ''}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        placeholder={field.placeholder || ''}
                      />
                    ) : (
                      <input
                        type={field.type || 'text'}
                        className="form-control bg-dark text-light border-secondary"
                        value={values[field.name] ?? ''}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        placeholder={field.placeholder || ''}
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="modal-footer"
              style={{ borderTop: '1px solid var(--nexus-border)' }}
            >
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onCancel}
                disabled={submitting}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-nexus-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Guardando...
                  </>
                ) : (
                  'Guardar'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
