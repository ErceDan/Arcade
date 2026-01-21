<?php
class BaseController
{

    protected function render($vista, $datos = [])
    {
        // Descomprimimos los datos
        extract($datos);

        // Iniciamos el buffer para la vista específica
        ob_start();
        // Ojo a la ruta: __DIR__ nos sitúa en src/Controllers.
        // Tenemos que subir un nivel (..) y entrar en Views.
        require __DIR__ . "/../Views/$vista.php";
        $content = ob_get_clean();

        // Cargamos el layout
        require __DIR__ . "/../Views/layout.php";
    }

    // Método útil para redirigir
    protected function redirect($ruta)
    {
        header("Location: index.php?accion=$ruta");
        exit();
    }
}
