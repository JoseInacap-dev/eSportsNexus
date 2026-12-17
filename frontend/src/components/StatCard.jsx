import React from 'react';

/**
 * Tarjeta KPI reutilizable para el Dashboard NEXUS.
 */
export default function StatCard({ title, value, icon, subtitle, onClick }) {
  return (
    <div
      className="nexus-card h-100 p-3"
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="text-secondary small fw-semibold text-uppercase">{title}</span>
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: 38,
            height: 38,
            background: 'var(--nexus-accent-subtle)',
            color: 'var(--nexus-accent)',
          }}
        >
          <i className={`bi ${icon} fs-5`}></i>
        </div>
      </div>
      <div className="fs-2 fw-bold text-light lh-1 mb-1">{value}</div>
      {subtitle && <div className="text-secondary small">{subtitle}</div>}
    </div>
  );
}
