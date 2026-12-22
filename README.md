# UniConnect SCZ

Centralizador académico que consulta, en una sola petición, a tres universidades de Santa Cruz con tecnologías distintas y devuelve la información en un formato único.

```
Web (React) / Escritorio (Electron)
        │  http://localhost/api  + token JWT
        ▼
API Gateway (Nginx, puerto 80)
        ▼
Centralizador uniconnect-api (NestJS, puerto 3000) ── BD_CENTRAL (PostgreSQL 5434)
        │  x-api-key de cada universidad
        ├──▶ UDI   university-udi-api  (NestJS + PostgreSQL)   3001 · BD 5433
        ├──▶ UPDS  university-upds-api (ASP.NET + SQL Server)  3002 · BD 1435
        └──▶ UPSA  university-upsa-api (Laravel + MySQL)       3003 · BD 3307
```

Sistemas que consumen UniConnect (repositorios aparte):
- **EmpleaU**, bolsa de pasantías y empleo: https://github.com/LeonardoAvilaB/empleau
- **PasajeU**, carnet de pasaje estudiantil: https://github.com/LeonardoAvilaB/pasajeu

## Estructura

| Carpeta | Qué es | Cómo se ejecuta |
|---|---|---|
| `uniconnect-api` | Centralizador (NestJS + TypeORM) | Local, `npm run start:dev` (3000) |
| `university-udi-api` | Universidad A, UDI (NestJS + PostgreSQL) | Local, `npm run start:dev` (3001) |
| `university-upds-api` | Universidad B, UPDS (ASP.NET + SQL Server) | **Docker** (3002) |
| `university-upsa-api` | Universidad C, UPSA (Laravel + MySQL) | Local, `php artisan serve --port=3003` |
| `gateway` | Configuración de Nginx | **Docker** (80) |
| `uniconnect-web` | Interfaz web (React + Vite). El gateway sirve su carpeta `dist` | `npm run build` |
| `uniconnect-desktop` | App de escritorio (Electron), reutiliza la interfaz web | `npm run dev` |
| `docker-compose.yml` | Las 4 bases de datos, la API de UPDS y el gateway | `docker compose up -d` |

## Requisitos

- Docker Desktop
- Node.js 22 o superior
- PHP 8.3 o superior y Composer (para UPSA)
- Git

## Puesta en marcha local (primera vez)

Todos los comandos son para PowerShell en Windows. Cada `cd` parte de la carpeta raíz del repositorio clonado.

### 1. Elegir las contraseñas y claves

Antes de crear los archivos `.env`, decide estos valores. Varias variables de distintos archivos **tienen que coincidir**:

| Valor | Dónde va | Debe coincidir con |
|---|---|---|
| Contraseña de BD central | `.env` → `UNICONNECT_DB_PASSWORD` | `uniconnect-api/.env` → `DB_PASSWORD` |
| Contraseña de BD UDI | `.env` → `UNIVERSITY_UDI_DB_PASSWORD` | `university-udi-api/.env` → `DB_PASSWORD` |
| Contraseña de BD UPDS (SQL Server) | `.env` → `UNIVERSITY_UPDS_DB_PASSWORD` | Solo en Docker |
| Contraseña de BD UPSA | `.env` → `UNIVERSITY_UPSA_DB_PASSWORD` | `university-upsa-api/.env` → `DB_PASSWORD` |
| Contraseña root de MySQL | `.env` → `UNIVERSITY_UPSA_DB_ROOT_PASSWORD` | Solo en Docker |
| API Key de UDI | `university-udi-api/.env` → `API_KEY` | `uniconnect-api/.env` → `UDI_API_KEY` |
| API Key de UPDS | `.env` → `UNIVERSITY_UPDS_API_KEY` | `uniconnect-api/.env` → `UPDS_API_KEY` |
| API Key de UPSA | `university-upsa-api/.env` → `STUDENTS_API_KEY` | `uniconnect-api/.env` → `UPSA_API_KEY` |

