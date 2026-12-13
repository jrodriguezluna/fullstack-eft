# 🎮 Level-Up Gamer

Frontend en React + Vite y backend en Spring Boot. Puedes usar MySQL o el perfil local H2 para probar sin instalar una base de datos.

## Requisitos

- Node.js 18+ → https://nodejs.org/es/download
- Java 17+ → https://adoptium.net/es/temurin/releases/
- Maven (o IntelliJ) → https://maven.apache.org/download.cgi · https://www.jetbrains.com/es-es/idea/download/
- XAMPP + MySQL si quieres usar la base de datos persistente → https://www.apachefriends.org/es/download.html

## Inicio rápido (sin instalar MySQL)

H2 se ejecuta dentro del backend y carga productos de prueba automáticamente. Los datos se reinician al apagarlo.

Con este perfil también se crean estas cuentas de prueba:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@test.cl` | `admin123` |
| Vendedor | `vendedor@test.cl` | `venta123` |

Solo se crean con el perfil `local`; no se crean al iniciar con MySQL.

**1. Backend:**
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

**2. Frontend** (en otra terminal):
```bash
cd level-up-gamer
npm install
npm run dev
```

## Links

| | |
|---|---|
| Página | http://localhost:5173 |
| API | http://localhost:8080/api/productos |
| Swagger | http://localhost:8080/swagger-ui.html |

> Si MySQL tiene contraseña, ponla en `backend/src/main/resources/application.properties`.

## Inicio con MySQL

Inicia MySQL (por ejemplo, desde XAMPP), configura `JWT_SECRET` y ejecuta:

```bash
cd backend
export JWT_SECRET="$(openssl rand -base64 32)"
mvn spring-boot:run
```

Sin el perfil `local`, el backend usa MySQL según `backend/src/main/resources/application.properties`.

El registro, login y Google entregan un JWT válido por 12 horas. El registro y login aceptan tanto las rutas actuales (`/api/auth/registro`, `/api/auth/login`) como las rutas del backend anterior (`/api/registro`, `/api/login`); Google usa `/api/auth/google`. Las consultas de productos son públicas; crear, editar, eliminar productos y subir imágenes requiere el rol `ADMIN`. Las cuentas nuevas tienen rol `CLIENTE`. Para habilitar una cuenta administradora local, registra la cuenta y cambia su rol directamente en MySQL:

```sql
UPDATE usuario SET rol = 'ADMIN' WHERE email = 'correo-de-la-cuenta';
```

Inicia sesión de nuevo después de cambiar el rol para recibir un token actualizado.

Con el rol inicial ya creado, `GET /api/usuarios` y `DELETE /api/usuarios/{id}` son exclusivos de `ADMIN`. `PUT /api/usuarios/{id}` permite editar el propio perfil; `ADMIN` también puede editar otras cuentas y asignar `CLIENTE`, `VENDEDOR` o `ADMIN`. Una cuenta asociada a pedidos no se puede eliminar. `VENDEDOR` puede consultar todos los pedidos y sus detalles, pero no crear pedidos ni gestionar productos, artículos o usuarios.

## Pedidos

El carrito registra pedidos con `POST /api/pedidos`, enviando el JWT como `Authorization: Bearer <token>` y solo los códigos y cantidades:

```json
{
  "items": [
    { "codigo": "JU001", "cantidad": 2 }
  ]
}
```

El backend identifica al comprador desde el token, obtiene los precios del catálogo, valida y bloquea el stock durante la operación, calcula el total y descuenta las unidades dentro de la misma transacción. Si el stock no alcanza, el pedido falla sin vaciar el carrito. `GET /api/pedidos` y `GET /api/pedidos/{id}` permiten consultar el historial y detalle propios; los roles `ADMIN` y `VENDEDOR` pueden consultar todos los pedidos y filtrarlos con `?usuarioId=...`. Este flujo registra la compra, pero todavía no procesa pagos.

## Contenido, contacto y health

`GET /api/blogs` y `GET /api/blogs/{id}` son públicos. `POST`, `PUT /api/blogs/{id}` y `DELETE /api/blogs/{id}` requieren `ADMIN`. Los artículos son contenido genérico para noticias, reseñas o guías de videojuegos; no dependen de datos de Pokémon.

`POST /api/contacto` es público y guarda el mensaje en MySQL; todavía no envía correos. `GET /api/health` es público y comprueba la conexión a la base de datos.
