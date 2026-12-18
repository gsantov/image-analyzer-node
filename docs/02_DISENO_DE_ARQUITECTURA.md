# Diseño de arquitectura

Documentos relacionados: [análisis y planificación](01_ANALISIS_Y_PLANIFICACION.md), [estado del proyecto](../PROJECT_STATUS.md) y [changelog](../CHANGELOG.md).

## 1. Objetivo del diseño

Definir los componentes, contratos y estructura necesarios para implementar los requisitos del análisis con la solución más simple que sea fácil de probar y mantener.

## 2. Decisiones y principios arquitectónicos

| ID | Decisión | Origen | Motivo | Alternativa descartada |
|---|---|---|---|---|
| DA-01 | Angular con Tailwind, y Express con TypeScript | ARQ, USR | Stack elegido por el usuario | No aplica |
| DA-02 | Un repositorio con dos proyectos npm independientes: `frontend/` y `backend/` | Decisión de diseño | Una sola URL de entrega y sin herramientas adicionales | npm workspaces o Nx: no hay código compartido que los justifique |
| DA-03 | El servicio depende de la interfaz `ImageAnalyzer`, no de Google Vision | Decisión de diseño, RNF-002 | Permite probar la lógica sin red y cambiar de proveedor | Llamar a Vision directamente desde el servicio |
| DA-04 | Controlador y servicio separados: `AnalyzeController` trata HTTP y `AnalyzeService` contiene el caso de uso | USR, RNF-001, RNF-002 | Cada clase tiene una sola responsabilidad y la lógica se prueba sin Express | Controlador que valida y llama a `ImageAnalyzer` |
| DA-05 | Llamar a Vision por REST con el `fetch` de Node.js | Decisión de diseño | Es una única llamada y evita una dependencia grande | Cliente oficial `@google-cloud/vision` |
| DA-06 | La imagen se procesa en memoria, sin guardarla | Decisión de diseño | Ocupa 2 MB como máximo y ninguna fuente pide conservarla | Archivos temporales |
| DA-07 | En desarrollo, el proxy de Angular envía `/api` al backend | Decisión de diseño | Evita configurar CORS | Middleware `cors` |
| DA-08 | Toast propio, con un servicio y un componente | Decisión de diseño | Es pequeño y no depende de que una librería admita la versión de Angular | `ngx-toastr` |
| DA-09 | Estado del frontend con signals en la página | Decisión de diseño | Hay una sola pantalla | NgRx |
| DA-10 | Carpetas por tipo de pieza en ambos proyectos | USR | Con una sola funcionalidad, es más fácil encontrar cada archivo | Carpetas por funcionalidad, que mezclaban todos los tipos |

## 3. Arquitectura general

### 3.1 Estilo arquitectónico y justificación

Cliente y servidor, con un backend sin estado organizado en controlador, servicio e integración externa. El único límite abstracto es `ImageAnalyzer`, porque separa el sistema de su única dependencia externa.

Se descartan microservicios, colas, base de datos y arquitectura hexagonal completa: hay un solo caso de uso y nada que persistir.

### 3.2 Diagrama de contexto / contenedores

```mermaid
flowchart LR
    U([Usuario])
    subgraph Sistema
        FE["Frontend<br/>Angular + Tailwind"]
        BE["Backend<br/>Express + TypeScript"]
    end
    GV["Google Cloud Vision<br/>(externo)"]

    U -->|Selecciona una imagen| FE
    FE -->|"POST /api/analyze<br/>multipart/form-data"| BE
    BE -->|"HTTPS, API key"| GV
    GV -->|Etiquetas| BE
    BE -->|JSON| FE
```

La API key solo existe en el backend.

