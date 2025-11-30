# Universidad Davinci de Guatemala
## Proyecto final
### Desarrollo de aplicaciones
#### Francisco Javier Rojas Santos
#### Carnet: 202302368

---
# Nota importante de uso

La aplicación esta publica en internet para pruebas, se puede probar la apk descargandola desde este enlace.

http://podcast502.com/numeros/app-debug.apk

# User App – Ionic Angular

Aplicación móvil híbrida de gestión de usuarios que permite:

- Registro de usuario
- Inicio de sesión
- Visualización de perfil
- Carga y visualización de foto de perfil usando la **cámara** o la **galería**
- Comunicación segura con un **backend REST** sobre **HTTPS**

---

### Frameworks y runtimes

| Tecnología            | Versión   | Campo en package.json        |
|-----------------------|----------:|------------------------------|
| **Angular Animations**| ^20.0.0   | `@angular/animations`        |
| **Angular Core**      | ^20.0.0   | `@angular/core`              |
| **Angular Router**    | ^20.0.0   | `@angular/router`            |
| **Ionic Angular**     | ^8.0.0    | `@ionic/angular`             |
| **Capacitor Core**    | 7.4.4     | `@capacitor/core`            |
| **Capacitor Android** | ^7.4.4    | `@capacitor/android`         |
| **Capacitor CLI**     | 7.4.4     | `@capacitor/cli` (devDep)    |
| **TypeScript**        | ~5.8.0    | `typescript` (devDep)        |


## Arquitectura de la App

### Enfoque general

- **Angular Standalone Components**  
  La app arranca con `bootstrapApplication` en `src/main.ts` y usa componentes standalone en lugar de NgModules clásicos.

- **Routing con Angular Router**  
  Las rutas están definidas en `src/app/app.routes.ts` mediante `provideRouter`, con páginas `login`, `register` y `profile`.

### Flujo de datos

```text
Usuario (UI)
  ↓
Página Angular (login/register/profile)
  ↓
ApiService (axios)
  ↓
Backend REST (HTTPS)
  ↓
Respuesta JSON (usuario, token, foto)
  ↓
App (actualiza estado, guarda userId en localStorage y actualiza UI)
```

---

## Backend y Comunicación

La app se comunica con un backend REST sobre **HTTPS**.

### URLs de entorno

- **Producción – `src/environments/environment.prod.ts`**

```
export const environment = {
  production: true,
  apiUrl: 'https://api.franciscorojas.net/api'
};
```

### Endpoints usados por `ApiService`

- `POST /api/register` – Crear usuario
- `POST /api/login` – Iniciar sesión
- `GET  /api/profile/:id` – Obtener perfil
- `PUT  /api/profile/photo/:id` – Subir/actualizar foto (Base64)
- `GET  /api/profile/photo/:id` – Obtener foto

---

## Funcionalidades por Pantalla

### Login

- Formulario con email y contraseña.
- Llamada a `ApiService.login(email, password)`.
- Guarda `userId` en `localStorage`.
- Navega a la página de perfil.
- Manejo de errores de red y mensajes del backend.

### Register

- Formulario con nombre, email y contraseña.
- Llamada a `ApiService.register(userData)`.
- Muestra mensaje de éxito y redirige a login.
- Manejo de errores (por ejemplo, usuario ya registrado).

### Profile

- Recupera `userId` desde `localStorage`.
- Carga datos del perfil vía `getProfile(id)`.
- Carga foto actual con `getPhoto(id)`.
- Permite tomar o elegir foto con `@capacitor/camera`.
- Envía la imagen en Base64 al backend con `uploadPhoto(id, base64)`.

---

## Configuración de Capacitor

`capacitor.config.ts`:

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.davinci.userapp',
  appName: 'User App',
  webDir: 'www',
  server: {
    androidScheme: 'https',
    cleartext: true
  }
};

export default config;
```

---

## Uso y Comandos

### Requisitos previos

- Node.js
- npm
- Android Studio + Android SDK
- Java JDK 17+
- Ionic CLI 

### Instalación

```bash
cd ionic-userapp
npm install
```

### Prueba web local

```bash      
ionic serve    
```

La app quedará disponible en `http://localhost:8100`.

### Sincronización con Android

```bash
npx cap sync android
```

### Abrir en Android Studio y generar APK

```bash
npx cap open android
```
---

## Seguridad

Para poder probar la aplicacion se instalo el backend en un servidor VPS con certificado gestionado por Lets Encrypt, porque poner en produccion una app con endpoints sin https genera varias complicaciones como tener modificar el archivo manifest y que la aplicacion no pueda probarse correctamente ya en Android.

- Uso de **HTTPS** en producción (`https://api.franciscorojas.net`).
- Validaciones de formularios en el frontend.
- Manejo explícito de errores de red y de backend.
- Tamaño y calidad de imágenes ajustados para evitar peticiones demasiado grandes.

---

# Backend – ionic-backend (Node.js + Express + Sequelize)

## Descripción

Este proyecto es el **backend** de la aplicación móvil *User App*.

Proporciona una API REST que permite:
- Registrar usuarios
- Iniciar sesión y obtener un token JWT
- Obtener datos de perfil
- Guardar y obtener la foto de perfil del usuario (almacenada como BLOB en la base de datos)

Está construido con **Node.js**, **Express**, **Sequelize** y **PostgreSQL**.

---

## Stack Tecnológico

### Tecnologías principales

- **Node.js** 
- **Express 5** 
- **Sequelize 6** 
- **PostgreSQL**
- **bcrypt** 
- **jsonwebtoken** 
- **dotenv**
- **cors** 

---

## Modelo User – `models/User.js`

```js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  password: DataTypes.STRING,
  age: DataTypes.INTEGER,
  profile_image: DataTypes.BLOB("long"),
});

module.exports = User;
```

Campos principales:
- `name` – Nombre del usuario
- `email` – Email único (con índice `unique`)
- `password` – Password **hasheado** con bcrypt
- `profile_image` – Imagen de perfil almacenada como BLOB largo (binario)

---

## Punto de Entrada – `server.js`

```js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api", authRoutes);
app.use("/api/profile", profileRoutes);

sequelize.sync().then(() => {
  console.log("✅ Conexión con base de datos exitosa");
});

app.listen(process.env.PORT, () =>
  console.log("✅ Backend escuchando en puerto " + process.env.PORT)
);
```

- Carga `.env` al inicio.
- Habilita **CORS** para permitir peticiones desde el frontend.
- Acepta JSON con límite de **10 MB** (importante para fotos en base64).
- Monta rutas:
  - `/api` → rutas de autenticación
  - `/api/profile` → rutas de perfil
- Sincroniza el modelo con la base de datos (`sequelize.sync()`).
- Inicia el servidor en `PORT` (variable de entorno).

Variables de entorno mínimas esperadas en `.env`:

- `PORT` – Puerto HTTP del backend (ej: 3000)
- `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST`
- `JWT_SECRET` – Clave secreta para firmar tokens JWT

---


## Resumen de Seguridad

- Contraseñas siempre hasheadas con **bcrypt**.
- Tokens de acceso manejados con **JWT** usando `JWT_SECRET`.
- CORS habilitado para permitir el frontend Ionic.
- Límite de body JSON de **10 MB** para evitar abusos (especialmente en fotos).
- Uso de HTTPS a través de Nginx / configuración de servidor frontal (fuera de este proyecto Node).

---