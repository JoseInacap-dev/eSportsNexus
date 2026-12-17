import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest, extractResults } from '../api/client';
import ConfirmModal from '../components/ConfirmModal';
import DataTable from '../components/DataTable';
import EntityModalForm from '../components/EntityModalForm';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Activo' },
  { value: 'paused', label: 'En pausa' },
  { value: 'inactive', label: 'Inactivo' },
  { value: 'disbanded', label: 'Disuelto' },
];

/**
 * Vista CRUD completa para Equipos (`/api/teams/`), enlazados a Organizaciones y Juegos.
 */
export default function TeamsView({ searchQuery, onNotify }) {
  const [teams, setTeams] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const [teamsRes, orgsRes, gamesRes] = await Promise.all([
        apiRequest(`/teams/${qs}`),
        apiRequest('/organizations/'),
        apiRequest('/games/'),
      ]);
      setTeams(extractResults(teamsRes).items);
      setOrgs(extractResults(orgsRes).items);
      setGames(extractResults(gamesRes).items);
    } catch (err) {
      onNotify('danger', err.message || 'No se pudieron cargar los equipos.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const fields = useMemo(
    () => [
      { name: 'name', label: 'Nombre del equipo', required: true, placeholder: 'Ej. T1 Valorant' },
      {
        name: 'organization',
        label: 'Organización',
        type: 'select',
        required: true,
        options: orgs.map((o) => ({ value: o.id, label: `${o.name} (${o.abbreviation})` })),
      },
      {
        name: 'game',
        label: 'Juego competitivo',
        type: 'select',
        required: true,
        options: games.map((g) => ({ value: g.id, label: g.name })),
      },
      {
        name: 'status',
        label: 'Estado',
        type: 'select',
        required: true,
        defaultValue: 'active',
        options: STATUS_OPTIONS,
      },
      {
        name: 'description',
        label: 'Descripción',
        type: 'textarea',
        colClass: 'col-12',
        placeholder: 'Notas o detalles del roster...',
      },
    ],
    [orgs, games]
  );

  const handleSave = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        organization: Number(values.organization),
        game: Number(values.game),
      };
      if (editing) {
        await apiRequest(`/teams/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        onNotify('success', `Equipo "${values.name}" actualizado.`);
      } else {
        await apiRequest('/teams/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onNotify('success', `Equipo "${values.name}" creado.`);
      }
      setModalOpen(false);
      setEditing(null);
      await loadData();
    } catch (err) {
      onNotify('danger', err.message || 'Error al guardar el equipo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/teams/${toDelete.id}/`, { method: 'DELETE' });
      onNotify('success', `Equipo "${toDelete.name}" eliminado.`);
      setToDelete(null);
      await loadData();
    } catch (err) {
      onNotify('danger', err.message || 'No se pudo eliminar el equipo.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Equipo',
      render: (t) => (
        <div>
          <div className="fw-semibold text-light">{t.name}</div>
          <div className="text-secondary small">{t.organization_name}</div>
        </div>
      ),
    },
    {
      key: 'game_name',
      label: 'Juego',
      render: (t) => (
        <span className="badge bg-dark border border-secondary text-light">{t.game_name}</span>
      ),
    },
    {
      key: 'status',
      label: 'Estado',
      render: (t) => (
        <span className={`badge ${t.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
          {t.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      className: 'text-end',
      cellClassName: 'text-end',
      render: (t) => (
        <div className="d-inline-flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={() => {
              setEditing(t);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-pencil-fill"></i>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setToDelete(t)}
          >
            <i className="bi bi-trash-fill"></i>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold text-light mb-1">Equipos Competitivos</h2>
          <p className="text-secondary small mb-0">
            Operaciones CRUD en vivo contra <code>/api/teams/</code>.
          </p>
        </div>
        <button
          type="button"
          className="btn-nexus-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <i className="bi bi-plus-lg me-1"></i> Nuevo Equipo
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando equipos..." />
      ) : (
        <DataTable columns={columns} rows={teams} emptyText="No se encontraron equipos." />
      )}

      <EntityModalForm
        open={modalOpen}
        title={editing ? 'Editar Equipo' : 'Nuevo Equipo'}
        fields={fields}
        initialValues={editing}
        submitting={submitting}
        onSubmit={handleSave}
        onCancel={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Eliminar equipo"
        message={`¿Seguro que deseas eliminar el equipo "${toDelete?.name}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
