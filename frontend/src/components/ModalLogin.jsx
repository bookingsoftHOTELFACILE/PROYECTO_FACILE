import { useEffect } from 'react';
import {
  LogIn, Lock, User
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const ModalLogin = () => {
  const {
  loading, setShowLoginModal, loginForm, setLoginForm,
  loginError, handleLoginSubmit
  } = useApp();

  const camposCompletos = Boolean(
    (loginForm.usuario || '').trim() && (loginForm.contrasena || '').trim()
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowLoginModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setShowLoginModal]);

  return (
        <div className="modal-backdrop" onClick={() => setShowLoginModal(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-login-title"
            className="modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h3 id="modal-login-title">
                <Lock size={18} aria-hidden="true" /> Iniciar Sesión Empleado
              </h3>
              <button
                type="button"
                className="btn-x"
                aria-label="Cerrar ventana"
                onClick={() => setShowLoginModal(false)}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '1.2rem' }}>
              Ingrese con sus credenciales de empleado para acceder al sistema de gestión PMS.
            </p>

            <form onSubmit={handleLoginSubmit}>
              <div className="form-field">
                <label htmlFor="empleado-usuario">Usuario <span style={{ color: '#d91a2a' }}>*</span></label>
                <div className="field-input-wrap">
                  <User className="field-icon" size={16} aria-hidden="true" />
                  <input id="empleado-usuario" type="text" placeholder="Ej: admin" value={loginForm.usuario} onChange={(e) => setLoginForm({ ...loginForm, usuario: e.target.value })} required aria-required="true" autoFocus />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="empleado-contrasena">Contraseña <span style={{ color: '#d91a2a' }}>*</span></label>
                <div className="field-input-wrap">
                  <Lock className="field-icon" size={16} aria-hidden="true" />
                  <input id="empleado-contrasena" type="password" placeholder="••••••••" value={loginForm.contrasena} onChange={(e) => setLoginForm({ ...loginForm, contrasena: e.target.value })} required aria-required="true" />
                </div>
              </div>

              {loginError && (
                <div role="alert" aria-live="assertive" style={{ color: '#991b1b', background: '#fee2e2', padding: '0.5rem', borderRadius: '4px', fontSize: '0.78rem', marginBottom: '0.8rem' }}>
                  ⚠️ {loginError}
                </div>
              )}

              <button
                type="submit"
                className="btn-submit-red"
                disabled={loading || !camposCompletos}
                style={loading || !camposCompletos ? { background: '#e2e8f0', color: '#475569', cursor: 'not-allowed', boxShadow: 'none' } : undefined}
              >
                <LogIn size={16} aria-hidden="true" /> {loading ? 'Validando...' : 'Entrar al Sistema'}
              </button>
            </form>
          </div>
        </div>
  );
};

export default ModalLogin;
