<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Neon Arcade</title>
    <link rel="stylesheet" href="css/arcade.css">
</head>

<body>
    <div class="container">
        <header>
            <h1>> NEON_ARCADE_SYSTEM</h1>
            <nav>
                <ul>
                    <li><a href="index.php?accion=inicio">[ INICIO ]</a></li>
                    <!-- Aquí pondremos lógica PHP para mostrar Login o Perfil según la sesión -->
                    <?php if (isset($_SESSION['usuario_id'])): ?>
                        <li><a href="index.php?accion=perfil">[ MI PERFIL ]</a></li>
                        <li><a href="index.php?accion=logout">[ DESCONECTAR ]</a></li>
                    <?php else: ?>
                        <li><a href="index.php?accion=login">[ ACCESO ]</a></li>
                        <li><a href="index.php?accion=registro">[ REGISTRO ]</a></li>
                    <?php endif; ?>
                </ul>
            </nav>
        </header>

        <main>
            <!-- AQUÍ ES DONDE OCURRE LA MAGIA -->
            <!-- Inyectamos el contenido específico de la vista -->
            <?php echo $content; ?>
        </main>

        <footer>
            <p>SYSTEM STATUS: ONLINE | &copy; <?= date('Y') ?> Neon Arcade</p>
        </footer>
    </div>
</body>

</html>