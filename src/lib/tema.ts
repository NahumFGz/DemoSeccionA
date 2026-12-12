// El tema de toda la web: claro, oscuro o el del sistema, guardado en `tema`. Se pinta oscuro con
// la clase `dark` y `data-theme="dark"` en <html>, y los tokens de `styles/global.css`
// (`bg-fondo`, `text-texto`, `bg-superficie`…) cambian con ella: no hay otro mecanismo, ni
// `prefers-color-scheme` en el CSS.
//
// Lo aplica `aplicarTemaGuardado`, dos veces: el script del <head> (`SCRIPT_DEL_TEMA`, en
// `layouts/Layout.astro`), antes del primer pintado y en toda página, y el script de
// `components/InterruptorDeTema.astro` cada vez que cambia lo elegido o el sistema. Es una sola
// función para que los dos no digan cosas distintas.

export const CLAVE_DEL_TEMA = 'tema';

/** Lo que se elige; `system` sigue al celular o a la computadora. */
export type EleccionDeTema = 'light' | 'dark' | 'system';

/** Lo que se pinta. */
export type Tema = 'light' | 'dark';

export const CONSULTA_OSCURO = '(prefers-color-scheme: dark)';

/** Lo guardado, o `system` si no hay nada o es otra cosa. */
export function leerEleccion(guardado: string | null): EleccionDeTema {
  return guardado === 'light' || guardado === 'dark' ? guardado : 'system';
}

/**
 * Lee lo guardado y el sistema, y lo pone en <html>. Va entera al script del <head> por su texto:
 * no puede usar nada de afuera, solo su parámetro y lo del navegador.
 */
export function aplicarTemaGuardado(clave: string): void {
  let guardado: string | null = null;
  try {
    guardado = localStorage.getItem(clave);
  } catch {
    // Sin localStorage (bloqueado o en privado), sigue al sistema.
  }
  const oscuro =
    guardado === 'dark' ||
    (guardado !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  const tema = oscuro ? 'dark' : 'light';
  const raiz = document.documentElement;
  raiz.classList.remove(oscuro ? 'light' : 'dark');
  raiz.classList.add(tema);
  raiz.setAttribute('data-theme', tema);
}

export const SCRIPT_DEL_TEMA = `try{(${aplicarTemaGuardado.toString()})(${JSON.stringify(
  CLAVE_DEL_TEMA,
)})}catch(e){}`;
