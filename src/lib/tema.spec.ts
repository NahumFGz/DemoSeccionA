import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLAVE_DEL_TEMA, leerEleccion, SCRIPT_DEL_TEMA } from './tema';

// Se corre el texto del script tal cual va al <head>, sobre un navegador de mentira: lo que pinta
// es lo que se ve antes del primer pintado.

type Html = { clases: Set<string>; atributos: Map<string, string> };

function navegador({
  guardado,
  sistemaOscuro = false,
  clases = [],
  sinLocalStorage = false,
}: {
  guardado?: string;
  sistemaOscuro?: boolean;
  clases?: string[];
  sinLocalStorage?: boolean;
}): Html {
  const html: Html = { clases: new Set(clases), atributos: new Map() };
  vi.stubGlobal('localStorage', {
    getItem: (clave: string) => {
      if (sinLocalStorage) throw new Error('SecurityError');
      return clave === CLAVE_DEL_TEMA ? (guardado ?? null) : null;
    },
  });
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta === '(prefers-color-scheme: dark)' && sistemaOscuro,
  }));
  vi.stubGlobal('document', {
    documentElement: {
      classList: {
        add: (c: string) => html.clases.add(c),
        remove: (c: string) => html.clases.delete(c),
      },
      setAttribute: (nombre: string, valor: string) => html.atributos.set(nombre, valor),
    },
  });
  return html;
}

function correrScript() {
  new Function(SCRIPT_DEL_TEMA)();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('el script del tema, antes del primer pintado', () => {
  it('oscuro guardado pinta oscuro aunque el sistema esté en claro', () => {
    const html = navegador({ guardado: 'dark' });
    correrScript();
    expect([...html.clases]).toEqual(['dark']);
    expect(html.atributos.get('data-theme')).toBe('dark');
  });

  it('claro guardado pinta claro aunque el sistema esté en oscuro', () => {
    const html = navegador({ guardado: 'light', sistemaOscuro: true });
    correrScript();
    expect([...html.clases]).toEqual(['light']);
    expect(html.atributos.get('data-theme')).toBe('light');
  });

  it('Automático, nada guardado u otra cosa siguen al sistema', () => {
    for (const guardado of ['system', undefined, 'brutalism']) {
      const oscuro = navegador({ guardado, sistemaOscuro: true });
      correrScript();
      expect([...oscuro.clases]).toEqual(['dark']);
      expect(oscuro.atributos.get('data-theme')).toBe('dark');

      const claro = navegador({ guardado, sistemaOscuro: false });
      correrScript();
      expect([...claro.clases]).toEqual(['light']);
      expect(claro.atributos.get('data-theme')).toBe('light');
    }
  });

  it('sin localStorage sigue al sistema y no se cae', () => {
    const html = navegador({ sinLocalStorage: true, sistemaOscuro: true });
    correrScript();
    expect([...html.clases]).toEqual(['dark']);
  });

  it('cambia la clase que había, sin duplicarla ni dejar las dos, y respeta las demás', () => {
    const aOscuro = navegador({ guardado: 'dark', clases: ['h-full', 'light'] });
    correrScript();
    expect([...aOscuro.clases].sort()).toEqual(['dark', 'h-full']);

    const aClaro = navegador({ guardado: 'light', clases: ['h-full', 'dark'] });
    correrScript();
    expect([...aClaro.clases].sort()).toEqual(['h-full', 'light']);

    const igual = navegador({ guardado: 'dark', clases: ['dark'] });
    correrScript();
    expect([...igual.clases]).toEqual(['dark']);
  });

  it('si algo del navegador falta, el script no tira el error a la página', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'dark' });
    vi.stubGlobal('document', undefined);
    expect(correrScript).not.toThrow();
  });
});

describe('lo elegido', () => {
  it('solo claro y oscuro valen tal cual; lo demás es Automático', () => {
    expect(leerEleccion('light')).toBe('light');
    expect(leerEleccion('dark')).toBe('dark');
    expect(leerEleccion('system')).toBe('system');
    expect(leerEleccion(null)).toBe('system');
    expect(leerEleccion('oscuro')).toBe('system');
  });
});
