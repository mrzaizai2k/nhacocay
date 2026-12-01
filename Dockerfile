# syntax=docker/dockerfile:1
# ---------- build: validate content, prerender every page to static HTML ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG VITE_SITE_URL=https://nhacocay.zailabs.studio
# Pitch demo: keep search engines out and show the "Bản demo" ribbon.
# When the owner goes live on their own domain: VITE_NOINDEX=false VITE_DEMO=false.
ARG VITE_NOINDEX=true
ARG VITE_DEMO=true
ARG VITE_ZAILABS_URL=https://zailabs.studio
ENV VITE_SITE_URL=${VITE_SITE_URL} VITE_NOINDEX=${VITE_NOINDEX} VITE_DEMO=${VITE_DEMO} VITE_ZAILABS_URL=${VITE_ZAILABS_URL}
# The SPA fallback is never used (every route is prerendered), so don't ship it.
RUN npm run build && npm run check:build && rm -f build/client/__spa-fallback.html
# X-Robots-Tag header for pitch builds (an empty file for live builds).
RUN mkdir -p /out && if [ "$VITE_NOINDEX" = "false" ]; then : > /out/robots-header.conf; \
    else echo 'add_header X-Robots-Tag "noindex, nofollow" always;' > /out/robots-header.conf; fi

# ---------- runtime: unprivileged nginx serving files only ----------
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /out/robots-header.conf /etc/nginx/snippets/robots-header.conf
COPY --from=build /app/build/client /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
