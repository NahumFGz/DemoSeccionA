// Cómo se muestran los datos de un proceso: el monto en soles, la fecha de Lima, el objeto y las
// páginas. Reglas puras, sin Astro, para probarlas con Vitest.
import { diaEnLima } from './fecha';

export type Categoria = 'servicio' | 'consultoria' | 'bien' | 'obra';

const NOMBRE_DE_CATEGORIA: Record<Categoria, string> = {
  servicio: 'Servicio',
  consultoria: 'Consultoría',
  bien: 'Bien',
  obra: 'Obra',
};

/** `'consultoria'` → «Consultoría». */
export function nombreDeCategoria(categoria: Categoria): string {
  return NOMBRE_DE_CATEGORIA[categoria];
}

const SOLES = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * El valor estimado como se lee en Lima, `S/ 1,234.50`; sin valor, «No publicado» (la entidad lo
 * reservó, o el SEACE trae 0). Otra moneda va con su código: `USD 1,234.50`.
 */
export function valorEstimado(monto: number | null, moneda = 'PEN'): string {
  if (monto === null) return 'No publicado';
  const prefijo = moneda === 'PEN' ? 'S/' : moneda;
  return `${prefijo} ${SOLES.format(monto)}`;
}

/** Una fecha ISO del SEACE como se lee en Lima: `2026-09-21T16:52:00-05:00` → `21/09/2026`. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = diaEnLima(new Date(iso)).split('-');
  return `${dia}/${mes}/${anio}`;
}

/** Las páginas de una sección: «Página 24», «Páginas 25–45»; sin dato, nada. */
export function paginas(inicio: number | null, fin: number | null): string | null {
  if (inicio === null) return null;
  if (fin === null || fin === inicio) return `Página ${inicio}`;
  return `Páginas ${inicio}–${fin}`;
}

/** Sin tildes y en minúscula, para buscar «tecnico» y encontrar «Técnico». */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
