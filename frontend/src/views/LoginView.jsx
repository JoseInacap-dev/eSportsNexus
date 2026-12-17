import React, { useState } from 'react';
import { API_BASE_URL, loginWithJwt } from '../api/client';
import AlertBanner from '../components/AlertBanner';

/**
 * Vista de inicio de sesión mediante JSON Web Tokens (JWT) contra `/api/token/`.
 * Mantiene la estética oscura oficial de NEXUS Esports.
 */
export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginWithJwt(username.trim(), password);
      onLoginSuccess(username.trim());
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 p-3"
      style={{ backgroundColor: 'var(--nexus-bg-main)' }}
    >
      <div className="nexus-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="d-flex align-items-center gap-3 mb-4">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 fw-black"
            style={{
              width: 46,
              height: 46,
              background: 'linear-gradient(135deg, #A3FF12 0%, #171B26 120%)',
              color: '#0B0D12',
              fontSize: '1.4rem',
              fontWeight: 900,
              boxShadow: '0 0 18px var(--nexus-accent-glow)',
            }}
          >
            N
          </div>
          <div>
            <h2 className="h4 fw-bold text-light mb-0">NEXUS Esports</h2>
            <p className="text-secondary small mb-0">Acceso seguro con JWT</p>
          </div>
        </div>

        {error && (
          <AlertBanner
            alert={{ type: 'danger', message: error }}
            onClose={() => setError('')}
          />
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label text-secondary small fw-semibold">Usuario</label>
            <input
              type="text"
              className="form-control bg-dark text-light border-secondary"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej. admin"
              required
              autoFocus
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-secondary small fw-semibold">Contraseña</label>
            <input
              type="password"
              className="form-control bg-dark text-light border-secondary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn-nexus-primary w-100 py-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Autenticando...
              </>
            ) : (
              <>
                <i className="bi bi-shield-lock-fill me-2"></i>
                Entrar a NEXUS
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top border-secondary text-secondary small text-center">
          Conectado a <code>{API_BASE_URL}</code>
        </div>
      </div>
    </div>
  );
}
