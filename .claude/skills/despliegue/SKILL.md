---
name: despliegue
description: El deploy de la demo (secciona.gaaato.com) al VPS de MixelNodes: qué hace deploy.yml (incluido el candado de versión), la imagen (nginx sirviendo el build de Astro), compose.yml, los secrets y cómo se crean, el alta (DNS en Cloudflare, el bloque de Caddy, la red proxy), cómo volver a una versión anterior, cómo probar la imagen en local y el diagnóstico. Usar al tocar el deploy, el Dockerfile, nginx o compose, si falla un job de Actions, al dar de alta la demo o si la URL pública responde raro.
---

# Deploy de la demo

Push a `master` (el release desde `dev`, skill flujo-git) → `deploy.yml`:

1. **validar** (`validar.yml`, `pnpm validar` en una máquina limpia) y **version** (el candado: si
   el tag `v<versión>` del `package.json` ya está en otro commit, el release no subió la versión y
   se frena; skill flujo-git, «Release»). Si alguno falla, no se construye nada.
2. **build:** la imagen se construye en el runner y sube a GHCR, privada, con la etiqueta del
   commit.
3. **deploy:** por SSH sube `compose.yml` (con esa etiqueta en lugar de `${IMAGEN_COMMIT:-latest}`)
   a `/srv/apps/demo-seccion-a/`, levanta el contenedor esperando su healthcheck, borra las
   imágenes viejas del proyecto, comprueba que `https://secciona.gaaato.com/version` responde su
   commit y etiqueta `v<versión>`. **Sin los secrets del VPS, se salta con un aviso:** la imagen
   queda en GHCR, el run no queda en rojo y no hay tag.

Sin staging ni rollback automático. **Para volver a una versión anterior:** en Actions, el run de
Deploy de ese release → «Re-run all jobs» (vuelve a subir su `compose.yml`, con su imagen, que
sigue en GHCR). Para deshacer un cambio de verdad: un revert en `dev` y un release nuevo (nunca un
commit directo en `master`).
`workflow_dispatch` corre la punta de `master`, no un commit viejo.

## 1. Las piezas

| Qué | Dónde |
|---|---|
| VPS | MixelNodes, `45.58.126.75`, usuario `nahum`, 8 GB y 4 núcleos compartidos con otros proyectos. Entrar: `ssh -i ~/.ssh/antagas_watcher_wsl nahum@45.58.126.75` |
| Imagen | `ghcr.io/nahumfgz/demo-seccion-a:<sha>` (owner en minúsculas, a mano: GHCR rechaza mayúsculas) |
| Contenedor | `demo-seccion-a`, red `proxy`, puerto 3000, de solo lectura, 64 MB, medio núcleo, sin capacidades |
| Proxy | Caddy de mixel, repo `caddy-mixel-vps-config` (`conf/Caddyfile`), con sus reglas en su `CLAUDE.md` |
| DNS | Cloudflare, zona `gaaato.com`: A `secciona` → `45.58.126.75`, Proxied |
| URL | `https://secciona.gaaato.com` (`URL_PUBLICA` en `deploy.yml`) |

**La imagen** (`Dockerfile`): Astro se compila en `node:24-alpine` y `nginxinc/nginx-unprivileged`
sirve el `dist/` en el puerto 3000, sin root (`docker/nginx.conf`). En runtime no hay Node, ni
`.env`, ni secretos: un dato que cambie se cambia en el código y se despliega. nginx sirve:

- **`/version`**: `{ commit, version }`, que se escribe en el build (`ARG COMMIT`), sin caché. Es
  lo que pide «Comprobar lo desplegado» y el healthcheck.
- **`/_astro/*`**, con caché de un año (`immutable`): sus nombres llevan hash.
- **`/ruta`** sirve `ruta/index.html`, y lo que no existe, `404.html` (una `src/pages/404.astro`, si
  la demo la tiene).
- La compresión y el TLS los pone Caddy (`encode zstd gzip`), no nginx.

## 2. Secrets (Settings → Secrets and variables → Actions → Secrets)

| Secret | Valor |
|---|---|
| `VPS_HOST` | `45.58.126.75` |
| `VPS_USER` | `nahum` |
| `VPS_SSH_KEY` | la privada de `~/.ssh/mixel_github_actions`, la misma de los otros repos del VPS (su pública ya está en `~nahum/.ssh/authorized_keys`) |
| `GHCR_USERNAME` | `nahumfgz` |
| `GHCR_TOKEN` | PAT classic con **solo** `read:packages`: el VPS solo lee de GHCR |

`GITHUB_TOKEN` (el push a GHCR y el tag de la versión, desde el runner) es automático.

**Ningún valor de un secret pasa por el chat de Claude:** los carga el usuario, desde su terminal
y el navegador. Cómo se crea y se carga cada uno, y cómo se renueva el `GHCR_TOKEN`:
[references/secrets.md](references/secrets.md).

## 3. Alta (una sola vez)

En este orden; los pasos 1 y 2 tocan infraestructura compartida y los hace o aprueba el usuario.

1. **DNS primero** (regla 7 del Caddy: si el registro no existe, Caddy reintenta el certificado y
   choca con los límites de Let's Encrypt). **Hecho:** A `secciona` → `45.58.126.75`, Proxied, a un
   solo nivel bajo la zona (el certificado gratis de Cloudflare cubre solo `*.gaaato.com`). La zona
   ya está en Full (strict) y sin «Always Use HTTPS» por `coach.gaaato.com` (Caddy saca el
   certificado por HTTP-01). Hasta que Caddy tenga el bloque, Cloudflare responde 525. Si falla el
   certificado, el registro en «DNS only» hasta que Caddy lo emita y luego Proxied.
2. **Caddy:** el bloque en `caddy-mixel-vps-config/conf/Caddyfile`, con su fila en la tabla de
   hosts de su `CLAUDE.md`, por su propio flujo (`dev` → `master`; su push recarga Caddy).
   **Hecho** (release `c0d6af5` de `caddy-mixel-vps-config`):

   ```caddyfile
   # Demo Sección A (repo DemoSeccionA, /srv/apps/demo-seccion-a). Estática: nginx sirve el build
   # de Astro.
   secciona.gaaato.com {
   	import privado
   	encode zstd gzip
   	reverse_proxy demo-seccion-a:3000
   }
   ```

   `import privado` (regla 11) pone `noindex` y un `robots.txt` que no deja entrar: ningún sitio de
   ese servidor es para buscadores. Si la demo tiene que salir en Google, va a Cloudflare Pages y
   no a este VPS.
3. **Secrets** (sección 2). **Hecho:** los cinco cargados. La red `proxy` ya existe en el VPS.
4. **El primer release** `dev` → `master` despliega (skill flujo-git). Entre el bloque de Caddy y
   ese release, Caddy da 502.

## 4. Probar la imagen en local

Antes de pushear un cambio al `Dockerfile`, a `docker/nginx.conf` o a `compose.yml`:

```bash
docker network ls | grep -q proxy || docker network create proxy   # una vez
docker compose up --build -d --wait     # compose.yml + compose.override.yml, mergeados solos
curl -s http://localhost:4330/version   # {"commit":"local",...}
docker compose down
```

`compose.override.yml` agrega el `build:` y publica el puerto **4330** solo en local; nunca sale
de la máquina (el deploy sube solo `compose.yml`). No prueba Caddy, TLS ni Cloudflare.

## 5. Diagnóstico

Qué mirar cuando falla un job o la URL responde raro:
[references/diagnostico.md](references/diagnostico.md).
