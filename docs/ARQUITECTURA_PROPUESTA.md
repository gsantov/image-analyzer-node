# Stack tecnologico
- Frontend: Angular con tailwind
- Backend: Noje.js con Express
- Integracion con IA: Google Cloud Vision API con apikey

# Flujo inicial
1. Cargar la foto
2. Validaciones de formato y tamaño en front
3. Mostrar un spiner de carga
4. Enviar al backend usando el endpoint respectivo
5. Procesar la imagen y enviar a Google Cloud Vision
6. Procesar la respuesta de Google Cloud Vision
7. Preparar el JSON de respuesta y responder
8. Mostrar la información sobre el análisis de la imagen en la sección de resultados
9. Quitar el spinner de Carga

# Flujo para un segundo analisis
1. Pasos 1 al 3 del flujo inicial
2. Resetear la seccion de resultados
3. Pasos del 4 al 9 del flujo inicial