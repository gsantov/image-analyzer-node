# Backend
- Crear endpoint POST /api/analyze multipart/form-data para recibir la imagen
- Validar existencia de la imagen, tamaño maximo de 2mb, formatos permitidos (jpg, jpeg, png)
- Procesar la imagen para enviarla al servicio externo de Google Cloud Vision API
- Enviar la imagen a Google Cloud Vision y procesar la respuesta
- Responder con un JSON con los resultados, por ejemplo
```json
{
    "tags": [
        { "label": "Perro", "confidence": 0.98 },
        { "label": "Golden Retriever", "confidence": 0.95 },
        { "label": "Parque", "confidence": 0.91 },
        { "label": "Césped", "confidence": 0.88 }
    ]
}
```

# Frontend
- Titulo y formulario para seleccionar y subir un archivo de imagen, boton "Analizar" para enviar la imagen al backend
- Antes de enviar al backend, validar existencia de la imagen, tamaño maximo de 2mb, formatos permitidos (jpg, jpeg, png)
- Enviar la imagen al servicio /api/analyze 
- Mostrar indicador de carga (spinner) mientras el backend procesa la imagen, la interfaz debe estar bloqueada para no hacer ninguna otra acción
- Sección de resultados, aqui se debe mostrar la imagen y la lista de etiquetas con el porcentaje respectivo (por ejemplo si la confidence es 0.98 se muestra 98%)
- Al hacer un nuevo analisis, en caso de existir uno previo, se resetea la sección de resultados y se procede con el nuevo analisis
- Se deben usar toast para mostrar los mensajes al usuario

# Requisitos no funcionales
- Clean code
- SOLID
- TDD
- Mantenerlo simple
- Interfaz responsiva