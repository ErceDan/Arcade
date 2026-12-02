(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var scoreElement = document.getElementById("score");
  var livesElement = document.getElementById("lives");
  var blocksElement = document.getElementById("blocks");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultTitle = document.getElementById("resultTitle");
  var finalScore = document.getElementById("finalScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");
  var paddle = { x: 228, y: 536, width: 120, height: 14, speed: 500 };
  var ball;
  var bricks;
  var score;
  var lives;
  var state = "intro";
  var lastTime = 0;
  var serveUntil = 0;
  var input = { left: false, right: false };
  var particles = [];
  var brickColors = ["#fb7185", "#fbbf24", "#a3e635", "#22d3ee", "#a78bfa", "#f472b6"];

  function resetBall() {
    ball = { x: paddle.x + paddle.width / 2, y: paddle.y - 13, radius: 8, vx: 225, vy: -270 };
    serveUntil = performance.now() + 850;
  }

  function buildBricks() {
    var rows = 6;
    var columns = 8;
    var gap = 7;
    var width = (canvas.width - 52 - gap * (columns - 1)) / columns;
    var result = [];
    for (var row = 0; row < rows; row += 1) {
      for (var column = 0; column < columns; column += 1) {
        result.push({
          x: 26 + column * (width + gap),
          y: 58 + row * 29,
          width: width,
          height: 21,
          color: brickColors[row],
          points: (rows - row) * 20,
          alive: true,
        });
      }
    }
    return result;
  }

  function reset() {
    score = 0;
    lives = 3;
    paddle.x = (canvas.width - paddle.width) / 2;
    bricks = buildBricks();
    particles = [];
    resetBall();
    updateHud();
  }

  function updateHud() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    blocksElement.textContent = bricks.filter(function (brick) { return brick.alive; }).length;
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
    if (state === "running") {
      state = "paused";
      pauseButton.textContent = "SEGUIR";
    } else if (state === "paused") {
      state = "running";
      pauseButton.textContent = "PAUSA";
    }
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function update(delta, time) {
    var move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    paddle.x = clamp(paddle.x + move * paddle.speed * delta, 0, canvas.width - paddle.width);

    if (time < serveUntil) {
      ball.x = paddle.x + paddle.width / 2;
      return;
    }

    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;

    if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
      ball.vx *= -1;
      ball.x = clamp(ball.x, ball.radius, canvas.width - ball.radius);
    }
    if (ball.y - ball.radius <= 0) {
      ball.vy = Math.abs(ball.vy);
      ball.y = ball.radius;
    }

    if (ball.vy > 0 && ball.y + ball.radius >= paddle.y && ball.y - ball.radius <= paddle.y + paddle.height && ball.x >= paddle.x - ball.radius && ball.x <= paddle.x + paddle.width + ball.radius) {
      var hitPosition = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      var speed = Math.min(520, Math.hypot(ball.vx, ball.vy) + 7);
      ball.vx = speed * hitPosition;
      ball.vy = -Math.sqrt(Math.max(100, speed * speed - ball.vx * ball.vx));
      ball.y = paddle.y - ball.radius;
      burst(ball.x, ball.y, "#67e8f9", 6);
    }

    hitBricks();

    if (ball.y - ball.radius > canvas.height) {
      lives -= 1;
      updateHud();
      if (lives <= 0) endGame(false); else resetBall();
    }
  }

  function hitBricks() {
    for (var index = 0; index < bricks.length; index += 1) {
      var brick = bricks[index];
      if (!brick.alive || ball.x + ball.radius < brick.x || ball.x - ball.radius > brick.x + brick.width || ball.y + ball.radius < brick.y || ball.y - ball.radius > brick.y + brick.height) continue;

      brick.alive = false;
      ball.vy *= -1;
      score += brick.points;
      burst(ball.x, ball.y, brick.color, 12);
      updateHud();
      if (!bricks.some(function (candidate) { return candidate.alive; })) {
        score += 1000;
        updateHud();
        endGame(true);
      }
      break;
    }
  }

  function burst(x, y, color, quantity) {
    for (var index = 0; index < quantity; index += 1) {
      particles.push({ x: x, y: y, dx: (Math.random() - .5) * 170, dy: (Math.random() - .5) * 170, life: 1, color: color });
    }
  }

  function draw(time) {
    var background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, "#071a27");
    background.addColorStop(1, "#020617");
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = "rgb(34 211 238 / 8%)";
    for (var line = 0; line < canvas.width; line += 24) {
      context.beginPath();
      context.moveTo(line, 0);
      context.lineTo(line, canvas.height);
      context.stroke();
    }

    bricks.forEach(function (brick) {
      if (!brick.alive) return;
      context.fillStyle = brick.color;
      context.shadowBlur = 12;
      context.shadowColor = brick.color;
      context.fillRect(brick.x, brick.y, brick.width, brick.height);
    });

    context.fillStyle = "#67e8f9";
    context.shadowBlur = 18;
    context.shadowColor = "#22d3ee";
    context.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fillStyle = "#f8fafc";
    context.shadowBlur = 22 + Math.sin(time / 120) * 5;
    context.shadowColor = "#e0f2fe";
    context.fill();
    context.shadowBlur = 0;

    particles = particles.filter(function (particle) {
      particle.x += particle.dx / 60;
      particle.y += particle.dy / 60;
      particle.life -= .035;
      context.fillStyle = particle.color.replace("#", "#") + "";
      context.globalAlpha = Math.max(0, particle.life);
      context.fillRect(particle.x, particle.y, 3, 3);
      context.globalAlpha = 1;
      return particle.life > 0;
    });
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
    resultTitle.textContent = won ? "SECTOR LIMPIO" : "NÚCLEO PERDIDO";
    finalScore.textContent = score;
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

  function setPaddleFromPointer(event) {
    var bounds = canvas.getBoundingClientRect();
    paddle.x = clamp(((event.clientX - bounds.left) / bounds.width) * canvas.width - paddle.width / 2, 0, canvas.width - paddle.width);
  }

  window.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === " ") event.preventDefault();
    if (event.key === "ArrowLeft") input.left = true;
    if (event.key === "ArrowRight") input.right = true;
    if (event.key === " ") {
      if (state === "intro" || state === "over") start(); else togglePause();
    }
  });
  window.addEventListener("keyup", function (event) {
    if (event.key === "ArrowLeft") input.left = false;
    if (event.key === "ArrowRight") input.right = false;
  });
  canvas.addEventListener("pointermove", setPaddleFromPointer);
  canvas.addEventListener("pointerdown", function (event) { setPaddleFromPointer(event); if (state === "intro") start(); });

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
