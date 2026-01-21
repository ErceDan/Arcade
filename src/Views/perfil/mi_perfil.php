<h2>PERFIL DE AGENTE: <?= htmlspecialchars($_SESSION['usuario_nombre']) ?></h2>

<div class="perfil-container">
    <!-- Avatar -->
    <div style="margin-bottom: 20px;">
        <?php if ($rutaAvatar): ?>
            <img src="<?= $rutaAvatar ?>" alt="Avatar" class="avatar-img">
        <?php else: ?>
            <div class="avatar-placeholder">
                NO AVATAR
            </div>
        <?php endif; ?>
    </div>

    <!-- Formulario -->
    <form action="index.php?accion=subir_avatar" method="POST" enctype="multipart/form-data">
        <label>Actualizar Foto de Identificación:</label><br>
        <input type="file" name="avatar" required style="margin: 20px 0; color: #0f0;">
        <br>
        <button type="submit" class="btn" style="width: 25%;">[ UPLOAD ]</button>
    </form>
</div>

<!-- Sección de Favoritos (Opcional, si quieres añadirla) -->
<div class="favoritos-section">
    <h3>MIS JUEGOS FAVORITOS</h3>

    <?php if (empty($misFavoritos)): ?>
        <p class="no-data-msg">Aún no tienes favoritos. ¡Ve al catálogo y marca algunos!</p>
    <?php else: ?>
        <!-- Reutilizamos la clase catalogo-grid pero añadimos una modificadora si queremos cambiar el tamaño -->
        <div class="catalogo-grid mini-grid">
            <?php foreach ($misFavoritos as $fav): ?>
                <div class="game-card mini-card">
                    <h4><?= htmlspecialchars($fav['titulo']) ?></h4>
                    <a href="index.php?accion=jugar&id=<?= $fav['id'] ?>" class="btn btn-mini">
                        [ JUGAR ]
                    </a>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>