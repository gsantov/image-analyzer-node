# Análisis y planificación

Documentos relacionados: [diseño de arquitectura](02_DISENO_DE_ARQUITECTURA.md), [estado del proyecto](../PROJECT_STATUS.md) y [changelog](../CHANGELOG.md).

## 1. Resumen del proyecto

Aplicación web full-stack que permite subir una imagen, la analiza con Google Cloud Vision y muestra las etiquetas que describen su contenido, cada una con su porcentaje de confianza.

Es una prueba técnica: además del funcionamiento, se evalúan la calidad del código, el manejo de errores, el historial de Git, el README y la experiencia de usuario.

## 2. Objetivo y alcance

### 2.1 Objetivos

- Ofrecer un endpoint `POST /api/analyze` que reciba una imagen y devuelva sus etiquetas.
- Ofrecer una interfaz clara para subir la imagen y consultar los resultados.
- Entregar un repositorio que otra persona pueda instalar y ejecutar siguiendo solo el README.

### 2.2 Dentro del alcance

- Frontend en Angular con Tailwind CSS.
- Backend en Node.js con Express y TypeScript.
- Integración con Google Cloud Vision mediante API key.
- Validación de la imagen en el frontend y en el backend.
- Pruebas automatizadas en ambas aplicaciones, escritas con TDD.
- README, changelog y seguimiento del proyecto.
- Ejecución con Docker: una imagen para cada aplicación y un `docker-compose.yml` (D-04).
- Traducción opcional de las etiquetas al español con Google Cloud Translation (D-01).
- Rediseño de la interfaz según `docs/interfaces/` (D-11).

### 2.3 Fuera del alcance

| Elemento | Motivo |
|---|---|
| Autenticación, historial y base de datos | Ninguna fuente los pide |
| Despliegue en la nube y CI/CD | Ninguna fuente los pide. La entrega es el repositorio |
| Análisis de varias imágenes a la vez | Las fuentes describen una sola imagen por análisis |

## 3. Fuentes y contexto

| Clave | Fuente | Contenido | Carácter |
|---|---|---|---|
| **PDF** | `Prueba Técnica de Desarrollo Full-Stack con_IA (1).pdf` | Requisitos, entregables, criterios de evaluación y puntos extra | Documento fuente |
| **REQ** | `REQUERIMIENTOS_PROPUESTOS.md` | Detalle funcional de backend y frontend, requisitos no funcionales | Propuesta del usuario |
| **ARQ** | `ARQUITECTURA_PROPUESTA.md` | Stack y flujos del primer análisis y los siguientes | Propuesta del usuario |
| **USR** | Respuestas del usuario, 2026-12-17 | Idioma, lenguaje del backend, rama base, Docker, publicación del PDF, separación de controlador y servicio, y valores S-01 a S-04 | Decisión del usuario |

### Contraste entre las fuentes

REQ y ARQ son compatibles con el PDF y lo concretan. Estos son los puntos que necesitaban interpretación:

