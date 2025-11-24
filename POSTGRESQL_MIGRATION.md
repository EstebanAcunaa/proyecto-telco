# 🔄 Migración de MongoDB a PostgreSQL

Este documento describe la migración completa del proyecto de **MongoDB + Mongoose** a **PostgreSQL + Sequelize**.

---

## 📋 Resumen de Cambios

### **Base de Datos**
- ❌ **Antes:** MongoDB (NoSQL)
- ✅ **Ahora:** PostgreSQL (SQL)

### **ORM**
- ❌ **Antes:** Mongoose
- ✅ **Ahora:** Sequelize

---

## 🗂️ Estructura de Modelos

### **Modelos Migrados**

| Modelo | Tabla PostgreSQL | Descripción |
|--------|-----------------|-------------|
| `User` | `users` | Usuarios del sistema |
| `Product` | `products` | Productos del e-commerce |
| `Order` | `orders` | Órdenes de compra |
| `OrderItem` | `order_items` | Items de las órdenes |
| `Cart` | `carts` | Carritos de compra |
| `CartItem` | `cart_items` | Items de los carritos |

### **Relaciones**

```
User (1) ─────< (N) Order
User (1) ───── (1) Cart

Order (1) ─────< (N) OrderItem
OrderItem (N) ─────> (1) Product

Cart (1) ─────< (N) CartItem
CartItem (N) ─────> (1) Product
```

---

## 🔧 Cambios Técnicos

### **1. Tipos de Datos**

| MongoDB (Mongoose) | PostgreSQL (Sequelize) |
|--------------------|------------------------|
| `ObjectId` | `INTEGER` (autoincrement) |
| `String` | `STRING` o `TEXT` |
| `Number` | `INTEGER`, `DECIMAL` |
| `Boolean` | `BOOLEAN` |
| `Date` | `DATE` (automático con timestamps) |
| `Array` (subdocumentos) | Tablas separadas con FK |
| `Object` | `JSONB` |

### **2. IDs**

**Antes (MongoDB):**
```javascript
// ID: string de 24 caracteres hexadecimales
_id: "507f1f77bcf86cd799439011"

// Validación
if (!id.match(/^[0-9a-fA-F]{24}$/)) {
  throw new Error('ID inválido');
}
```

**Ahora (PostgreSQL):**
```javascript
// ID: número entero autoincremental
id: 1, 2, 3, ...

// Validación
if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
  throw new Error('ID inválido');
}
```

### **3. Queries**

**Antes (Mongoose):**
```javascript
// Buscar todos
await Product.find({ isActive: true });

// Buscar por ID
await Product.findById(id);

// Buscar uno
await Product.findOne({ email });

// Crear
const product = new Product(data);
await product.save();

// O
await Product.create(data);

// Actualizar
Object.assign(product, updateData);
await product.save();

// Eliminar
await Product.deleteMany({});

// Case-insensitive
await Product.findOne({
  name: new RegExp(`^${name}$`, 'i')
});
```

**Ahora (Sequelize):**
```javascript
// Buscar todos
await Product.findAll({ where: { isActive: true } });

// Buscar por ID
await Product.findByPk(id);

// Buscar uno
await Product.findOne({ where: { email } });

// Crear
await Product.create(data);

// Actualizar
await product.update(updateData);

// Eliminar
await Product.destroy({ where: {}, truncate: true });

// Case-insensitive (PostgreSQL)
import { Op } from 'sequelize';
await Product.findOne({
  where: {
    name: { [Op.iLike]: name }
  }
});
```

### **4. Scopes (Password Exclusion)**

**Antes (Mongoose):**
```javascript
const userSchema = new mongoose.Schema({
  password: {
    type: String,
    select: false  // No incluye por defecto
  }
});

// Incluir password cuando se necesite
await User.findOne({ email }).select('+password');
```

**Ahora (Sequelize):**
```javascript
const User = sequelize.define('User', {
  password: { ... }
}, {
  defaultScope: {
    attributes: { exclude: ['password'] }
  },
  scopes: {
    withPassword: {
      attributes: { include: ['password'] }
    }
  }
});

// Incluir password cuando se necesite
await User.scope('withPassword').findOne({ where: { email } });
```

