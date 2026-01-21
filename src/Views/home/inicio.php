<div class="landing-container">
    <h1 class="landing-title">BIENVENIDO A NEON ARCADE</h1>
    <p class="landing-subtitle">La plataforma definitiva de juegos retro.</p>
    <p>
        <a href="index.php?accion=login" class="btn-insert-coin">[ INSERT COIN / LOGIN ]</a>
    </p>

    <div class="hall-of-fame">
        <h2 class="hof-title">HALL OF FAME</h2>

        <table class="hof-table">
            <thead>
                <tr>
                    <th>POS</th>
                    <th>JUGADOR</th>
                    <th>JUEGO</th>
                    <th style="text-align: center;">SCORE</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($rankingGlobal)): ?>
                    <tr>
                        <td colspan="4" style="text-align: center; color: #554400; padding: 20px;">
                            NO DATA DETECTED...
                        </td>
                    </tr>
                <?php else: ?>
                    <?php $pos = 1; ?>
                    <?php foreach ($rankingGlobal as $fila): ?>
                        <tr>
                            <td class="hof-pos"><?= $pos++ ?></td>
                            <td><?= htmlspecialchars($fila['usuario']) ?></td>
                            <td class="hof-game"><?= htmlspecialchars($fila['juego']) ?></td>
                            <td class="hof-score">
                                <?= number_format($fila['puntos'], 0, ',', '.') ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>