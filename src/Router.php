<?php

/**
 * Clase Router
 * 
 * Sistema de enrutamiento personalizado.
 * Mapea URLs amigables a Controladores y Métodos específicos.
 */
class Router
{
    private $routes = [];
    private $pdo; // El router necesitará el $pdo para pasárselo a los controladores

    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }
    /**
     * Registra una nueva ruta en el sistema.
     * 
     * @param string $url La URL relativa (ej: '/login').
     * @param string $controller El nombre de la clase Controlador.
     * @param string $method El nombre del método a ejecutar.
     */
    public function add($url, $controller, $method)
    {
        $this->routes[$url] = ['controller' => $controller, 'method' => $method];
    }

    /**
     * Despacha la petición actual.
     * Busca la URL en la lista de rutas y ejecuta el controlador correspondiente.
     * Si no encuentra la ruta, devuelve un error 404.
     * 
     * @param string $url_actual La URL solicitada por el usuario.
     * @param PDO $pdo_connection Conexión a BBDD para inyectar en los controladores.
     */
    public function dispatch($url_actual, $pdo_connection)
    {
        if (array_key_exists($url_actual, $this->routes)) {
            $controllerName = $this->routes[$url_actual]['controller'];
            $methodName = $this->routes[$url_actual]['method'];

            if (class_exists($controllerName)) {
                $controller = new $controllerName($pdo_connection);

                if (method_exists($controller, $methodName)) {
                    $controller->$methodName();
                } else {
                    http_response_code(404);
                    echo "Error 404: El método <strong>$methodName</strong> no existe en el controlador <strong>$controllerName</strong>.";
                }
            } else {
                http_response_code(404);
                echo "Error 404: El controlador <strong>$controllerName</strong> no existe.";
            }
        } else {
            // Ruta no encontrada
            http_response_code(404);
            echo "Error 404: Página no encontrada.";
        }
    }
}
