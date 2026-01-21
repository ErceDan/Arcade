<h2 class="auth-title">REGISTRO DE NUEVO AGENTE</h2>

<?php if (!empty($errores)): ?>
    <div class="error-box">
        <?php foreach ($errores as $error): ?>
            <p><?= $error ?></p>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<form action="index.php?accion=registro" method="POST" class="auth-form">
    <label for="usuario">USUARIO:</label>
    <input type="text" id="usuario" name="usuario" required>

    <label for="pass">CONTRASEÑA:</label>
    <input type="password" id="pass" name="pass" required>

    <button type="submit" class="btn">[ REGISTRAR ]</button>
    <button type="reset" class="btn btn-secondary">[ LIMPIAR ]</button>
</form>