<?php
require_once __DIR__ . '/../Models/Usuario.php';
require_once 'BaseController.php';
/**
 * Controlador de Autenticación
 * 
 * Gestiona el registro, inicio de sesión (login) y cierre de sesión (logout).
 * Valida los formularios de entrada.
 */
class AuthController extends BaseController
{
    private $usuarioModel;

    public function __construct($pdo)
    {
        $this->usuarioModel = new Usuario($pdo);
    }

    public function mostrarRegistro()
    {
        $this->render('auth/registro');
    }
    /**
     * Procesa el formulario de registro.
     * Valida datos y crea el usuario en BBDD.
     */
    public function registrar()
    {
        $errores = [];
        if ($_SERVER['REQUEST_METHOD'] == 'POST') {

            if (empty($_POST['usuario'])) {
                $errores[] = "El nombre de usuario es obligatorio.";
            }
            if (empty($_POST['pass'])) {
                $errores[] = "La contraseña es obligatoria.";
            }

            if (empty($errores)) {

                // Saneamos datos
                $usuario = htmlspecialchars($_POST['usuario']);
                $password = $_POST['pass'];

                // Llamamos al modelo
                $exito = $this->usuarioModel->crearUsuario($usuario, $password);

                if ($exito) {
                    // Redirigir a la página de login
                    header('Location: index.php?accion=login'); // Ruta relativa correcta
                    exit();
                } else {
                    // Error al guardar en la BBDD
                    $errores[] = "Hubo un error al crear el usuario. Por favor, inténtelo de nuevo.";
                }
            }
        }
        $this->render('auth/registro', ['errores' => $errores]);
    }

    public function mostrarLogin()
    {
        $this->render('auth/login');
    }
    /**
     * Procesa el formulario de login.
     * Verifica credenciales y crea la sesión de usuario.
     */
    public function login()
    {
        // Inicializamos errores vacío por si acaso no es POST
        $errores = [];

        if ($_SERVER['REQUEST_METHOD'] == 'POST') {

            if (empty($_POST['pass'])) {
                $errores[] = "La contraseña es obligatoria.";
            }
            if (empty($_POST['usuario'])) {
                $errores[] = "El Usuario es obligatorio.";
            }

            if (empty($errores)) {
                $usuario = $this->usuarioModel->obtenerUsuarioPorNombre($_POST['usuario']);

                if ($usuario && password_verify($_POST['pass'], $usuario['password'])) {
                    $_SESSION['usuario_id'] = $usuario['id'];
                    $_SESSION['usuario_nombre'] = $usuario['nombre'];
                    $_SESSION['usuario_rol'] = $usuario['rol']; // Guardamos el rol también, útil para el futuro

                    header('Location: index.php?accion=inicio'); // Ruta relativa correcta
                    exit();
                } else {
                    $errores[] = "Usuario o contraseña incorrectos.";
                }
            }
        }

        // AQUÍ ESTÁ LA MAGIA:
        // Llamamos a render pasando el nombre de la vista y el array de errores.
        // El método render se encarga de cargar el layout y meter el login dentro.
        $this->render('auth/login', ['errores' => $errores]);
    }
    /**
     * Cierra la sesión del usuario y redirige al inicio.
     */
    public function logout()
    {
        session_destroy();
        header('Location: index.php?accion=login');
        exit();
    }
}
