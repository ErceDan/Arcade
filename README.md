🕹️ NEON ARCADE
Neon Arcade es una plataforma web completa para la gestión y disfrute de juegos retro. Desarrollada como proyecto final del módulo Desarrollo Web en Entorno Servidor (DWES).
El proyecto implementa una arquitectura MVC (Modelo-Vista-Controlador) estricta desde cero, sin frameworks, demostrando el dominio de PHP nativo, POO y gestión de bases de datos.
🚀 Características Principales
Gestión de Usuarios: Sistema completo de Registro, Login y Logout con contraseñas encriptadas (password_hash).
Catálogo de Juegos: Visualización de juegos disponibles con sistema de ordenación inteligente (favoritos primero).
Sistema de Favoritos: Los usuarios pueden marcar/desmarcar sus juegos preferidos (Relación N:M).
Perfil de Usuario: Gestión de perfil con subida de Avatar personalizada.
Ranking (Leaderboard):
Global: Hall of Fame en la portada pública.
Por Juego: Tabla de puntuaciones específica en cada juego.
API REST Interna: Endpoint para recibir puntuaciones desde los juegos JavaScript de forma asíncrona.
Juegos Integrados: Tetris, Pac-Man, Snake, Arkanoid, etc., integrados en la interfaz.
🛠️ Stack Tecnológico
Backend: PHP 8.x (POO, MVC, PDO).
Base de Datos: MySQL / MariaDB.
Frontend: HTML5, CSS3 (Diseño propio "Neon/Cyberpunk"), JavaScript (Juegos).
Servidor: Apache (XAMPP/LAMPP).
📂 Estructura del Proyecto
El proyecto sigue una estructura MVC organizada:
code
Text
Arcade/
├── public/ # Directorio público (Document Root)
│ ├── css/ # Estilos (arcade.css)
│ ├── games/ # Juegos HTML5/JS compilados
│ ├── uploads/ # Avatares de usuarios
│ └── index.php # Front Controller y Router
│
├── src/ # Código fuente PHP
│ ├── Config/ # Configuración de BBDD
│ ├── Controllers/ # Controladores (Lógica)
│ ├── Models/ # Modelos (Acceso a Datos)
│ └── Views/ # Vistas (HTML/PHP)
│ ├── auth/ # Login/Registro
│ ├── home/ # Catálogo y Landing
│ ├── juego/ # Interfaz de juego y ranking
│ └── perfil/ # Gestión de perfil
│
└── README.md # Documentación
⚙️ Instalación y Despliegue
Clonar/Copiar el proyecto:
Coloca la carpeta Arcade dentro de tu directorio htdocs (XAMPP). 
Base de Datos:
_ Crea una base de datos llamada `arcade` en phpMyAdmin.
_ **Importa el archivo SQL incluido:** `src/Config/arcade_database.sql`. Este script creará todas las tablas necesarias e insertará los juegos iniciales.
Configuración:
Edita el archivo src/Config/db.php.
Asegúrate de que las credenciales ($db_user, $db_pass) coinciden con tu servidor local.
Ejecución:
Abre tu navegador y visita: http://localhost/Arcade/
El sistema redirigirá automáticamente a la carpeta pública.
🔌 Documentación de la API
El sistema incluye una API interna para la comunicación entre los juegos (Cliente JS) y el Servidor.
Guardar Puntuación
URL: index.php?accion=api-puntuacion
Método: POST
Formato: JSON
Body:
code
JSON
{
"juego_id": 1,
"puntos": 5000
}
Respuesta: JSON indicando éxito o error.
👤 Autor
Desarrollado por Dani Erce.
Proyecto Final - Desarrollo Web en Entorno Servidor.
