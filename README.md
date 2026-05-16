# 🦷 DentalCare — Sistema de Gestión Dental

Sistema completo de gestión para clínicas dentales con panel de administración y landing page pública.

## 🏗️ Tecnologías

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Base de datos**: MySQL 8
- **Infraestructura**: Docker + Docker Compose
- **Web pública**: Nginx

## 📋 Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado
- [Git](https://git-scm.com/) instalado
- [Node.js 20+](https://nodejs.org/) instalado

## 🚀 Instalación desde cero

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/dental-clinic.git
cd dental-clinic
```

### 2. Configurar variables de entorno

```bash
cp backend/.env.example backend/.env
```

Edita `backend/.env` con tus credenciales.

### 3. Levantar con Docker

```bash
docker compose up --build -d
```

### 4. Verificar que todo funciona

```bash
docker ps
```

## 🌐 Acceso

| Servicio    | URL                   |
| ----------- | --------------------- |
| Panel admin | http://localhost:5173 |
| API         | http://localhost:4000 |
| Landing     | http://localhost:8080 |

## 👤 Usuario por defecto

Email: admin@dental.com
Password: password
⚠️ Cambia la contraseña después del primer login.

## 📁 Estructura del proyecto

dental-clinic/
├── frontend/ # React + Vite (panel admin)
├── backend/ # Node.js + Express (API REST)
├── database/ # Scripts SQL (migraciones)
├── landing/ # HTML estático (web pública)
└── docker-compose.yml # Orquestación de contenedores

## 🗄️ Base de datos

Las migraciones se ejecutan automáticamente al levantar Docker.
Scripts en `database/`:

- `01_schema.sql` — Tablas principales
- `03_roles.sql` — Tabla de logs
- `04_add_duracion.sql` — Campo duración en citas

## 👥 Roles del sistema

| Rol      | Permisos                       |
| -------- | ------------------------------ |
| Admin    | Acceso total                   |
| Doctor   | Pacientes, Citas, Tratamientos |
| Personal | Pacientes, Citas, Pagos        |

## 🔧 Comandos útiles

```bash
# Levantar
docker compose up -d

# Detener
docker compose down

# Ver logs
docker logs dental_backend
docker logs dental_mysql

# Reiniciar un servicio
docker compose restart backend
```
