# Etapa 1: Compilar la aplicación React JS con Vite
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .

# URL de la API (por defecto producción en Render; docker-compose pasa localhost en local)
ARG VITE_API_URL=https://esportsnexus.onrender.com/api
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# Etapa 2: Servir los archivos estáticos compilados con Nginx
FROM nginx:alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
