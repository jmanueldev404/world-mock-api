from pathlib import Path
import shutil

base = Path(".")

# 1. Limpiar archivos y carpetas viejas del frontend
a_borrar = [
    base / "frontend",
    base / "css",
    base / "js",
    base / "index.html",
]

for item in a_borrar:
    if item.is_dir():
        shutil.rmtree(item)
        print(f"Carpeta eliminada: {item}")
    elif item.is_file():
        item.unlink()
        print(f"Archivo eliminado: {item}")

# 2. Crear la nueva estructura de carpetas
carpetas = [
    base / "assets" / "icons",
    base / "assets" / "img",
    base / "css",
    base / "js" / "components",
]

for carpeta in carpetas:
    carpeta.mkdir(parents=True, exist_ok=True)
    print(f"Carpeta creada: {carpeta}")

# 3. Crear los archivos vacíos listos para pegar el código
archivos = [
    base / "index.html",
    base / "css" / "styles.css",
    base / "js" / "main.js",
    base / "js" / "api.js",
    base / "js" / "components" / "landing.js",
    base / "js" / "components" / "sidebar.js",
    base / "js" / "components" / "countryDoc.js",
    base / "js" / "components" / "explorer.js",
]

for archivo in archivos:
    archivo.touch()
    print(f"Archivo listo: {archivo}")

print("\n¡Listo! Estructura del frontend creada sin tocar mock/, LICENSE ni README.md.")
