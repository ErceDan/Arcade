<?php

/**
 * Clase GestorAvatares
 * 
 * Servicio encargado de la subida y validación de imágenes de perfil.
 * No interactúa con la BBDD, solo con el sistema de ficheros.
 */
class GestorAvatares
{
    /**
     * Procesa la subida de un avatar.
     * Valida errores de subida y extensión del fichero.
     * 
     * @param array $fichero Array $_FILES con la info del archivo.
     * @param string $usuario Nombre del usuario (usado para renombrar el fichero).
     * @return bool True si la subida fue exitosa.
     */
    public function subirAvatar($fichero, $usuario)
    {
        if (isset($fichero) && $fichero['error'] == 0) {
            $nombre_fichero = $fichero['name'];
            $trozos = explode('.', $nombre_fichero);
            $extension = strtolower(end($trozos)); // Mejor en minúsculas
            $extensiones_permitidas = ["jpg", "jpeg", "png", "gif"];

            if (!in_array($extension, $extensiones_permitidas)) {
                return false;
            }

            // Guardamos en public/uploads
            $nombre_final = $usuario . ".jpg";
            // Usamos ruta relativa desde el punto de entrada (public/index.php)
            if (move_uploaded_file($fichero["tmp_name"], 'uploads/' . $nombre_final)) {
                return true;
            }
        }
        return false;
    }
    /**
     * Comprueba si un usuario tiene avatar y devuelve su ruta.
     * 
     * @param string $usuario Nombre del usuario.
     * @return mixed String con la ruta o False si no tiene avatar.
     */
    public function obtenerRutaAvatar($usuario)
    {
        // Ruta relativa desde public/
        $ruta = 'uploads/' . $usuario . '.jpg';
        if (file_exists($ruta)) {
            return $ruta;
        }
        return false;
    }
}
