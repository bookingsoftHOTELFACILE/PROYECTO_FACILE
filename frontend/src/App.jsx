import { useAppState } from './state/useAppState.js';
import { AppProvider, useApp } from './context/AppContext.jsx';

import Encabezados from './components/Encabezados.jsx';
import Footer from './components/Footer.jsx';
import ModalLogin from './components/ModalLogin.jsx';
import ModalGuestAuth from './components/ModalGuestAuth.jsx';
import ModalCompromiso from './components/ModalCompromiso.jsx';
import ModalLegal from './components/ModalLegal.jsx';
import LightboxGlobal from './components/LightboxGlobal.jsx';
import ModalDetalle from './components/ModalDetalle.jsx';

import VistaInicio from './views/VistaInicio.jsx';
import VistaCatalogo from './views/VistaCatalogo.jsx';
import VistaServicios from './views/VistaServicios.jsx';
import VistaCentroNegocios from './views/VistaCentroNegocios.jsx';
import VistaGaleria from './views/VistaGaleria.jsx';
import VistaReservar from './views/VistaReservar.jsx';
import VistaPerfil from './views/VistaPerfil.jsx';
import VistaViajes from './views/VistaViajes.jsx';
import VistaPms from './views/VistaPms.jsx';

function AppLayout() {
  const {
    activeTab, showLoginModal, showGuestAuthModal, showCommunityCommitmentModal, 
    aptoLightboxPhoto, selectedAptoFigma
  } = useApp();

  return (
    <div className="app-container">
      {/* WCAG 2.4.1 — Enlace de salto para navegación por teclado */}
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      {/* ENCABEZADOS CONDICIONALES: PMS INTERNO vs WEB PÚBLICA */}
      <Encabezados />

      {/* ============================================================
          VISTAS DEL PORTAL PÚBLICO Y DEL PMS INTERNO (Landmark <main>)
          ========================================================== */}
      <main id="contenido-principal" tabIndex={-1}>
      {/* Hero oficial / pestaña Inicio (SCREEN_2 completo) */}
      {activeTab === 'inicio' && <VistaInicio />}

      {/* Catálogo de apartamentos con galerías */}
      {(activeTab === 'apartamentos' || activeTab === 'catalogo') && <VistaCatalogo />}

      {/* Servicios y amenidades */}
      {activeTab === 'servicios' && <VistaServicios />}

      {/* Centro de negocios público */}
      {(activeTab === 'centro_negocios_pub' || activeTab === 'negocios') && <VistaCentroNegocios />}

      {/* Galería fotográfica con lightbox */}
      {activeTab === 'galeria' && <VistaGaleria />}

      {/* Motor de reservas público */}
      {activeTab === 'reservar' && <VistaReservar />}

      {/* Mi perfil */}
      {activeTab === 'perfil' && <VistaPerfil />}

      {/* Viajes y reservas del huéspede */}
      {activeTab === 'viajes' && <VistaViajes />}

      {/* Portal de empleados / PMS */}
      {activeTab === 'pms' && <VistaPms />}
      </main>

      {/* WHATSAPP, FOOTER Y MODALES GLOBALES */}
      {activeTab !== 'pms' && <Footer />}
      {showLoginModal && <ModalLogin />}
      {showGuestAuthModal && <ModalGuestAuth />}
      {showCommunityCommitmentModal && <ModalCompromiso />}
      {aptoLightboxPhoto && <LightboxGlobal />}
      {selectedAptoFigma && <ModalDetalle />}
      <ModalLegal />
    </div>
  );
}

function App() {
  const estado = useAppState();
  return (
    <AppProvider value={estado}>
      <AppLayout />
    </AppProvider>
  );
}

export default App;
