# Imagen del frontend: la compilación de Angular servida por Nginx.

# Etapa de compilación: Node y las dependencias solo hacen falta aquí.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Imagen final: solo Nginx y los archivos estáticos.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/image-analyzer-frontend/browser /usr/share/nginx/html
EXPOSE 80