| Punto | Qué dicen las fuentes | Resolución |
|---|---|---|
| Idioma de las etiquetas | El ejemplo de PDF y REQ está en español. Vision solo las devuelve en inglés, según su [documentación](https://docs.cloud.google.com/vision/docs/labels) | **USR:** se muestran en inglés. El ejemplo se toma como ilustrativo |
| Lenguaje del backend | ARQ indica Node.js con Express, sin precisar el lenguaje | **USR:** TypeScript |
| Pruebas | El PDF las considera opcionales. REQ exige TDD | Son obligatorias, por ser REQ más exigente |
| Validación en el backend | El PDF la considera opcional. REQ la exige | Es obligatoria |
| Diseño responsivo | El PDF lo considera opcional. REQ lo exige | Es obligatorio |
| Fin del indicador de carga | ARQ solo describe el flujo exitoso | También se retira cuando hay un error. De lo contrario, la interfaz quedaría bloqueada |
| Tamaño máximo | REQ indica "2mb", sin definir la unidad exacta | **USR:** 2 097 152 bytes (S-01) |

## 4. Stack y restricciones identificadas

| Área | Tecnología | Origen |
|---|---|---|
| Frontend | Angular y Tailwind CSS | ARQ |
| Backend | Node.js y Express | ARQ, compatible con PDF §1 |
| Lenguaje del backend | TypeScript | USR |
| Servicio de IA | Google Cloud Vision API con API key | ARQ, REQ, sugerido en PDF §1 |
| Pruebas | Vitest, con Supertest en el backend | Decisión de diseño |
| Control de versiones | Git, repositorio en GitHub | PDF §3 |

Las versiones concretas se fijan al crear cada proyecto (H0) y se documentan en el README. Referencia comprobada en npm el 2026-12-17: Angular 22.3, Express 5.3 y Tailwind CSS 4.3. Angular CLI 22.3 requiere Node.js `^22.22.3`, `^24.15.0` o `>=26.0.0`.

## 5. Análisis de requerimientos

### 5.1 Requerimientos funcionales

| ID | Requerimiento | Fuente | Prioridad |
|---|---|---|---|
| RF-001 | Exponer `POST /api/analyze`, que recibe una imagen como `multipart/form-data` | PDF §1, REQ Backend | Must |
| RF-002 | Validar en el backend que la imagen existe, no supera 2 MB y es jpg, jpeg o png | REQ Backend, PDF Puntos extra | Must |
| RF-003 | Enviar la imagen a Google Cloud Vision y procesar su respuesta | PDF §1, REQ Backend | Must |
| RF-004 | Responder con un JSON `tags`, cuyos elementos tienen `label` y `confidence` | PDF §1, REQ Backend | Must |
| RF-005 | Mostrar un título y un formulario para seleccionar una imagen, con un botón "Analizar" | PDF §2, REQ Frontend | Must |
| RF-006 | Validar en el frontend existencia, tamaño y formato antes de enviar | REQ Frontend | Must |
| RF-007 | Enviar la imagen al backend de forma asíncrona | PDF §2, REQ Frontend | Must |
| RF-008 | Mostrar un spinner durante el análisis y bloquear la interfaz | PDF §2, REQ Frontend | Must |
| RF-009 | Mostrar la imagen analizada y sus etiquetas con el porcentaje de confianza | PDF §2, REQ Frontend | Must |
| RF-010 | Reiniciar los resultados al hacer un nuevo análisis | REQ Frontend, ARQ Segundo análisis | Must |
| RF-011 | Mostrar los mensajes al usuario mediante toast | REQ Frontend | Must |
| RF-012 | Gestionar los errores, como un archivo que no es una imagen o un fallo de la API de IA | PDF Criterios de evaluación | Must |

### 5.2 Requerimientos no funcionales

| ID | Requerimiento | Fuente | Cómo se comprueba |
|---|---|---|---|
| RNF-001 | Código limpio, estructurado, modular y documentado | PDF Objetivo y Criterios, REQ | Linter y revisión de cada pull request |
| RNF-002 | Aplicar SOLID | REQ | Responsabilidades del [diseño §4](02_DISENO_DE_ARQUITECTURA.md#4-componentes-del-sistema) |
| RNF-003 | Desarrollar con TDD | REQ | Pruebas incluidas en cada pull request (CA-20) |
| RNF-004 | Mantener la solución simple | REQ | Sin capas, dependencias ni infraestructura sin uso |
| RNF-005 | Interfaz responsiva | REQ, PDF Puntos extra | CA-17 |
| RNF-006 | La API key se gestiona con variables de entorno, nunca en el código | PDF §1 | CA-09 |
| RNF-007 | Interfaz intuitiva | PDF Criterios de evaluación | CA-10, CA-12 y revisión manual |

Las fuentes no definen objetivos de rendimiento, disponibilidad ni accesibilidad, por lo que no se fijan como requisitos.

### 5.3 Restricciones técnicas

| ID | Restricción | Fuente |
|---|---|---|
| RT-001 | Frontend en Angular con Tailwind CSS | ARQ |
| RT-002 | Backend en Node.js con Express | ARQ |
| RT-003 | Backend en TypeScript | USR |
| RT-004 | Google Cloud Vision con API key | ARQ, REQ |
| RT-005 | Petición en formato `multipart/form-data` | PDF §1, REQ |
| RT-006 | Las ramas de trabajo salen de `develop` y vuelven a ella | USR |

### 5.4 Entregables y criterios de evaluación

| ID | Entregable | Fuente | Obligatorio |
|---|---|---|---|
| ENT-001 | Repositorio Git público o con acceso para el evaluador | PDF Entregables | Sí |
| ENT-002 | `README.md` en la raíz: descripción, tecnologías, instalación, ejecución y variables de entorno | PDF Entregables | Sí |
| ENT-003 | Historial con commits atómicos que expliquen el qué y el porqué | PDF §3 | Sí |
| ENT-004 | Ramas para el desarrollo de funcionalidades | PDF §3 | Valorado. Se aplica |
| ENT-005 | Pruebas de la API del backend | PDF Puntos extra | Sí, por RNF-003 |
| ENT-006 | `Dockerfile` y `docker-compose.yml` | PDF Puntos extra | Sí, por decisión del usuario (D-04) |

Criterios de evaluación del PDF: funcionalidad completa, calidad del código, manejo de errores, calidad del repositorio, calidad del README y experiencia de usuario.

## 6. Actores y casos de uso

| Actor | Descripción |
|---|---|
| Usuario | Persona que sube una imagen desde el navegador |
| Google Cloud Vision | Sistema externo que etiqueta la imagen |
| Evaluador o desarrollador | Persona que instala y ejecuta el proyecto con el README |

| ID | Caso de uso | Actor | Resultado |
|---|---|---|---|
| CU-01 | Analizar una imagen | Usuario | Ve la imagen y sus etiquetas |
| CU-02 | Analizar otra imagen | Usuario | Pulsa "Analizar otra imagen", que quita los resultados y vuelve a mostrar el formulario |
| CU-03 | Corregir un archivo no válido | Usuario | Un toast explica el problema y puede elegir otro archivo |
| CU-04 | Ejecutar el proyecto localmente | Evaluador | Ambas aplicaciones funcionan en su equipo |

## 7. Descomposición funcional

### 7.1 Módulos y funcionalidades

| ID | Funcionalidad | Módulo | Entrada | Resultado | Depende de | Requisitos |
|---|---|---|---|---|---|---|
| F-01 | Recepción y validación de la imagen | Backend | Petición multipart | Imagen válida en memoria o error 4xx | F-09 | RF-001, RF-002 |
| F-02 | Análisis con Google Cloud Vision | Backend | Imagen válida | Lista de etiquetas o error del proveedor | F-09 | RF-003 |
| F-03 | Respuesta y errores de la API | Backend | Etiquetas o error | JSON con `tags` o con `error` | F-01, F-02 | RF-004, RF-012 |
| F-04 | Formulario y validación previa | Frontend | Archivo elegido | Archivo válido o toast | F-08 | RF-005, RF-006 |
| F-05 | Envío e indicador de carga | Frontend | Archivo válido | Petición en curso con la interfaz bloqueada | F-03, F-04 | RF-007, RF-008 |
| F-06 | Sección de resultados | Frontend | Imagen y etiquetas | Imagen y hasta 5 etiquetas con su porcentaje | F-05 | RF-009 |
| F-07 | Nuevo análisis | Frontend | Botón "Analizar otra imagen" | Resultados reiniciados y formulario vacío | F-06 | RF-010 |
| F-08 | Notificaciones toast | Frontend | Mensaje | Toast visible | Ninguna | RF-011, RF-012 |
| F-09 | Configuración y base de los proyectos | Ambos | Variables de entorno | Aplicaciones ejecutables y comprobables | Ninguna | RNF-006, RT-001 a RT-004 |
| F-10 | Documentación y entrega | Repositorio | Proyecto terminado | README y repositorio accesible | Todas | ENT-001 a ENT-004 |

Todas son **Must**: cada una cubre un requisito obligatorio.

### 7.2 Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| RN-01 | Se analiza una sola imagen por petición | REQ |
| RN-02 | El tamaño máximo es de 2 MB. Una imagen de exactamente 2 MB es válida | REQ, S-01 |
| RN-03 | Solo se admiten jpg, jpeg y png | REQ |
| RN-04 | El frontend y el backend validan de forma independiente. El backend nunca confía en el frontend | REQ |
| RN-05 | El backend comprueba el formato por el contenido del archivo, no por su nombre | Decisión de diseño |
| RN-06 | `confidence` es un número entre 0 y 1. Se muestra como porcentaje con 3 decimales como máximo, redondeado hacia abajo: 0.98 es 98% y 0.9955745 es 99.557% | REQ, USR (D-07) |
| RN-07 | Un análisis sin etiquetas es un resultado válido, no un error | Decisión de diseño |
| RN-08 | Tras un análisis correcto, el formulario se oculta hasta pulsar "Analizar otra imagen", que reinicia los resultados. Si el análisis falla, el formulario sigue visible con el archivo elegido | USR (D-09) |
| RN-09 | Las etiquetas se muestran en inglés, como las devuelve Vision, salvo que la configuración pida traducirlas | USR (D-01) |
| RN-10 | Se muestran como máximo 5 etiquetas, las de mayor confianza. La API devuelve todas las que envía Vision | USR (D-08) |

## 8. Criterios de aceptación

Los códigos HTTP e internos son decisiones de diseño, detalladas en el [catálogo de errores](02_DISENO_DE_ARQUITECTURA.md#82-catálogo-de-errores).

### Backend

**CA-01. Análisis correcto** (F-01, F-02, F-03)
- **Dado** una imagen jpg o png válida,
- **cuando** se envía a `POST /api/analyze` y Vision la etiqueta,
- **entonces** la respuesta es `200` con `tags`, y cada elemento tiene `label` y un `confidence` entre 0 y 1.

**CA-02. Imagen ausente** (F-01)
- **Dado** una petición multipart sin imagen o con un archivo vacío,
- **cuando** se recibe,
- **entonces** la respuesta es `400` con `IMAGE_REQUIRED` y no se llama a Vision.

**CA-03. Tamaño máximo** (F-01)
- **Dado** una imagen de más de 2 MB, **cuando** se envía, **entonces** la respuesta es `413` con `IMAGE_TOO_LARGE` y no se llama a Vision.
- **Dado** una imagen válida de exactamente 2 MB, **cuando** se envía, **entonces** se acepta.

**CA-04. Formato no permitido** (F-01)
- **Dado** un archivo cuyo contenido no es JPEG ni PNG, aunque su nombre termine en `.png`,
- **cuando** se envía,
- **entonces** la respuesta es `415` con `UNSUPPORTED_IMAGE_FORMAT` y no se llama a Vision.

**CA-05. Imagen sin etiquetas** (F-02, F-03)
- **Dado** una imagen válida para la que Vision no devuelve etiquetas,
- **cuando** se analiza,
- **entonces** la respuesta es `200` con `{ "tags": [] }`.

**CA-06. Fallo de Vision** (F-02, F-03)
- **Dado** que Vision no está disponible o se agotó la cuota, **cuando** se analiza una imagen, **entonces** la respuesta es `503` con `AI_SERVICE_UNAVAILABLE`.
- **Dado** que Vision rechaza la petición o responde algo no válido, **cuando** se analiza una imagen, **entonces** la respuesta es `502` con `AI_SERVICE_ERROR`.
- En ambos casos, la respuesta no incluye detalles internos del proveedor.

**CA-07. Vision no responde a tiempo** (F-02, F-03)
- **Dado** que Vision supera el tiempo máximo configurado,
- **cuando** se analiza una imagen,
- **entonces** la respuesta es `504` con `AI_SERVICE_TIMEOUT`.

**CA-08. Petición mal formada** (F-01)
- **Dado** una petición que no es multipart, usa otro campo de archivo o contiene varios archivos,
- **cuando** se recibe,
- **entonces** la respuesta es `400` con `INVALID_REQUEST`.

**CA-09. Protección de la API key** (F-09)
- **Dado** que falta `GOOGLE_VISION_API_KEY`, **cuando** se inicia el backend, **entonces** se detiene con un mensaje que nombra la variable.
- La clave no aparece en el repositorio, los logs, las respuestas ni el código del frontend.

**CA-22. Ruta inexistente y error inesperado** (F-03)
- **Dado** una ruta que no existe, **cuando** se solicita, **entonces** la respuesta es `404` con `NOT_FOUND`.
- **Dado** un error no previsto, **cuando** ocurre, **entonces** la respuesta es `500` con `INTERNAL_ERROR`, sin trazas ni detalles internos.

### Frontend

**CA-10. Pantalla inicial** (F-04)
- **Dado** que el usuario abre la aplicación,
- **cuando** termina de cargar,
- **entonces** ve el encabezado con el título "Analizador de imágenes" y el subtítulo "Sube una foto y te decimos qué hay en ella.", una zona donde arrastrar la imagen o seleccionarla, y el botón "Analizar imagen" desactivado, sin resultados (D-11).

**CA-11. Validación previa** (F-04, F-08)
- **Dado** que no hay archivo, **entonces** el botón "Analizar imagen" está desactivado.
- **Dado** un archivo válido, **cuando** se elige o se arrastra, **entonces** se muestran su vista previa, su nombre, su tipo y su tamaño, con los botones "Cambiar" y eliminar, y el botón "Analizar imagen" se activa.
- **Dado** un archivo que supera 2 MB o no es jpg, jpeg o png, **cuando** se elige, **entonces** el formulario muestra el problema en línea, con el botón "Elegir otra imagen", y no se envía ninguna petición (D-12).

**CA-12. Indicador de carga** (F-05)
- **Dado** un archivo válido, **cuando** el usuario pulsa "Analizar imagen", **entonces** aparece el spinner y no puede realizar otra acción, ni con el ratón ni con el teclado.
- **Cuando** la petición termina, con éxito o con error, **entonces** el spinner desaparece y la interfaz se desbloquea.

**CA-13. Resultados** (F-06)
- **Dado** un análisis correcto,
- **cuando** llega la respuesta,
- **entonces** se muestran la imagen analizada, con su nombre, tipo y tamaño, y las 5 etiquetas de mayor confianza, o menos si Vision devuelve menos. La primera aparece destacada como resultado principal, con su nivel de confianza (D-13), y las demás bajo "Otras etiquetas detectadas". Cada una lleva su porcentaje, con 3 decimales como máximo y redondeado hacia abajo: 0.98 se muestra como 98% y 0.9955745, como 99.557%.

**CA-14. Nuevo análisis** (F-07)
- **Dado** un análisis correcto, con o sin etiquetas, **cuando** se muestran los resultados, **entonces** el formulario se oculta y aparece el botón "Analizar otra imagen": arriba a la derecha en escritorio y fijo abajo en móvil.
- **Dado** que hay resultados, **cuando** el usuario pulsa "Analizar otra imagen", **entonces** los resultados desaparecen, el formulario vuelve a mostrarse sin archivo y el foco pasa al selector.
- **Dado** que el análisis falla, **cuando** aparece el aviso del error, **entonces** el formulario sigue visible, con el archivo elegido, y no aparece el botón.

**CA-15. Errores del análisis** (F-05, F-08)
- **Dado** que el backend rechaza el archivo (`400`, `413` o `415`), **cuando** llega la respuesta, **entonces** el formulario muestra el problema en línea, con el archivo marcado en rojo (D-12).
- **Dado** que el backend devuelve otro error, **cuando** llega la respuesta, **entonces** un toast muestra su mensaje.
- **Dado** que no se puede conectar con el backend, **cuando** se envía la imagen, **entonces** un toast indica el problema de conexión.

**CA-24. Traducción de las etiquetas** (F-02)
- **Dado** `LABELS_LANGUAGE=es`, **cuando** el análisis termina, **entonces** las etiquetas llegan en español.
- **Dado** que la variable no existe o vale `en`, **cuando** el análisis termina, **entonces** las etiquetas llegan en inglés y no se llama a Google Cloud Translation.
- **Dado** que la traducción falla, **cuando** el análisis termina, **entonces** las etiquetas llegan en inglés y el fallo se registra en el log (D-14).

**CA-16. Aviso sin etiquetas** (F-06, F-08)
- **Dado** que la respuesta no contiene etiquetas,
- **cuando** se muestra el resultado,
- **entonces** aparece la imagen y un toast indica que no se detectaron etiquetas.

**CA-17. Diseño responsivo** (F-04, F-06)
- **Dado** un ancho de 360, 768 o 1280 px (S-03),
- **cuando** se usa la aplicación,
- **entonces** no hay desplazamiento horizontal y todos los controles son visibles y utilizables.

### Proyecto

**CA-18. README** (F-10)
- **Dado** un clon limpio del repositorio y una API key válida,
- **cuando** se siguen únicamente los pasos del README,
- **entonces** el frontend y el backend funcionan juntos.

**CA-23. Docker** (F-10)
- **Dado** un `backend/.env` con una API key válida,
- **cuando** se ejecuta `docker compose up --build` en la raíz,
- **entonces** la aplicación funciona en `http://localhost:8080`, igual que en desarrollo, y la API key no queda dentro de ninguna imagen.

**CA-19. Historial de Git** (F-10)
- Cada subtarea tiene su rama, y sus commits son atómicos y explican el qué y el porqué.
- El evaluador puede acceder al repositorio.

**CA-20. Pruebas** (todas las funcionalidades con código)
- Cada comportamiento nuevo llega con pruebas escritas antes que el código, y todas pasan en ambas aplicaciones.
- Las pruebas automatizadas no llaman al servicio real de Vision.

**CA-21. Changelog** (todas las fases)
- Todo cambio relevante aparece en `CHANGELOG.md` dentro del mismo pull request que lo introduce.

## 9. Priorización y plan de implementación

### 9.1 Fases y dependencias

Cada fase es un hito de [PROJECT_STATUS.md](../PROJECT_STATUS.md), que contiene sus subtareas y ramas.

| Fase | Resultado | Depende de | Criterios |
|---|---|---|---|
| H0. Preparación | Documentación aprobada y ambos proyectos creados, con pruebas y linter | Ninguna | CA-20, CA-21 |
| H1. API de análisis | `POST /api/analyze` completo y comprobado con Vision real | H0 | CA-01 a CA-09, CA-22 |
| H2. Interfaz de usuario | Flujo completo en el navegador, con el rediseño y la traducción opcional | H0. La integración final necesita H1 | CA-10 a CA-16, CA-24 |
| H3. Verificación y entrega | Docker, diseño responsivo revisado, README y repositorio listo | H1, H2 | CA-17, CA-18, CA-19, CA-23 |

CA-19, CA-20 y CA-21 se aplican a todas las fases.

### 9.2 Orden sugerido de desarrollo

1. **Preparación**, para que todas las subtareas tengan pruebas y linter desde el principio.
2. **Backend**, porque contiene el mayor riesgo: la integración con Vision. Comprobarla con el servicio real al final de H1 evita descubrir problemas tarde.
3. **Frontend**, sobre un contrato de API ya comprobado.
4. **Verificación y entrega**.

La API key solo se necesita en las comprobaciones manuales: H1.9 y H3.3. El resto del desarrollo usa respuestas simuladas.

### 9.3 Estrategia de pruebas por fase

| Fase | Automatizadas | Manuales |
|---|---|---|
| H0 | Una prueba mínima por proyecto | Ambos proyectos se inician |
| H1 | Unitarias del servicio, el adaptador, la validación y la configuración. Integración del endpoint con Vision simulado | Análisis con Vision real |
| H2 | Unitarias y de componentes con HTTP simulado | Flujo en el navegador |
| H3 | Suite completa | Anchos de CA-17, clon limpio y flujo completo con Vision real |

## 10. Riesgos, dependencias y mitigaciones

| ID | Riesgo o dependencia | Impacto | Mitigación |
|---|---|---|---|
| R-01 | No disponer de un proyecto de Google Cloud con Vision habilitado y una API key | Bloquea H1.9 y H3.3 | **Resuelto:** el proyecto y la clave están disponibles |
| R-02 | Superar la capa gratuita: 1000 unidades al mes, con un cobro por imagen y característica analizada | Costo o errores de cuota | Una sola característica por imagen y pruebas automatizadas sin llamadas reales |
| R-03 | Publicar la API key por accidente | Uso indebido y costos | `.gitignore` antes que cualquier código, archivo de ejemplo sin valores y clave restringida a Vision |
| R-04 | Vision no acepta la API key (P-01) | Habría que autenticarse con una cuenta de servicio, lo que cambia ARQ, la configuración y el README | **Resuelto:** Vision la aceptó en una petición real |
| R-05 | Etiquetas en inglés dentro de una interfaz en español | Puede sorprender al evaluador | Traducción opcional con `LABELS_LANGUAGE=es` (D-01), explicada en el README |
| R-07 | La API key no tiene acceso a Cloud Translation o la API no está activada en el proyecto (P-02) | Las etiquetas llegan en inglés aunque se pida español | **Resuelto** en H2.17: con la API sin activar, las etiquetas llegaron en inglés (403); tras activarla, en español. La clave de Translation puede ser otra, con `GOOGLE_TRANSLATE_API_KEY` |
| R-06 | Incompatibilidades entre versiones recientes de las herramientas | Retraso en H0 | Usar las versiones que instala Angular CLI y fijarlas con `package-lock.json` |

Fuente de R-02: [precios de Cloud Vision](https://cloud.google.com/vision/pricing), consultada el 2026-12-17.

## 11. Decisiones, supuestos y preguntas pendientes

### Decisiones del usuario (2026-12-17)

| ID | Decisión |
|---|---|
| D-01 | Las etiquetas se muestran en inglés por defecto. Si `LABELS_LANGUAGE=es`, el backend las traduce con Google Cloud Translation. Sustituye a la decisión anterior de no traducirlas |
| D-02 | El backend se escribe en TypeScript |
| D-03 | Las subtareas salen de `develop` y se integran en ella. Al completar un hito, `develop` se integra en `main` |
| D-04 | Se incluyen `Dockerfile` y `docker-compose.yml`, con una imagen para cada aplicación. Sustituye a la decisión anterior de dejar Docker fuera del alcance |
| D-05 | El PDF de la prueba se publica en el repositorio |
| D-06 | El backend separa controlador y servicio |
| D-07 | Los porcentajes se muestran con 3 decimales como máximo, redondeados hacia abajo. Sustituye a la decisión anterior de mostrarlos sin redondear |
| D-08 | Se muestran solo las 5 etiquetas de mayor confianza. El límite se aplica en el frontend y la API no cambia |
| D-09 | Tras un análisis correcto, el formulario se oculta y un botón lo vuelve a mostrar. Se llamaba "Nuevo análisis" y pasa a "Analizar otra imagen" con el rediseño (D-11) |
| D-10 | Las plantillas de los componentes del frontend van en archivos `.html`, separadas de su lógica |
| D-11 | La interfaz sigue el diseño de `docs/interfaces/`, salvo el idioma de las etiquetas (D-01) y el formato del porcentaje (D-07) |
| D-12 | Los problemas del archivo se muestran en línea, en el formulario: formato, tamaño y contenido rechazado por el backend. Los errores de conexión y del servicio de análisis se muestran con toast |
| D-13 | Nivel de confianza del resultado principal: muy alta desde 90%, alta desde 75%, media desde 50% y baja por debajo |
| D-14 | Si la traducción falla, se devuelven las etiquetas en inglés y se registra el error: el análisis ya se hizo y la traducción solo cambia cómo se muestra |

Los puntos que las fuentes no precisaban se propusieron como supuestos y el usuario los aprobó:

| ID | Valor aprobado |
|---|---|
| S-01 | 2 MB equivale a 2 × 1024 × 1024 bytes (2 097 152), incluido ese valor |
| S-02 | El tiempo máximo de espera de Vision es de 10 segundos |
| S-03 | El diseño responsivo se revisa a 360, 768 y 1280 px |
| S-04 | La interfaz y los mensajes están en español |

### Pendiente

No quedan preguntas pendientes. P-01, si Vision acepta la API key, se resolvió con una petición real el 2026-12-17: la acepta.

## 12. Matriz de trazabilidad

| Requisito | Funcionalidad | Criterios de aceptación | Fase |
|---|---|---|---|
| RF-001 | F-01 | CA-01, CA-08 | H1 |
| RF-002 | F-01 | CA-02, CA-03, CA-04 | H1 |
| RF-003 | F-02 | CA-01, CA-05, CA-06, CA-07 | H1 |
| RF-004 | F-03 | CA-01, CA-05 | H1 |
| RF-005 | F-04 | CA-10 | H2 |
| RF-006 | F-04 | CA-11 | H2 |
| RF-007 | F-05 | CA-12, CA-13, CA-15 | H2 |
| RF-008 | F-05 | CA-12 | H2 |
| RF-009 | F-06 | CA-13, CA-16 | H2 |
| RF-010 | F-07 | CA-14 | H2 |
| RF-011 | F-08 | CA-11, CA-15, CA-16 | H2 |
| RF-012 | F-03, F-08 | CA-02 a CA-08, CA-15, CA-22 | H1, H2 |
| RNF-001, RNF-002, RNF-004 | Todas | Revisión de cada pull request | Todas |
| RNF-003 | Todas | CA-20 | Todas |
| RNF-005 | F-04, F-06 | CA-17 | H3 |
| RNF-006 | F-09 | CA-09 | H0, H1 |
| RNF-007 | F-04, F-05, F-06 | CA-10, CA-12 | H2, H3 |
| RT-001 a RT-003 | F-09 | CA-20 | H0 |
| RT-004 | F-02 | CA-01 | H1 |
| RT-005 | F-01 | CA-01, CA-08 | H1 |
| RT-006 | F-10 | CA-19 | Todas |
| ENT-001 | F-10 | CA-19 | H3 |
| ENT-002 | F-10 | CA-18 | H3 |
| ENT-003, ENT-004 | F-10 | CA-19 | Todas |
| ENT-005 | F-01, F-02, F-03 | CA-20 | H1 |
| ENT-006 | F-10 | CA-23 | H3 |
