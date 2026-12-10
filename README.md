# CamiStar ★ — Cine Digital en un Clic

> **Proyecto Integrador — Desafío Profesional Full Stack (Digital House)**  
> Repositorio: `DPFS_camila_blesa` · Autoría: **Camila Blesa**

---

## 🎬 Temática del Marketplace

**CamiStar** es un e-commerce de **películas digitales online con entrega inmediata por correo electrónico**.  
El usuario explora el catálogo por género, calidad o edición, realiza un pago único (sin suscripciones mensuales) y, al instante de confirmar la compra, recibe en su email una **URL privada de acceso** para ver la película online o regalarla con dedicatoria.

### ¿Qué productos/servicios se ofrecen?
- **Pases digitales de películas** en distintas ediciones (`Estándar HD - URL 7 días`, `4K Ilimitada - URL permanente`, `Pack Regalo - URL + dedicatoria por mail`).
- Catálogo curado de estrenos, clásicos, romances, comedias, musicales, drama y animación.

### 🎯 Público objetivo
Personas de **18 a 40 años** amantes del cine, las series y la estética pop/aesthetic que buscan ver una película puntual en alta calidad **sin pagar una suscripción mensual fija**, o enviar una peli digital como regalo original por email.

---

## 👩‍💻 Sobre mí (Autora)

¡Hola! Soy **Camila Blesa**, estudiante de **Programación Web Full Stack** en Digital House.  
Me apasiona combinar el desarrollo backend y frontend (Node.js, Express, MySQL/Sequelize y React) con diseños cuidados y con personalidad propia: por eso **CamiStar** nace con una identidad **100% rosa** (pasteles suaves para lectura cómoda y fucsias vibrantes para destacar acciones clave).

---

## 🌐 Sitios de referencia (Inspiración)

