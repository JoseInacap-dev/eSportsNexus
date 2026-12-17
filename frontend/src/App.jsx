import React, { useCallback, useState } from 'react';
import { clearSession, getAccessToken, getStoredUsername } from './api/client';
import AlertBanner from './components/AlertBanner';
import Layout from './components/Layout';
import DashboardView from './views/DashboardView';
import LoginView from './views/LoginView';
import MatchesView from './views/MatchesView';
import OrganizationsView from './views/OrganizationsView';
import PlayersView from './views/PlayersView';
import TeamsView from './views/TeamsView';

/**
 * Componente raíz de la SPA NEXUS Esports en React JS.
 * Gestiona la sesión JWT, la vista activa, la búsqueda global y las alertas.
 */
export default function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getAccessToken()));
  const [username, setUsername] = useState(getStoredUsername());
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [alert, setAlert] = useState(null);

  const handleNotify = useCallback((type, message) => {
    setAlert({ type, message });
  }, []);

  const handleLoginSuccess = (loggedUser) => {
    setUsername(loggedUser);
    setAuthenticated(true);
    setAlert({ type: 'success', message: `Bienvenido a NEXUS, ${loggedUser}.` });
  };

  const handleLogout = () => {
    clearSession();
    setAuthenticated(false);
    setUsername('');
    setActiveView('dashboard');
    setAlert(null);
  };

  if (!authenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <Layout
      activeView={activeView}
      onSelectView={(view) => {
        setActiveView(view);
        setAlert(null);
      }}
      username={username}
      onLogout={handleLogout}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {activeView === 'dashboard' && (
        <DashboardView onNavigate={setActiveView} onNotify={handleNotify} />
      )}
      {activeView === 'organizations' && (
        <OrganizationsView searchQuery={searchQuery} onNotify={handleNotify} />
      )}
      {activeView === 'teams' && (
        <TeamsView searchQuery={searchQuery} onNotify={handleNotify} />
      )}
      {activeView === 'players' && (
        <PlayersView searchQuery={searchQuery} onNotify={handleNotify} />
      )}
      {activeView === 'matches' && (
        <MatchesView searchQuery={searchQuery} onNotify={handleNotify} />
      )}
    </Layout>
  );
}
