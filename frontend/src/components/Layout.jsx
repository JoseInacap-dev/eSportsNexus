import React, { useState } from 'react';

/**
 * Layout principal idéntico a `templates/base.html` de NEXUS Esports:
 * Sidebar fijo oscuro, barra superior con búsqueda y perfil JWT, y footer minimalista.
 */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill', section: 'Principal' },
  { id: 'organizations', label: 'Organizaciones', icon: 'bi-building', section: 'Gestión Competitiva' },
  { id: 'teams', label: 'Equipos', icon: 'bi-shield-shaded', section: 'Gestión Competitiva' },
  { id: 'players', label: 'Jugadores', icon: 'bi-people-fill', section: 'Gestión Competitiva' },
  { id: 'matches', label: 'Partidos y Torneos', icon: 'bi-controller', section: 'Gestión Competitiva' },
];

export default function Layout({
  activeView,
  onSelectView,
  username,
  onLogout,
  searchQuery,
  onSearchChange,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const principalItems = NAV_ITEMS.filter((i) => i.section === 'Principal');
  const competitiveItems = NAV_ITEMS.filter((i) => i.section === 'Gestión Competitiva');

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    setSidebarOpen(false);
  };

  return (
    <div id="wrapper">
      {/* SIDEBAR NEXUS */}
      <aside id="sidebar" className={sidebarOpen ? 'show' : ''}>
        <div className="sidebar-brand">
          <div className="brand-logo-badge">N</div>
          <div>
            <h1 className="brand-title">NEXUS</h1>
            <p className="brand-subtitle">Esports Manager</p>
          </div>
        </div>

        <div className="sidebar-nav">
          <div className="nav-section-title">Principal</div>
          {principalItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`nexus-nav-link w-100 border-0 bg-transparent text-start ${
                activeView === item.id ? 'active' : ''
              }`}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </button>
          ))}

          <div className="nav-section-title">Gestión Competitiva</div>
          {competitiveItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`nexus-nav-link w-100 border-0 bg-transparent text-start ${
                activeView === item.id ? 'active' : ''
              }`}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#10B981',
                  display: 'inline-block',
                }}
              />
              <span className="text-white-50 small fw-medium">API Render Online</span>
            </div>
            <span className="badge bg-dark border border-secondary text-secondary small">
              React SPA
            </span>
          </div>
        </div>
      </aside>

      {/* CONTENEDOR PRINCIPAL */}
      <div id="main-container">
        <header id="top-header">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-dark d-lg-none border-secondary text-light p-2"
              type="button"
              aria-label="Abrir menú"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              <i className="bi bi-list fs-5"></i>
            </button>
            <div className="header-search">
              <i className="bi bi-search header-search-icon"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar equipos, jugadores, organizaciones..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="profile-pill">
              <div className="profile-avatar">
                {(username || 'NX').slice(0, 2).toUpperCase()}
              </div>
              <div className="d-none d-sm-block text-start pe-1">
                <div className="text-light fw-bold small lh-1">{username}</div>
                <span className="text-secondary" style={{ fontSize: '0.7rem' }}>
                  Sesión JWT
                </span>
              </div>
              <button
                type="button"
                className="btn p-0 border-0 text-secondary"
                title="Cerrar sesión"
                onClick={onLogout}
              >
                <i className="bi bi-box-arrow-right"></i>
              </button>
            </div>
          </div>
        </header>

        <main className="page-content-wrapper">{children}</main>

        <footer className="main-footer">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
            <div>
              &copy; 2025 <strong className="text-light">NEXUS Esports</strong>. Plataforma de
              Gestión Competitiva.
            </div>
          </div>
        </footer>
      </div>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop show"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
