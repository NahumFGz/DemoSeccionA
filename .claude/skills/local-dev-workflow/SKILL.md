---
name: local-dev-workflow
description: Cómo correr, revisar y depurar la demo en local: setup, `pnpm dev` (en segundo plano), el puerto, qué correr antes de unir y qué hacer si algo no arranca. Usar siempre que se vaya a levantar la web, aparezca un error de arranque o de build (EADDRINUSE, astro check), o no quede claro qué correr, aunque no digan «local».
---

# Correr la demo en local

Requiere Node 22.23+ y `corepack enable` (pnpm se fija por `packageManager` en `package.json`: no
instalar otra versión a mano).

## 1. Setup y servidor

```bash
pnpm install
pnpm astro dev --background   # http://localhost:4321
pnpm astro dev status         # o: stop, logs
```

El servidor va en segundo plano (así no bloquea la terminal del agente); `astro dev logs` muestra
lo que escribe. `pnpm build` y `pnpm preview` sirven lo mismo que se desplegaría (`dist/`).

**Un servidor se apaga solo por su puerto y solo el que escucha:** `pnpm astro dev stop`, o
`lsof -ti tcp:4321 -sTCP:LISTEN | xargs kill` con un puerto que levantaste tú. Nunca sin
`-sTCP:LISTEN`, que mata también a quien está conectado, ni `pkill -f` ni `killall` con un patrón
general: alcanza a los otros proyectos, y así se cayeron una vez VS Code y Docker Desktop. Si algo
ajeno ocupa tu puerto, no lo mates: pregunta.

## 2. Qué correr

| Momento | Qué se corre |
|---|---|
| Mientras desarrollas | La página en el navegador, en el ancho de celular y de escritorio, y en los dos temas. `pnpm test` si tocaste `src/lib/`. |
| Antes de commitear o unir | `pnpm validar`: `astro check` (tipos), `prettier --check`, los unitarios y el build. |
| Si falla el formato | `pnpm format`, y volver a correr `pnpm validar`. |

- **Los unitarios** (Vitest, entorno `node`) son solo para las reglas puras de `src/lib/`, con su
  `.spec.ts` al lado; una regla nueva entra con su spec y sus casos borde. Lo que dibuja se revisa
  en el navegador.
- **Lo que depende de «hoy»** se arma con `src/lib/fecha.ts` y se prueba entre las 7 p. m. y la
  medianoche de Lima, cuando el día UTC ya es el siguiente.

## 3. Cómo va el código

- **Páginas** en `src/pages/`, cada una con `Layout` (`titulo` y `descripcion`). **Componentes**
  en `src/components/`, con nombre propio en español (`TarjetaDePrecio.astro`).
- **Colores, solo con los tokens** de `src/styles/global.css` (`bg-fondo`, `text-texto`,
  `text-tenue`, `bg-superficie`, `border-borde`, `bg-acento`): cambian solos con el tema. Nunca
  `dark:` con un color suelto; un color nuevo entra en `@theme` con su par en `.dark`.
- **JavaScript en el navegador,** solo el que haga falta, en un `<script>` del componente. Una
  isla de React u otro framework se suma con `pnpm astro add` si de verdad se necesita.
- Antes de usar una API de Astro que no conozcas, su guía en https://docs.astro.build (las de
  `AGENTS.md`): Astro 7 puede no ser lo que recuerdas.

## 4. Si algo no arranca

- **`EADDRINUSE` en 4321** → otro `astro dev` (quizá en segundo plano): `pnpm astro dev status`, y
  se apaga como dice la sección 1. Astro sube a 4322 solo si 4321 está tomado: mira la URL que
  imprime.
- **`astro check` no soporta TypeScript 7** → `typescript` va en `^6` en `devDependencies`: no se
  sube hasta que Astro lo soporte.
- **La imagen de producción** (nginx) se prueba en local con Docker: skill despliegue, sección 4.
- **Los tipos de `astro:*` no existen** → `pnpm astro sync` (los genera en `.astro/`, que no va en
  git).