Reglas:
- La contraseña de **SQL Server** debe tener al menos 8 caracteres, con mayúsculas, minúsculas, números y un símbolo (por ejemplo `Upds#Local2026`). Si no cumple, el contenedor `university-upds-db` se apaga solo.
- `JWT_SECRET` del centralizador debe ser una cadena larga y aleatoria (32 caracteres o más).
- Para generar una clave aleatoria en PowerShell:
  ```powershell
  -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_})
  ```

### 2. Archivos `.env`

```powershell
copy .env.example .env
copy uniconnect-api\.env.example uniconnect-api\.env
copy university-udi-api\.env.example university-udi-api\.env
copy university-upsa-api\.env.example university-upsa-api\.env
```

Completa cada archivo con los valores del paso 1. En `uniconnect-api/.env` también van `JWT_SECRET` y `ADMIN_PASSWORD`: con `ADMIN_EMAIL` y `ADMIN_PASSWORD` se crea solo el administrador al iniciar.

Los `.env` nunca se suben a GitHub (están en `.gitignore`).

### 3. Compilar la interfaz web

El gateway sirve la carpeta `uniconnect-web/dist`, así que hay que compilarla antes de levantar Docker:

```powershell
cd uniconnect-web
npm install
npm run build
```

### 4. Docker: bases de datos, UPDS y gateway

```powershell
docker compose up -d
docker ps
```

Deben aparecer en estado **Up**: `uniconnect-db`, `university-udi-db`, `university-upds-db`, `university-upds-api`, `university-upsa-db` y `uniconnect-gateway`. La primera vez tarda porque descarga las imágenes y compila la API de UPDS. UPDS crea sus tablas y carga sus estudiantes sola al iniciar.

### 5. UDI (terminal propia)

```powershell
cd university-udi-api
npm install
npm run seed
npm run start:dev
```

`npm run seed` carga los estudiantes de prueba (solo hace falta la primera vez).

### 6. UPSA (terminal propia)

```powershell
cd university-upsa-api
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=3003
```

`key:generate` y `migrate --seed` solo hacen falta la primera vez.

### 7. Centralizador (terminal propia)

```powershell
cd uniconnect-api
npm install
npm run start:dev
```

### 8. Comprobar

| Dirección | Qué debe mostrar |
|---|---|
| http://localhost/gateway/health | `{"status":"ok",...}` |
| http://localhost | Login de UniConnect. Entra con `ADMIN_EMAIL` / `ADMIN_PASSWORD` |
| Panel de la web | UDI, UPDS y UPSA en verde |
| http://localhost/docs | Swagger del centralizador |

### 9. App de escritorio (opcional)

```powershell
cd uniconnect-desktop
npm install
npm run dev
```

Usa `http://localhost/api`, así que necesita el gateway encendido.

## Uso diario (después de la primera vez)

1. Abrir Docker Desktop y ejecutar `docker compose up -d` en la raíz.
2. Terminal 1: `cd university-udi-api` → `npm run start:dev`
3. Terminal 2: `cd university-upsa-api` → `php artisan serve --port=3003`
4. Terminal 3: `cd uniconnect-api` → `npm run start:dev`
5. Abrir http://localhost

## Cuentas de sistema para EmpleaU y PasajeU

