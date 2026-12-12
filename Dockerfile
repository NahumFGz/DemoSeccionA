# Una sola imagen: Astro se compila en Node y nginx sirve el `dist/` estático. Sin backend: en
# runtime no hay Node, ni variables, ni secretos.
FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
# El commit del build, desde deploy.yml: GET /version lo dice y el deploy comprueba que es el suyo.
ARG COMMIT=local
RUN node -e "const fs=require('node:fs');fs.writeFileSync('dist-version.json',JSON.stringify({commit:process.argv[1],version:require('./package.json').version}))" "$COMMIT"

# nginx sin root: escucha en 3000 (el `expose` de compose.yml y el reverse_proxy de Caddy) y
# escribe solo en /tmp, así el contenedor corre con `read_only`.
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/dist-version.json /usr/share/nginx/version.json
EXPOSE 3000
