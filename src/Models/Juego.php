<?php

/**
 * Modelo Juego
 * 
 * Gestiona la información de los juegos disponibles en el catálogo.
 * Permite listar todos los juegos y obtener detalles de uno específico.
 */
class Juego
{
    private $pdo;
    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }
    /**
     * Obtiene la lista completa de juegos.
     * @return array Array asociativo con todos los juegos.
     */
    public function obtenerTodos()
    {
        $sql = "SELECT * FROM juegos";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute();
        return $todosJuegos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    /**
     * Busca un juego por su ID.
     * 
     * @param int $id ID del juego.
     * @return mixed Array con datos del juego o False si no existe.
     */
    public function obtenerPorId($id)
    {
        $sql = "SELECT * FROM juegos WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([":id" => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
