<?php
session_start();

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// 1. Cargar la conexión (esto crea la variable $pdo)
require_once '../src/Config/configdb.php';
require_once '../src/Models/db.php';
require_once '../src/Models/Juego.php';
require_once '../src/Models/Puntuacion.php';
require_once '../src/Models/Usuario.php';
require_once '../src/Models/Juego.php';
require_once '../src/Models/GestorAvatares.php';
require_once '../src/Models/Favorito.php';
require_once '../src/Router.php';

// 2. Cargar Router y Controladores
require_once '../src/Controllers/AuthController.php';
require_once '../src/Controllers/HomeController.php';
require_once '../src/Controllers/JuegoController.php';
require_once '../src/Controllers/ApiController.php';
require_once '../src/Controllers/PerfilController.php';

// 3. Instanciar Router
$router = new Router($pdo);

// 4. Definir Rutas
$router->add('/login', 'AuthController', 'login');
$router->add('/registro', 'AuthController', 'registrar');
$router->add('/logout', 'AuthController', 'logout');
$router->add('/inicio', 'HomeController', 'index');
$router->add('/home', 'HomeController', 'index');
$router->add('/jugar', 'JuegoController', 'jugar');
$router->add('/api-puntuacion', 'ApiController', 'guardarPuntuacion');
$router->add('/perfil', 'PerfilController', 'index');
$router->add('/subir_avatar', 'PerfilController', 'subirAvatar');
$router->add('/favorito', 'JuegoController', 'toggleFavorito');

// 5. Despachar
$accion = $_GET['accion'] ?? 'inicio';
$url_actual = '/' . $accion;

$router->dispatch($url_actual, $pdo);
