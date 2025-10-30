# Izanami Collectibles

Aplicación web completa para la gestión de cartas Pokémon construida con React + Vite + TailwindCSS y conectada a Supabase (PostgreSQL).

## 🚀 Características

- **Panel de Control (Dashboard)**: Vista centralizada con acceso a todos los módulos
- **Inventario**: Gestión completa de cartas Pokémon con filtros avanzados
- **Clientes**: CRUD completo de clientes
- **Claims**: Gestión de claims con estados y autocompletado de clientes
- **Buscador**: Búsqueda avanzada con precios promedio
- **Estadísticas**: Dashboard con gráficos interactivos usando Recharts
- **Tiendas**: Gestión de links a tiendas externas
- **Compras**: Historial de compras del usuario
- **Compras Admin**: Panel administrativo para gestión de compras

## 🛠️ Tecnologías

- **Frontend**: React + Vite
- **Estilos**: TailwindCSS
- **Base de datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth (email/password)
- **Navegación**: React Router
- **Gráficos**: Recharts

## 📦 Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd Prueba123C
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-aqui
```

Puedes obtener estas credenciales desde tu proyecto en [Supabase](https://supabase.com).

4. Ejecuta el servidor de desarrollo:
```bash
npm run dev
```

5. Abre tu navegador en `http://localhost:5173`

## 🗄️ Configuración de Base de Datos

Antes de usar la aplicación, necesitas crear las tablas en Supabase. Consulta el archivo `SCHEMA.md` para ver la estructura completa de la base de datos y los scripts SQL necesarios.

### Tablas requeridas:

1. `inventario` - Cartas Pokémon en inventario
2. `clientes` - Base de datos de clientes
3. `claims` - Sistema de claims/reservas
4. `compras` - Historial de compras
5. `tiendas` - Links a tiendas externas
6. `usuarios` - Tabla de usuarios (opcional, para roles admin)

## 🏗️ Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Navbar.jsx
│   ├── EditableRow.jsx
│   ├── AddCardModal.jsx
│   └── LoadingSpinner.jsx
├── pages/              # Páginas/componentes de rutas
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Inventario.jsx
│   ├── Clientes.jsx
│   ├── Claims.jsx
│   ├── Buscador.jsx
│   ├── Estadisticas.jsx
│   ├── Tiendas.jsx
│   ├── Compras.jsx
│   └── ComprasAdmin.jsx
├── supabaseClient.js   # Configuración de Supabase
├── App.jsx             # Componente principal con routing
├── index.css           # Estilos globales
└── main.jsx           # Punto de entrada
```

## 🚢 Despliegue

### Vercel

1. Instala Vercel CLI:
```bash
npm i -g vercel
```

2. Despliega:
```bash
vercel
```

3. Configura las variables de entorno en el dashboard de Vercel

### Netlify

1. Conecta tu repositorio a Netlify
2. Configura el build command: `npm run build`
3. Configura el publish directory: `dist`
4. Agrega las variables de entorno en la configuración del sitio

## 🔐 Autenticación

La aplicación usa Supabase Auth para la autenticación. Los usuarios pueden registrarse e iniciar sesión con email y contraseña.

### Roles de Usuario

Para acceder al panel de Compras Admin, el usuario debe tener el rol `admin`. Esto se puede configurar en:
- La tabla `usuarios` en Supabase (campo `rol`)
- O en `user_metadata` del usuario en Supabase Auth

## 📝 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## 🎨 Personalización

Los estilos están configurados usando TailwindCSS. Puedes personalizar los colores y estilos en:
- `tailwind.config.js` - Configuración de Tailwind
- `src/index.css` - Estilos globales

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 👥 Contribución

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para sugerencias o mejoras.

---

**by Izanami Collectibles • 2025**

