<?php
require_once __DIR__ . '/../Models/Juego.php';
require_once __DIR__ . '/../Models/Puntuacion.php';
require_once __DIR__ . '/../Models/Favorito.php';
require_once 'BaseController.php';

class HomeController extends BaseController
{
    private $juegoModel;
    private $puntuacionModel;
    private $favoritoModel;
    /**
     * Controlador Principal (Home)
     * 
     * Gestiona la página de inicio de la aplicación.
     * Muestra contenido diferente según si el usuario está logueado o no.
     */
    public function __construct($pdo)
    {
        $this->juegoModel = new Juego($pdo);
        $this->puntuacionModel = new Puntuacion($pdo);
        $this->favoritoModel = new Favorito($pdo);
    }
    /**
     * Acción principal (index).
     * - Si NO hay sesión: Muestra Landing Page con Hall of Fame global.
     * - Si HAY sesión: Muestra Catálogo de juegos (ordenado por favoritos).
     */
    public function index()
    {
        if (isset($_SESSION['usuario_id'])) {
            // 1. Obtener todos los juegos
            $juegos = $this->juegoModel->obtenerTodos();

            // 2. Obtener favoritos
            $favoritos = $this->favoritoModel->obtenerPorUsuario($_SESSION['usuario_id']);
            $idsFavoritos = array_column($favoritos, 'id');

            // 3. ORDENAR: Favoritos primero
            usort($juegos, function ($a, $b) use ($idsFavoritos) {
                $aEsFav = in_array($a['id'], $idsFavoritos);
                $bEsFav = in_array($b['id'], $idsFavoritos);

                if ($aEsFav && !$bEsFav) return -1; // A es favorito, va antes
                if (!$aEsFav && $bEsFav) return 1;  // B es favorito, va antes
                return 0; // Ambos iguales (mantiene orden original o por ID)
            });

            $this->render('home/catalogo', ['juegos' => $juegos, 'idsFavoritos' => $idsFavoritos]);
        } else {
            // USUARIO ANÓNIMO: Mostrar Landing Page con Ranking

            // 1. Usamos $this-> para acceder a la propiedad
            $topGlobal = $this->puntuacionModel->obtenerMejoresGlobales(5);

            // 2. Llamamos a render UNA sola vez, pasando los datos
            $this->render('home/inicio', ['rankingGlobal' => $topGlobal]);
        }
    }
}
