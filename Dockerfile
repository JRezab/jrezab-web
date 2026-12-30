# jrezab.cz pro VPS: Nuxt build, pak štíhlý běhový obraz jen s .output.
# Spouští deploy/docker-compose.yml, viz deploy/README.md.

FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
# pnpm-workspace.yaml nese nastavení pnpm (minimumReleaseAge), musí tu být už pro install.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# postinstall (nuxt prepare) potřebuje zdrojáky, pouští se až po COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm exec nuxt prepare && pnpm build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
