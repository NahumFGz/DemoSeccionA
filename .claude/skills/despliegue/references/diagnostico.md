# Cuando el deploy falla o la URL responde raro

## En GitHub Actions

- **Falla `validar`** → no es el deploy: `pnpm validar` en local (skill local-dev-workflow).
- **Falla el job `version`** («La v… ya se desplegó») → el release no subió la versión: skill
  flujo-git, «Release».
- **El job `deploy` termina en verde con un aviso «se salta el deploy»** → falta un secret
  ([secrets.md](secrets.md)). Es lo esperado antes del alta.
- **`invalid tag …: repository name must be lowercase`** → el owner de GHCR va escrito a mano en
  minúsculas (`IMAGEN` en `deploy.yml`).
- **«La imagen de compose.yml tiene que terminar en :${IMAGEN_COMMIT:-latest}»** → alguien cambió
  la línea `image:` de `compose.yml`: el `sed` del deploy la busca tal cual.
- **Falla el SSH** (`Permission denied`, `Host key verification failed`) → `VPS_SSH_KEY` no es la
  privada de `~/.ssh/mixel_github_actions`, o su pública no está en `~nahum/.ssh/authorized_keys`
  ([secrets.md](secrets.md)).
- **`docker login` o `pull` falla en el VPS (`denied`, `unauthorized`)** → `GHCR_TOKEN` venció o
  no tiene `read:packages` (SKILL.md, sección 2).
- **Falla «Comprobar lo desplegado»** → `curl https://secciona.gaaato.com/version`: si responde
  otro commit, el contenedor no se reemplazó (el log del paso `Deploy` no dice «deploy
  completo»); si responde HTML o un error de Cloudflare, mira la sección de abajo.

## En el VPS

```bash
ssh -i ~/.ssh/antagas_watcher_wsl nahum@45.58.126.75
cd /srv/apps/demo-seccion-a
docker compose ps                    # arriba y healthy
docker compose logs --tail 50 web    # el log de acceso y los errores de nginx
docker logs caddy --tail 50          # el certificado y los upstreams
```

- **`up --wait` termina en `unhealthy`** → nginx no arrancó o no sirve `/version`:
  `docker compose logs web`. Casi siempre es un error en `docker/nginx.conf`; se prueba en local
  (SKILL.md, sección 4).
- **502 de Caddy** → el contenedor no está en `proxy`, no se llama `demo-seccion-a` o no levantó.
- **526 o 525 de Cloudflare** → Caddy no tiene certificado: SKILL.md, sección 3, paso 1.
- **La página carga sin estilos** → el HTML pide un `/_astro/…css` que la imagen no tiene: un HTML
  viejo en la caché del navegador o de Cloudflare. Recargar sin caché; si sigue, purgar la caché
  de la zona en Cloudflare.
- **Una ruta da 404 y en `pnpm dev` existe** → es una ruta dinámica sin `getStaticPaths`, o algo
  que solo existe con servidor: la web es estática y nginx sirve solo lo que está en `dist/`.
