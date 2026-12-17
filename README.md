# Analizador Inteligente de Contenido de Imágenes

Aplicación web que permite subir una imagen, la analiza con Google Cloud Vision y muestra una lista de etiquetas que describen su contenido, cada una con su porcentaje de confianza.

> **En desarrollo.** La API ya analiza imágenes, pero la interfaz web todavía no está disponible. El avance está en [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | Angular 22, Tailwind CSS 4, TypeScript 6 |
| Backend | Node.js, Express 5, TypeScript 6 |
| Análisis de imágenes | Google Cloud Vision |
| Pruebas y calidad | Vitest, Supertest, ESLint |

## Requisitos

- Node.js 22.22.3 o superior de la versión 22, 24.15 o superior de la versión 24, o 26 en adelante.
- npm, incluido con Node.js.
- Una API key de Google Cloud con Cloud Vision habilitado.

## Instalación

```bash
git clone https://github.com/gsantov/image-analyzer-node.git
cd image-analyzer-node

cd backend
npm ci

cd ../frontend
npm ci
```

## Variables de entorno

El backend lee su configuración de `backend/.env`. Para crearlo, copia el ejemplo desde la raíz del repositorio:

```bash
cp backend/.env.example backend/.env
```

Después, completa los valores en `backend/.env`:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `GOOGLE_VISION_API_KEY` | Sí | API key de Google Cloud. Sin ella, el backend no se inicia |
| `PORT` | No | Puerto del backend. Por defecto, `3000` |

Git ignora `backend/.env`. No publiques tu API key y, si es posible, limítala a Cloud Vision en la consola de Google Cloud.

## Ejecución local

El backend y el frontend se ejecutan a la vez, cada uno en su terminal. Los comandos parten de la raíz del repositorio.

**Terminal 1, backend** en `http://localhost:3000`:

```bash
cd backend
npm run dev
```

Para probar la API sin la interfaz, envía una imagen JPG o PNG de hasta 2 MB:

```bash
curl -F "image=@foto.jpg" http://localhost:3000/api/analyze
```

```json
{ "tags": [{ "label": "Dog", "confidence": 0.98 }] }
```

El backend comprueba el contenido del archivo, no su nombre. Algunas imágenes descargadas de internet son WebP aunque terminen en `.jpg`, y se rechazan con un error 415. Para usarlas, ábrelas en un editor y guárdalas como JPG o PNG.

**Terminal 2, frontend:**

```bash
cd frontend
npm start
```

Después, abre `http://localhost:4200` en el navegador.

## Otros comandos

Se ejecutan dentro de `backend/` o de `frontend/`:

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | Revisa el código |
| `npm run build` | Compila el proyecto en `dist/` |

## Documentación

- [Análisis y planificación](docs/01_ANALISIS_Y_PLANIFICACION.md): requisitos y criterios de aceptación.
- [Diseño de arquitectura](docs/02_DISENO_DE_ARQUITECTURA.md): componentes, contrato de la API y errores.
- [Estado del proyecto](PROJECT_STATUS.md): hitos y subtareas.
- [Changelog](CHANGELOG.md): cambios relevantes.