---

## ⚙️ Configuración

### **1. Variables de Entorno**

Actualiza tu archivo `.env`:

```env
# Antes (MongoDB)
MONGODB_URI=mongodb://localhost:27017/telco-ecommerce

# Ahora (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=telco_ecommerce
DB_USER=postgres
DB_PASSWORD=tu_password
```

### **2. Instalación de PostgreSQL**

**En tu máquina local:**

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# macOS (con Homebrew)
brew install postgresql
brew services start postgresql

# Windows
# Descargar desde: https://www.postgresql.org/download/windows/
```

**Crear la base de datos:**

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE telco_ecommerce;

# Salir
\q
```

---

## 🚀 Uso

### **1. Instalar Dependencias**

```bash
npm install
```

### **2. Configurar Variables de Entorno**

Copia `.env.example` a `.env` y configura tus credenciales de PostgreSQL:

```bash
cp .env.example .env
```

### **3. Ejecutar Seed**

```bash
npm run seed
```

Esto creará automáticamente las tablas y poblará la base de datos con datos de prueba.

### **4. Iniciar el Servidor**

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

---

## 📊 Sincronización de Modelos

Sequelize puede sincronizar automáticamente los modelos con la base de datos:

```javascript
// En desarrollo (config/database.js)
if (process.env.NODE_ENV === 'development') {
  await sequelize.sync({ alter: false });
}
```

**Opciones de sync:**

| Opción | Descripción |
|--------|-------------|
| `sync()` | Crea tablas si no existen |
| `sync({ force: true })` | DROP + CREATE (⚠️ elimina datos) |
| `sync({ alter: true })` | Modifica tablas existentes |

⚠️ **Importante:** En producción, usa migraciones en lugar de `sync()`.

---

## 🔄 Migraciones (Recomendado para Producción)

Para un control más fino sobre los cambios del esquema:

```bash
# Instalar CLI de Sequelize
npm install --save-dev sequelize-cli

# Inicializar migraciones
npx sequelize-cli init

# Crear una migración
npx sequelize-cli migration:generate --name create-users-table

# Ejecutar migraciones
npx sequelize-cli db:migrate

# Revertir última migración
npx sequelize-cli db:migrate:undo
```

---

## 🧪 Testing

Los IDs ahora son enteros, actualiza tus tests:

```javascript
// Antes
const validId = '507f1f77bcf86cd799439011';

// Ahora
const validId = 1;
```

---

## 📝 Notas Adicionales

### **Timestamps**

Sequelize usa `snake_case` por defecto para campos automáticos:

- `createdAt` → `created_at`
- `updatedAt` → `updated_at`

Esto se configura con:

```javascript
{
  timestamps: true,
  underscored: true
}
```

### **ENUM Types**

Los ENUMs en PostgreSQL son tipos reales:

```javascript
// Sequelize crea automáticamente el tipo ENUM
category: {
  type: DataTypes.ENUM('zapatillas', 'ropa', 'perfumes'),
  allowNull: false
}
```

### **JSONB**

Para datos complejos como direcciones:

```javascript
shippingAddress: {
  type: DataTypes.JSONB,
  allowNull: true
}

// Uso:
order.shippingAddress = {
  street: 'Calle 123',
  city: 'Buenos Aires',
  zipCode: '1234'
};
```

---

## 🐛 Troubleshooting

### Error: "relation does not exist"

Ejecuta el seed para crear las tablas:

```bash
npm run seed
```

### Error: "password authentication failed"

Verifica las credenciales en `.env`:

```env
DB_USER=postgres
DB_PASSWORD=tu_password_correcto
```

### Error: "database does not exist"

Crea la base de datos manualmente:

```bash
psql -U postgres
CREATE DATABASE telco_ecommerce;
```

---

## 📚 Recursos

- [Sequelize Docs](https://sequelize.org/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Sequelize vs Mongoose](https://blog.logrocket.com/sequelize-vs-mongoose/)
