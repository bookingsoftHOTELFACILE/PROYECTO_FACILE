import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ApartamentoEstadoCard from '../components/ApartamentoEstadoCard';

afterEach(() => {
  cleanup();
});

const aptoBase = {
  id_habitacion: 101,
  numero: '201A',
  tipo: 'Dúplex',
  capacidad: 3,
  precio_noche: 250000,
  estado: 'Disponible',
};

function PanelConcurrenciaDemo({ inicial }) {
  const [apto, setApto] = useState(inicial);
  const [alerta, setAlerta] = useState('');

  const simularOcupacionExterna = () => {
    setTimeout(() => {
      setApto((actual) => ({ ...actual, estado: 'Ocupada' }));
      setAlerta('Otro huésped reservó este apartamento hace un momento.');
    }, 20);
  };

  return (
    <div>
      <button type="button" onClick={simularOcupacionExterna}>
        Simular actualización
      </button>
      <ApartamentoEstadoCard apartamento={apto} alertaConcurrencia={alerta} />
    </div>
  );
}

describe('ApartamentoEstadoCard (Semana 6 - Concurrencia UI - Sebastián Parada)', () => {
  it('muestra el apartamento disponible y permite reservar', async () => {
    const user = userEvent.setup();
    const onReservar = vi.fn().mockResolvedValue(undefined);

    render(<ApartamentoEstadoCard apartamento={aptoBase} onReservar={onReservar} />);

    expect(screen.getByRole('heading', { name: /apto 201a/i })).toBeTruthy();
    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Disponible');
    expect(screen.queryByRole('alert')).toBeNull();

    const boton = screen.getByRole('button', { name: /reservar apartamento/i });
    expect(boton.disabled).toBe(false);

    await user.click(boton);
    expect(onReservar).toHaveBeenCalledTimes(1);
    expect(onReservar).toHaveBeenCalledWith(aptoBase);
  });

  it('muestra el estado ocupado y bloquea nuevos clics de reserva', async () => {
    const user = userEvent.setup();
    const onReservar = vi.fn();

    render(
      <ApartamentoEstadoCard
        apartamento={{ ...aptoBase, estado: 'Ocupada' }}
        onReservar={onReservar}
      />
    );

    const card = screen.getByTestId('card-apto-201A');
    expect(card.getAttribute('data-estado')).toBe('ocupado');
    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Ocupado');

    const boton = screen.getByRole('button', { name: /apartamento ocupado/i });
    expect(boton.disabled).toBe(true);

    await user.click(boton);
    expect(onReservar).not.toHaveBeenCalled();
  });

  it('cambia a ocupado en tiempo real cuando llegan nuevos datos del apartamento', () => {
    const { rerender } = render(<ApartamentoEstadoCard apartamento={aptoBase} />);

    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Disponible');
    expect(screen.getByRole('button', { name: /reservar apartamento/i }).disabled).toBe(false);

    rerender(
      <ApartamentoEstadoCard
        apartamento={{ ...aptoBase, estado: 'Ocupado' }}
      />
    );

    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Ocupado');
    expect(screen.getByTestId('card-apto-201A').getAttribute('data-estado')).toBe('ocupado');
    expect(screen.getByRole('button', { name: /apartamento ocupado/i }).disabled).toBe(true);
  });

  it('refleja el paso a ocupado y la alerta tras un evento asincrono', async () => {
    const user = userEvent.setup();

    render(<PanelConcurrenciaDemo inicial={aptoBase} />);

    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Disponible');
    expect(screen.getByRole('button', { name: /reservar apartamento/i }).disabled).toBe(false);

    await user.click(screen.getByRole('button', { name: /simular actualización/i }));

    await waitFor(() => {
      expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Ocupado');
    });

    expect(screen.getByRole('button', { name: /apartamento ocupado/i }).disabled).toBe(true);
    expect(screen.getByRole('alert').textContent).toContain(
      'Otro huésped reservó este apartamento hace un momento.'
    );
  });

  it('muestra la alerta cuando la reserva falla por conflicto de concurrencia', async () => {
    const user = userEvent.setup();
    const onReservar = vi
      .fn()
      .mockRejectedValue(new Error('El apartamento ya fue reservado por otro cliente.'));

    render(<ApartamentoEstadoCard apartamento={aptoBase} onReservar={onReservar} />);

    await user.click(screen.getByRole('button', { name: /reservar apartamento/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toContain('El apartamento ya fue reservado por otro cliente.');
  });

  it('usa el mensaje por defecto si el error de concurrencia no trae detalle', async () => {
    const user = userEvent.setup();
    const onReservar = vi.fn().mockRejectedValue({});

    render(<ApartamentoEstadoCard apartamento={aptoBase} onReservar={onReservar} />);

    await user.click(screen.getByRole('button', { name: /reservar apartamento/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toContain('El apartamento acaba de ser ocupado por otra reserva.');
  });

  it('deshabilita el boton para estados de limpieza y mantenimiento', () => {
    const { rerender } = render(
      <ApartamentoEstadoCard apartamento={{ ...aptoBase, estado: 'En limpieza' }} />
    );

    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('En limpieza');
    expect(screen.getByRole('button', { name: /no disponible/i }).disabled).toBe(true);

    rerender(
      <ApartamentoEstadoCard apartamento={{ ...aptoBase, estado: 'Mantenimiento' }} />
    );

    expect(screen.getByTestId('badge-estado-apto').textContent).toContain('Mantenimiento');
    expect(screen.getByRole('button', { name: /no disponible/i }).disabled).toBe(true);
  });

  it('maneja valores opcionales sin fallar y no renderiza si no hay apartamento', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<ApartamentoEstadoCard apartamento={null} />);

    expect(container.innerHTML).toBe('');

    rerender(<ApartamentoEstadoCard apartamento={{}} />);
    expect(screen.getByRole('heading', { name: /apto 101/i })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /reservar apartamento/i }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
