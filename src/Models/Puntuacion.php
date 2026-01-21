<?php

/**
 * Modelo Puntuacion
 * 
 * Gestiona el registro de puntuaciones (scores) y la generación de rankings.
 * Relaciona las tablas de usuarios y juegos.
 */
class Puntuacion
{
    private $pdo;
    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }
    /**
     * Guarda una nueva puntuación en la base de datos.
     * 
     * @param int $usuario_id ID del usuario que jugó.
     * @param int $juego_id ID del juego.
     * @param int $puntos Puntuación obtenida.
     * @return bool Resultado de la operación.
     */
    public function guardar($usuario_id, $juego_id, $puntos)
    {
        $sql = "INSERT INTO `puntuaciones` (`usuario_id`, `juego_id`, `puntos`) VALUES (:usuario_id, :juego_id, :puntos)";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([":usuario_id" => $usuario_id, ":juego_id" => $juego_id, ":puntos" => $puntos]);
    }
    /**
     * Obtiene el TOP 10 de puntuaciones para un juego específico.
     * Realiza un JOIN con la tabla usuarios para obtener el nombre del jugador.
     * 
     * @param int $juego_id ID del juego.
     * @return array Lista de las 10 mejores puntuaciones.
     */
    public function obtenerTop10($juego_id)
    {
        $sql = "SELECT u.nombre, p.puntos, p.fecha 
            FROM puntuaciones p
            JOIN usuarios u ON p.usuario_id = u.id
            WHERE p.juego_id = :juego_id 
            ORDER BY p.puntos DESC 
            LIMIT 10";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([":juego_id" => $juego_id]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC); // <-- ESTO es lo que necesitas
    }
    /**
     * Obtiene las mejores puntuaciones globales de todos los juegos.
     * Utilizado en la Landing Page (Hall of Fame).
     * 
     * @param int $limite Número de registros a devolver (defecto 5).
     * @return array Lista de puntuaciones con nombre de usuario y juego.
     */
    public function obtenerMejoresGlobales($limite = 5)
    {
        // Hacemos JOIN con usuarios Y con juegos para saber quién y a qué jugó
        $sql = "SELECT u.nombre as usuario, j.titulo as juego, p.puntos, p.fecha 
            FROM puntuaciones p
            JOIN usuarios u ON p.usuario_id = u.id
            JOIN juegos j ON p.juego_id = j.id
            ORDER BY p.puntos DESC 
            LIMIT :limite";

        $stmt = $this->pdo->prepare($sql);
        // PDO tiene un bug conocido con LIMIT y execute([params]), 
        // así que mejor usamos bindValue para enteros en LIMIT
        $stmt->bindValue(':limite', (int)$limite, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
