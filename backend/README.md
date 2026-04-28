# Diagnóstico Automotriz - Backend

Este directorio contiene el backend Node.js + Express (TypeScript) para el proyecto de diagnóstico automotriz.

Estructura clave:
- src/ (index.ts, rutas, servicios, middleware)
- data/ (para historial si se desea persistencia local)
- tsconfig.json, package.json

Instrucciones rápidas:
- Instalación: npm ci
- Inicio en desarrollo: npm run dev
- Endpoints principales: POST /diagnostico, GET /historial (protegido con JWT en cookies)

Notas de seguridad:
- JWT se emite en cookies HttpOnly para evitar exposición en el frontend.
- Helmet y rate-limiting ya están configurados.