### 3.3 Flujo principal de extremo a extremo

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend
    participant BE as Backend
    participant GV as Google Cloud Vision

    U->>FE: Selecciona un archivo y pulsa "Analizar imagen"
    FE->>FE: Valida existencia, tamaño y formato
    alt Archivo no válido
        FE-->>U: Error en el formulario
    else Archivo válido
        FE->>FE: Muestra el spinner y bloquea la interfaz
        FE->>BE: POST /api/analyze
        BE->>BE: Valida existencia, tamaño y contenido
        alt Imagen rechazada
            BE-->>FE: 400, 413 o 415
        else Imagen aceptada
            BE->>GV: Imagen en base64
            alt Vision responde
                GV-->>BE: Etiquetas
                BE->>BE: Si está configurado, las traduce con Cloud Translation
                BE-->>FE: 200 con tags
            else Vision falla o no responde
                BE-->>FE: 502, 503 o 504
            end
        end
        alt Respuesta correcta
            FE-->>U: Imagen, 5 etiquetas como máximo y botón "Analizar otra imagen"
            FE->>FE: Oculta el formulario
        else El backend rechaza el archivo
            FE-->>U: Error en el formulario
        else Otro error
            FE-->>U: Toast con el mensaje
        end
        FE->>FE: Quita el spinner y desbloquea la interfaz
    end
    opt Hay resultados
        U->>FE: Pulsa "Analizar otra imagen"
        FE-->>U: Quita los resultados y muestra el formulario vacío
    end
```

Tras un análisis correcto, el formulario se oculta hasta que el usuario pulsa "Analizar otra imagen" (D-09). Si el análisis falla, el formulario sigue visible para intentarlo de nuevo.

## 4. Componentes del sistema

### 4.1 Frontend

```mermaid
flowchart TD
    P[AnalyzerPage] --> F[ImageUploadForm]
    P --> L[LoadingOverlay]
    P --> R[ResultsSection]
    P --> S[AnalyzeApi]
    P --> T[ToastService]
    F --> V[validateImage]
    F --> FD[FileDetailsPipe]
    R --> FD
    R --> CP[ConfidencePipe]
    R --> CL[ConfidenceLevelPipe]
    C[ToastContainer] --> T
```

| Componente | Responsabilidad |
|---|---|
| `AnalyzerPage` | Coordina el flujo y mantiene el estado: carga, resultado y rechazo del backend. Muestra el formulario o, si hay resultado, el botón "Analizar otra imagen". Es el único que conoce a los demás |
| `ImageUploadForm` | Permite elegir o arrastrar la imagen, la valida y muestra su vista previa o su error. Emite el archivo válido al pulsar "Analizar imagen" |
| `ResultsSection` | Muestra la imagen con los datos del archivo, el resultado principal con su nivel de confianza y las demás etiquetas, hasta 5 en total |
| `ConfidencePipe` | Convierte `confidence` en un porcentaje con 3 decimales como máximo, redondeado hacia abajo |
| `ConfidenceLevelPipe` | Convierte `confidence` en su nivel: muy alta, alta, media o baja (D-13) |
| `FileDetailsPipe` | Muestra el formato y el tamaño del archivo, como "JPG · 184 KB" |
| `LoadingOverlay` | Muestra el spinner sobre toda la pantalla |
| `validateImage` | Función pura que devuelve el problema del archivo, si lo hay |
| `AnalyzeApi` | Envía la imagen y convierte los errores HTTP en un `AnalyzeError`, con el código de la API y un mensaje para el usuario |
| `ToastService` y `ToastContainer` | Guardan y muestran los mensajes |

Detalles relevantes:

- La interfaz sigue el diseño de `docs/interfaces/` (D-11), con la fuente Inter instalada con `@fontsource-variable/inter`, sin peticiones a servicios externos.
- El botón "Analizar imagen" está desactivado mientras no hay archivo (CA-11).
- Los problemas del archivo se muestran en línea en el formulario. `AnalyzeApi` expone el código de error, para separar `IMAGE_REQUIRED`, `IMAGE_TOO_LARGE` y `UNSUPPORTED_IMAGE_FORMAT`, que se muestran en línea, de los demás, que se muestran con toast (D-12).
- El resultado principal es la primera etiqueta, con su nivel de confianza (D-13).
- Durante la carga, el contenido de la página recibe el atributo `inert`, que también bloquea el teclado (CA-12).
- La imagen se muestra con una URL local (`URL.createObjectURL`), que se libera al reemplazarla o al destruir el componente.
- El porcentaje se formatea con `ConfidencePipe`: 3 decimales como máximo, redondeados hacia abajo (D-07). Antes de redondear se ajusta a 8 decimales, para que errores de coma flotante no conviertan 29% en 28.999%. La barra usa el valor exacto.
- Se muestran las 5 primeras etiquetas, que son las de mayor confianza porque Vision las devuelve ordenadas (D-08).
- Al pulsar "Analizar otra imagen", el botón desaparece, así que el foco pasa al selector de archivo.

### 4.2 Backend

```mermaid
flowchart LR
    REQ[Petición] --> UP[uploadImage]
    UP --> CT[AnalyzeController]
    CT --> SV[AnalyzeService]
    SV --> VAL[validateImage]
    SV --> IA{{ImageAnalyzer}}
    GVA[GoogleVisionAnalyzer] -.implementa.-> IA
    SV -.opcional.-> LT{{LabelTranslator}}
    GTT[GoogleTranslateTranslator] -.implementa.-> LT
    UP & CT -.errores.-> EH[errorHandler]
