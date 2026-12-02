(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var playerScoreElement = document.getElementById("playerScore");
  var cpuScoreElement = document.getElementById("cpuScore");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultTitle = document.getElementById("resultTitle");
  var finalScore = document.getElementById("finalScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");
  var player = { x: 28, y: 216, width: 14, height: 108, speed: 440, score: 0 };
  var cpu = { x: 678, y: 216, width: 14, height: 108, speed: 285, score: 0 };
  var ball;
  var state = "intro";
  var lastTime = 0;
  var serveUntil = 0;
  var serveDirection = 1;
  var input = { up: false, down: false };
  var particles = [];
  var winningScore = 5;

  function resetBall(direction) {
    serveDirection = direction;
    ball = { x: canvas.width / 2, y: canvas.height / 2, radius: 9, vx: 0, vy: 0, speed: 335 };
    serveUntil = performance.now() + 900;
  }

  function reset() {
    player.y = (canvas.height - player.height) / 2;
    cpu.y = (canvas.height - cpu.height) / 2;
    player.score = 0;
    cpu.score = 0;
    particles = [];
    resetBall(Math.random() > .5 ? 1 : -1);
    updateHud();
  }

  function updateHud() {
    playerScoreElement.textContent = player.score;
    cpuScoreElement.textContent = cpu.score;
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

  function update(delta, time) {
    var playerMove = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    player.y = clamp(player.y + playerMove * player.speed * delta, 0, canvas.height - player.height);

    var cpuTarget = ball.y - cpu.height / 2;
    var cpuDelta = clamp(cpuTarget - cpu.y, -cpu.speed * delta, cpu.speed * delta);
    cpu.y = clamp(cpu.y + cpuDelta, 0, canvas.height - cpu.height);

    if (time < serveUntil) {
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      return;
    }
    if (ball.vx === 0) {
      ball.vx = ball.speed * serveDirection;
      ball.vy = (Math.random() > .5 ? 1 : -1) * ball.speed * .34;
    }

    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
      ball.vy *= -1;
      ball.y = clamp(ball.y, ball.radius, canvas.height - ball.radius);
      burst(ball.x, ball.y, "#e0f2fe", 5);
    }

    collideWithPaddle(player, 1);
    collideWithPaddle(cpu, -1);

    if (ball.x + ball.radius < 0) pointFor(cpu, -1);
    else if (ball.x - ball.radius > canvas.width) pointFor(player, 1);
  }

  function collideWithPaddle(paddle, direction) {
    var overlapsX = ball.x + ball.radius > paddle.x && ball.x - ball.radius < paddle.x + paddle.width;
    var overlapsY = ball.y + ball.radius > paddle.y && ball.y - ball.radius < paddle.y + paddle.height;
    var headingTowardPaddle = direction === 1 ? ball.vx < 0 : ball.vx > 0;
    if (!overlapsX || !overlapsY || !headingTowardPaddle) return;

    var relativeHit = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
    ball.speed = Math.min(610, ball.speed + 23);
    ball.vx = direction * ball.speed * Math.cos(relativeHit * Math.PI / 3);
    ball.vy = ball.speed * Math.sin(relativeHit * Math.PI / 3);
    ball.x = direction === 1 ? paddle.x + paddle.width + ball.radius : paddle.x - ball.radius;
    burst(ball.x, ball.y, direction === 1 ? "#67e8f9" : "#f0abfc", 10);
  }

  function pointFor(paddle, direction) {
    paddle.score += 1;
    updateHud();
    if (paddle.score >= winningScore) {
      endGame(paddle === player);
      return;
    }
    resetBall(direction);
  }

  function burst(x, y, color, quantity) {
    for (var index = 0; index < quantity; index += 1) {
      particles.push({ x: x, y: y, dx: (Math.random() - .5) * 240, dy: (Math.random() - .5) * 240, life: 1, color: color });
    }
  }

  function draw(time) {
    var background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, "#071a27");
    background.addColorStop(1, "#08051a");
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = "rgb(226 232 240 / 20%)";
    context.setLineDash([12, 16]);
    context.beginPath();
    context.moveTo(canvas.width / 2, 0);
    context.lineTo(canvas.width / 2, canvas.height);
    context.stroke();
    context.setLineDash([]);

    drawPaddle(player, "#67e8f9");
    drawPaddle(cpu, "#f0abfc");
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fillStyle = "#f8fafc";
    context.shadowBlur = 24 + Math.sin(time / 120) * 6;
    context.shadowColor = "#e0f2fe";
    context.fill();
    context.shadowBlur = 0;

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

    if (state === "running" && time < serveUntil) {
      context.fillStyle = "#cffafe";
      context.font = "700 20px Courier New";
      context.textAlign = "center";
      context.fillText("READY", canvas.width / 2, canvas.height / 2 - 40);
    }
  }

  function drawPaddle(paddle, color) {
    context.fillStyle = color;
    context.shadowBlur = 18;
    context.shadowColor = color;
    context.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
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
    state = "over";
    var score = Math.max(100, player.score * 250 - cpu.score * 75 + (won ? 1000 : 0));
    resultTitle.textContent = won ? "VICTORIA" : "PARTIDA PERDIDA";
    finalScore.textContent = score;
    saveStatus.textContent = "Guardando puntuación...";
    resultOverlay.classList.add("is-visible");
    saveScore(score);
  }

  async function saveScore(score) {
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
    player.y = clamp(((event.clientY - bounds.top) / bounds.height) * canvas.height - player.height / 2, 0, canvas.height - player.height);
  }

  window.addEventListener("keydown", function (event) {
    if (["ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
    if (event.key === "ArrowUp") input.up = true;
    if (event.key === "ArrowDown") input.down = true;
    if (event.key === " ") { if (state === "intro" || state === "over") start(); else togglePause(); }
  });
  window.addEventListener("keyup", function (event) {
    if (event.key === "ArrowUp") input.up = false;
    if (event.key === "ArrowDown") input.down = false;
  });
  canvas.addEventListener("pointermove", movePlayerFromPointer);
  canvas.addEventListener("pointerdown", function (event) { movePlayerFromPointer(event); if (state === "intro") start(); });
  document.querySelectorAll("[data-control]").forEach(function (button) {
    var control = button.dataset.control;
    button.addEventListener("pointerdown", function (event) { event.preventDefault(); input[control] = true; });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (name) { button.addEventListener(name, function () { input[control] = false; }); });
  });
  document.getElementById("startButton").addEventListener("click", start);
  document.getElementById("playAgainButton").addEventListener("click", start);
  document.getElementById("restartButton").addEventListener("click", restart);
  pauseButton.addEventListener("click", togglePause);

  reset();
  requestAnimationFrame(frame);
})();
