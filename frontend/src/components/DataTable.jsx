import React from 'react';

/**
 * Tabla oscura reutilizable con estilos NEXUS para listar entidades de la API.
 */
export default function DataTable({ columns, rows, emptyText = 'No hay registros disponibles.' }) {
  return (
    <div className="nexus-card overflow-hidden">
      <div className="table-responsive">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.className || ''}
                  style={{
                    backgroundColor: 'var(--nexus-bg-surface)',
                    borderColor: 'var(--nexus-border)',
                    color: 'var(--nexus-text-secondary)',
                    fontSize: '0.78rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '0.85rem 1rem',
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="text-center text-secondary py-4"
                  style={{ borderColor: 'var(--nexus-border)' }}
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={col.cellClassName || ''}
                      style={{
                        borderColor: 'var(--nexus-border)',
                        padding: '0.85rem 1rem',
                      }}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
