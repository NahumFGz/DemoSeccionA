---
name: estado-proyecto
description: Qué es la demo, qué está hecho y qué sigue. Usar antes de asumir que existe una página o una sección, cuando pregunten «en qué está el proyecto», «qué sigue» o «qué rama creo», o cuando aparezcan términos de la demo.
---

# Estado de la demo

Un catálogo de términos de referencia (TDR) de procesos de contratación del Estado de 2026: el TDR
sacado del capítulo III de las Bases publicadas en el SEACE, para leerlo sin abrir el PDF.

## El estado de hoy

Es el único lugar donde está; se pone al día al cerrar cada cambio (skill
[flujo-git](../flujo-git/SKILL.md), «Arrancar y cerrar un cambio»).

- **Fase:** la demo inicial del catálogo de TDR (propuesta A + B del lienzo de diseño).
- **En curso:** `feat/catalogo-tdr` (worktree del agente): `scripts/tdr/`, que descarga las
  Bases y arma los JSON de lo que viene en texto; sin unir.
- **Sigue:** unir el script a `dev` y decidir si se agrega OCR: de 17 Bases bajadas, solo 4
  traían el TDR en texto.
- **Producción:** v0.3.0 en `https://secciona.gaaato.com` (release `e1d7885`, 2026-12-11): el
  catálogo de TDR con 10 procesos y la ficha de cada uno.
- **Vence:** el `GHCR_TOKEN` del repo, el **2027-01-10**: renovarlo antes (skill despliegue,
  `references/secrets.md`), o el deploy falla en el `docker login`.

## Lo que existe

Un renglón por página o pieza, con lo que el visitante ve hoy.

- **Base:** Astro estático, sin backend, con Tailwind v4 y los tokens de color de
  `src/styles/global.css`; el layout (`src/layouts/Layout.astro`) con el tema Claro, Oscuro o
  Automático al pie de cada página; las fechas de Lima (`src/lib/fecha.ts`).
- **Catálogo** (`/`): 10 procesos (4 armados por script desde el texto, 6 transcritos de
  capturas de las Bases escaneadas), los de `src/content/tdr/*.json` (colección con su contrato en
  `src/content.config.ts`), filtrables por palabra clave, objeto y departamento, con el «TDR en
  corto» del elegido. Formato de soles, fechas y páginas en `src/lib/tdr.ts`.
- **Ficha** (`/tdr/<id>/`): el resumen, las secciones 3.1 a 3.5 del capítulo III con sus
  subsecciones y páginas, y el enlace a las Bases en el SEACE.
- **Deploy:** la imagen (nginx sin root sirviendo `dist/`, `/version` con el commit),
  `compose.yml` y `deploy.yml` al VPS de MixelNodes en cada release a `master`; el alta está hecha
  (DNS, Caddy y secrets).

## Las decisiones

Lo que se decidió y su porqué, en una línea cada una; lo que deja de valer se reescribe.

- **Datos procesados antes, no en vivo:** el SEACE bloquea las IP de nube y de fuera del Perú;
  las Bases se bajan desde una IP peruana y la web solo lee los JSON.
- **Solo casos sencillos:** entra un proceso con las Bases en PDF y el capítulo III en texto, o
  transcrito a mano desde capturas (`calidad: "captura"`); sin OCR por ahora.
- **Sin backend:** todo se genera en el build (`output: 'static'`, el de Astro por defecto). Un
  dato que cambie va en el código o en una colección de contenido, no en una API.
