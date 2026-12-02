(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var scoreElement = document.getElementById("score");
  var livesElement = document.getElementById("lives");
  var waveElement = document.getElementById("wave");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultTitle = document.getElementById("resultTitle");
  var finalScore = document.getElementById("finalScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");
  var player = { x: 267, y: 524, width: 42, height: 20, speed: 390, cooldown: 0 };
  var enemies = [];
  var playerShots = [];
  var enemyShots = [];
  var shields = [];
  var score = 0;
  var lives = 3;
  var wave = 1;
  var state = "intro";
  var direction = 1;
  var moveTimer = 0;
  var enemyFireTimer = 0;
  var lastTime = 0;
  var input = { left: false, right: false };
  var particles = [];
  var messageUntil = 0;

  function buildEnemies() {
    var result = [];
    for (var row = 0; row < 5; row += 1) {
      for (var column = 0; column < 8; column += 1) {
        result.push({ x: 74 + column * 54, y: 62 + row * 39, width: 29, height: 20, row: row, alive: true });
      }
    }
    return result;
  }

  function buildShields() {
    var result = [];
    [108, 258, 408].forEach(function (origin) {
      for (var row = 0; row < 2; row += 1) {
        for (var column = 0; column < 5; column += 1) {
          if (row === 1 && (column === 0 || column === 4)) continue;
          result.push({ x: origin + column * 13, y: 432 + row * 12, width: 11, height: 10, hp: 3 });
        }
      }
    });
    return result;
  }

  function reset() {
    player.x = (canvas.width - player.width) / 2;
    player.cooldown = 0;
    score = 0;
    lives = 3;
    wave = 1;
    particles = [];
    loadWave();
    updateHud();
  }

  function loadWave() {
    enemies = buildEnemies();
    playerShots = [];
    enemyShots = [];
    shields = buildShields();
    direction = 1;
    moveTimer = 0;
    enemyFireTimer = 0;
    messageUntil = performance.now() + 900;
  }

  function updateHud() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    waveElement.textContent = wave + " / 3";
  }

  function start() {
    if (state === "over") reset();
    state = "running";
    introOverlay.classList.remove("is-visible");
    resultOverlay.classList.remove("is-visible");
    pauseButton.textContent = "PAUSA";
  }

  function restart() {
    reset();
    state = "intro";
    resultOverlay.classList.remove("is-visible");
    introOverlay.classList.add("is-visible");
    pauseButton.textContent = "PAUSA";
  }

  function togglePause() {
    if (state === "running") { state = "paused"; pauseButton.textContent = "SEGUIR"; }
    else if (state === "paused") { state = "running"; pauseButton.textContent = "PAUSA"; }
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function collide(a, b) { return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }

  function shoot() {
    if (state === "intro") start();
    if (state !== "running" || player.cooldown > 0) return;
    playerShots.push({ x: player.x + player.width / 2 - 2, y: player.y - 10, width: 4, height: 12, speed: 560 });
    player.cooldown = .24;
  }

  function update(delta, time) {
    var movement = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    player.x = clamp(player.x + movement * player.speed * delta, 0, canvas.width - player.width);
    player.cooldown = Math.max(0, player.cooldown - delta);

    playerShots.forEach(function (shot) { shot.y -= shot.speed * delta; });
    enemyShots.forEach(function (shot) { shot.y += shot.speed * delta; });
    playerShots = playerShots.filter(function (shot) { return shot.y + shot.height > 0; });
    enemyShots = enemyShots.filter(function (shot) { return shot.y < canvas.height; });

    moveTimer += delta;
    var aliveEnemies = enemies.filter(function (enemy) { return enemy.alive; });
    var interval = Math.max(.13, .42 - (wave - 1) * .06 - (40 - aliveEnemies.length) * .005);
    if (moveTimer >= interval) {
      moveTimer = 0;
      var reachesWall = aliveEnemies.some(function (enemy) { return enemy.x + direction * 15 < 10 || enemy.x + enemy.width + direction * 15 > canvas.width - 10; });
      if (reachesWall) {
        direction *= -1;
        aliveEnemies.forEach(function (enemy) { enemy.y += 17; });
      } else {
        aliveEnemies.forEach(function (enemy) { enemy.x += direction * 15; });
      }
    }

    enemyFireTimer += delta;
    if (enemyFireTimer > Math.max(.5, 1.25 - wave * .13) && aliveEnemies.length) {
      enemyFireTimer = 0;
      var shooters = aliveEnemies.filter(function (enemy) {
        return !aliveEnemies.some(function (candidate) { return candidate.x === enemy.x && candidate.y > enemy.y; });
      });
      var shooter = shooters[Math.floor(Math.random() * shooters.length)];
      enemyShots.push({ x: shooter.x + shooter.width / 2 - 2, y: shooter.y + shooter.height, width: 4, height: 12, speed: 250 + wave * 25 });
    }

    resolvePlayerShots();
    resolveEnemyShots();
    if (aliveEnemies.some(function (enemy) { return enemy.y + enemy.height >= player.y; })) endGame(false);

    if (!enemies.some(function (enemy) { return enemy.alive; })) {
      score += 500 * wave;
      wave += 1;
      updateHud();
      if (wave > 3) endGame(true); else loadWave();
    }

    if (time < messageUntil) return;
  }

  function resolvePlayerShots() {
    playerShots = playerShots.filter(function (shot) {
      var target = enemies.find(function (enemy) { return enemy.alive && collide(shot, enemy); });
      if (!target) return true;
      target.alive = false;
      score += (5 - target.row) * 25;
      burst(target.x + target.width / 2, target.y + target.height / 2, target.row % 2 ? "#67e8f9" : "#f0abfc", 10);
      updateHud();
      return false;
    });
  }

  function resolveEnemyShots() {
    enemyShots = enemyShots.filter(function (shot) {
      if (collide(shot, player)) {
        lives -= 1;
        burst(player.x + player.width / 2, player.y + player.height / 2, "#fb7185", 18);
        updateHud();
        if (lives <= 0) endGame(false);
        return false;
      }
      return !hitShield(shot);
    });
    playerShots = playerShots.filter(function (shot) { return !hitShield(shot); });
  }

  function hitShield(shot) {
    var shield = shields.find(function (block) { return block.hp > 0 && collide(shot, block); });
    if (!shield) return false;
    shield.hp -= 1;
    burst(shot.x, shot.y, "#a3e635", 4);
    return true;
  }

  function burst(x, y, color, quantity) {
    for (var index = 0; index < quantity; index += 1) {
      particles.push({ x: x, y: y, dx: (Math.random() - .5) * 210, dy: (Math.random() - .5) * 210, life: 1, color: color });
    }
  }

  function draw(time) {
    context.fillStyle = "#020617";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgb(125 211 252 / 55%)";
    for (var star = 0; star < 70; star += 1) {
      var x = (star * 79) % canvas.width;
      var y = (star * 131) % canvas.height;
      context.fillRect(x, y, star % 7 === 0 ? 2 : 1, star % 7 === 0 ? 2 : 1);
    }

    shields.forEach(function (block) {
      if (block.hp <= 0) return;
      context.fillStyle = block.hp === 3 ? "#a3e635" : block.hp === 2 ? "#84cc16" : "#4d7c0f";
      context.fillRect(block.x, block.y, block.width, block.height);
    });
    enemies.forEach(function (enemy) { if (enemy.alive) drawEnemy(enemy); });
    drawShip(player.x, player.y, "#67e8f9");
    drawShots(playerShots, "#f8fafc");
    drawShots(enemyShots, "#fb7185");

    particles = particles.filter(function (particle) {
      particle.x += particle.dx / 60;
      particle.y += particle.dy / 60;
      particle.life -= .035;
      context.globalAlpha = Math.max(0, particle.life);
      context.fillStyle = particle.color;
      context.fillRect(particle.x, particle.y, 3, 3);
      context.globalAlpha = 1;
      return particle.life > 0;
    });

    if (state === "running" && time < messageUntil) {
      context.fillStyle = "#cffafe";
      context.font = "700 19px Courier New";
      context.textAlign = "center";
      context.fillText("OLEADA " + wave, canvas.width / 2, canvas.height / 2);
    }
  }

  function drawShip(x, y, color) {
    context.fillStyle = color;
    context.shadowBlur = 18;
    context.shadowColor = color;
    context.beginPath();
    context.moveTo(x, y + 18); context.lineTo(x + 21, y); context.lineTo(x + 42, y + 18); context.closePath();
    context.fill();
    context.shadowBlur = 0;
  }

  function drawEnemy(enemy) {
    var colors = ["#f0abfc", "#c4b5fd", "#67e8f9", "#a3e635", "#fbbf24"];
    context.fillStyle = colors[enemy.row];
    context.shadowBlur = 12;
    context.shadowColor = colors[enemy.row];
    context.fillRect(enemy.x, enemy.y + 5, enemy.width, 12);
    context.fillRect(enemy.x + 6, enemy.y, 17, 5);
    context.shadowBlur = 0;
  }

  function drawShots(shots, color) {
    context.fillStyle = color;
    context.shadowBlur = 10;
    context.shadowColor = color;
    shots.forEach(function (shot) { context.fillRect(shot.x, shot.y, shot.width, shot.height); });
    context.shadowBlur = 0;
  }

  function frame(time) {
    if (!lastTime) lastTime = time;
    var delta = Math.min((time - lastTime) / 1000, .035);
    lastTime = time;
    if (state === "running") update(delta, time);
    draw(time);
    requestAnimationFrame(frame);
  }

  function endGame(won) {
    if (state === "over") return;
    state = "over";
    if (won) score += 1500;
    finalScore.textContent = score;
    resultTitle.textContent = won ? "SECTOR ASEGURADO" : "INVASIÓN COMPLETADA";
    saveStatus.textContent = score > 0 ? "Guardando puntuación..." : "";
    resultOverlay.classList.add("is-visible");
    if (score > 0) saveScore();
  }

  async function saveScore() {
    try {
      await window.ArcadeScore.submit(score);
      saveStatus.textContent = "Puntuación guardada en el ranking.";
    } catch (error) {
      saveStatus.textContent = "No se ha podido guardar la puntuación.";
      console.error(error);
    }
  }

  function movePlayerFromPointer(event) {
    var bounds = canvas.getBoundingClientRect();
    player.x = clamp(((event.clientX - bounds.left) / bounds.width) * canvas.width - player.width / 2, 0, canvas.width - player.width);
  }

  window.addEventListener("keydown", function (event) {
    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    if (event.key === "ArrowLeft") input.left = true;
    if (event.key === "ArrowRight") input.right = true;
    if (event.key === " ") shoot();
  });
  window.addEventListener("keyup", function (event) {
    if (event.key === "ArrowLeft") input.left = false;
    if (event.key === "ArrowRight") input.right = false;
  });
  canvas.addEventListener("pointermove", movePlayerFromPointer);
  canvas.addEventListener("pointerdown", function (event) { movePlayerFromPointer(event); shoot(); });
  document.querySelectorAll("[data-control]").forEach(function (button) {
    var control = button.dataset.control;
    button.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      if (control === "fire") shoot(); else input[control] = true;
    });
    if (control !== "fire") ["pointerup", "pointercancel", "pointerleave"].forEach(function (name) { button.addEventListener(name, function () { input[control] = false; }); });
  });
  document.getElementById("startButton").addEventListener("click", start);
  document.getElementById("playAgainButton").addEventListener("click", start);
  document.getElementById("restartButton").addEventListener("click", restart);
  pauseButton.addEventListener("click", togglePause);

  reset();
  requestAnimationFrame(frame);
})();
