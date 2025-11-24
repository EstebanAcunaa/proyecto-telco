# 📚 Documentación API - Backend Telco E-commerce

**Base URL:** `http://localhost:3001/api`

**Base de Datos:** PostgreSQL + Sequelize

⚠️ **Nota:** Los IDs son números enteros (1, 2, 3...), no ObjectIds de MongoDB.

---

## 🔐 Autenticación

### 1. Registro de Usuario
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "password": "password123"
}
```

**Respuesta exitosa (201):**
```json
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": 1,
    "name": "Juan Pérez",
    "email": "juan@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 2. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "password123"
}
```

**Respuesta exitosa (200):**
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Juan Pérez",
    "email": "juan@example.com"
  }
}
```

---

### 3. Obtener Perfil (Requiere autenticación)
```http
GET /api/auth/profile
Authorization: Bearer {token}
```

**Respuesta exitosa (200):**
```json
{
  "id": 1,
  "name": "Juan Pérez",
  "email": "juan@example.com"
}
```

---

## 🛍️ Productos

### 1. Obtener todos los productos
```http
GET /api/products
```

**Respuesta exitosa (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "iPhone 14 Pro",
    "description": "Smartphone de última generación",
    "price": 999.99,
    "category": "Smartphones",
    "stock": 50,
    "imageUrl": "https://example.com/iphone14.jpg",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### 2. Obtener producto por ID
```http
GET /api/products/:id
```

**Respuesta exitosa (200):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "iPhone 14 Pro",
  "description": "Smartphone de última generación",
  "price": 999.99,
  "category": "Smartphones",
  "stock": 50,
  "imageUrl": "https://example.com/iphone14.jpg",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### 3. Crear producto
```http
POST /api/products
Content-Type: application/json

{
  "name": "Samsung Galaxy S23",
  "description": "Smartphone Android premium",
  "price": 899.99,
  "category": "Smartphones",
  "stock": 30,
  "imageUrl": "https://example.com/galaxy-s23.jpg"
}
```

**Respuesta exitosa (201):**
```json
{
  "message": "Producto creado exitosamente",
  "product": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Samsung Galaxy S23",
    "description": "Smartphone Android premium",
    "price": 899.99,
    "category": "Smartphones",
    "stock": 30,
    "imageUrl": "https://example.com/galaxy-s23.jpg",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 4. Actualizar producto
```http
PUT /api/products/:id
Content-Type: application/json

{
  "name": "Samsung Galaxy S23 Ultra",
  "price": 1199.99,
  "stock": 25
}
```

**Respuesta exitosa (200):**
```json
{
  "message": "Producto actualizado exitosamente",
  "product": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Samsung Galaxy S23 Ultra",
    "description": "Smartphone Android premium",
    "price": 1199.99,
    "category": "Smartphones",
    "stock": 25,
    "imageUrl": "https://example.com/galaxy-s23.jpg"
  }
}
```

---

### 5. Eliminar producto
```http
DELETE /api/products/:id
```

**Respuesta exitosa (200):**
```json
{
  "message": "Producto eliminado exitosamente"
}
```

---

## 👥 Usuarios

```http
GET /api/users
```

(Endpoints de usuarios - depende de los handlers implementados)

---

## ⚠️ Códigos de Error Comunes

| Código | Descripción |
|--------|-------------|
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - Token inválido o faltante |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Email ya registrado |
| 500 | Internal Server Error |

---

## 🔑 Notas Importantes

1. **Autenticación:** Los endpoints protegidos requieren el header:
   ```
   Authorization: Bearer {token}
   ```

2. **CORS:** El backend acepta peticiones desde `http://localhost:3000` por defecto. Puedes cambiar esto en la variable de entorno `FRONTEND_URL`.

3. **Content-Type:** Todas las peticiones POST/PUT deben incluir:
   ```
   Content-Type: application/json
   ```

4. **Token JWT:** Guarda el token en localStorage o sessionStorage y envíalo en cada petición autenticada.
