# Migración de Ilustraciones de Cartas a Cloudinary

Esta guía detalla los pasos manuales para subir las 24 ilustraciones de cartas de la colección oficial "Falta Una" (Jaime) a Cloudinary y verificar su disponibilidad.

---

## 1. Requisitos Previos

- Tener acceso al panel de control de Cloudinary.
- Contar con las credenciales de la cuenta:
  - **Cloud Name** (Nombre de la nube)
  - **API Key**
  - **API Secret**
- Node.js 18 o superior instalado en el entorno.

---

## 2. Variables de Entorno

Definir las credenciales en la terminal de trabajo sin escribirlas en archivos del repositorio:

### En PowerShell (Windows):
```powershell
$env:CLOUDINARY_CLOUD_NAME = "tu_cloud_name"
$env:CLOUDINARY_API_KEY = "tu_api_key"
$env:CLOUDINARY_API_SECRET = "tu_api_secret"
```

### En Bash / Zsh (Linux / macOS):
```bash
export CLOUDINARY_CLOUD_NAME="tu_cloud_name"
export CLOUDINARY_API_KEY="tu_api_key"
export CLOUDINARY_API_SECRET="tu_api_secret"
```

---

## 3. Ejecución del Script de Subida

El script se encuentra en `scripts/subir-cartas-cloudinary.mjs`. Es idempotente: si se vuelve a correr, sobrescribe los assets sin duplicar ni alterar los identificadores.

### Paso A: Prueba de simulación (Dry Run)
Para verificar que el script detecta las 24 imágenes sin realizar llamadas a la red:
```bash
node scripts/subir-cartas-cloudinary.mjs --dry-run
```

### Paso B: Subida real
```bash
node scripts/subir-cartas-cloudinary.mjs
```

El script procesará en orden las 24 cartas:
1. `5-minutos-mas`
2. `amor-al-mazo`
3. `bajon-hamburguesa`
4. `buenos-dias`
5. `buscando-wi-fi`
6. `disciplina-gym`
7. `en-mi-cabeza`
8. `existo-y-alcanza`
9. `fan-de-los-sobres`
10. `jaime-banana`
11. `jaime-gamer`
12. `manana-otro-dia`
13. `modo-dev`
14. `nao-nao`
15. `ojo-de-coleccionista`
16. `papas-fritas`
17. `plata-y-verguenza`
18. `re-piolita`
19. `six-de-mi-seven`
20. `skibidi-no`
21. `somos-falta`
22. `soy-unico`
23. `te-de-burbujas`
24. `zapas-facheras`

Cada una se almacenará bajo la carpeta `faltauna/cartas/{nombre}`.

---

## 4. Verificación de una URL

Una vez finalizada la subida, se puede verificar de forma inmediata en el navegador o mediante `curl`:

```bash
curl -I https://res.cloudinary.com/<tu_cloud_name>/image/upload/f_auto,q_auto,w_600,c_limit/faltauna/cartas/amor-al-mazo
```

Debe retornar código de estado HTTP `200 OK` y encabezados `Content-Type: image/webp` (o `image/avif` según el cliente).