Cada sistema consumidor entra a UniConnect con una cuenta propia de rol `CONSULTA`. Se crean una sola vez desde Swagger (http://localhost/docs):

1. `POST /api/auth/login` con el administrador → copiar `accessToken` → botón **Authorize**.
2. `POST /api/usuarios`:
   ```json
   { "nombre": "Sistema EmpleaU", "email": "empleau@sistemas.uniconnect.bo", "password": "...", "rol": "CONSULTA" }
   ```
   ```json
   { "nombre": "Sistema PasajeU", "email": "pasajeu@sistemas.uniconnect.bo", "password": "...", "rol": "CONSULTA" }
   ```
3. Esa misma contraseña va en `UNICONNECT_PASSWORD` del `.env` de cada sistema.

UniConnect no permite borrar usuarios ni cambiar contraseñas. Si te equivocas, desactiva la cuenta con `PATCH /api/usuarios/{id}/estado` (`{ "activo": false }`) y crea otra con un correo nuevo.

## Endpoints principales (todos con `Authorization: Bearer <token>`)

| Método y ruta | Descripción |
|---|---|
| `POST /api/auth/login` | Login (público). Devuelve el token JWT (1 hora) |
| `GET /api/universidades` | Estado y tiempo de respuesta de cada universidad |
| `GET /api/estadisticas` | Totales por universidad y globales |
| `GET /api/estudiantes` | Estudiantes de las tres universidades en formato único |
| `GET /api/estudiantes/{UDI\|UPDS\|UPSA}` | Estudiantes de una universidad |
| `GET /api/estudiantes/documento/{ci}` | Busca un CI en las tres universidades |
| `GET /api/estudiantes/{universidad}/{codigo}` | Un estudiante |
| `GET /api/estudiantes/{universidad}/{codigo}/validacion` | Valida la inscripción |
| `GET/POST /api/usuarios`, `PATCH /api/usuarios/{id}/estado` | Gestión de usuarios (solo ADMIN) |
| `GET /api/auditoria` | Registro de peticiones (solo ADMIN) |

Si una universidad no responde, la petición devuelve 200 con las demás e indica en `fuentes` cuál falló. Si no responde ninguna, devuelve 503.

## Patrones de diseño

| Patrón | Dónde |
|---|---|
| Adapter | `uniconnect-api/src/universities/adapters`: cada universidad se traduce al formato `AcademicRecord` |
| API Gateway | `gateway/templates/default.conf.template`: punto de entrada único, límite de peticiones y proxy inverso |
| Facade | `uniconnect-web/src/app/api/cliente.ts`: una sola puerta para las llamadas a la API |
| Repository | En cada universidad: separa la lógica del acceso a la base de datos |
| Guards / Middleware | JWT y roles en el centralizador; API Key en cada universidad |

## Pruebas automatizadas

Requieren Node.js 24.9 o superior (Jest carga los paquetes de NestJS 12, que son módulos ES).

```powershell
cd uniconnect-api
npm test
cd ..\university-udi-api
npm test
```

| Archivo | Qué comprueba |
|---|---|
| `uniconnect-api/src/universities/adapters/adapters.spec.ts` | Patrón Adapter: UDI, UPDS y UPSA se traducen al mismo `AcademicRecord` (nombres, estados `A/I/G`, GPA 0–4 → 0–100, año académico) |
| `uniconnect-api/src/universities/universities.service.spec.ts` | Consulta en paralelo, tolerancia a fallos con `Promise.allSettled`, 503 cuando no responde ninguna, búsqueda por CI y extensión a una cuarta universidad |
| `uniconnect-api/src/universities/http/http-universidad.client.spec.ts` | API Key en `x-api-key`, 404 → `null`, 401 → 502, caída y tiempo límite → 503 |
| `university-udi-api/src/students/students.repository.spec.ts` | Patrón Repository: el servicio funciona con el repositorio en memoria o con uno falso, sin depender de TypeORM |

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| http://localhost no abre o da 502 | El centralizador (3000) no está corriendo, o falta `uniconnect-web/dist`: ejecuta `npm run build` en `uniconnect-web` y luego `docker compose restart uniconnect-gateway` |
| Una universidad sale en rojo | Su API no está encendida, o la API Key no coincide (ver la tabla del paso 1). Con la clave equivocada, la universidad responde 401 y en `fuentes` aparece "rechazó la API Key del centralizador" |
| `university-upds-db` se apaga | La contraseña de SQL Server no cumple la complejidad. Corrígela en `.env` y ejecuta `docker compose down -v` y luego `docker compose up -d` |
| Cambié una contraseña de BD y ya no conecta | Las bases se crean con la contraseña del primer arranque. Ejecuta `docker compose down -v` (borra los datos) y luego `docker compose up -d`, y vuelve a cargar los datos |
| 429 "Demasiadas peticiones" en el login | El gateway permite 5 intentos de login por minuto. Espera un minuto |
| UDI sin estudiantes | Falta `npm run seed` en `university-udi-api` |
| UPSA da error de clave de aplicación | Falta `php artisan key:generate` |
| El puerto 80 está ocupado | Cambia `GATEWAY_PORT` en `.env` (por ejemplo 8080) y usa http://localhost:8080 |

## Autor

Leonardo Avila Bejarano · Ingeniería de Sistemas, UPDS · Programación IV