1. **[MUBI](https://mubi.com/)** — Referencia principal por su curaduría editorial de películas, fichas detalladas con sinopsis, dirección, duración y fuerte foco visual en el afiche de cada título.
2. **[Apple TV (Tienda de Películas)](https://tv.apple.com/)** — Inspiración para el modelo de **compra/alquiler individual sin suscripción obligatoria**, selector claro de formato (HD / 4K) y jerarquía limpia de botones de compra.
3. **[Letterboxd](https://letterboxd.com/)** — Referencia en comunidad cinéfila: presentación de calificaciones con estrellas, reseñas rápidas, etiquetas de año/género y descubrimiento ágil de títulos relacionados.
4. **[Glossier](https://www.glossier.com/)** — Inspiración directa para la **estética visual en tonos rosa**: uso equilibrado de fondos blush pastel, tarjetas blancas limpias, tipografía editorial combinada con sans-serif moderna y acentos fuertes en botones clave.
5. **[Gumroad](https://gumroad.com/)** — Referencia funcional para la **entrega digital automática por email** tras el checkout (flujo simple de carrito → ingreso de correo destino → envío inmediato de URL).

---

## 🎨 Wireframes y Diseño

- **Figma interactivo (Paleta + Componentes + 5 pantallas):**  
  https://www.figma.com/design/fU8ImgoRhvtG0X1BLVvXKG
- Exportaciones y detalle de pantallas: [`wireframes/README.md`](./wireframes/README.md)
- Guía de colores y tipografía: [`design/paleta_y_tipografia.md`](./design/paleta_y_tipografia.md)

### Pantallas incluidas (Sprint 1)
1. **Home** (`01_home.png`) — Hero de lanzamiento, filtros por género, grilla de estrenos, sección *¿Cómo funciona CamiStar?* y recomendadas.
2. **Detalle de Producto** (`02_productDetail.png`) — Afiche, trailer, precio destacado, selector de edición/URL, aviso de envío por mail y sinopsis.
3. **Carrito de Compras** (`03_productCart.png`) — Listado de películas, selector de cantidad, cupón de descuento e ingreso del email destino de las URLs.
4. **Registro** (`04_register.png`) — Formulario completo (nombre, apellido, email para URLs, contraseña y subida de avatar) + beneficios del Club CamiStar.
5. **Login** (`05_login.png`) — Acceso rápido con email, contraseña y opción *Recordarme*.

---

## 📋 Tablero de trabajo (Sprint 2)

- **Trello (CamiStar ★ — Sprints 1 a 8):** https://trello.com/b/3krQIfNu/camistar-%E2%98%85-desaf%C3%ADo-full-stack-camila-blesa
- **Retrospectiva (Estrella de Mar):** [`retro.md`](./retro.md)

## 🖥️ Arquitectura Express + EJS + CRUD JSON (Sprints 3 y 4)

- **Servidor y configuración:** [`app.js`](./app.js) y [`package.json`](./package.json)
- **Datos iniciales (JSON):** [`src/data/products.json`](./src/data/products.json) y [`src/data/users.json`](./src/data/users.json)
- **Vistas y parciales EJS:** `src/views/partials/` (`head`, `header`, `footer`, `movieCard`, `productFormFields`), `src/views/products/` (`index`, `products`, `productDetail`, `productCart`, `productCreate`, `productEdit`, `notFound`) y `src/views/users/` (`login`, `register`)
- **Estilos y UI:** [`public/css/camistar.css`](./public/css/camistar.css) y [`public/js/ui.js`](./public/js/ui.js)
- **7 rutas RESTful de películas (`/products`):** `GET /products`, `GET /products/create`, `GET /products/:id`, `POST /products`, `GET /products/:id/edit`, `PUT /products/:id`, `DELETE /products/:id`

## 🔐 Autenticación y Usuarios (Sprint 5)

- **Rutas (`/users`):** `GET/POST /users/register`, `GET/POST /users/login`, `GET /users/profile`, `POST /users/logout`
- **Seguridad y sesión:** contraseñas encriptadas con `bcryptjs`, sesiones con `express-session` y cookie *Recordame* (`cookie-parser`, 7 días)
- **Subida de avatares:** `multer` en [`public/images/users/`](./public/images/users/)
- **Middlewares:** `guestMiddleware`, `authMiddleware` y `userLoggedMiddleware`
- **Cuenta demo:** `camila@camistar.com.ar` / `Camistar123`

## 🗄️ Base de Datos MySQL + Sequelize (Sprint 6)

- **Diagrama DER:** [`database/DER_CamiStar.pdf`](./database/DER_CamiStar.pdf) (6 tablas: `roles`, `users`, `categories`, `movies`, `editions`, `movie_editions`)
- **Scripts SQL:** [`database/structure.sql`](./database/structure.sql) y [`database/data.sql`](./database/data.sql)
- **Modelos Sequelize:** `database/models/` (`Role`, `User`, `Category`, `Movie`, `Edition`) y [`database/config/config.js`](./database/config/config.js)
- **Inicialización rápida con MySQL 8.0 activo:**
  1. Copiá `.env.example` a `.env` y colocá tu contraseña de MySQL (`DB_PASS`).
  2. Ejecutá `npm run db:init` (o importá `structure.sql` + `data.sql` desde MySQL Workbench).

## ✅ Validaciones Back-end & Front-end (Sprint 7)

- **Back-end (`express-validator` + Multer):**
  - Usuarios ([validateUsersMiddleware.js](./src/middlewares/validateUsersMiddleware.js)): registro (nombre/apellido `>=2`, email válido y único en MySQL, contraseña `>=8` con mayúscula/minúscula/número, formato de avatar) y login.
  - Productos ([validateProductsMiddleware.js](./src/middlewares/validateProductsMiddleware.js)): creación y edición de películas (nombre `>=5`, descripción `>=20`, categoría, precio `>=100`, extensión de imagen `JPG/JPEG/PNG/WEBP`).
- **Front-end (JavaScript):** [`public/js/validations.js`](./public/js/validations.js) valida en tiempo real tras salir de cada campo, limpia errores al corregir y enfoca el primer campo inválido antes de enviar.

## 📊 APIs REST & Dashboard React (Sprint 8)

- **Endpoints JSON (`/api`):**
  - `GET /api/users` y `GET /api/users/:id` ([usersApiController.js](./src/controllers/api/usersApiController.js))
  - `GET /api/products` y `GET /api/products/:id` ([productsApiController.js](./src/controllers/api/productsApiController.js))
- **Dashboard en React + Vite (`dashboard/`):**
  - 4 tarjetas de totales (películas, usuarios, categorías, último estreno), detalle de la última película creada, desglose por categoría y tabla responsive de catálogo.
  - Disponible directamente en `http://localhost:3000/dashboard` (o en modo dev Vite: `cd dashboard && npm run dev` → `http://localhost:5173`).

### ▶️ Cómo correr el proyecto localmente
```bash
npm install
npm start
```
Luego abrí en tu navegador: `http://localhost:3000` (modo desarrollo con recarga automática: `npm run dev`).

---

## 🚀 Stack planificado del proyecto

- **Frontend:** HTML5, CSS3 responsive, JavaScript, EJS y Dashboard final en React.
- **Backend:** Node.js + Express, Multer, Bcryptjs, Express-Session, Express-Validator.
- **Base de datos:** MySQL + Sequelize ORM.
