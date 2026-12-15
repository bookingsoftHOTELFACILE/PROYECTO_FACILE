import React, { useEffect, useState } from 'react';

const obtenerClaseBadge = (estado, esDisponible, esOcupado) => {
  if (esDisponible) return 'badge-avail';
  if (esOcupado) return 'badge-occup';
  if (estado === 'En limpieza') return 'badge-clean';
  return 'badge-maint';
};

const obtenerEstiloBadge = (esDisponible, esOcupado) => {
  if (esDisponible) {
    return {
      background: '#dcfce7',
      color: '#15803d',
      border: '1px solid #86efac',
    };
  }

  if (esOcupado) {
    return {
      background: '#fee2e2',
      color: '#b91c1c',
      border: '1px solid #fca5a5',
    };
  }

  return {
    background: '#fef3c7',
    color: '#b45309',
    border: '1px solid #fde68a',
  };
};

export default function ApartamentoEstadoCard({
  apartamento,
  onReservar,
  alertaConcurrencia = '',
}) {
  const [errorReserva, setErrorReserva] = useState('');
  const [reservando, setReservando] = useState(false);

  const estadoActual = apartamento?.estado ?? 'Disponible';

  useEffect(() => {
    if (estadoActual === 'Disponible') {
      setErrorReserva('');
    }
  }, [estadoActual]);

  if (!apartamento) {
    return null;
  }

  const {
    numero = '101',
    tipo = 'Dúplex',
    capacidad = 3,
    precio_noche = 250000,
    estado = 'Disponible',
  } = apartamento;

  const esOcupado = estado === 'Ocupada' || estado === 'Ocupado';
  const esDisponible = estado === 'Disponible';
  const botonDeshabilitado = !esDisponible || reservando;
  const mensajeAlerta = alertaConcurrencia || errorReserva;

  const textoEstado = esOcupado ? 'Ocupado' : estado;
  const textoBoton = reservando
    ? 'Procesando reserva...'
    : esDisponible
      ? 'Reservar Apartamento'
      : esOcupado
        ? 'Apartamento Ocupado'
        : 'No Disponible';

  const handleReservar = async () => {
    if (!onReservar) {
      return;
    }

    setErrorReserva('');
    setReservando(true);

    try {
      await onReservar(apartamento);
    } catch (err) {
      setErrorReserva(
        err?.message || 'El apartamento acaba de ser ocupado por otra reserva.'
      );
    } finally {
      setReservando(false);
    }
  };

  return (
    <article
      className="clean-card apto-concurrencia-card"
      data-testid={`card-apto-${numero}`}
      data-estado={textoEstado.toLowerCase()}
      style={{
        border: esOcupado ? '2px solid #ef4444' : '1.5px solid #cbd5e1',
        borderRadius: '12px',
        padding: '1.2rem',
        background: esOcupado ? '#fff5f5' : '#ffffff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        transition: 'all 0.25s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.8rem',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a' }}>
          Apto {numero}
        </h3>

        <span
          data-testid="badge-estado-apto"
          className={`badge-tag ${obtenerClaseBadge(estado, esDisponible, esOcupado)}`}
          style={{
            padding: '0.3rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: 700,
            ...obtenerEstiloBadge(esDisponible, esOcupado),
          }}
        >
          {textoEstado}
        </span>
      </div>

      <p style={{ margin: '0 0 0.8rem 0', fontSize: '0.85rem', color: '#64748b' }}>
        Categoría: <strong>{tipo}</strong> · Capacidad:{' '}
        <strong>{capacidad} personas</strong>
      </p>

      <div
        style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: '#e11d48',
          marginBottom: '1rem',
        }}
      >
        ${Number(precio_noche).toLocaleString('es-CO')}{' '}
        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>
          COP / noche
        </span>
      </div>

      {mensajeAlerta && (
        <div
          role="alert"
          style={{
            padding: '0.6rem 0.8rem',
            borderRadius: '8px',
            background: '#fee2e2',
            color: '#991b1b',
            border: '1px solid #fca5a5',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: '0.8rem',
          }}
        >
          {mensajeAlerta}
        </div>
      )}

      <button
        type="button"
        className={esDisponible ? 'btn-submit-red' : 'btn-disabled'}
        disabled={botonDeshabilitado}
        onClick={handleReservar}
        style={{
          width: '100%',
          padding: '0.6rem',
          borderRadius: '8px',
          fontWeight: 700,
          cursor: botonDeshabilitado ? 'not-allowed' : 'pointer',
          background: esDisponible ? '#e11d48' : '#94a3b8',
          color: '#ffffff',
          border: 'none',
          transition: 'background 0.2s ease',
        }}
      >
        {textoBoton}
      </button>
    </article>
  );
}
