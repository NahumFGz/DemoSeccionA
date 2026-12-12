// El día, el mes y «hoy», en la hora de Lima. Todo se guarda en UTC, pero el día del negocio es
// el de Lima, que va 5 horas detrás todo el año (Perú no tiene horario de verano): desde las
// 7 p. m. de Lima el día UTC ya es mañana, y el último día del mes, el mes que viene. Restar el
// desfase da la hora de Lima sin pasar por Intl ni por la zona del proceso, que en el build y en
// el CI es UTC. Una fecha de la web se arma con estos helpers, nunca a mano.

/** Lima va 5 horas detrás de UTC, todo el año. */
export const DESFASE_LIMA_MS = 5 * 3_600_000;

const DIA_MS = 24 * 3_600_000;

/** `'04:00'` → los ms que van de la medianoche a esa hora. */
function msDesdeLaMedianoche(hora: string): number {
  const [horas, minutos] = hora.split(':').map(Number);
  return (horas * 60 + minutos) * 60_000;
}

/**
 * El día de Lima (`aaaa-mm-dd`) de un instante: lo de las 9 p. m. es de ese día, aunque en UTC
 * ya sea el siguiente. Con `corte` (`'04:00'`), el de un día que empieza a esa hora, como un día
 * operativo que corta de madrugada: lo de antes del corte todavía es del día anterior.
 */
export function diaEnLima(instante: Date, corte = '00:00'): string {
  return new Date(instante.getTime() - DESFASE_LIMA_MS - msDesdeLaMedianoche(corte))
    .toISOString()
    .slice(0, 10);
}

/** Hoy en Lima, `aaaa-mm-dd` (con `corte`, como en `diaEnLima`). */
export function hoyEnLima(corte = '00:00'): string {
  return diaEnLima(new Date(), corte);
}

/** El mes de Lima (`aaaa-mm`) de un instante: lo de las 8 p. m. del 31 todavía es de ese mes. */
export function mesEnLima(instante: Date): string {
  return diaEnLima(instante).slice(0, 7);
}

/**
 * El instante en que empieza un día de Lima (`2026-10-19` → 05:00 UTC), o el de un día que
 * empieza a la hora de `corte`. `[inicio(d), inicio(d + 1))` es todo lo que `diaEnLima` pone en `d`.
 */
export function inicioDelDiaEnLima(dia: string, corte = '00:00'): Date {
  return new Date(Date.parse(`${dia}T00:00:00Z`) + DESFASE_LIMA_MS + msDesdeLaMedianoche(corte));
}

/**
 * Un día `n` días después (antes, con `n` negativo): `2026-12-31` y 1 → `2027-01-01`. Un plazo de
 * un año es `sumarDias(dia, 365)`, no el mismo día del año siguiente: desde un 29 de febrero, ese
 * día no existe.
 */
export function sumarDias(dia: string, n: number): string {
  return new Date(Date.parse(`${dia}T00:00:00Z`) + n * DIA_MS).toISOString().slice(0, 10);
}

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** El día de Lima de un instante, en palabras y con año: «14 de noviembre de 2026». */
export function fechaEnPalabras(instante: Date): string {
  const [anio, mes, dia] = diaEnLima(instante).split('-').map(Number);
  return `${dia} de ${MESES[mes - 1]} de ${anio}`;
}
