# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Aplicación web que analiza una imagen con Google Cloud Vision y muestra sus etiquetas. Es una prueba técnica: también se evalúan el historial de Git, el manejo de errores y la documentación.

Documentos que mandan sobre el código, en español como todo el proyecto:

- `PROJECT_STATUS.md`: subtareas, su rama, su estado y los bloqueos. Consultarlo antes de empezar cualquier trabajo.
- `docs/01_ANALISIS_Y_PLANIFICACION.md`: requisitos y criterios de aceptación (`CA-xx`), a los que se refiere cada subtarea.
- `docs/02_DISENO_DE_ARQUITECTURA.md`: componentes, contrato de la API (§6), catálogo de errores (§8.2) y estructura de carpetas (§5). Gran parte aún no está implementada.

## Comandos

`backend/` y `frontend/` son proyectos npm independientes, sin `package.json` en la raíz. Los comandos se ejecutan dentro de cada carpeta:

| Acción | Backend | Frontend |
|---|---|---|
| Instalar | `npm ci` | `npm ci` |
| Desarrollo | `npm run dev` (puerto 3000) | `npm start` (puerto 4200) |
| Pruebas | `npm test` | `npm test` |
| Un archivo | `npx vitest run src/app.test.ts` | `npx ng test --watch=false --include src/app/app.spec.ts` |
| Una prueba | añadir `-t "nombre"` | añadir `--filter "nombre"` |
| Linter | `npm run lint` (ESLint y tipos) | `npm run lint` |
| Formato | No configurado | `npx prettier --check "src/**/*"` |
| Compilar | `npm run build` | `npm run build` |

## Arquitectura

Ambos proyectos se organizan por tipo de pieza (`services/`, `validators/`, `components/`...), con cada prueba junto a su archivo. La estructura completa está en el diseño, §5.

Flujo del backend: `uploadImage` (Multer) → `AnalyzeController` → `AnalyzeService` → `ImageAnalyzer`.

- El controlador solo trata HTTP. El servicio contiene el caso de uso, incluida la validación del contenido, y no conoce Express.
- `ImageAnalyzer` es una interfaz para poder cambiar de proveedor de IA. Ningún tipo ni nombre de Google puede aparecer en ella ni en `AnalyzeService`: solo en `GoogleVisionAnalyzer`.
- Las dependencias se reciben por constructor y solo `server.ts` elige las implementaciones. `createApp` construye la aplicación sin abrir un puerto, para probarla con Supertest.
- Los errores se lanzan como `AppError` y un único `errorHandler` los convierte en `{ "error": { "code", "message" } }`.
- El frontend y el backend validan la imagen por separado. El backend comprueba los primeros bytes, no el nombre.

En el frontend, `AnalyzerPage` coordina el flujo y guarda el estado con signals. Los errores del archivo se muestran en el formulario, incluidos los que rechaza el backend (`400`, `413` y `415`); los demás mensajes, con toast. En desarrollo, un proxy de Angular envía `/api` al backend, en lugar de usar CORS.

## Particularidades

- El backend usa módulos ES con `NodeNext`: los imports relativos terminan en `.js`, aunque el archivo sea `.ts`.
- TypeScript está fijado en 6.0 porque `typescript-eslint` y Angular 22 no admiten la versión 7.
- Las pruebas automatizadas nunca llaman a Vision real.

## Flujo de trabajo

1. Crear la rama que indica `PROJECT_STATUS.md` desde `develop` actualizada.
2. Desarrollar solo esa subtarea, con TDD (skill `test-driven-development`) y unas 200 líneas como máximo, sin contar archivos generados. Si va a superarlas, dividirla antes.
3. En el mismo pull request, marcar la subtarea como 🟢 y añadir los cambios relevantes a `CHANGELOG.md`.
4. Mostrar los cambios al usuario, sin commit, y esperar su aprobación. Si pide correcciones, aplicarlas y volver a mostrarlos.
5. Solo con su aprobación, hacer los commits, subir la rama y abrir el pull request hacia `develop`. Esperar a que lo integre antes de empezar la siguiente.

Al completar un hito, `develop` se integra en `main` con otro pull request.

Los commits son atómicos y en español, con prefijo (`feat:`, `chore:`, `docs:`) y un cuerpo que explica el porqué.
