<?php
require_once 'BaseController.php';
require_once __DIR__ . '/../Models/GestorAvatares.php';
require_once __DIR__ . '/../Models/Favorito.php';
/**
 * Controlador de Perfil
 * 
 * Gestiona la visualización y edición del perfil del usuario.
 */
class PerfilController extends BaseController
{
    private $gestorAvatares;
    private $favoritoModel;

    public function __construct($pdo) // Recibimos $pdo por si acaso (estándar)
    {
        $this->gestorAvatares = new GestorAvatares();
        $this->favoritoModel = new Favorito($pdo);
    }
    /**
     * Muestra la página de perfil con el avatar y los favoritos.
     */
    public function index()
    {
        // 1. Seguridad
        if (!isset($_SESSION['usuario_id'])) {
            $this->redirect('login');
        }

        // 2. Obtener datos
        $rutaAvatar = $this->gestorAvatares->obtenerRutaAvatar($_SESSION['usuario_nombre']);

        // NUEVO: Obtener favoritos
        $misFavoritos = $this->favoritoModel->obtenerPorUsuario($_SESSION['usuario_id']);

        $this->render('perfil/mi_perfil', [
            'rutaAvatar' => $rutaAvatar,
            'misFavoritos' => $misFavoritos // Pasamos los datos a la vista
        ]);
    }
    /**
     * Procesa el formulario de subida de nuevo avatar.
     * Delega la lógica en GestorAvatares.
     */
    public function subirAvatar()
    {
        // 1. Seguridad: ¿Está logueado?
        if (!isset($_SESSION['usuario_id'])) {
            $this->redirect('login');
        }

        // 2. Comprobar si es POST y si hay fichero
        if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_FILES['avatar'])) {

            // 3. Llamar al MODELO para que haga el trabajo sucio
            // Le pasamos el array del fichero y el nombre del usuario
            $exito = $this->gestorAvatares->subirAvatar($_FILES['avatar'], $_SESSION['usuario_nombre']);

            if ($exito) {
                // Éxito: Recargamos la página del perfil para ver la foto nueva
                // (Podríamos pasar un mensaje de éxito, pero por ahora redirigimos)
                header('Location: index.php?accion=perfil');
                exit();
            } else {
                // Fallo: Mostramos error (o redirigimos con error)
                echo "Error al subir el avatar. Asegúrate de que es una imagen válida.";
            }
        } else {
            // Si entra aquí sin enviar formulario, lo mandamos al perfil
            $this->redirect('perfil');
        }
    }
}
