# 🎮 Level-Up Gamer

Frontend en React + Vite y backend en Spring Boot + MySQL.

## Requisitos

- Node.js 18+ → https://nodejs.org/es/download
- Java 17+ → https://adoptium.net/es/temurin/releases/
- Maven (o IntelliJ) → https://maven.apache.org/download.cgi · https://www.jetbrains.com/es-es/idea/download/
- XAMPP → https://www.apachefriends.org/es/download.html

## Cómo iniciar

**1. Base de datos:** abre XAMPP y dale **Start** a **MySQL**.

**2. Backend:**
```bash
cd backend
mvn spring-boot:run
```

**3. Frontend** (en otra terminal):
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
