FROM node:22-alpine AS build
ENV NODE_OPTIONS=--max-old-space-size=4096
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --cache .npm --prefer-offline
COPY . .
ARG API_BASE_URL=/api/v1
RUN sed -i "s|apiBaseUrl: '[^']*'|apiBaseUrl: '${API_BASE_URL}'|" src/environments/environment.ts \
 && sed -i "s|useMockAuth: true|useMockAuth: false|" src/environments/environment.ts \
 && npm run build

FROM nginxinc/nginx-unprivileged:alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/00-app.conf
COPY --from=build /app/dist/flash-voucher-hunter-angular/browser /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
