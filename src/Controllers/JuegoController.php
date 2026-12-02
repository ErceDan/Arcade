<?php
require_once __DIR__ . '/../Models/Juego.php';
require_once __DIR__ . '/../Models/Favorito.php';
require_once 'BaseController.php';
/**
 * Controlador de Juegos
 * 
 * Gestiona la vista de juego individual y las acciones relacionadas.
 */
class JuegoController extends BaseController
{
    private $juegoModel;
    private $puntuacionModel;
    private $favoritoModel;
    public function __construct($pdo)
    {
        $this->juegoModel = new Juego($pdo);
        $this->puntuacionModel = new Puntuacion($pdo);
        $this->favoritoModel = new Favorito($pdo);
    }
    /**
     * Carga la vista para jugar a un juego específico.
     * Obtiene datos del juego y su ranking específico.
     */
    public function jugar()
    {
        if (!isset($_SESSION['usuario_id'])) {
            $this->redirect('login');
        }

        // 1. Comprobar si nos han pasado un ID por la URL
        if (isset($_GET['id']) && filter_var($_GET['id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]])) {

            $id = (int) $_GET['id'];

            // 2. Pedir los datos del juego al modelo
            $juego = $this->juegoModel->obtenerPorId($id);

            // 3. Si el juego existe...
            if ($juego) {

                // --- NUEVO: Pedimos el ranking ---
                // Asegúrate de tener instanciado $this->puntuacionModel en el constructor
                $ranking = $this->puntuacionModel->obtenerTop10($id);

                // --- NUEVO: Pasamos juego Y ranking a la vista ---
                $this->render('juego/jugar', [
                    'juego' => $juego,
                    'ranking' => $ranking
                ]);
            } else {
                echo "Error: Juego no encontrado.";
            }
        } else {
            $this->redirect('inicio');
        }
    }

    /**
     * Acción para marcar/desmarcar un juego como favorito.
     * Redirige a la página anterior tras la acción.
     */
    public function toggleFavorito()
    {
        // 1. Seguridad
        if (!isset($_SESSION['usuario_id'])) {
            $this->redirect('login');
        }

        // 2. Validar datos
        if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_POST['juego_id'])) {
            $usuario_id = $_SESSION['usuario_id'];
            $juego_id = $_POST['juego_id'];

            // 3. Lógica Toggle (Si existe, borra. Si no, crea)
            if ($this->favoritoModel->esFavorito($usuario_id, $juego_id)) {
                $this->favoritoModel->quitar($usuario_id, $juego_id);
            } else {
                $this->favoritoModel->agregar($usuario_id, $juego_id);
            }

            // 4. Redirigir de vuelta (al catálogo o donde estuviera)
            // Un truco es redirigir a $_SERVER['HTTP_REFERER'] si existe, o al inicio
            $volver = $_SERVER['HTTP_REFERER'] ?? 'index.php?accion=inicio';
            header("Location: $volver");
            exit();
        }
    }
}
