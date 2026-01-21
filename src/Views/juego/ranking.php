<div class="ranking-section">
    <h2 class="game-title">TOP 10 MEJORES JUGADORES</h2>

    <div class="ranking-container">
        <table class="neon-table">
            <thead>
                <tr>
                    <th>POS</th>
                    <th>JUGADOR</th>
                    <th style="text-align: right;">PUNTUACIÓN</th>
                    <th style="text-align: right;">FECHA</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($ranking)): ?>
                    <tr>
                        <td colspan="4" style="text-align: center; color: #005500; padding: 20px;">
                            Aún no hay puntuaciones. ¡Sé el primero!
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
                                <?= date('d/m/Y H:i', strtotime($fila['fecha'])) ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>

    <div class="back-link-container">
        <a href="index.php?accion=inicio" class="btn-jugar">
            [ < VOLVER AL CATÁLOGO ]
                </a>
    </div>
</div>