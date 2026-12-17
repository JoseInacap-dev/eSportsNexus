import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, extractResults } from '../api/client';
import ConfirmModal from '../components/ConfirmModal';
import DataTable from '../components/DataTable';
import EntityModalForm from '../components/EntityModalForm';
import LoadingSpinner from '../components/LoadingSpinner';

const PLAYER_FIELDS = [
  { name: 'nickname', label: 'Nickname', required: true, placeholder: 'Ej. Faker' },
  {
    name: 'player_type',
    label: 'Tipo',
    type: 'select',
    required: true,
    defaultValue: 'player',
    options: [
      { value: 'player', label: 'Jugador' },
      { value: 'coach', label: 'Entrenador' },
      { value: 'analyst', label: 'Analista' },
      { value: 'manager', label: 'Manager' },
    ],
  },
  { name: 'first_name', label: 'Nombre', required: true, placeholder: 'Nombre' },
  { name: 'last_name', label: 'Apellidos', placeholder: 'Apellidos' },
  { name: 'country', label: 'País', placeholder: 'Ej. Chile' },
  { name: 'email', label: 'Correo electrónico', type: 'email', placeholder: 'correo@ejemplo.com' },
];

/**
 * Vista CRUD completa para Jugadores (`/api/players/`).
 */
export default function PlayersView({ searchQuery, onNotify }) {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPlayers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const data = await apiRequest(`/players/${qs}`);
      setPlayers(extractResults(data).items);
    } catch (err) {
      onNotify('danger', err.message || 'No se pudieron cargar los jugadores.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, onNotify]);

  useEffect(() => {
    loadPlayers();
  }, [loadPlayers]);

  const handleSave = async (values) => {
    setSubmitting(true);
    try {
      if (editing) {
        await apiRequest(`/players/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        });
        onNotify('success', `Jugador "${values.nickname}" actualizado.`);
      } else {
        await apiRequest('/players/', {
          method: 'POST',
          body: JSON.stringify(values),
        });
        onNotify('success', `Jugador "${values.nickname}" registrado.`);
      }
      setModalOpen(false);
      setEditing(null);
      await loadPlayers();
    } catch (err) {
      onNotify('danger', err.message || 'Error al guardar el jugador.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/players/${toDelete.id}/`, { method: 'DELETE' });
      onNotify('success', `Jugador "${toDelete.nickname}" eliminado.`);
      setToDelete(null);
      await loadPlayers();
    } catch (err) {
      onNotify('danger', err.message || 'No se pudo eliminar el jugador.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'nickname',
      label: 'Nickname',
      render: (p) => <span className="fw-bold text-light">{p.nickname}</span>,
    },
    { key: 'full_name', label: 'Nombre completo' },
    {
      key: 'player_type',
      label: 'Tipo',
      render: (p) => (
        <span className="badge bg-dark border border-secondary text-light">{p.player_type}</span>
      ),
    },
    { key: 'country', label: 'País', render: (p) => p.country || '—' },
    {
      key: 'actions',
      label: 'Acciones',
      className: 'text-end',
      cellClassName: 'text-end',
      render: (p) => (
        <div className="d-inline-flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={() => {
              setEditing(p);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-pencil-fill"></i>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setToDelete(p)}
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
          <h2 className="h4 fw-bold text-light mb-1">Directorio de Jugadores</h2>
          <p className="text-secondary small mb-0">
            Gestión CRUD conectada en vivo a <code>/api/players/</code>.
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
          <i className="bi bi-plus-lg me-1"></i> Nuevo Jugador
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando jugadores..." />
      ) : (
        <DataTable columns={columns} rows={players} emptyText="No se encontraron jugadores." />
      )}

      <EntityModalForm
        open={modalOpen}
        title={editing ? 'Editar Jugador' : 'Nuevo Jugador'}
        fields={PLAYER_FIELDS}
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
        title="Eliminar jugador"
        message={`¿Seguro que deseas eliminar a "${toDelete?.nickname}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
