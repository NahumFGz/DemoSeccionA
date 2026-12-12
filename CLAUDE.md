# Demo Sección A

Web estática con **Astro 7**, sin backend: todo se genera en el build, y en el VPS de MixelNodes
la sirve nginx detrás de Caddy. Tailwind v4, TypeScript estricto y pnpm. Las convenciones vienen
de la plantilla `platilla-nest-next`, recortadas a lo que sirve sin backend.

Cada tema tiene una skill, y se lee antes de trabajar en él:

- [estado-proyecto](.claude/skills/estado-proyecto/SKILL.md): qué es la demo, qué está hecho y qué
  sigue, antes de asumir que existe una página.
- [flujo-git](.claude/skills/flujo-git/SKILL.md): ramas desde `dev`, commits, unir y el release a
  `master`.
- [textos-ui](.claude/skills/textos-ui/SKILL.md): el idioma y el vocabulario de todo texto visible.
- [local-dev-workflow](.claude/skills/local-dev-workflow/SKILL.md): correr la web, qué revisar
  antes de unir, cómo va el código y qué hacer si algo no arranca.
- [despliegue](.claude/skills/despliegue/SKILL.md): la imagen (nginx con el build), `compose.yml`
  y `deploy.yml` al VPS de MixelNodes, el alta y el diagnóstico.

**Se trabaja en `dev`; cada push a `master` despliega** (`deploy.yml`) a
`https://secciona.gaaato.com`: `master` solo recibe el release desde `dev` (skill flujo-git). Se
commitea y se pushea solo cuando el usuario lo pide, y nada toca el VPS, Caddy ni Cloudflare sin
que lo pida explícito; si no, se le pasan los comandos.

**Idioma:** todo texto visible va en tuteo neutro de Perú (`Vuelve a ingresar`), nunca en voseo
(`Volvé`, `podés`). El código del negocio, en español (`TarjetaDePrecio`, `fechaEnPalabras`); lo
técnico, como se dice siempre (`Props`, `slot`, `id`).

**Colores, solo con los tokens** de `src/styles/global.css` (`bg-fondo`, `text-texto`…), que
cambian con el tema; nunca `dark:` con un color suelto.

**Un servidor se apaga solo por su puerto y solo el que escucha:** `pnpm astro dev stop`, o
`lsof -ti tcp:PUERTO -sTCP:LISTEN | xargs kill` con un puerto que levantaste tú. Nunca `pkill` ni
`killall` con un patrón.

## Comandos

- `pnpm astro dev --background` — la web en `http://localhost:4321`, en segundo plano.
- `pnpm build` (a `dist/`) y `pnpm preview`.
- `pnpm check` (`astro check`), `pnpm test` (Vitest, las reglas puras de `src/lib/`) y
  `pnpm format` (Prettier, ancho 100, comillas simples, con los plugins de Astro y Tailwind).
- `pnpm validar` — check, formato, unitarios y build: antes de commitear o unir.

@AGENTS.md
