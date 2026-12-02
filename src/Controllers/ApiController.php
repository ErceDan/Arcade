<?php
require_once __DIR__ . '/../Models/Puntuacion.php';
require_once __DIR__ . '/../Models/Juego.php';
require_once 'BaseController.php';

/**
 * Internal endpoint used by the embedded games to store a player's score.
 */
class ApiController extends BaseController
{
    private $puntuacionModel;
    private $juegoModel;

    public function __construct($pdo)
    {
        $this->puntuacionModel = new Puntuacion($pdo);
        $this->juegoModel = new Juego($pdo);
    }

    public function guardarPuntuacion()
    {
        header('Content-Type: application/json; charset=utf-8');

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(['status' => 'error', 'msg' => 'Method not allowed'], 405);
        }

        if (!isset($_SESSION['usuario_id'])) {
            $this->respond(['status' => 'error', 'msg' => 'Authentication required'], 401);
        }

        $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!is_string($csrfToken) || !hash_equals($_SESSION['csrf_token'], $csrfToken)) {
            $this->respond(['status' => 'error', 'msg' => 'Invalid request token'], 403);
        }

        $input = json_decode(file_get_contents('php://input'), true);
        $data = is_array($input) ? $input : $_POST;
        $puntos = filter_var($data['puntos'] ?? null, FILTER_VALIDATE_INT);
        $juegoId = filter_var($data['juego_id'] ?? null, FILTER_VALIDATE_INT);

        if ($puntos === false || $juegoId === false || $puntos < 1 || $puntos > 10000000 || $juegoId < 1) {
            $this->respond(['status' => 'error', 'msg' => 'Invalid score data'], 422);
        }

        if (!$this->juegoModel->obtenerPorId($juegoId)) {
            $this->respond(['status' => 'error', 'msg' => 'Game not found'], 404);
        }

        try {
            $this->puntuacionModel->guardar((int) $_SESSION['usuario_id'], $juegoId, $puntos);
            $this->respond(['status' => 'ok'], 201);
        } catch (PDOException $exception) {
            error_log('Unable to save Arcade score: ' . $exception->getMessage());
            $this->respond(['status' => 'error', 'msg' => 'Unable to save score'], 500);
        }
    }

    private function respond($payload, $statusCode)
    {
        http_response_code($statusCode);
        echo json_encode($payload);
        exit();
    }
}
