<h2 class="auth-title">ACCESO AL SISTEMA</h2>

<?php if (!empty($errores)): ?>
    <div class="error-box">
        <?php foreach ($errores as $error): ?>
            <p><?= $error ?></p>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<form action="index.php?accion=login" method="POST" class="auth-form">
    <label for="usuario">USUARIO:</label>
    <input type="text" id="usuario" name="usuario" required autofocus>

    <label for="pass">CONTRASEÑA:</label>
    <input type="password" name="pass" id="pass" required>

    <button type="submit" class="btn">[ LOGIN ]</button>
</form>