(function () {
  "use strict";

  function getGameContext() {
    var params = new URLSearchParams(window.location.search);
    var gameId = Number.parseInt(params.get("game_id"), 10);
    var csrfToken = params.get("csrf");

    if (!Number.isInteger(gameId) || gameId < 1 || !csrfToken) {
      throw new Error("Missing game context");
    }

    return { gameId: gameId, csrfToken: csrfToken };
  }

  async function submit(score) {
    var context = getGameContext();
    var normalizedScore = Math.trunc(Number(score));

    if (!Number.isInteger(normalizedScore) || normalizedScore < 1) {
      throw new Error("Score must be a positive integer");
    }

    var response = await fetch("../../index.php?accion=api-puntuacion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": context.csrfToken,
      },
      body: JSON.stringify({
        juego_id: context.gameId,
        puntos: normalizedScore,
      }),
    });

    var payload = await response.json().catch(function () {
      return null;
    });

    if (!response.ok || !payload || payload.status !== "ok") {
      throw new Error((payload && payload.msg) || "Unable to save score");
    }

    return payload;
  }

  window.ArcadeScore = { submit: submit };
})();
