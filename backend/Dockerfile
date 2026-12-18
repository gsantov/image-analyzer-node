# Imagen del backend. La API key no se copia: se pasa al ejecutar el contenedor (CA-23).

# Etapa de compilación: incluye TypeScript y las demás herramientas de desarrollo.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

# Imagen final: solo el código compilado y las dependencias de producción.
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# Sin permisos de administrador dentro del contenedor.
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
