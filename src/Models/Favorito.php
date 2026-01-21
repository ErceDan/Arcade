<?php

/**
 * Modelo Favorito
 * 
 * Gestiona la relación N:M entre Usuarios y Juegos.
 * Permite marcar/desmarcar favoritos y listar los preferidos de un usuario.
 */
class Favorito
{
    private $pdo;

    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }
    /**
     * Comprueba si un juego ya es favorito de un usuario.
     * @return bool True si es favorito, False si no.
     */

    public function esFavorito($usuario_id, $juego_id)
    {
        $sql = "SELECT COUNT(*) FROM favoritos WHERE usuario_id = :uid AND juego_id = :jid";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':uid' => $usuario_id, ':jid' => $juego_id]);
        return $stmt->fetchColumn() > 0;
    }
    /**
     * Añade un juego a la lista de favoritos.
     */
    public function agregar($usuario_id, $juego_id)
    {
        $sql = "INSERT INTO favoritos (usuario_id, juego_id) VALUES (:uid, :jid)";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':uid' => $usuario_id, ':jid' => $juego_id]);
    }
    /**
     * Elimina un juego de la lista de favoritos.
     */
    public function quitar($usuario_id, $juego_id)
    {
        $sql = "DELETE FROM favoritos WHERE usuario_id = :uid AND juego_id = :jid";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([':uid' => $usuario_id, ':jid' => $juego_id]);
    }

    /**
     * Obtiene todos los juegos favoritos de un usuario.
     * Realiza un JOIN con la tabla juegos para devolver los datos completos.
     */
    public function obtenerPorUsuario($usuario_id)
    {
        $sql = "SELECT j.* FROM juegos j
                JOIN favoritos f ON j.id = f.juego_id
                WHERE f.usuario_id = :uid";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':uid' => $usuario_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
