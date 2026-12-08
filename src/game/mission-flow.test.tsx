import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import missionsJson from '../data/missions.json';
import { DEFAULT_PROGRESS } from './engine';
import type { Mission } from './types';

vi.mock('../hooks/useLevelMusic', () => ({ useLevelMusic: () => undefined }));

import { MissionPlay } from '../App';

const mission = (missionsJson as Mission[]).find(item => item.id === 'M14')!;

describe('flujo de misión con cambio de rol', () => {
  afterEach(() => vi.useRealTimers());

  it('permite responder después del tiempo y reinicia la actividad de la siguiente ronda', () => {
    vi.useFakeTimers();
    render(<MissionPlay mission={mission} progress={DEFAULT_PROGRESS} onExit={vi.fn()} onFinish={vi.fn()} playSound={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Empezar misión' }));
    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByText(/Se acabó el tiempo de bonificación/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Escuchar, confirmar el pedido/ }));
    expect(screen.getByRole('button', { name: 'Siguiente ronda' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente ronda' }));
    fireEvent.click(screen.getByRole('button', { name: 'Entrar a Cocina' }));

    expect(screen.getByRole('heading', { name: 'Ordena cómo cocina corrige el pedido.' })).toBeTruthy();
    expect(screen.queryByText(/Esa acción no resuelve/)).toBeNull();
    expect((screen.getByRole('button', { name: /Confirmar el plato correcto/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});
