# Estado del proyecto

> Última actualización: 2026-12-18
> Todos los hitos completados. No quedan subtareas pendientes.

Referencias: [análisis y criterios de aceptación](docs/01_ANALISIS_Y_PLANIFICACION.md), [diseño](docs/02_DISENO_DE_ARQUITECTURA.md) y [changelog](CHANGELOG.md).

## Resumen de hitos

| Hito | Resultado | Depende de | Estado |
|---|---|---|---|
| H0. Preparación | Documentación aprobada y ambos proyectos creados | Ninguno | 🟢 |
| H1. API de análisis | `POST /api/analyze` completo y comprobado con Vision real | H0 | 🟢 |
| H2. Interfaz de usuario | Flujo completo en el navegador, con el rediseño y la traducción opcional | H0, H1 | 🟢 |
| H3. Verificación y entrega | Docker, diseño responsivo revisado, README y repositorio listo | H1, H2 | 🟢 |

**Estados:** ⚪ Pendiente · 🟡 En curso · 🟢 Completado · 🔴 Bloqueado

## Cómo se trabaja cada subtarea

1. Crear la rama desde `develop` actualizada.
2. Desarrollar solo esa subtarea, con pruebas escritas antes que el código.
3. Actualizar `CHANGELOG.md` si el cambio es relevante y marcar la subtarea como 🟢, dentro del mismo pull request.
4. Revisar los cambios antes de hacer commit. El usuario debe aprobarlos.
5. Hacer los commits, abrir el pull request hacia `develop` y esperar a que se integre antes de empezar la siguiente.

Cada subtarea cambia unas 200 líneas como máximo, con pruebas y sin contar archivos generados. Si va a superar ese límite, se divide antes de programar y se actualiza su tabla.

## Cuándo se completa un hito

- Todas sus subtareas están integradas en `develop`.
- Las pruebas y los linters pasan en ambas aplicaciones.
- Se cumplen sus criterios de aceptación, además de CA-19 (Git), CA-20 (pruebas) y CA-21 (changelog), comunes a todos.
- `develop` se integra en `main` mediante un pull request.

## H0. Preparación

| ID | Subtarea | Rama | Criterios | Estado |
|---|---|---|---|---|
| H0.1 | Documentos de análisis, diseño y seguimiento | `docs/requirement-analysis` | CA-21 | 🟢 |
| H0.2 | `.gitignore` que excluye dependencias, compilados y `.env` | `chore/h0-gitignore` | CA-09 | 🟢 |
| H0.3 | Proyecto backend con Express y TypeScript que se inicia, con una prueba y linter | `chore/h0-backend-setup` | CA-20 | 🟢 |
| H0.4 | Proyecto frontend con Angular y Tailwind que se inicia, con una prueba y linter | `chore/h0-frontend-setup` | CA-20 | 🟢 |
| H0.5 | README inicial con instalación y ejecución, y guía `CLAUDE.md` para Claude Code | `docs/h0-readme` | CA-18 (parcial) | 🟢 |

## H1. API de análisis

| ID | Subtarea | Rama | Criterios | Estado |
|---|---|---|---|---|
| H1.1 | Configuración validada al iniciar, con `.env.example` | `feature/h1-config` | CA-09 | 🟢 |
| H1.2 | Formato estándar de error para rutas inexistentes y fallos inesperados | `feature/h1-error-handler` | CA-22 | 🟢 |
| H1.3 | Recepción de la imagen, con rechazo si falta, es muy grande o la petición está mal formada | `feature/h1-upload` | CA-02, CA-03, CA-08 | 🟢 |
| H1.4 | Rechazo de archivos vacíos o cuyo contenido no es JPEG ni PNG | `feature/h1-image-format` | CA-02, CA-04 | 🟢 |
| H1.5 | Adaptador que obtiene las etiquetas de Vision | `feature/h1-vision-adapter` | CA-01, CA-05 | 🟢 |
| H1.6 | Conversión de los fallos y demoras de Vision en errores propios | `feature/h1-vision-errors` | CA-06, CA-07 | 🟢 |
| H1.7 | `AnalyzeService`, que valida la imagen y obtiene sus etiquetas | `feature/h1-analyze-service` | CA-01, CA-04, CA-05 | 🟢 |
| H1.8 | `POST /api/analyze` con su controlador, conectado de extremo a extremo, con pruebas de integración | `feature/h1-analyze-endpoint` | CA-01 a CA-08 | 🟢 |
| H1.9 | Comprobación manual con Vision real, con el resultado anotado aquí | `docs/h1-vision-check` | CA-01 | 🟢 |

