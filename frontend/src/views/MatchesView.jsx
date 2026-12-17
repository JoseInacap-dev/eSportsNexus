import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, extractResults } from '../api/client';
import DataTable from '../components/DataTable';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Vista de Partidos y Torneos (`/api/matches/` y `/api/tournaments/`).
 */
export default function MatchesView({ searchQuery, onNotify }) {
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const [matchesRes, tournamentsRes] = await Promise.all([
        apiRequest(`/matches/${qs}`),
        apiRequest(`/tournaments/${qs}`),
      ]);
      setMatches(extractResults(matchesRes).items);
      setTournaments(extractResults(tournamentsRes).items);
    } catch (err) {
      onNotify('danger', err.message || 'Error al cargar partidos y torneos.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const matchColumns = [
    {
      key: 'match',
      label: 'Enfrentamiento',
      render: (m) => (
        <span className="fw-semibold text-light">
          {m.home_team_name} <span className="text-secondary">vs</span> {m.away_team_name}
        </span>
      ),
    },
    { key: 'game_name', label: 'Juego' },
    { key: 'tournament_name', label: 'Torneo', render: (m) => m.tournament_name || 'Amistoso / Liga' },
    {
      key: 'score',
      label: 'Marcador',
      render: (m) =>
        m.home_score !== null && m.away_score !== null
          ? `${m.home_score} - ${m.away_score}`
          : 'Por jugar',
    },
    {
      key: 'status',
      label: 'Estado',
      render: (m) => (
        <span className="badge bg-dark border border-secondary text-light">{m.status}</span>
      ),
    },
  ];

  if (loading) return <LoadingSpinner text="Cargando partidos y torneos..." />;

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-light mb-1">Partidos y Torneos</h2>
        <p className="text-secondary small mb-0">
          Datos en vivo desde <code>/api/matches/</code> y <code>/api/tournaments/</code>.
        </p>
      </div>

      <h3 className="h6 fw-bold text-light mb-3">
        <i className="bi bi-trophy-fill text-warning me-2"></i>
        Torneos activos ({tournaments.length})
      </h3>
      <div className="row g-3 mb-4">
        {tournaments.map((t) => (
          <div key={t.id} className="col-md-6 col-xl-4">
            <div className="nexus-card p-3 h-100">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div className="fw-bold text-light">{t.name}</div>
                <span className="badge bg-dark border border-secondary text-light">
                  {t.game_name}
                </span>
              </div>
              <div className="text-secondary small mb-2">
                Formato: <strong className="text-light">{t.format_display}</strong>
              </div>
              <div className="text-secondary small">
                Participantes: {t.participants_total} / {t.participants_count}
              </div>
            </div>
          </div>
        ))}
      </div>

      <h3 className="h6 fw-bold text-light mb-3">
        <i className="bi bi-controller text-success me-2"></i>
        Calendario de partidos ({matches.length})
      </h3>
      <DataTable
        columns={matchColumns}
        rows={matches}
        emptyText="No se encontraron partidos."
      />
    </div>
  );
}
