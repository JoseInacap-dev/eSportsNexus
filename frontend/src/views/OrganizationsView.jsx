import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, extractResults } from '../api/client';
import ConfirmModal from '../components/ConfirmModal';
import DataTable from '../components/DataTable';
import EntityModalForm from '../components/EntityModalForm';
import LoadingSpinner from '../components/LoadingSpinner';

const ORG_FIELDS = [
  { name: 'name', label: 'Nombre', required: true, placeholder: 'Ej. Team Vitality' },
  { name: 'slug', label: 'Slug', required: true, placeholder: 'Ej. team-vitality' },
  { name: 'abbreviation', label: 'Abreviatura', required: true, placeholder: 'Ej. VIT' },
  { name: 'country', label: 'País', placeholder: 'Ej. Francia' },
  { name: 'website', label: 'Sitio Web', type: 'url', placeholder: 'https://...' },
  { name: 'logo_url', label: 'URL de Logo', type: 'url', placeholder: 'https://...' },
];

/**
 * Vista CRUD completa para Organizaciones (`/api/organizations/`).
 */
export default function OrganizationsView({ searchQuery, onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOrganizations = useCallback(async () => {
    setLoading(true);
    try {
      const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const data = await apiRequest(`/organizations/${qs}`);
      setItems(extractResults(data).items);
    } catch (err) {
      onNotify('danger', err.message || 'No se pudieron cargar las organizaciones.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, onNotify]);

  useEffect(() => {
    loadOrganizations();
  }, [loadOrganizations]);

  const handleSave = async (values) => {
    setSubmitting(true);
    try {
      if (editing) {
        await apiRequest(`/organizations/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        });
        onNotify('success', `Organización "${values.name}" actualizada.`);
      } else {
        await apiRequest('/organizations/', {
          method: 'POST',
          body: JSON.stringify(values),
        });
        onNotify('success', `Organización "${values.name}" creada.`);
      }
      setModalOpen(false);
      setEditing(null);
      await loadOrganizations();
    } catch (err) {
      onNotify('danger', err.message || 'Error al guardar la organización.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/organizations/${toDelete.id}/`, { method: 'DELETE' });
      onNotify('success', `Organización "${toDelete.name}" eliminada.`);
      setToDelete(null);
      await loadOrganizations();
    } catch (err) {
      onNotify('danger', err.message || 'No se pudo eliminar la organización.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Organización',
      render: (org) => (
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-dark border border-secondary text-light">
            {org.abbreviation}
          </span>
          <span className="fw-semibold text-light">{org.name}</span>
        </div>
      ),
    },
    { key: 'country', label: 'País', render: (org) => org.country || '—' },
    {
      key: 'is_active',
      label: 'Estado',
      render: (org) => (
        <span className={`badge ${org.is_active ? 'bg-success' : 'bg-secondary'}`}>
          {org.is_active ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      className: 'text-end',
      cellClassName: 'text-end',
      render: (org) => (
        <div className="d-inline-flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={() => {
              setEditing(org);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-pencil-fill"></i>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setToDelete(org)}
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
          <h2 className="h4 fw-bold text-light mb-1">Organizaciones</h2>
          <p className="text-secondary small mb-0">
            Gestión CRUD conectada en vivo a <code>/api/organizations/</code>.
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
          <i className="bi bi-plus-lg me-1"></i> Nueva Organización
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando organizaciones..." />
      ) : (
        <DataTable columns={columns} rows={items} emptyText="No se encontraron organizaciones." />
      )}

      <EntityModalForm
        open={modalOpen}
        title={editing ? 'Editar Organización' : 'Nueva Organización'}
        fields={ORG_FIELDS}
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
        title="Eliminar organización"
        message={`¿Seguro que deseas eliminar "${toDelete?.name}"? Esta acción no se puede deshacer.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
