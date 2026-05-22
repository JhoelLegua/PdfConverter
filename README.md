# PDF to Word Converter

Una aplicación web con interfaz gráfica premium para convertir archivos PDF a Word (.docx). 

## Características
1. **Interfaz Visual Moderna**: Diseño tipo glassmorphism con animaciones sutiles.
2. **Carga Múltiple**: Permite cargar hasta 10 PDFs mediante selección o "Drag and Drop".
3. **Conversión a DOCX**: Transformación de calidad gracias a las librerías `pdf2docx`.
4. **Opciones de Salida**: 
   - Combinar todos los PDFs en un solo documento Word.
   - Convertir 1 a 1 y descargar individualmente (como archivo ZIP si son múltiples).
5. **Personalización**: El usuario puede editar el nombre del documento resultante.
6. **Autoria**: Jhoel Mauricio Legua Villegas Developer AI.

## Despliegue en Render
Este proyecto está diseñado y listo para ser desplegado en [Render](https://render.com/).

### Instrucciones de Despliegue:
1. Sube este repositorio a tu cuenta de GitHub.
2. En Render, crea un nuevo **Web Service** y conéctalo a tu repositorio.
3. Configuración del entorno en Render:
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`

## Ejecución Local
Si deseas probar la aplicación de manera local:

1. Crea un entorno virtual e instálalo:
```bash
python -m venv venv
venv\Scripts\activate # En Windows
pip install -r requirements.txt
```

2. Ejecuta la aplicación:
```bash
python app.py
```

3. Abre en tu navegador `http://127.0.0.1:5000`
