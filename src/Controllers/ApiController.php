<?php
require_once __DIR__ . '/../Models/Puntuacion.php';
require_once 'BaseController.php';
/**
 * Controlador API
 * 
 * Gestiona las peticiones REST que llegan desde los juegos JavaScript.
 * Recibe datos en formato JSON y devuelve respuestas JSON.
 */
class ApiController extends BaseController
{
    private $puntuacionModel;

    // 1. Constructor para iniciar el modelo
    public function __construct($pdo)
    {
        $this->puntuacionModel = new Puntuacion($pdo);
    }
    /**
     * Recibe una puntuación desde el cliente (juego) y la guarda.
     * 
     * Lee el flujo de entrada 'php://input' para obtener el JSON raw.
     * Incluye validación para ignorar puntuaciones de 0.
     * 
     * @return void Imprime JSON y termina la ejecución.
     */
    public function guardarPuntuacion()
    {
        $logMessage = "Timestamp: " . date('Y-m-d H:i:s') . "\n";

        // Decodificar el input JSON
        $input = json_decode(file_get_contents('php://input'), true);

        // Añadir el input decodificado al log
        $logMessage .= "POST data: " . print_r($_POST, true) . "\n";
        $logMessage .= "JSON input: " . print_r($input, true) . "\n";
        $logMessage .= "SESSION data: " . print_r($_SESSION, true) . "\n";
        $logMessage .= "----------------------------------------\n";
        $logPath = sys_get_temp_dir() . '/arcade_debug.log';
        file_put_contents($logPath, $logMessage, FILE_APPEND);

        // Si hay sesión, usamos el ID. Si no, usamos el ID 1 (o el que quieras para pruebas).
        $usuarioId = isset($_SESSION['usuario_id']) ? $_SESSION['usuario_id'] : 1;

        // Determinar si los datos vienen de POST o JSON
        $puntos = null;
        $juegoId = null;

        if (!empty($_POST['puntos']) && !empty($_POST['juego_id'])) {
            $puntos = $_POST['puntos'];
            $juegoId = $_POST['juego_id'];
        } elseif (isset($input['puntos']) && isset($input['juego_id'])) {
            $puntos = $input['puntos'];
            $juegoId = $input['juego_id'];
        }
        // --- NUEVO FILTRO: Si los puntos son 0 o menos, ignoramos ---
        if ($puntos <= 0) {
            echo json_encode(['status' => 'ignored', 'msg' => 'Score too low']);
            exit();
        }

        if ($puntos !== null && $juegoId !== null) {
            $usuarioId = isset($_SESSION['usuario_id']) ? $_SESSION['usuario_id'] : 1; // Usamos el ID de la sesión o un default


            // 3. Llamada REAL al modelo
            try {
                $this->puntuacionModel->guardar($usuarioId, $juegoId, $puntos);
                echo json_encode(['status' => 'ok']);
            } catch (Exception $e) {
                // ¡OJO! Devolvemos el mensaje de error real
                echo json_encode(['status' => 'error', 'msg' => $e->getMessage()]);
            }
        } else {
            echo json_encode(['status' => 'error', 'msg' => 'Faltan datos de puntos o juego_id']);
        }
    }
}
