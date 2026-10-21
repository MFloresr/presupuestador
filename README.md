# Presupuestador

Calculadora de presupuestos de páginas web. La persona elige el tipo de web, las páginas, los idiomas y los extras, y ve el precio al momento. El cálculo lo hace siempre el servidor.

- `api/`: Laravel 13 (PHP 8.5), API REST sin base de datos. Catálogo de precios en `config/presupuesto.php`, cálculo en `app/Presupuesto/Calculadora.php`.
- `web/`: Angular 22 (componentes standalone, signals y `httpResource`). Se sirve como sitio estático.

## En local

```sh
cd api && cp .env.example .env && php artisan key:generate && php artisan serve   # http://127.0.0.1:8000
cd web && npm install && npm start                                              # http://127.0.0.1:4200 (proxy de /api a Laravel)
```

## Pruebas

```sh
cd api && php artisan test     # PHPUnit: cálculo y API
cd web && npm test             # Vitest: pipe, selector de cantidad y pantalla
```

## Despliegue en Vercel

Dos proyectos de Vercel conectados a este repositorio, con la carpeta raíz `api` y `web`: cada `git push` a `main` los redespliega.

Dos proyectos:

- `presupuestador-api` (carpeta `api/`): Laravel con el runtime de PHP de la comunidad (`vercel-php`, no oficial). La función está en `serverless/index.php`, **no** en `api/`: si el directorio de la función se llama como el prefijo de las rutas (`/api`), Symfony lo toma como base de la URL y todas las rutas dan 404. Variable secreta: `APP_KEY`.
- `presupuestador-web` (carpeta `web/`): Angular estático. `vercel.json` reenvía `/api/*` a la API, así que el navegador solo habla con un origen y no hace falta CORS.

Limitaciones del runtime de PHP en Vercel: sistema de archivos de solo lectura (salvo `/tmp`), sin procesos en segundo plano ni colas, arranque en frío y un límite de 250 MB. Por eso la API no usa base de datos, sesiones ni caché persistentes.

## Envío por correo, PDF y privacidad

- El PDF se genera en el navegador (jsPDF, se carga solo al pedirlo).
- `POST /api/presupuesto/enviar` recalcula el presupuesto en el servidor y avisa a Mario por Resend. Variables de la API: `RESEND_API_KEY` (sin ella responde 503 y la web lo explica), `CONTACT_TO`, `CONTACT_FROM`, `FRONTEND_URL` (origen permitido) y `PRESUPUESTO_AL_CLIENTE=true` para mandar también copia con PDF al cliente (requiere un dominio verificado en Resend). Con el remitente de pruebas `onboarding@resend.dev` solo se puede enviar al correo de la cuenta de Resend.
- Anti-spam: casilla trampa, límite de 5 envíos cada 10 minutos y comprobación del origen.
- La política de privacidad está en `web/src/app/privacidad/`.
