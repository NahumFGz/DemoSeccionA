import { describe, expect, it } from 'vitest';
import { fechaCorta, nombreDeCategoria, normalizar, paginas, valorEstimado } from './tdr';

describe('valorEstimado', () => {
  it('en soles, con miles y dos decimales', () => {
    expect(valorEstimado(225000)).toBe('S/ 225,000.00');
    expect(valorEstimado(610644.91, 'PEN')).toBe('S/ 610,644.91');
  });

  it('sin monto, «No publicado»', () => {
    expect(valorEstimado(null)).toBe('No publicado');
  });

  it('otra moneda, con su código', () => {
    expect(valorEstimado(1234.5, 'USD')).toBe('USD 1,234.50');
  });
});

describe('fechaCorta', () => {
  it('el día de Lima de una fecha del SEACE', () => {
    expect(fechaCorta('2026-09-21T16:52:00-05:00')).toBe('21/09/2026');
  });

  it('las 11 p. m. de Lima siguen siendo ese día, aunque en UTC ya sea el siguiente', () => {
    expect(fechaCorta('2026-12-31T23:30:00-05:00')).toBe('31/12/2026');
  });
});

describe('paginas', () => {
  it('una sola página', () => {
    expect(paginas(24, 24)).toBe('Página 24');
    expect(paginas(24, null)).toBe('Página 24');
  });

  it('un rango', () => {
    expect(paginas(25, 45)).toBe('Páginas 25–45');
  });

  it('sin dato, nada', () => {
    expect(paginas(null, null)).toBeNull();
  });
});

describe('normalizar', () => {
  it('sin tildes y en minúscula', () => {
    expect(normalizar('Supervisión TÉCNICA de Huánuco')).toBe('supervision tecnica de huanuco');
  });
});

describe('nombreDeCategoria', () => {
  it('con tilde', () => {
    expect(nombreDeCategoria('consultoria')).toBe('Consultoría');
  });
});
