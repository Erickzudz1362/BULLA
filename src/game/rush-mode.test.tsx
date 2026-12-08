import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../hooks/useLevelMusic', () => ({ useLevelMusic: () => undefined }));

import { RushMode } from '../components/RushMode';

describe('Turno BULLA', () => {
  afterEach(() => vi.useRealTimers());

  it('deja comer, ofrece postre y después permite cobrar la cuenta', () => {
    vi.useFakeTimers();
    render(<RushMode muted volume={0.5} playSound={vi.fn()} onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir el restaurante' }));

    act(() => vi.advanceTimersByTime(7_000));
    fireEvent.click(screen.getByRole('button', { name: /Mesa 3/ }));
    expect(screen.getByRole('button', { name: 'Ofrecer postre' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ofrecer postre' }));
    expect(screen.getAllByText('Disfrutan el postre').length).toBeGreaterThan(0);
    act(() => vi.advanceTimersByTime(5_000));
    expect(screen.getByRole('button', { name: 'Revisar consumos y cobrar' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Revisar consumos y cobrar' }));
    expect(screen.getAllByText('Cuentas 1/1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mesa por limpiar').length).toBeGreaterThan(0);
  });
});
