---
name: flujo-git
description: Todo lo de git en la demo: ramas desde dev, Conventional Commits en español, unir con --no-ff y el release de dev a master, que despliega y sube la versión. Usar siempre que se vaya a commitear, pushear, crear una rama, unir, «pasar a master», desplegar o publicar una versión, aunque no digan «git».
---

# Flujo de git

`dev` es la rama de trabajo; **`master` es solo para desplegar**: cada push a `master` dispara
`deploy.yml` (skill [despliegue](../despliegue/SKILL.md)). Nunca un commit directo en `master`.
Se commitea y se pushea solo cuando el usuario lo pide.

## Ramas

- Un ajuste chico (un texto, un estilo, un doc) va **directo en `dev`**, con `pnpm validar`.
- Algo más grande, una rama desde `dev` al día (`git switch dev && git pull && git switch -c
  <rama>`): `feat/`, `fix/`, `docs/`, `refactor/`, `style/`, `test/`, en kebab-case y en español
  (`feat/seccion-de-precios`).
- Se une **en local, sin PR**, siempre con merge commit aunque se pueda fast-forward. Por eso CI
  (`ci.yml`) corre solo si se abre un PR: un push a `dev` no corre nada, y el gate de verdad es el
  de este paso y el del deploy.

  ```bash
  pnpm validar
  git switch dev && git pull --ff-only
  git merge --no-ff <rama> -m "Merge <rama>: <qué entrega, en una frase>"
  git push origin dev
  ```

  Así cada rama queda como una burbuja en el grafo, `git log --first-parent dev` lista una rama
  por línea y `git revert -m 1 <merge>` deshace una rama entera.
- **Antes de unir,** si la rama renombró o borró una página, un componente o un token de color,
  `git grep` el nombre viejo en el código, las skills, `CLAUDE.md` y el README, y reescribir lo
  que quede.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/es/), en español:
`tipo(área): qué hace la web ahora`, en minúscula salvo los nombres propios y el código, y sin
punto final.

- **Tipos:** `feat` (algo nuevo que se ve), `fix`, `docs` (skills, `CLAUDE.md`, README), `test`,
  `refactor`, `style`, `perf`, `ci` (workflows), `build` (Docker, nginx, compose, dependencias) y
  `chore`.
- **Áreas:** la página o la sección (`inicio`, `contacto`, `tema`), o `deploy`, `skills`,
  `estado` (estado-proyecto), `release`; se omite si cruza todo.
- El título dice qué hace la web ahora, no qué se tocó:
  `fix(contacto): el formulario se lee bien en celular`, no `fix: arreglar css`.
- **Cuerpo** opcional, en prosa a ~72 columnas: el porqué y lo que no se ve en el diff. Un commit
  = un cambio que se entiende solo. Un formato masivo (`pnpm format`) va en su propio commit.
- **No se commitea** lo del `.gitignore`: `.env`, `dist/`, `.astro/`, `node_modules/`. Si aparece
  en `git status`, falta en el `.gitignore`.
- **Al cerrar un cambio que se ve,** «El estado de hoy» y «Lo que existe» de la skill
  [estado-proyecto](../estado-proyecto/SKILL.md) se ponen al día en el mismo commit o en el
  siguiente. Los documentos dicen lo que es verdad hoy, sin «antes» ni «corregido en…».

## Release: `dev` → `master`

Cuando el usuario lo pide («pasar a master», «desplegar»). **Todo release sube la versión**: sin
eso el deploy se frena (abajo, «El candado»).

**¿Hace falta un release?** Solo si hay algo que se ve en la web. Lo que no se ve (skills, CI, un
refactor) espera al siguiente. Si hay que desplegar igual (un arreglo de infraestructura), versión
de parche.

1. **En `dev`, antes del merge**, un commit `chore(release): v<versión>` con la versión en
   `package.json`: `0.1.0` → `0.2.0` si trae algo nuevo; `0.1.1` si son solo arreglos.
2. **El merge y el push:**

   ```bash
   pnpm validar
   git switch master && git pull --ff-only
   git merge --no-ff dev -m "release: v<versión>, <qué sale, en una frase>"
   git push origin master          # dispara el deploy
   git switch dev && git merge --ff-only master && git push origin dev
   ```

3. **Después del deploy** (Actions dice «En producción: v<versión> (<sha>)», o
   `curl -s https://secciona.gaaato.com/version` responde esa versión y ese sha): en `dev`, un
   `docs(estado): v<versión> en producción` que reescribe «Producción» de estado-proyecto.

### El candado

El job `version` de `deploy.yml` lee la versión del `package.json` y busca el tag `v<versión>` en
el repo. Si ya está en otro commit, el release no subió la versión: se frena antes de construir,
con un error que lo dice. Un deploy que termina bien crea ese tag; volver a correr el mismo commit
pasa. Un deploy que se saltó por falta de secrets no crea el tag.
