<h2 class="game-title">
    >> JUGANDO A: <?= htmlspecialchars($juego['titulo']) ?> <<
        </h2>

        <!-- Contenedor del juego -->
        <div class="game-wrapper">
            <iframe
                src="games/<?= htmlspecialchars($juego['ruta_juego']) ?>/index.html?game_id=<?= $juego['id'] ?>&amp;csrf=<?= urlencode($_SESSION['csrf_token']) ?>"
                class="game-iframe"></iframe>
        </div>

        <!-- Ranking -->
        <div class="ranking-section">
            <h3 class="ranking-title">
                TOP SCORES - <?= strtoupper($juego['titulo']) ?>
            </h3>

            <div class="ranking-container">
                <table class="neon-table">
                    <thead>
                        <tr>
                            <th>RANK</th>
                            <th>PLAYER</th>
                            <th style="text-align: right;">SCORE</th>
                            <th style="text-align: right;">DATE</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($ranking)): ?>
                            <tr>
                                <td colspan="4" style="text-align: center; color: #005500; padding: 20px;">
                                    NO DATA FOUND... BE THE FIRST!
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php $pos = 1; ?>
                            <?php foreach ($ranking as $fila): ?>
                                <tr>
                                    <td style="text-align: center; font-weight: bold;"><?= $pos++ ?></td>
                                    <td><?= htmlspecialchars($fila['nombre']) ?></td>
                                    <td style="text-align: right; color: #fff; font-weight: bold;">
                                        <?= number_format($fila['puntos'], 0, ',', '.') ?>
                                    </td>
                                    <td style="text-align: right; font-size: 0.8em; color: #00aa00;">
                                        <?= date('d/m/Y', strtotime($fila['fecha'])) ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="back-link-container">
            <a href="index.php?accion=inicio" class="btn">
                [ < VOLVER AL CATÁLOGO ]
                    </a>
        </div>