**Comprobación con Vision real (H1.9), 2026-12-17.** Se enviaron estos archivos a `POST /api/analyze`:

| Archivo | Resultado |
|---|---|
| Foto de un perro en JPG | 200, con 10 etiquetas. La primera es `Dog`, con 0.996 |
| La misma foto en PNG | 200, con las mismas 10 etiquetas y valores muy parecidos |
| JPG dañado, solo con sus primeros 300 bytes | 502 `AI_SERVICE_ERROR`. Vision informa de `Bad image data` en la consola |
| Imagen WebP con extensión `.jpg` | 415 `UNSUPPORTED_IMAGE_FORMAT`, sin llamar a Vision |
| PDF con extensión `.jpg` | 415 `UNSUPPORTED_IMAGE_FORMAT`, sin llamar a Vision |

Los dos análisis correctos tardaron menos de un segundo.

## H2. Interfaz de usuario

| ID | Subtarea | Rama | Criterios | Estado |
|---|---|---|---|---|
| H2.1 | Validación de existencia, tamaño y formato del archivo | `feature/h2-image-validator` | CA-11 | 🟢 |
| H2.2 | Notificaciones toast | `feature/h2-toast` | CA-11, CA-15, CA-16 | 🟢 |
| H2.3 | Pantalla inicial con el formulario, que avisa si el archivo no es válido | `feature/h2-upload-form` | CA-10, CA-11 | 🟢 |
| H2.4 | Archivos de ambos proyectos organizados en carpetas por tipo de pieza | `refactor/h2-folder-structure` | CA-20 | 🟢 |
| H2.5 | Servicio que envía la imagen e interpreta los errores, con proxy de desarrollo | `feature/h2-analyze-api` | CA-15 | 🟢 |
| H2.6 | Indicador de carga a pantalla completa | `feature/h2-loading-overlay` | CA-12 | 🟢 |
| H2.7 | Sección de resultados con imagen, etiquetas y porcentajes | `feature/h2-results` | CA-13 | 🟢 |
| H2.8 | Flujo del primer análisis, con bloqueo de la interfaz y avisos | `feature/h2-analyze-flow` | CA-12, CA-13, CA-15, CA-16 | 🟢 |
| H2.9 | Reinicio de resultados en los análisis siguientes | `feature/h2-reanalyze` | CA-14 | 🟢 |
| H2.10 | Título más corto: "Analizador de Imágenes" | `feature/h2-title` | CA-10 | 🟢 |
| H2.11 | Resultados con 5 etiquetas como máximo y porcentajes con 3 decimales, redondeados hacia abajo | `feature/h2-results-format` | CA-13 | 🟢 |
| H2.12 | Botón "Nuevo análisis", que oculta el formulario tras un análisis correcto y lo vuelve a mostrar | `feature/h2-new-analysis` | CA-14 | 🟢 |
| H2.13 | Plantillas de los componentes en archivos `.html` | `refactor/h2-external-templates` | CA-20 | 🟢 |
| H2.14 | Configuración del idioma de las etiquetas y de la clave de Translation | `feature/h2-labels-language-config` | CA-09, CA-24 | 🟢 |
| H2.15 | `LabelTranslator` y su adaptador de Google Cloud Translation | `feature/h2-translation-adapter` | CA-24 | 🟢 |
| H2.16 | `AnalyzeService` traduce las etiquetas si se configuró, y devuelve las originales si falla | `feature/h2-translate-labels` | CA-24 | 🟢 |
| H2.17 | Comprobación con Translation real, con el resultado anotado aquí | `docs/h2-translation-check` | CA-24 | 🟢 |
| H2.18 | Base visual del rediseño: fuente, fondo, encabezado con icono, título y subtítulo | `feature/h2-redesign-base` | CA-10 | 🟢 |
| H2.19 | Zona de carga con arrastrar y soltar, y "Analizar imagen" desactivado sin archivo | `feature/h2-drop-zone` | CA-10, CA-11 | 🟢 |
| H2.20 | Vista previa del archivo elegido, con nombre, tipo, tamaño, "Cambiar" y eliminar | `feature/h2-file-preview` | CA-11 | 🟢 |
| H2.21 | Errores del archivo en línea, también los del backend, con "Elegir otra imagen" | `feature/h2-inline-errors` | CA-11, CA-15 | 🟢 |
| H2.22 | Resultado principal con nivel de confianza y otras etiquetas, con los datos del archivo | `feature/h2-results-redesign` | CA-13 | 🟢 |
| H2.23 | Pantalla de resultados con "Analizar otra imagen", y botones fijos abajo en móvil | `feature/h2-results-layout` | CA-14, CA-17 | 🟢 |

