# Changelog

Cambios relevantes del proyecto, del más reciente al más antiguo.

El formato toma como referencia [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Los cambios se agrupan por fecha mientras no haya versiones publicadas. Se indica **[API]**, **[Arquitectura]** o **[Dependencias]** cuando un cambio afecta a esas áreas.

## [Sin publicar]

### 2026-12-17

#### Added

- Análisis de requerimientos, con criterios de aceptación y plan por fases, para acordar el alcance antes de programar.
- Diseño de arquitectura, con la estructura del proyecto, el contrato de `POST /api/analyze` y el catálogo de errores. **[Arquitectura]** **[API]**
- Estado del proyecto, con los hitos divididos en subtareas, para seguir el avance.
- Proyecto backend con Express y TypeScript, con pruebas (Vitest) y linter (ESLint), como base para la API. Usa TypeScript 6.0 porque `typescript-eslint` aún no admite la versión 7. **[Dependencias]**
- Proyecto frontend con Angular y Tailwind CSS, con pruebas (Vitest) y linter (ESLint), como base para la interfaz. **[Dependencias]**
- README inicial, para poder instalar y ejecutar ambos proyectos, y `CLAUDE.md`, con las convenciones del repositorio para Claude Code.
- Configuración del backend mediante variables de entorno, validada al iniciar: sin `GOOGLE_VISION_API_KEY`, el servidor no arranca e indica qué falta.
- Formato único para los errores de la API, con un código y un mensaje para el usuario. Los detalles técnicos solo se registran en el servidor. **[API]**
- Recepción de la imagen en memoria con Multer, que rechaza las peticiones sin imagen, de más de 2 MB o mal formadas. Aún no está conectada a la API. **[Dependencias]**
- Validación de la imagen por su contenido, que rechaza los archivos vacíos y los que no son JPEG ni PNG, aunque su nombre indique otra cosa.
- Obtención de etiquetas con Google Cloud Vision, detrás de la interfaz `ImageAnalyzer`, para poder cambiar de proveedor. Aún no está conectada a la API. **[Arquitectura]**
- Errores propios para los fallos de Vision, que distinguen si el servicio no está disponible, tarda más de 10 segundos o no pudo analizar la imagen. **[API]**
- Servicio de análisis, que valida la imagen antes de enviarla al proveedor, para no gastar cuota en archivos incorrectos. Aún no está conectado a la API.
- `POST /api/analyze`, que recibe una imagen y devuelve sus etiquetas. Conecta la recepción, la validación y el análisis con Vision. **[API]**
- Validación de la imagen en el frontend, para avisar al usuario antes de enviarla.
- Avisos toast para los mensajes al usuario, que se cierran solos a los 5 segundos o con un botón.
- Formulario para elegir la imagen, que avisa si el archivo no es válido. Todavía no la envía a la API.
- Servicio del frontend que envía la imagen a la API y convierte los errores en mensajes para el usuario, con un proxy para el desarrollo. Aún no está conectado al formulario.
- Indicador de carga que cubre la pantalla mientras se analiza la imagen. Aún no se muestra en la página.
- Sección de resultados con la imagen analizada y cada etiqueta con su porcentaje de confianza, sin redondear. Aún no se muestra en la página.
- Análisis completo desde el navegador: la página envía la imagen válida, se bloquea mientras espera, y muestra los resultados o un aviso con el error o la falta de etiquetas.
- Los resultados anteriores se quitan al iniciar un nuevo análisis, para no confundirlos con los de la imagen nueva. Se conservan si el archivo nuevo no es válido.
- Variables de entorno `LABELS_LANGUAGE`, para elegir si las etiquetas se devuelven en inglés (`en`, por defecto) o en español (`es`), y `GOOGLE_TRANSLATE_API_KEY`, para usar una clave distinta de la de Vision con Cloud Translation. Un idioma no admitido impide arrancar el servidor. Aún no se traducen las etiquetas.
- Traducción de las etiquetas con Google Cloud Translation, detrás de la interfaz `LabelTranslator`, para poder cambiar de proveedor. Traduce todas las etiquetas en una sola petición y deja de esperar a los 5 segundos. Aún no está conectada al análisis. **[Arquitectura]**
- Con `LABELS_LANGUAGE=es`, `POST /api/analyze` devuelve las etiquetas traducidas al español, con la misma confianza y el mismo orden. Si la traducción falla, devuelve las etiquetas en inglés y registra el error, porque el análisis sí se hizo. Con `en`, no se llama a Translation. **[API]**
- Imagen Docker del backend, en dos etapas con Node 24: la imagen final solo lleva el código compilado y las dependencias de producción, y se ejecuta sin permisos de administrador. La API key no entra en la imagen: `.dockerignore` excluye los archivos `.env` y la configuración se pasa al arrancar el contenedor.
- Imagen Docker del frontend, con la compilación de Angular servida por Nginx, y `docker-compose.yml` para ejecutar la aplicación completa en `http://localhost:8080` con `docker compose up --build`. Nginx envía `/api` al backend, que no se publica fuera de Docker, y acepta peticiones de hasta 5 MB para que el backend responda a las imágenes demasiado grandes con su propio error.

#### Changed

- El título de la aplicación pasa a ser "Analizador de Imágenes", más breve.
- Los resultados muestran solo las 5 etiquetas de mayor confianza, y los porcentajes con 3 decimales como máximo, redondeados hacia abajo, para que sean más fáciles de leer. La API sigue devolviendo todas las etiquetas.
- Tras un análisis correcto, el formulario se oculta y aparece el botón "Nuevo análisis" debajo de los resultados. Al pulsarlo, se quitan los resultados y vuelve el formulario vacío, con el foco en el selector. Si el análisis falla, el formulario sigue visible con el archivo elegido.
- Primer paso del rediseño de `docs/interfaces/`: fuente Inter, fondo gris claro y un encabezado con icono, el título "Analizador de imágenes" y el subtítulo "Sube una foto y te decimos qué hay en ella.". En móvil, el encabezado se alinea a la izquierda. La fuente se incluye en la aplicación con `@fontsource-variable/inter`, sin depender de un servicio externo. **[Dependencias]**
- El selector de archivo pasa a ser una zona de carga, en la que también se puede soltar la imagen arrastrándola, con los formatos admitidos y, en móvil, el texto "Elegir una imagen". El botón pasa a llamarse "Analizar imagen" y está desactivado mientras no hay archivo, por lo que ya no se puede analizar sin elegir uno.
- Al elegir una imagen, la zona de carga se sustituye por una vista previa con su nombre, formato y tamaño, para comprobar que es la correcta antes de analizarla. "Cambiar" abre de nuevo el selector y el botón de la papelera quita la imagen y devuelve el foco al selector.
- Los errores del archivo se muestran dentro del formulario, junto al archivo y con el botón "Elegir otra imagen", en lugar de con un aviso, para que se vea qué archivo falló. El formato y el tamaño se comprueban al elegir el archivo, y los rechazos del backend por contenido, tamaño o archivo vacío también se muestran ahí. Los errores de conexión y del servicio de análisis siguen como aviso.
- Los resultados destacan la etiqueta de mayor confianza como "Resultado principal", con su nivel de confianza (muy alta, alta, media o baja), y muestran las demás en "Otras etiquetas detectadas". Bajo la imagen se indican su nombre, formato y tamaño.
- La pantalla de resultados es más ancha y muestra un encabezado compacto con el botón "Analizar otra imagen", que sustituye a "Nuevo análisis". En móvil, el encabezado dice "Resultados" con un botón para volver, y los botones "Analizar imagen" y "Analizar otra imagen" quedan fijos en la parte inferior, al alcance del pulgar.

- En pantallas mayores que un móvil, los avisos aparecen en la parte inferior, para no tapar "Analizar otra imagen". Su botón de cerrar es más grande, para poder pulsarlo con el dedo.
- Tras un análisis correcto, el foco pasa a los resultados, para que un lector de pantalla los anuncie y se pueda seguir con el teclado desde ahí.
- README completo, con la ejecución con y sin Docker, todas las variables de entorno, la traducción de las etiquetas, el uso de la API y los problemas más frecuentes.
- Comentarios en las piezas principales del código, con su responsabilidad y los errores que lanzan, y un orden de lectura en el README, para que otro desarrollador entienda cómo funciona. La guía de arquitectura se corrige donde no recogía el rediseño.

#### Fixed

- Los nombres de archivo y las etiquetas largas se parten en varias líneas en los resultados, en lugar de salirse de su espacio y provocar desplazamiento horizontal en móvil.

#### Refactored

- Archivos de ambos proyectos organizados en carpetas por tipo de pieza, como `services/` o `components/`, para encontrarlos con más facilidad. **[Arquitectura]**
- Las plantillas de los componentes del frontend pasan a archivos `.html` propios, para separar el marcado de la lógica y editarlo con el resaltado y el formato de HTML.

#### Security

- `.gitignore` que excluye los archivos `.env`, para no publicar la API key por accidente. También excluye dependencias y compilados.