```

| Componente | Responsabilidad |
|---|---|
| `server` | Lee la configuración, crea las dependencias e inicia el servidor |
| `createApp` | Construye la aplicación Express con las dependencias que recibe, sin abrir un puerto. Facilita las pruebas |
| `loadConfig` | Lee y valida las variables de entorno |
| `uploadImage` | Extrae el archivo con Multer, en memoria y con límite de tamaño |
| `AnalyzeController` | Toma la imagen de la petición, llama a `AnalyzeService` y responde `200` con `tags`. No contiene reglas de negocio |
| `AnalyzeService` | Ejecuta el caso de uso: valida la imagen, obtiene sus etiquetas mediante `ImageAnalyzer` y, si recibió un `LabelTranslator`, las traduce. No conoce Express ni Google |
| `validateImage` | Función pura que comprueba que hay contenido y que es JPEG o PNG |
| `ImageAnalyzer` | Interfaz: recibe los bytes de la imagen y devuelve etiquetas |
| `GoogleVisionAnalyzer` | Construye la petición a Vision, aplica el tiempo máximo y convierte respuestas y fallos al modelo propio |
| `LabelTranslator` | Interfaz: recibe los textos de las etiquetas y los devuelve traducidos, en el mismo orden |
| `GoogleTranslateTranslator` | Traduce todas las etiquetas en una sola petición a Cloud Translation, con 5 segundos de tiempo máximo |
| `AppError` | Error con código interno, estado HTTP y mensaje público |
| `errorHandler` | Convierte cualquier error al formato estándar y lo registra |

Los errores del servicio y del adaptador se propagan por el controlador hasta `errorHandler`. El controlador no los captura.

Aplicación de SOLID:

| Principio | Aplicación |
|---|---|
| Responsabilidad única | HTTP en el controlador, caso de uso en el servicio y formato de Google en el adaptador |
| Abierto/cerrado | Un proveedor nuevo es otra implementación de `ImageAnalyzer`, sin cambiar el servicio |
| Sustitución de Liskov | Toda implementación devuelve `Tag[]` y lanza `AppError`, también la falsa de las pruebas |
| Segregación de interfaces | `ImageAnalyzer` tiene un solo método |
| Inversión de dependencias | El servicio recibe `ImageAnalyzer` y el controlador recibe el servicio, ambos por constructor. `server` crea las implementaciones |

### 4.3 Servicios externos e integraciones

**Google Cloud Vision**, con detección de etiquetas y autenticación por API key. Solo `GoogleVisionAnalyzer` conoce su formato.

Contrato comprobado en la documentación oficial el 2026-12-17:

| Aspecto | Valor | Fuente |
|---|---|---|
| Operación | `POST https://vision.googleapis.com/v1/images:annotate`, con la característica `LABEL_DETECTION` y la imagen en base64 | [Etiquetas](https://docs.cloud.google.com/vision/docs/labels) |
| Campos de cada etiqueta | `description` pasa a `label` y `score`, entre 0 y 1, pasa a `confidence`. El campo `confidence` de Vision está obsoleto | [AnnotateImageResponse](https://docs.cloud.google.com/vision/docs/reference/rest/v1/AnnotateImageResponse) |
| Cantidad de etiquetas | 10 como máximo si no se indica `maxResults` | [Etiquetas](https://docs.cloud.google.com/vision/docs/labels) |
| Idioma | Solo inglés. Para mostrarlas en español se usa Cloud Translation (D-01) | [Etiquetas](https://docs.cloud.google.com/vision/docs/labels) |
| Errores por imagen | Campo `error` dentro de la respuesta de cada imagen. Se comprueba aunque la petición HTTP sea correcta | [AnnotateImageResponse](https://docs.cloud.google.com/vision/docs/reference/rest/v1/AnnotateImageResponse) |
| Límites | 20 MB por imagen y 10 MB por petición JSON. Una imagen de 2 MB ocupa cerca de 2,8 MB en base64 | [Cuotas](https://docs.cloud.google.com/vision/quotas) |
| Cuota | 1800 peticiones por minuto y proyecto | [Cuotas](https://docs.cloud.google.com/vision/quotas) |
| Costo | 1000 unidades gratuitas al mes. Cada característica aplicada a una imagen es una unidad | [Precios](https://cloud.google.com/vision/pricing) |
| Facturación | La guía de configuración pide verificar que esté activada en el proyecto | [Configuración](https://docs.cloud.google.com/vision/docs/setup) |

Google recomienda imágenes de al menos 640 × 480 px para detectar etiquetas. No se valida, porque ninguna fuente lo pide.

**Autenticación (P-01, resuelto).** La API key se envía en la cabecera `x-goog-api-key`, la forma que Google [recomienda](https://docs.cloud.google.com/docs/authentication/api-keys-use). Las páginas de Vision consultadas solo muestran OAuth, así que se comprobó con una petición real el 2026-12-17: Vision aceptó la clave y devolvió las etiquetas con los campos previstos.

Se usa la cantidad de etiquetas por defecto del proveedor, porque ninguna fuente la define.

**Cambio de proveedor.** `AnalyzeService` solo conoce la interfaz `ImageAnalyzer`, definida en §7. Para usar otro servicio, como Imagga u OpenAI:

1. Crear una clase que implemente `ImageAnalyzer` y convierta las respuestas y los fallos del proveedor a `Tag[]` y `AppError`.
2. Crear esa clase en `server`, en lugar de `GoogleVisionAnalyzer`. Es el único lugar que elige la implementación.
3. Cambiar la variable de entorno de la API key en `loadConfig`, `.env.example` y el README.

El controlador, el servicio, el contrato de la API y el frontend no cambian. Para mantenerlo así, ningún tipo ni nombre de Google puede aparecer en `ImageAnalyzer` ni en `AnalyzeService`.

**Google Cloud Translation**, opcional (D-01). Solo se usa si `LABELS_LANGUAGE` no es `en`, y solo `GoogleTranslateTranslator` conoce su formato:

- Usa la versión básica de la API (v2), que admite API keys: una petición `POST https://translation.googleapis.com/language/translate/v2` con todas las etiquetas en `q`, `source=en`, `target` con el idioma configurado y `format=text`.
- El formato de la petición y de la respuesta se comprobó con una petición real en H2.17 (P-02). La API debe estar activada en el proyecto de Google Cloud: si no, responde 403 `PERMISSION_DENIED`. Los límites y el costo se consultan en la documentación oficial.
- Si Translation falla o no responde en 5 segundos, `AnalyzeService` devuelve las etiquetas en inglés y registra el error (D-14). El usuario no ve un error, porque el análisis sí se hizo.

### 4.4 Persistencia y almacenamiento (si aplica)

No aplica. La imagen existe en memoria solo durante la petición.

## 5. Estructura de carpetas

### 5.1 Organización del repositorio

Cada proyecto se organiza por tipo de pieza, para que la carpeta indique qué contiene cada archivo:

```text
image-analyzer-node/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── config.ts
│   │   ├── routes/
│   │   │   └── analyze.routes.ts
│   │   ├── middlewares/
│   │   │   ├── upload-image.middleware.ts
│   │   │   └── error-handler.middleware.ts
│   │   ├── controllers/
│   │   │   └── analyze.controller.ts
│   │   ├── services/
│   │   │   └── analyze.service.ts
│   │   ├── validators/
│   │   │   └── validate-image.ts
│   │   ├── providers/
│   │   │   ├── image-analyzer.ts
│   │   │   ├── label-translator.ts
│   │   │   ├── google-translate/
│   │   │   │   └── google-translate-translator.ts
│   │   │   └── google-vision/
│   │   │       └── google-vision-analyzer.ts
│   │   ├── errors/
│   │   │   ├── app-error.ts
│   │   │   ├── image-required.error.ts
│   │   │   └── ai-service.errors.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/app/
│   │   ├── pages/
│   │   │   └── analyzer/
│   │   │       ├── analyzer-page.html
│   │   │       └── analyzer-page.ts
│   │   ├── components/
│   │   │   ├── image-upload-form/
│   │   │   ├── results-section/
│   │   │   ├── loading-overlay/
│   │   │   └── toast-container/
│   │   ├── services/
│   │   │   ├── analyze-api.ts
│   │   │   └── toast.service.ts
│   │   ├── models/
│   │   │   └── analysis.model.ts
│   │   ├── pipes/
│   │   │   ├── confidence-level.pipe.ts
│   │   │   ├── confidence.pipe.ts
│   │   │   └── file-details.pipe.ts
│   │   ├── validators/
│   │   │   └── validate-image.ts
│   │   ├── app.html
│   │   └── app.ts
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── proxy.conf.json
│   └── package.json
├── docs/
├── .gitattributes
├── .gitignore
├── CHANGELOG.md
├── CLAUDE.md
├── docker-compose.yml
├── PROJECT_STATUS.md
└── README.md
```

Cada componente del frontend tiene su plantilla en un archivo `.html` con su mismo nombre, junto al `.ts` (D-10).

### 5.2 Responsabilidad de carpetas y archivos

| Ruta | Responsabilidad |
|---|---|
| `backend/src/config/` | Lectura y validación de las variables de entorno |
| `backend/src/routes/` | Rutas HTTP y los middlewares que usa cada una |
| `backend/src/middlewares/` | Recepción de la imagen y respuesta a los errores |
| `backend/src/controllers/` | Traducción entre HTTP y los servicios |
| `backend/src/services/` | Casos de uso, sin dependencias de Express ni de Google |
| `backend/src/validators/` | Reglas sobre la imagen, como funciones puras |
| `backend/src/providers/` | Las interfaces `ImageAnalyzer` y `LabelTranslator`, y una carpeta por cada proveedor |
| `backend/src/errors/` | Error base y errores propios de la aplicación |
| `frontend/src/app/pages/` | Páginas, que coordinan el flujo |
| `frontend/src/app/components/` | Piezas visuales, cada una en su carpeta |
| `frontend/src/app/services/` | Comunicación con la API y avisos |
| `frontend/src/app/models/` | Tipos de datos compartidos |
| `frontend/src/app/pipes/` | Formato de los datos en las plantillas |
| `frontend/src/app/validators/` | Reglas sobre la imagen antes de enviarla |
| `frontend/proxy.conf.json` | Envío de `/api` al backend en desarrollo |
| `backend/Dockerfile` y `frontend/Dockerfile` | Imagen de cada aplicación |
| `frontend/nginx.conf` | Servidor de la imagen del frontend: sirve Angular y envía `/api` al backend |
| `docker-compose.yml` | Ejecución de ambas imágenes juntas |

Cada archivo de pruebas se ubica junto al código que prueba: `*.test.ts` en el backend y `*.spec.ts`, la convención de Angular, en el frontend. Los nombres que genere Angular CLI tienen preferencia sobre los de este árbol.

## 6. Diseño de API

### 6.1 Convenciones

- Prefijo `/api` y respuestas en JSON con codificación UTF-8.
- Las respuestas correctas devuelven directamente el recurso. Los errores usan el formato de §8.1.
- Sin autenticación, porque ninguna fuente la pide.

### 6.2 Endpoints

| Método y ruta | Propósito | Origen |
|---|---|---|
| `POST /api/analyze` | Analizar una imagen | Requerido por el documento |

No se proponen más endpoints.

### 6.3 Contratos Request / Response

#### `POST /api/analyze`

| Aspecto | Valor |
|---|---|
| Autenticación | Ninguna |
| Content-Type | `multipart/form-data` |
| Parámetros de ruta y query | Ninguno |
| Efectos secundarios | Consume una unidad de la cuota de Vision. No guarda datos |

**Request**

| Campo | Tipo | Obligatorio | Validaciones |
|---|---|---|---|
| `image` | Archivo | Sí | Uno solo, no vacío, 2 MB como máximo y contenido JPEG o PNG |

El nombre `image` es una decisión de diseño, porque las fuentes no lo definen.

```bash
curl -F "image=@perro.jpg" http://localhost:3000/api/analyze
```

**Response `200 OK`**

```json
{
  "tags": [
    { "label": "Dog", "confidence": 0.98 },
    { "label": "Golden Retriever", "confidence": 0.95 },
    { "label": "Park", "confidence": 0.91 },
    { "label": "Grass", "confidence": 0.88 }
  ]
}
```

Sin etiquetas detectadas:

```json
{ "tags": [] }
```

**Errores:** `400`, `413`, `415`, `500`, `502`, `503` y `504`, descritos en §8.2. Ejemplo de `415`:

```json
{
  "error": {
    "code": "UNSUPPORTED_IMAGE_FORMAT",
    "message": "El archivo debe ser una imagen JPG, JPEG o PNG."
  }
}
```

## 7. Modelos de datos y DTOs

| Modelo | Campo | Tipo | Nulo | Descripción |
|---|---|---|---|---|
| `Tag` | `label` | string | No | Etiqueta tal como la devuelve Vision, o traducida si `LABELS_LANGUAGE` lo pide |
| | `confidence` | number | No | Entre 0 y 1 |
| `AnalyzeResponse` | `tags` | `Tag[]` | No | Puede estar vacío. Conserva el orden de Vision |
| `ErrorResponse` | `error.code` | string | No | Código estable para programas |
| | `error.message` | string | No | Texto en español para el usuario |

`Tag` y los tipos de respuesta se declaran en ambas aplicaciones. Son pocos campos y compartirlos exigiría un tercer paquete.

Interfaz del proveedor:

```ts
interface ImageAnalyzer {
  analyze(image: Buffer): Promise<Tag[]>;
}
```

## 8. Manejo de errores

### 8.1 Formato estándar de error

Decisión de diseño, porque las fuentes no definen un formato:

```json
{ "error": { "code": "IMAGE_REQUIRED", "message": "Selecciona una imagen para analizar." } }
```

No se incluyen `details` ni `requestId`: la interfaz solo necesita un mensaje y no hay varios servicios que correlacionar.

### 8.2 Catálogo de errores

| Situación | Capa | HTTP | Código | Mensaje |
|---|---|---|---|---|
| Falta la imagen o está vacía | `uploadImage`, `validateImage` | 400 | `IMAGE_REQUIRED` | Selecciona una imagen para analizar. |
| No es multipart, el campo es incorrecto o hay varios archivos | `uploadImage` | 400 | `INVALID_REQUEST` | La solicitud no es válida. |
| Ruta inexistente | `createApp` | 404 | `NOT_FOUND` | El recurso solicitado no existe. |
| Supera 2 MB | `uploadImage` | 413 | `IMAGE_TOO_LARGE` | La imagen no puede superar los 2 MB. |
| El contenido no es JPEG ni PNG | `validateImage` | 415 | `UNSUPPORTED_IMAGE_FORMAT` | El archivo debe ser una imagen JPG, JPEG o PNG. |
| Error no previsto | `errorHandler` | 500 | `INTERNAL_ERROR` | Ocurrió un error inesperado. Inténtalo de nuevo. |
| Vision rechaza la petición, informa de un error en la imagen o responde algo no válido | `GoogleVisionAnalyzer` | 502 | `AI_SERVICE_ERROR` | No se pudo analizar la imagen. |
| Sin conexión con Vision, cuota agotada o error 5xx del proveedor | `GoogleVisionAnalyzer` | 503 | `AI_SERVICE_UNAVAILABLE` | El servicio de análisis no está disponible. Inténtalo más tarde. |
| Vision supera el tiempo máximo | `GoogleVisionAnalyzer` | 504 | `AI_SERVICE_TIMEOUT` | El análisis tardó demasiado. Inténtalo de nuevo. |

No hay reintentos automáticos: el usuario puede repetir el análisis y así no se consume cuota adicional.

### 8.3 Comportamiento del frontend

| Situación | Dónde se muestra | Mensaje | Resultados |
|---|---|---|---|
| Archivo no válido antes de enviar | En línea, en el formulario | El mismo mensaje del catálogo | Vacíos, porque el formulario solo se muestra sin resultados |
| El backend rechaza el archivo: `400`, `413` o `415` | En línea, en el formulario | `error.message` | Vacíos |
| Otro error con el formato estándar | Toast | `error.message` | Vacíos |
| Sin conexión con el backend | Toast | No se pudo conectar con el servidor. | Vacíos |
| Error con otro formato | Toast | Ocurrió un error inesperado. Inténtalo de nuevo. | Vacíos |
| Respuesta correcta sin etiquetas | Toast | No se detectaron etiquetas en la imagen. | Imagen sin lista |

En todos los casos se retira el spinner y se desbloquea la interfaz. Con el proxy de desarrollo, un backend detenido llega como un 502 vacío. Por eso, un error 5xx sin el formato estándar se trata como falta de conexión.

## 9. Validaciones y seguridad

| Validación | Frontend | Backend |
|---|---|---|
| Existencia | Hay un archivo elegido | Existe el campo `image` y no está vacío |
| Tamaño | `file.size` | Límite de Multer, que detiene la lectura al superarlo |
| Formato | Extensión y tipo declarados | Primeros bytes del contenido: firma JPEG o PNG |

La validación del frontend mejora la experiencia. La del backend es la que protege el sistema.

Otras medidas:

- La API key se lee de una variable de entorno y nunca se registra ni se devuelve.
- Con Docker, la API key llega al contenedor al ejecutarse, mediante `env_file`. `.dockerignore` excluye `.env`, así que nunca queda dentro de una imagen.
- El contenedor del backend se ejecuta con un usuario sin privilegios y no publica su puerto: solo Nginx lo usa.
- Se recomienda restringir la clave a Cloud Vision en la consola de Google Cloud.
- Los errores no exponen trazas ni respuestas del proveedor.
- Se desactiva la cabecera `X-Powered-By`.
- Las etiquetas se muestran con la interpolación de Angular, que escapa el HTML.

El endpoint no limita la cantidad de peticiones. Es suficiente para uso local, pero debería añadirse un límite antes de publicarlo en internet, porque cualquiera podría consumir la cuota.

## 10. Configuración y variables de entorno

| Variable | Obligatoria | Valor por defecto | Descripción |
|---|---|---|---|
| `GOOGLE_VISION_API_KEY` | Sí | Ninguno | API key con acceso a Cloud Vision |
| `PORT` | No | `3000` | Puerto del backend |
| `LABELS_LANGUAGE` | No | `en` | Idioma de las etiquetas: `en` o `es`. Con `es`, se traducen con Cloud Translation |
| `GOOGLE_TRANSLATE_API_KEY` | No | El valor de `GOOGLE_VISION_API_KEY` | API key con acceso a Cloud Translation. Solo se usa si `LABELS_LANGUAGE` no es `en` |

- Los valores reales van en `backend/.env`, excluido de Git. `backend/.env.example` muestra los nombres, sin valores secretos.
- Node.js carga el archivo con su opción nativa `--env-file-if-exists`, sin `dotenv`. Si el archivo no existe, se usan las variables del sistema.
- El tamaño máximo (2 097 152 bytes) y el tiempo de espera (10 segundos) son constantes en el código, porque no cambian entre entornos.
- El frontend no necesita variables. Si se cambia `PORT`, también debe cambiarse `proxy.conf.json`, y con Docker, `nginx.conf`.
- `docker-compose.yml` pasa `backend/.env` al contenedor del backend con `env_file`.

## 11. Logging y observabilidad

El backend escribe en la consola, sin librería adicional:

- El inicio del servidor, con su puerto.
- Cada error 5xx, con su código interno y su causa técnica.

No se registran la API key, el contenido de la imagen ni el nombre del archivo. Métricas y trazas quedan fuera por ser una aplicación local.

## 12. Estrategia de pruebas

Se sigue el ciclo de TDD: escribir una prueba que falle, hacerla pasar con el código mínimo y refactorizar.

| Nivel | Qué cubre | Herramientas |
|---|---|---|
| Unitarias del backend | Configuración, `AnalyzeService` con un `ImageAnalyzer` falso, validación del contenido, y conversión de respuestas y fallos de Vision con `fetch` simulado | Vitest |
| Integración del backend | Endpoint completo con un `ImageAnalyzer` falso | Vitest, Supertest |
| Unitarias del frontend | `validateImage`, `ToastService` y `AnalyzeApi` con HTTP simulado | Pruebas de Angular CLI |
| Componentes del frontend | Formulario, resultados, carga y flujo de `AnalyzerPage` | Pruebas de Angular CLI |
| Manuales | Vision real, diseño responsivo y README desde un clon limpio | Navegador |

Las pruebas automatizadas no usan la red ni necesitan una API key. No se añaden pruebas E2E automatizadas: hay un solo flujo, cubierto por `AnalyzerPage` y la revisión manual.

## 13. Despliegue y ejecución local (si aplica)

El despliegue en la nube está fuera del alcance. Hay dos formas de ejecutar la aplicación en local.

**Desarrollo**, con un servidor para cada aplicación:

| Aplicación | Instalación | Ejecución | Dirección |
|---|---|---|---|
| Backend | `npm ci` en `backend/` y crear `.env` | `npm run dev` | `http://localhost:3000` |
| Frontend | `npm ci` en `frontend/` | `npm start` | `http://localhost:4200` |

Ambos proyectos ofrecen también `npm test`, `npm run lint` y `npm run build`.

**Docker**, con `docker compose up --build` en la raíz, después de crear `backend/.env` (D-04, CA-23):

| Servicio | Imagen | Puerto |
|---|---|---|
| `frontend` | Compilación de Angular servida por Nginx (`nginx:alpine`) | `8080` en el equipo, `http://localhost:8080` |
| `backend` | Compilación del backend con Node 24 (`node:24-alpine`) y solo las dependencias de producción | `3000`, solo dentro de la red de Docker |

```mermaid
flowchart LR
    B[Navegador] -->|localhost:8080| N[frontend: Nginx]
    N -->|/api| A[backend: Express]
    A -->|HTTPS| V[Google Cloud Vision]
```

- Nginx hace el papel de `proxy.conf.json`: sirve los archivos de Angular y envía `/api` al servicio `backend`, así que el código no cambia.
- Nginx acepta peticiones de hasta 5 MB. Su límite por defecto, 1 MB, rechazaría imágenes válidas con una página HTML. Así, un archivo de más de 2 MB llega al backend, que responde con `IMAGE_TOO_LARGE`.
- Las imágenes se construyen en varias etapas: las herramientas de compilación no quedan en la imagen final.

## 14. Decisiones pendientes y riesgos técnicos

No quedan decisiones pendientes.

Los riesgos generales están en el [análisis §10](01_ANALISIS_Y_PLANIFICACION.md#10-riesgos-dependencias-y-mitigaciones).

## 15. Relación con requerimientos

| Requisito | Solución |
|---|---|
| RF-001 | `analyze.routes`, `uploadImage` |
| RF-002 | `uploadImage`, `AnalyzeService`, `validateImage` del backend |
| RF-003 | `AnalyzeService`, `ImageAnalyzer`, `GoogleVisionAnalyzer` |
| RF-004 | `AnalyzeController`, `AnalyzeResponse` |
| RF-005 | `AnalyzerPage`, `ImageUploadForm` |
| RF-006 | `validateImage` del frontend |
| RF-007 | `AnalyzeApi` |
| RF-008 | `LoadingOverlay`, `inert` en `AnalyzerPage` |
| RF-009 | `ResultsSection` |
| RF-010 | `AnalyzerPage` |
| RF-011 | `ToastService`, `ToastContainer` |
| RF-012 | `AppError`, `errorHandler`, `AnalyzeApi` |
| RNF-001, RNF-002, RNF-004 | Responsabilidades de §4 y decisiones DA-03, DA-04 y DA-05 |
| RNF-003 | §12 |
| RNF-005 | Clases responsivas de Tailwind |
| RNF-006 | `loadConfig`, §10 |
| RNF-007 | Flujo de §3.3 y mensajes de §8.3 |
| RT-001 a RT-004 | DA-01, §4.3 |
| RT-005 | §6.3 |
