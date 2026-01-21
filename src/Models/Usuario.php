<?php

/**
 * Modelo Usuario
 * 
 * Gestiona todas las operaciones de base de datos relacionadas con los usuarios.
 * Incluye registro, autenticación (login) y gestión de perfiles.
 */
class Usuario
{
    private $pdo;

    /**
     * Constructor de la clase.
     * @param PDO $pdo Conexión a la base de datos inyectada.
     */
    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Obtiene todos los usuarios registrados.
     * @return array Lista de usuarios asociativa.
     */
    public function obtenerTodos()
    {
        $sql = "SELECT * FROM usuarios";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute();
        return $todosUsuarios = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    /**
     * Registra un nuevo usuario en la base de datos.
     * Aplica hash a la contraseña antes de guardarla por seguridad.
     * 
     * @param string $usuario Nombre de usuario único.
     * @param string $password Contraseña en texto plano.
     * @return bool True si el registro fue exitoso.
     */
    public function crearUsuario($usuario, $password)
    {
        $pass_hash = password_hash($password, PASSWORD_DEFAULT);
        $sql = "INSERT INTO `usuarios` (`nombre`, `password`) VALUES (:nombre, :password)";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([":nombre" => $usuario, ":password" => $pass_hash]);
    }
    public function obtenerUsuarioId($id)
    {
        $sql = "SELECT * FROM usuarios WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([":id" => $id]);
        return $usuarioPorId = $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function actualizarUsuario($id, $usuario, $password)
    {
        $pass_hash = password_hash($password, PASSWORD_DEFAULT);
        $sql = "UPDATE usuarios SET nombre = :nombre , password = :password WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([":id" => $id, ":nombre" => $usuario, ":password" => $pass_hash]);
    }

    public function obtenerUsuarioPorNombre($nombre)
    {
        $sql = "SELECT * FROM usuarios WHERE nombre = :nombre";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([":nombre" => $nombre]);
        return $usuarioPorNombre = $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function borrarUsuario($id)
    {
        $sql = "DELETE FROM usuarios WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([":id" => $id]);
    }
}
