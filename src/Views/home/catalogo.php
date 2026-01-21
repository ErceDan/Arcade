<h2>CATÁLOGO DE JUEGOS</h2>

<div class="catalogo-grid">
    <?php foreach ($juegos as $juego): ?>

        <?php
        $listaFavs = isset($idsFavoritos) ? $idsFavoritos : [];
        $esFav = in_array($juego['id'], $listaFavs);
        ?>

        <div class="game-card">

            <!-- Botón Favorito -->
            <form action="index.php?accion=favorito" method="POST">
                <input type="hidden" name="juego_id" value="<?= $juego['id'] ?>">
                <button type="submit" class="btn-fav">
                    <?= $esFav ? '💚' : '🤍' ?>
                </button>
            </form>

            <!-- Imagen -->
            <?php if (!empty($juego['imagen'])): ?>
                <img src="img/<?= $juego['imagen'] ?>" alt="<?= htmlspecialchars($juego['titulo']) ?>">
            <?php endif; ?>

            <h3><?= htmlspecialchars($juego['titulo']) ?></h3>

            <p><?= htmlspecialchars($juego['descripcion']) ?></p>

            <a href="index.php?accion=jugar&id=<?= $juego['id'] ?>" class="btn">
                [ JUGAR ]
            </a>
        </div>

    <?php endforeach; ?>
</div>