# Inventario de instrumentos

Aplicación web en español para registrar instrumentos con el nombre de quien carga el dato, nombre del instrumento, número de parte, número de serie y fotografía. Permite crear, consultar, editar y eliminar registros.

## Tecnologías

- Next.js App Router y TypeScript
- PostgreSQL conectado desde Vercel Marketplace
- Vercel Blob para almacenar fotografías

## Desarrollo local

1. Instala las dependencias con `npm install`.
2. Copia `.env.example` a `.env.local` y completa las credenciales de PostgreSQL y Blob.
3. Ejecuta `npm run dev` y abre `http://localhost:3000`.

La tabla `instruments` se crea automáticamente en la primera petición. No subas `.env.local` al repositorio.

## Despliegue en Vercel

1. Importa este repositorio como proyecto de Vercel.
2. En **Storage**, instala una integración PostgreSQL del Marketplace y conéctala al proyecto. Verifica que se proporcione la variable `POSTGRES_URL`.
3. Crea un almacén Vercel Blob con acceso público para las fotografías y conéctalo al proyecto. Vercel agregará `BLOB_READ_WRITE_TOKEN`.
4. Selecciona los entornos en los que estarán disponibles ambas variables y despliega.

Las fotografías usan URLs públicas para que puedan mostrarse en la lista del inventario. La aplicación no incluye inicio de sesión: cualquier persona con acceso al sitio puede consultar y modificar sus registros.
