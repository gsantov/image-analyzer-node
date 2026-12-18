# Analizador de imágenes

Aplicación web que permite subir una imagen, la analiza con Google Cloud Vision y muestra las etiquetas que describen su contenido, cada una con su porcentaje de confianza.

- Admite imágenes JPG y PNG de hasta 2 MB, que se pueden elegir o arrastrar.
- Muestra las 5 etiquetas de mayor confianza, en inglés o, si se configura, en español.
- Se adapta a móvil, tableta y escritorio.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | Angular 22, Tailwind CSS 4, TypeScript 6 |
| Backend | Node.js, Express 5, TypeScript 6 |
| Análisis de imágenes | Google Cloud Vision |
| Traducción de etiquetas (opcional) | Google Cloud Translation |
| Ejecución en contenedores (opcional) | Docker, Nginx |
| Pruebas y calidad | Vitest, Supertest, ESLint |

## Requisitos

- Una API key de Google Cloud con la API Cloud Vision activada.
- Para ejecutar la aplicación, una de estas opciones:
  - **Docker** con Docker Compose.
  - **Node.js** 22.22.3 o superior de la versión 22, 24.15 o superior de la versión 24, o 26 en adelante. npm viene incluido.

## Configuración

Descarga el repositorio y crea `backend/.env` a partir del ejemplo:

```bash
git clone https://github.com/gsantov/image-analyzer-node.git
cd image-analyzer-node
cp backend/.env.example backend/.env
```

Después, escribe tu API key en `GOOGLE_VISION_API_KEY`, dentro de `backend/.env`. Las demás variables son opcionales:

| Variable | Obligatoria | Por defecto | Descripción |
|---|---|---|---|
| `GOOGLE_VISION_API_KEY` | Sí | Ninguno | API key con acceso a Cloud Vision. Sin ella, el backend no se inicia |
| `PORT` | No | `3000` | Puerto del backend |
| `LABELS_LANGUAGE` | No | `en` | Idioma de las etiquetas: `en` o `es` |
| `GOOGLE_TRANSLATE_API_KEY` | No | La clave de Vision | API key con acceso a Cloud Translation. Solo se usa con `LABELS_LANGUAGE=es` |

Si cambias `PORT`, cambia también el puerto del backend en `frontend/proxy.conf.json` o, si usas Docker, en `frontend/nginx.conf`.

Git ignora `backend/.env`. No publiques tu API key y, si es posible, limítala en la consola de Google Cloud a las API que usa la aplicación.

### Etiquetas en español

Vision devuelve las etiquetas en inglés. Para mostrarlas en español:

1. Activa la API Cloud Translation en tu proyecto de Google Cloud.
2. Si tu API key está limitada a ciertas API, añade Cloud Translation. También puedes crear otra clave y escribirla en `GOOGLE_TRANSLATE_API_KEY`.
3. Pon `LABELS_LANGUAGE=es` en `backend/.env` y reinicia el backend.

Si la traducción falla, la aplicación muestra las etiquetas en inglés y el backend registra el motivo en su consola.

## Ejecución con Docker

Desde la raíz del repositorio:

```bash
docker compose up --build
```

Abre `http://localhost:8080` en el navegador. Para detener la aplicación, pulsa Ctrl+C y ejecuta `docker compose down`.

La API key se lee al arrancar y no queda dentro de las imágenes. Si cambias `backend/.env`, vuelve a ejecutar `docker compose up --build`.

## Ejecución sin Docker

El backend y el frontend se ejecutan a la vez, cada uno en su terminal. Los comandos parten de la raíz del repositorio.

**Terminal 1, backend** en `http://localhost:3000`:

```bash
cd backend
npm ci
npm run dev
```

**Terminal 2, frontend:**

```bash
cd frontend
npm ci
npm start
```

Abre `http://localhost:4200` en el navegador. `npm ci` solo hace falta la primera vez.

## Uso de la API

`POST /api/analyze` recibe la imagen en el campo `image` de un formulario `multipart/form-data`. Con Docker, usa el puerto `8080` en lugar del `3000`:

```bash
curl -F "image=@foto.jpg" http://localhost:3000/api/analyze
```

En Windows PowerShell, escribe `curl.exe` en lugar de `curl`.

```json
{ "tags": [{ "label": "Dog", "confidence": 0.98 }] }
```

Los errores tienen siempre el mismo formato, con un código y un mensaje para el usuario:

```json
{ "error": { "code": "IMAGE_TOO_LARGE", "message": "La imagen no puede superar los 2 MB." } }
```

El contrato completo y todos los errores están en el [diseño de arquitectura](docs/02_DISENO_DE_ARQUITECTURA.md#6-diseño-de-api).

## Problemas frecuentes

| Problema | Solución |
|---|---|
| El backend no arranca y dice "Falta la variable de entorno GOOGLE_VISION_API_KEY" | Crea `backend/.env` y escribe en él tu API key |
| Una imagen `.jpg` se rechaza por su formato | Se comprueba el contenido, no el nombre. Algunas imágenes descargadas de internet son WebP aunque terminen en `.jpg`. Ábrela en un editor y guárdala como JPG o PNG |
| "No se pudo analizar la imagen" con imágenes válidas | Comprueba que la API key es correcta y tiene acceso a Cloud Vision. El motivo aparece en la consola del backend |
| Las etiquetas siguen en inglés con `LABELS_LANGUAGE=es` | Reinicia el backend y revisa su consola. Si la traducción falla, suele faltar activar Cloud Translation |

## Otros comandos

Se ejecutan dentro de `backend/` o de `frontend/`, después de `npm ci`:

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta las pruebas. No llaman a Google ni necesitan una API key |
| `npm run lint` | Revisa el código |
| `npm run build` | Compila el proyecto en `dist/` |

## Entender el código

Cada pieza describe su responsabilidad en un comentario. Para seguir una petición de principio a fin, lee los archivos en este orden:

1. `frontend/src/app/pages/analyzer/analyzer-page.ts`: coordina la pantalla y guarda su estado.
2. `frontend/src/app/services/analyze-api.ts`: envía la imagen a la API.
3. `backend/src/server.ts` y `backend/src/app.ts`: crean las dependencias y la aplicación Express.
4. `backend/src/routes/analyze.routes.ts`: conecta la recepción de la imagen con el controlador.
5. `backend/src/services/analyze.service.ts`: valida la imagen, la analiza y traduce las etiquetas.
6. `backend/src/providers/`: las interfaces de los proveedores y su implementación con Google.

Los diagramas, la responsabilidad de cada pieza y los pasos para cambiar de proveedor de IA están en el [diseño de arquitectura](docs/02_DISENO_DE_ARQUITECTURA.md#4-componentes-del-sistema).

## Documentación

- [Análisis y planificación](docs/01_ANALISIS_Y_PLANIFICACION.md): requisitos y criterios de aceptación.
- [Diseño de arquitectura](docs/02_DISENO_DE_ARQUITECTURA.md): componentes, contrato de la API y errores.
- [Estado del proyecto](PROJECT_STATUS.md): hitos y subtareas.
- [Changelog](CHANGELOG.md): cambios relevantes.
