import { describe, expect, it, vi } from 'vitest';
import {
  diaEnLima,
  fechaEnPalabras,
  hoyEnLima,
  inicioDelDiaEnLima,
  mesEnLima,
  sumarDias,
} from './fecha';

const lima = (instante: string) => new Date(`${instante}-05:00`);

describe('el día de Lima de un instante', () => {
  it('desde las 7 p. m. el día UTC ya es mañana; el de Lima, no', () => {
    expect(diaEnLima(lima('2026-10-26T18:59:59'))).toBe('2026-10-26');
    expect(lima('2026-10-26T19:00:00').toISOString().slice(0, 10)).toBe('2026-10-27');
    expect(diaEnLima(lima('2026-10-26T19:00:00'))).toBe('2026-10-26');
    expect(diaEnLima(lima('2026-10-26T23:59:59.999'))).toBe('2026-10-26');
    expect(diaEnLima(lima('2026-10-27T00:00:00'))).toBe('2026-10-27');
  });

  it('con un corte de madrugada, lo de antes del corte es del día anterior', () => {
    expect(diaEnLima(lima('2026-10-27T03:59:59'), '04:00')).toBe('2026-10-26');
    expect(diaEnLima(lima('2026-10-27T04:00:00'), '04:00')).toBe('2026-10-27');
    expect(diaEnLima(lima('2026-11-01T00:30:00'), '04:30')).toBe('2026-10-31');
  });

  it('hoy es el día de Lima de ahora', () => {
    vi.useFakeTimers({ now: lima('2026-10-31T21:30:00') });
    try {
      expect(hoyEnLima()).toBe('2026-10-31');
      expect(hoyEnLima('22:00')).toBe('2026-10-30');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('el mes de Lima de un instante', () => {
  it('el último día, a las 8 p. m., todavía es ese mes, aunque en UTC ya sea el siguiente', () => {
    expect(lima('2026-10-31T20:00:00').getUTCMonth()).toBe(10);
    expect(mesEnLima(lima('2026-10-31T20:00:00'))).toBe('2026-10');
    expect(mesEnLima(lima('2026-12-31T23:30:00'))).toBe('2026-12');
    expect(mesEnLima(lima('2027-01-01T00:00:00'))).toBe('2027-01');
  });
});

describe('el inicio de un día de Lima', () => {
  it('es las 05:00 UTC, o la hora del corte en Lima', () => {
    expect(inicioDelDiaEnLima('2026-10-19').toISOString()).toBe('2026-10-19T05:00:00.000Z');
    expect(inicioDelDiaEnLima('2026-10-19', '04:00').toISOString()).toBe(
      '2026-10-19T09:00:00.000Z',
    );
  });

  it('[inicio(d), inicio(d + 1)) es lo que diaEnLima pone en d', () => {
    for (const corte of ['00:00', '04:00']) {
      for (const dia of ['2026-10-19', '2026-12-31', '2028-02-29']) {
        const inicio = inicioDelDiaEnLima(dia, corte);
        const siguiente = inicioDelDiaEnLima(sumarDias(dia, 1), corte);
        expect(diaEnLima(inicio, corte)).toBe(dia);
        expect(diaEnLima(new Date(siguiente.getTime() - 1), corte)).toBe(dia);
        expect(diaEnLima(new Date(inicio.getTime() - 1), corte)).toBe(sumarDias(dia, -1));
      }
    }
  });
});

describe('sumar días', () => {
  it('cruza el fin de mes y de año, hacia adelante y hacia atrás', () => {
    expect(sumarDias('2026-10-19', 0)).toBe('2026-10-19');
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2027-01-01', -1)).toBe('2026-12-31');
    expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('pasa por el 29 de febrero solo en un año bisiesto', () => {
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(sumarDias('2028-02-29', 1)).toBe('2028-03-01');
    expect(sumarDias('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('un año desde un 29 de febrero cae en un día que existe', () => {
    expect(sumarDias('2028-02-29', 365)).toBe('2029-02-28');
  });
});

describe('la fecha en palabras', () => {
  it('es el día de Lima: desde las 7 p. m. el UTC ya es mañana, y el de Lima no', () => {
    expect(fechaEnPalabras(lima('2026-11-14T22:37:00'))).toBe('14 de noviembre de 2026');
    expect(fechaEnPalabras(lima('2026-11-15T00:00:00'))).toBe('15 de noviembre de 2026');
  });

  it('cada mes con su nombre, sin cero delante del día, y el año de Lima', () => {
    expect(fechaEnPalabras(lima('2026-01-01T00:00:00'))).toBe('1 de enero de 2026');
    expect(fechaEnPalabras(lima('2026-09-09T12:00:00'))).toBe('9 de septiembre de 2026');
    expect(fechaEnPalabras(lima('2026-12-31T23:59:59'))).toBe('31 de diciembre de 2026');
  });
});
