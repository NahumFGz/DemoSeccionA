# Crear y cargar los secrets de Actions

Los cinco de la sección 2 del [SKILL.md](../SKILL.md), en GitHub → el repo `DemoSeccionA` →
Settings → Secrets and variables → Actions → pestaña **Secrets** → «New repository secret». Los
carga el usuario: **ningún valor pasa por el chat de Claude** (nada se pega en el chat, y la
llave se copia con el chat cerrado o sin nada seleccionado en el editor, porque la extensión le
manda la selección a Claude).

## Los tres que no son secretos

| Nombre | Valor |
|---|---|
| `VPS_HOST` | `45.58.126.75` |
| `VPS_USER` | `nahum` |
| `GHCR_USERNAME` | `nahumfgz` |

## `VPS_SSH_KEY`: la llave del deploy

Es la misma de los otros repos del VPS, `~/.ssh/mixel_github_actions`, y su pública ya está en
`~nahum/.ssh/authorized_keys`. Desde la terminal de WSL:

```bash
# 1. Que entra (responde «ok» sin pedir contraseña)
ssh -i ~/.ssh/mixel_github_actions -o IdentitiesOnly=yes nahum@45.58.126.75 'echo ok'

# 2. La privada al portapapeles de Windows, sin mostrarla
clip.exe < ~/.ssh/mixel_github_actions
```

3. En GitHub, «New repository secret»: nombre `VPS_SSH_KEY`, se pega tal cual (con las líneas
   `-----BEGIN…` y `-----END…`) y «Add secret».
4. Se limpia el portapapeles: `echo . | clip.exe`.

**Una llave solo para este repo**, si se prefiere: si se filtra, se revoca sin tocar a los otros
proyectos (se borra su línea de `authorized_keys`). Se crea y se autoriza con la llave personal:

```bash
ssh-keygen -t ed25519 -N '' -C 'github-actions DemoSeccionA' -f ~/.ssh/secciona_github_actions
ssh-copy-id -i ~/.ssh/secciona_github_actions.pub -o IdentityFile=~/.ssh/antagas_watcher_wsl nahum@45.58.126.75
```

Y se sigue desde el paso 1 con `~/.ssh/secciona_github_actions`, y se anota en la sección 1 del
SKILL.md.

## `GHCR_TOKEN`: el VPS baja la imagen privada

Un PAT **classic** (los fine-grained no sirven para GHCR) con **solo** `read:packages`. Si el de
los otros repos del VPS está en el gestor de contraseñas y no venció, sirve el mismo. Si no:

1. github.com → foto → Settings → Developer settings → Personal access tokens → **Tokens
   (classic)** → «Generate new token (classic)».
2. Note: `GHCR lectura, VPS mixel`. Expiration: la que se quiera (90 días, o una fecha).
3. Scopes: marcar **solo `read:packages`**. «Generate token».
4. Se copia (GitHub lo muestra una sola vez) y se pega directo en el secret `GHCR_TOKEN` del repo.
   Si se va a reusar, al gestor de contraseñas; si no, a ningún otro lado.
5. Su vencimiento, en «Producción» de la skill estado-proyecto (la fecha, nunca el token).

**Renovarlo** antes de que venza: lo mismo, reemplazando el secret (el lápiz al lado de
`GHCR_TOKEN` → «Update secret») en cada repo que use ese token, y la fecha nueva en
estado-proyecto. No hace falta desplegar: el siguiente deploy lo usa.

## Comprobar

- En Secrets aparecen los cinco, con esos nombres exactos.
- El package `ghcr.io/nahumfgz/demo-seccion-a` lo crea el primer build (privado, del usuario
  `nahumfgz`): un PAT de ese usuario con `read:packages` lo lee sin más.
- El primer release a `master`: si el job `deploy` dice «se salta el deploy», falta uno; si falla
  el SSH o el `docker login`, [diagnostico.md](diagnostico.md).
