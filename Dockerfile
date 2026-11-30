# --- Base Node ---
FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci

# --- Cible Développement (Hot-Reload) ---
FROM base AS dev
COPY . .
EXPOSE 4200
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0", "--poll", "2000"]

# --- Cible Build Production ---
FROM base AS builder
COPY . .
RUN npm run build -- --configuration production

# --- Cible Production (Nginx léger) ---
FROM nginx:alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/gsb-front/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
