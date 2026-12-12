---
name: estado-proyecto
description: Qué es la demo, qué está hecho y qué sigue. Usar antes de asumir que existe una página o una sección, cuando pregunten «en qué está el proyecto», «qué sigue» o «qué rama creo», o cuando aparezcan términos de la demo.
---

# Estado de la demo

> **Por llenar:** qué es la demo y para quién, en una o dos frases, cuando se defina.

## El estado de hoy

Es el único lugar donde está; se pone al día al cerrar cada cambio (skill
[flujo-git](../flujo-git/SKILL.md), «Arrancar y cerrar un cambio»).

- **Fase:** la base, sin contenido propio.
- **En curso:** ninguna rama.
- **Sigue:** definir el contenido y las páginas de la demo, y el primer release a `master`
  (skill flujo-git): el alta en el VPS de MixelNodes ya está (DNS, el bloque de Caddy y los
  secrets).
- **Producción:** `https://secciona.gaaato.com`, todavía sin deploy (Caddy responde 502 hasta que
  el contenedor exista).
- **Vence:** el `GHCR_TOKEN` del repo, el **2027-01-10**: renovarlo antes (skill despliegue,
  `references/secrets.md`), o el deploy falla en el `docker login`.

## Lo que existe

Un renglón por página o pieza, con lo que el visitante ve hoy.

- **Base:** Astro estático, sin backend, con Tailwind v4 y los tokens de color de
  `src/styles/global.css`; el layout (`src/layouts/Layout.astro`) con el tema Claro, Oscuro o
  Automático al pie de cada página; las fechas de Lima (`src/lib/fecha.ts`).
- **Inicio** (`/`): el título de la demo y la fecha del build.
- **Deploy:** la imagen (nginx sin root sirviendo `dist/`, `/version` con el commit),
  `compose.yml` y `deploy.yml` al VPS de MixelNodes en cada release a `master`; se salta mientras
  falten los secrets.

## Las decisiones

Lo que se decidió y su porqué, en una línea cada una; lo que deja de valer se reescribe.

- **Sin backend:** todo se genera en el build (`output: 'static'`, el de Astro por defecto). Un
  dato que cambie va en el código o en una colección de contenido, no en una API.