**Comprobación con Translation real (H2.17), 2026-12-18.** Se envió la foto del perro en JPG a `POST /api/analyze`, con el servidor arrancado con `LABELS_LANGUAGE=es`:

| Intento | Resultado |
|---|---|
| Con la API Cloud Translation sin activar en el proyecto | 200, con las 10 etiquetas en inglés. El servidor registra `Translation respondió 403` con `PERMISSION_DENIED`, como prevé D-14 |
| Con la API activada | 200, con las 10 etiquetas en español, en el mismo orden y con la misma confianza: `Perro` (0.996), `Vertebrado`, `Carnívoros`, `Perro Labrador Retriever`, `Perdiguero`, `Hocico`, `perro de caza`, `animal de trabajo`, `Canidae` y `Cachorro` |

El análisis traducido tardó 0,8 segundos, lo mismo que sin traducir. Translation deja algunas etiquetas sin traducir, como `Canidae`, y no unifica las mayúsculas iniciales.

## H3. Verificación y entrega

| ID | Subtarea | Rama | Criterios | Estado |
|---|---|---|---|---|
| H3.1 | Imagen Docker del backend | `feature/h3-docker-backend` | CA-23 | 🟢 |
| H3.2 | Imagen Docker del frontend con Nginx y `docker-compose.yml` | `feature/h3-docker-compose` | CA-23 | 🟢 |
| H3.3 | Interfaz revisada y ajustada a 360, 768 y 1280 px | `feature/h3-responsive` | CA-17 | 🟢 |
| H3.4 | README con instalación, ejecución, Docker, variables de entorno y traducción de las etiquetas | `docs/h3-readme` | CA-18 | 🟢 |
| H3.5 | Revisión manual final desde un clon limpio, con Vision real, Docker y acceso al repositorio | `docs/h3-final-check` | CA-01 a CA-19, CA-22, CA-23 | 🟢 |
| H3.6 | Comentarios en las piezas principales del código y guía de arquitectura al día | `docs/code-documentation` | CA-18 | 🟢 |

**Resultado de H3.5** (2026-12-18), con un clon limpio de `develop` y los pasos del README:

| Comprobación | Resultado |
|---|---|
| Instalación, pruebas, linter y compilación | Correctos: 92 pruebas en el backend y 97 en el frontend |
| Con Docker, en `http://localhost:8080` | Análisis con Vision real desde el navegador en 0,8 segundos: `Dog` (99.557%) y 4 etiquetas más |
| Sin Docker, en `http://localhost:4200` y con `LABELS_LANGUAGE=es` | El mismo análisis en 0,9 segundos, con las etiquetas en español: `Perro` (99.557%) y 4 más |
| Indicador de carga y nuevo análisis | La página se bloquea mientras espera. "Analizar otra imagen" vacía el formulario y le devuelve el foco |
| Archivo de 3 MB | El formulario muestra el error y no envía la petición. La API responde 413 |
| PDF y WebP con nombre `.jpg` | La API responde 415 |
| Archivo vacío, otro campo, dos imágenes o JSON | La API responde 400 |
| Ruta inexistente | La API responde 404 |
| Backend parado | Aviso "No se pudo conectar con el servidor." y el formulario conserva el archivo |
| API key | No aparece en el historial de Git, en las imágenes Docker, en los logs ni en el código compilado |
| Acceso al repositorio | Público: se abre sin iniciar sesión |

Los fallos de Vision (CA-06 y CA-07), la respuesta sin etiquetas (CA-05 y CA-16), la imagen de exactamente 2 MB (CA-03) y el error inesperado (CA-22) no se provocaron en esta revisión: los cubren las pruebas automatizadas. El diseño responsivo (CA-17) se revisó en H3.3.

## Bloqueos y riesgos abiertos

No hay bloqueos abiertos.

## Fuera del alcance

Autenticación, persistencia, despliegue en la nube y CI/CD. Los motivos están en el [análisis §2.3](docs/01_ANALISIS_Y_PLANIFICACION.md#23-fuera-del-alcance).

## Cómo mantener este archivo

- Actualizar el estado de la subtarea, la fecha y la siguiente subtarea en el mismo pull request.
- Marcar 🟡 al empezar, 🟢 al terminar y 🔴 si algo impide continuar. En ese caso, añadir el motivo a los bloqueos.
- Marcar como completado solo lo que se haya comprobado.
- Si cambia el alcance, actualizar primero el análisis y después esta tabla.
