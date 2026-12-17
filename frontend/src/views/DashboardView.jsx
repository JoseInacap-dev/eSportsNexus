import React, { useEffect, useState } from 'react';
import { apiRequest, extractResults } from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

/**
 * Vista principal (Dashboard) que consulta en paralelo los endpoints de Render
 * para mostrar métricas reales y los últimos partidos registrados.
 */
export default function DashboardView({ onNavigate, onNotify }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    organizations: 0,
    teams: 0,
    players: 0,
    matches: 0,
    tournaments: 0,
  });
  const [recentMatches, setRecentMatches] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      try {
        const [orgs, teams, players, matches, tournaments] = await Promise.all([
          apiRequest('/organizations/'),
          apiRequest('/teams/'),
          apiRequest('/players/'),
          apiRequest('/matches/'),
          apiRequest('/tournaments/'),
        ]);

        if (!active) return;

        const orgData = extractResults(orgs);
        const teamData = extractResults(teams);
        const playerData = extractResults(players);
        const matchData = extractResults(matches);
        const tournamentData = extractResults(tournaments);

        setStats({
          organizations: orgData.count,
          teams: teamData.count,
          players: playerData.count,
          matches: matchData.count,
          tournaments: tournamentData.count,
        });
        setRecentMatches(matchData.items.slice(0, 6));
      } catch (err) {
        if (active) {
          onNotify('danger', err.message || 'Error al cargar el dashboard.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [onNotify]);

  if (loading) return <LoadingSpinner text="Sincronizando métricas desde Render..." />;

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold text-light mb-1">Dashboard General</h2>
          <p className="text-secondary small mb-0">
            Resumen competitivo en tiempo real consumido vía Django REST Framework + JWT.
          </p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Organizaciones"
            value={stats.organizations}
            icon="bi-building"
            subtitle="Clubes registrados"
            onClick={() => onNavigate('organizations')}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Equipos"
            value={stats.teams}
            icon="bi-shield-shaded"
            subtitle="Plantillas competitivas"
            onClick={() => onNavigate('teams')}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Jugadores"
            value={stats.players}
            icon="bi-people-fill"
            subtitle="Perfiles profesionales"
            onClick={() => onNavigate('players')}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Partidos / Torneos"
            value={`${stats.matches} / ${stats.tournaments}`}
            icon="bi-trophy-fill"
            subtitle="Calendario activo"
            onClick={() => onNavigate('matches')}
          />
        </div>
      </div>

      <div className="nexus-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="h6 fw-bold text-light mb-0">
            <i className="bi bi-controller text-success me-2"></i>
            Últimos partidos registrados
          </h3>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => onNavigate('matches')}
          >
            Ver todos
          </button>
        </div>

        {recentMatches.length === 0 ? (
          <p className="text-secondary small mb-0">Aún no hay partidos registrados.</p>
        ) : (
          <div className="row g-3">
            {recentMatches.map((m) => (
              <div key={m.id} className="col-md-6">
                <div
                  className="p-3 rounded-3 d-flex justify-content-between align-items-center"
                  style={{
                    backgroundColor: 'var(--nexus-bg-surface)',
                    border: '1px solid var(--nexus-border)',
                  }}
                >
                  <div>
                    <div className="fw-semibold text-light">
                      {m.home_team_name} <span className="text-secondary">vs</span>{' '}
                      {m.away_team_name}
                    </div>
                    <div className="text-secondary small">
                      {m.game_name} {m.tournament_name ? `· ${m.tournament_name}` : ''}
                    </div>
                  </div>
                  <span className="badge bg-dark border border-secondary text-light">
                    {m.home_score !== null && m.away_score !== null
                      ? `${m.home_score} - ${m.away_score}`
                      : m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
