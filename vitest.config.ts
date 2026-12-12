import { defineConfig } from 'vitest/config';

// Los unitarios: solo las reglas puras de `src/lib/` (lo que no dibuja), con su spec al lado. El
// entorno es `node`, sin DOM: lo que se ve en pantalla se revisa en el navegador.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
});
