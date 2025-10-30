# Esquema de Base de Datos - Izanami Collectibles

Este documento describe la estructura completa de la base de datos de Supabase para la aplicación Izanami Collectibles.

## 📋 Tablas

### 1. `inventario`

Almacena las cartas Pokémon en el inventario.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Identificador único |
| `nombre_carta` | TEXT | Nombre de la carta |
| `expansion` | TEXT | Expansión de la carta |
| `rareza` | TEXT | Rareza (Común, Poco Común, Rara, etc.) |
| `precio` | DECIMAL | Precio de la carta |
| `stock` | INTEGER | Cantidad en stock |
| `id_imagen` | TEXT | URL o ID de la imagen |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Índices recomendados:**
- `idx_inventario_nombre` en `nombre_carta`
- `idx_inventario_expansion` en `expansion`
- `idx_inventario_rareza` en `rareza`

**Script SQL:**
```sql
CREATE TABLE inventario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_carta TEXT NOT NULL,
  expansion TEXT,
  rareza TEXT,
  precio DECIMAL(10, 2),
  stock INTEGER DEFAULT 0,
  id_imagen TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_inventario_nombre ON inventario(nombre_carta);
CREATE INDEX idx_inventario_expansion ON inventario(expansion);
CREATE INDEX idx_inventario_rareza ON inventario(rareza);
```

---

### 2. `clientes`

Base de datos de clientes.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Identificador único |
| `nombre` | TEXT | Nombre completo del cliente |
| `whatsapp` | TEXT | Número de WhatsApp |
| `direccion` | TEXT | Dirección del cliente |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Índices recomendados:**
- `idx_clientes_nombre` en `nombre`

**Script SQL:**
```sql
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  whatsapp TEXT,
  direccion TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_clientes_nombre ON clientes(nombre);
```

---

### 3. `claims`

Sistema de claims/reservas de cartas.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Identificador único |
| `nombre_carta` | TEXT | Nombre de la carta |
| `precio` | DECIMAL | Precio del claim |
| `cliente_id` | UUID (FK) | Referencia a `clientes.id` |
| `estado` | TEXT | Estado: "Sin Avisar", "Avisado", "Pago", "Enviado" |
| `fecha` | DATE | Fecha del claim |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Índices recomendados:**
- `idx_claims_cliente` en `cliente_id`
- `idx_claims_estado` en `estado`
- `idx_claims_fecha` en `fecha`

**Script SQL:**
```sql
CREATE TABLE claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_carta TEXT NOT NULL,
  precio DECIMAL(10, 2),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  estado TEXT DEFAULT 'Sin Avisar',
  fecha DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_claims_cliente ON claims(cliente_id);
CREATE INDEX idx_claims_estado ON claims(estado);
CREATE INDEX idx_claims_fecha ON claims(fecha);
```

---

### 4. `compras`

Historial de compras realizadas por usuarios.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Identificador único |
| `nombre_carta` | TEXT | Nombre de la carta comprada |
| `fecha` | DATE | Fecha de la compra |
| `precio` | DECIMAL | Precio pagado |
| `estado` | TEXT | Estado: "Pendiente", "En Proceso", "Completada", "Cancelada" |
| `vendedor` | TEXT | Nombre del vendedor |
| `usuario_id` | UUID | ID del usuario que realizó la compra |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Índices recomendados:**
- `idx_compras_usuario` en `usuario_id`
- `idx_compras_fecha` en `fecha`
- `idx_compras_estado` en `estado`

**Script SQL:**
```sql
CREATE TABLE compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_carta TEXT NOT NULL,
  fecha DATE DEFAULT CURRENT_DATE,
  precio DECIMAL(10, 2) NOT NULL,
  estado TEXT DEFAULT 'Pendiente',
  vendedor TEXT,
  usuario_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_compras_usuario ON compras(usuario_id);
CREATE INDEX idx_compras_fecha ON compras(fecha);
CREATE INDEX idx_compras_estado ON compras(estado);
```

---

### 5. `tiendas`

Links a tiendas externas para comparación de precios.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Identificador único |
| `nombre` | TEXT | Nombre de la tienda |
| `url` | TEXT | URL de la tienda |
| `precio` | DECIMAL | Precio de referencia (opcional) |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Script SQL:**
```sql
CREATE TABLE tiendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  url TEXT NOT NULL,
  precio DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tiendas_nombre ON tiendas(nombre);
```

---

### 6. `usuarios` (Opcional)

Tabla extendida para gestión de roles de usuario.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | ID del usuario (referencia a auth.users) |
| `rol` | TEXT | Rol del usuario: "admin", "user" |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Fecha de actualización |

**Script SQL:**
```sql
CREATE TABLE usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rol TEXT DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_usuarios_rol ON usuarios(rol);
```

---

## 🔐 Políticas de Seguridad (RLS)

Es recomendable configurar Row Level Security (RLS) en Supabase para proteger los datos.

### Ejemplo de políticas:

```sql
-- Habilitar RLS
ALTER TABLE inventario ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE compras ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiendas ENABLE ROW LEVEL SECURITY;

-- Política para inventario: todos los usuarios autenticados pueden leer
CREATE POLICY "Users can view inventario"
  ON inventario FOR SELECT
  TO authenticated
  USING (true);

-- Política para inventario: solo admins pueden modificar
CREATE POLICY "Admins can modify inventario"
  ON inventario FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM usuarios
      WHERE usuarios.id = auth.uid()
      AND usuarios.rol = 'admin'
    )
  );

-- Política para compras: usuarios solo ven sus propias compras
CREATE POLICY "Users can view own compras"
  ON compras FOR SELECT
  TO authenticated
  USING (usuario_id = auth.uid());
```

---

## 🔄 Triggers para updated_at

Crea triggers para actualizar automáticamente el campo `updated_at`:

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_inventario_updated_at BEFORE UPDATE ON inventario
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON clientes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_claims_updated_at BEFORE UPDATE ON claims
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compras_updated_at BEFORE UPDATE ON compras
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tiendas_updated_at BEFORE UPDATE ON tiendas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## 📊 Relaciones

```
clientes (1) ──→ (N) claims
usuarios (1) ──→ (N) compras
```

---

## 🎯 Notas Importantes

1. **UUIDs**: Todas las tablas usan UUID como clave primaria para mejor escalabilidad.

2. **Timestamps**: Los campos `created_at` y `updated_at` se manejan automáticamente.

3. **Foreign Keys**: La relación entre `claims` y `clientes` usa `ON DELETE CASCADE` para mantener la integridad.

4. **Índices**: Los índices mejoran significativamente el rendimiento de las consultas.

5. **RLS**: Las políticas de seguridad deben configurarse según los requisitos específicos de tu aplicación.

6. **Roles**: El sistema de roles puede implementarse usando la tabla `usuarios` o `user_metadata` en Supabase Auth.

---

**Última actualización**: 2025

